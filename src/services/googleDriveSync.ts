import { DetoxChallenge } from '../types';
import { ensureMonthlyHabits, ensurePlannerItems } from '../utils/storage';

const DRIVE_FILES_API = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3/files';

export const DRIVE_FOLDER_NAME = 'HabitTracker';
export const DRIVE_FILE_NAME = 'habits-data.json';

const VALID_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface DriveHabitsPayload {
  version: number;
  appName: 'Digital Muslim Assistant';
  updatedAt: string;
  habits: DetoxChallenge[];
}

export interface DriveFileLocation {
  folderId: string;
  fileId: string | null;
}

export interface DriveInspectionResult {
  folderId: string;
  fileId: string | null;
  habits: DetoxChallenge[] | null;
  updatedAt: string | null;
}

export type DriveSyncStatus =
  | 'disconnected'
  | 'needs_reconnect'
  | 'needs_confirm'
  | 'loading'
  | 'saving'
  | 'saved'
  | 'error';

export class DriveAuthError extends Error {
  constructor(message = 'Google Drive session expired. Please reconnect your Google account.') {
    super(message);
    this.name = 'DriveAuthError';
  }
}

async function parseDriveErrorMessage(res: Response): Promise<string> {
  try {
    const json = (await res.json()) as {
      error?: { message?: string; status?: string };
    };
    return json?.error?.message || `Google Drive request failed (${res.status}).`;
  } catch {
    return `Google Drive request failed (${res.status}).`;
  }
}

async function driveFetch(
  url: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  const res = await fetch(url, { ...init, headers });
  if (res.status === 401) {
    throw new DriveAuthError();
  }
  return res;
}

function sanitizeLoadedHabits(rawHabits: unknown): DetoxChallenge[] | null {
  if (!Array.isArray(rawHabits)) return null;
  const cleaned: DetoxChallenge[] = [];

  for (const item of rawHabits) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<DetoxChallenge>;
    if (typeof obj.id !== 'string' || !obj.id.trim()) continue;
    const completedDates = Array.isArray(obj.completedDates)
      ? Array.from(
          new Set(
            obj.completedDates.filter(
              (d): d is string => typeof d === 'string' && VALID_DATE_REGEX.test(d)
            )
          )
        ).slice(-366)
      : [];

    cleaned.push({
      id: obj.id.trim().slice(0, 128),
      title:
        typeof obj.title === 'string' && obj.title.trim()
          ? obj.title.trim().slice(0, 120)
          : 'Habit',
      description:
        typeof obj.description === 'string' ? obj.description.trim().slice(0, 240) : '',
      islamicValue:
        typeof obj.islamicValue === 'string' && obj.islamicValue.trim()
          ? obj.islamicValue.trim().slice(0, 80)
          : 'Amanah',
      durationLabel:
        typeof obj.durationLabel === 'string' && obj.durationLabel.trim()
          ? obj.durationLabel.trim().slice(0, 40)
          : 'Daily',
      completedDates,
      isCustom: Boolean(obj.isCustom),
    });
  }

  return cleaned.length > 0 ? ensurePlannerItems(ensureMonthlyHabits(cleaned)) : null;
}

export async function findHabitTrackerFolder(accessToken: string): Promise<string | null> {
  const q = encodeURIComponent(
    `name = '${DRIVE_FOLDER_NAME}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  const url = `${DRIVE_FILES_API}?q=${q}&fields=files(id,name,modifiedTime)&spaces=drive&orderBy=modifiedTime desc&pageSize=5`;
  const res = await driveFetch(url, accessToken);
  if (!res.ok) {
    throw new Error(await parseDriveErrorMessage(res));
  }
  const data = (await res.json()) as { files?: { id?: string }[] };
  return data.files?.[0]?.id ?? null;
}

export async function createHabitTrackerFolder(accessToken: string): Promise<string> {
  const res = await driveFetch(`${DRIVE_FILES_API}?fields=id,name`, accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: DRIVE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  if (!res.ok) {
    throw new Error(await parseDriveErrorMessage(res));
  }
  const data = (await res.json()) as { id?: string };
  if (!data.id) {
    throw new Error('Google Drive did not return a folder ID for HabitTracker.');
  }
  return data.id;
}

export async function findOrCreateHabitTrackerFolder(accessToken: string): Promise<string> {
  const existingId = await findHabitTrackerFolder(accessToken);
  if (existingId) return existingId;
  return createHabitTrackerFolder(accessToken);
}

async function findHabitsFileInFolder(
  accessToken: string,
  folderId: string
): Promise<{ id: string; modifiedTime?: string } | null> {
  const q = encodeURIComponent(
    `name = '${DRIVE_FILE_NAME}' and '${folderId}' in parents and trashed = false`
  );
  const url = `${DRIVE_FILES_API}?q=${q}&fields=files(id,name,modifiedTime)&spaces=drive&orderBy=modifiedTime desc&pageSize=5`;
  const res = await driveFetch(url, accessToken);
  if (!res.ok) {
    throw new Error(await parseDriveErrorMessage(res));
  }
  const data = (await res.json()) as {
    files?: { id?: string; modifiedTime?: string }[];
  };
  const first = data.files?.[0];
  return first?.id ? { id: first.id, modifiedTime: first.modifiedTime } : null;
}

/**
 * Finds or creates the `HabitTracker` folder and loads `habits-data.json` if it exists.
 */
export async function inspectDriveHabitsFile(
  accessToken: string
): Promise<DriveInspectionResult> {
  const folderId = await findOrCreateHabitTrackerFolder(accessToken);
  const fileMeta = await findHabitsFileInFolder(accessToken, folderId);

  if (!fileMeta) {
    return {
      folderId,
      fileId: null,
      habits: null,
      updatedAt: null,
    };
  }

  const downloadRes = await driveFetch(
    `${DRIVE_FILES_API}/${encodeURIComponent(fileMeta.id)}?alt=media`,
    accessToken
  );
  if (!downloadRes.ok) {
    throw new Error(await parseDriveErrorMessage(downloadRes));
  }

  const text = await downloadRes.text();
  if (!text.trim()) {
    return {
      folderId,
      fileId: fileMeta.id,
      habits: null,
      updatedAt: fileMeta.modifiedTime ?? null,
    };
  }

  try {
    const parsed = JSON.parse(text) as Partial<DriveHabitsPayload> & {
      challenges?: unknown;
    };
    const habits = sanitizeLoadedHabits(parsed.habits ?? parsed.challenges);
    return {
      folderId,
      fileId: fileMeta.id,
      habits,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : fileMeta.modifiedTime ?? null,
    };
  } catch {
    return {
      folderId,
      fileId: fileMeta.id,
      habits: null,
      updatedAt: fileMeta.modifiedTime ?? null,
    };
  }
}

async function createHabitsFileInFolder(
  accessToken: string,
  folderId: string,
  payload: DriveHabitsPayload
): Promise<string> {
  const boundary = `habittracker_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const metadata = JSON.stringify({
    name: DRIVE_FILE_NAME,
    parents: [folderId],
    mimeType: 'application/json',
  });
  const bodyContent = JSON.stringify(payload, null, 2);

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    bodyContent,
    `--${boundary}--`,
  ].join('\r\n');

  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}?uploadType=multipart&fields=id,name,modifiedTime`,
    accessToken,
    {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );
  if (!res.ok) {
    throw new Error(await parseDriveErrorMessage(res));
  }
  const created = (await res.json()) as { id?: string };
  if (!created.id) {
    throw new Error('Google Drive did not return a file ID for habits-data.json.');
  }
  return created.id;
}

async function patchHabitsFileContent(
  accessToken: string,
  fileId: string,
  payload: DriveHabitsPayload
): Promise<'updated' | 'not_found'> {
  const res = await driveFetch(
    `${DRIVE_UPLOAD_API}/${encodeURIComponent(fileId)}?uploadType=media&fields=id,name,modifiedTime`,
    accessToken,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify(payload, null, 2),
    }
  );
  if (res.status === 404) {
    return 'not_found';
  }
  if (!res.ok) {
    throw new Error(await parseDriveErrorMessage(res));
  }
  return 'updated';
}

export async function saveHabitsToDrive(
  accessToken: string,
  habits: DetoxChallenge[],
  knownLocation?: DriveFileLocation | null
): Promise<{ folderId: string; fileId: string; savedAt: string }> {
  const nowIso = new Date().toISOString();
  const payload: DriveHabitsPayload = {
    version: 1,
    appName: 'Digital Muslim Assistant',
    updatedAt: nowIso,
    habits: habits.map((h) => ({
      id: h.id,
      title: h.title,
      description: h.description,
      islamicValue: h.islamicValue,
      durationLabel: h.durationLabel,
      completedDates: Array.from(
        new Set(h.completedDates.filter((d) => VALID_DATE_REGEX.test(d)))
      ).slice(-366),
      isCustom: Boolean(h.isCustom),
    })),
  };

  let folderId = knownLocation?.folderId;
  if (!folderId) {
    folderId = await findOrCreateHabitTrackerFolder(accessToken);
  }

  let fileId = knownLocation?.fileId ?? null;
  if (fileId) {
    const patchResult = await patchHabitsFileContent(accessToken, fileId, payload);
    if (patchResult === 'updated') {
      return { folderId, fileId, savedAt: nowIso };
    }
    fileId = null;
  }

  // Re-check folder in case file already exists or folder was recreated
  try {
    const found = await findHabitsFileInFolder(accessToken, folderId);
    if (found) {
      const patchResult = await patchHabitsFileContent(accessToken, found.id, payload);
      if (patchResult === 'updated') {
        return { folderId, fileId: found.id, savedAt: nowIso };
      }
    }
  } catch (err) {
    if (err instanceof DriveAuthError) throw err;
    folderId = await findOrCreateHabitTrackerFolder(accessToken);
  }

  const createdId = await createHabitsFileInFolder(accessToken, folderId, payload);
  return { folderId, fileId: createdId, savedAt: nowIso };
}
