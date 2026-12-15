import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_CHALLENGES,
  DEFAULT_MONTHLY_HABITS,
  DEFAULT_PLANNER_ITEMS,
} from '../data/islamicData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ActivityItem,
  DetoxChallenge,
  ReflectionEntry,
  ScreenCategory,
  ScreenTimeEntry,
  UserState,
} from '../types';
import { ensureMonthlyHabits, ensurePlannerItems } from '../utils/storage';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const VALID_CATEGORIES: ScreenCategory[] = [
  'Social Media',
  'Video & Streaming',
  'Messaging',
  'Study & Productivity',
  'Quran & Learning',
];

const VALID_MOODS: ReflectionEntry['mood'][] = [
  'Grateful',
  'Focused',
  'Struggling',
  'Peaceful',
  'Motivated',
];

const VALID_ACTIVITY_CATEGORIES: ActivityItem['category'][] = [
  'Screen Time',
  'Detox',
  'Reflection',
  'AI Guidance',
  'Studio',
];

export interface LoadedCloudAccount {
  userState: UserState;
  email: string;
  photoURL: string;
}

function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  if (cleaned && VALID_ID_REGEX.test(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function clampNumber(val: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function clampString(val: string | undefined | null, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

function ensureNonEmptyString(val: string | undefined | null, fallback: string, maxLen: number): string {
  const trimmed = clampString(val, maxLen);
  return trimmed.length > 0 ? trimmed : fallback.slice(0, maxLen);
}

function ensureDateKey(val: string): string {
  if (VALID_DATE_REGEX.test(val)) return val;
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function timestampToIso(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string' && ts) {
    return ts;
  }
  return new Date().toISOString();
}

function buildScreenEntryPayload(uid: string, entry: ScreenTimeEntry) {
  const id = sanitizeId(entry.id, 'st');
  const category: ScreenCategory = VALID_CATEGORIES.includes(entry.category)
    ? entry.category
    : 'Study & Productivity';
  return {
    id,
    ownerId: uid,
    date: ensureDateKey(entry.date),
    category,
    minutes: clampNumber(entry.minutes, 1, 720, 15),
    note: clampString(entry.note, 120),
    createdAt: serverTimestamp(),
  };
}

function buildChallengePayload(uid: string, challenge: DetoxChallenge) {
  const id = sanitizeId(challenge.id, 'ch');
  const completedDates = Array.from(
    new Set(challenge.completedDates.filter((d) => VALID_DATE_REGEX.test(d)))
  ).slice(0, 366);

  return {
    id,
    ownerId: uid,
    title: ensureNonEmptyString(challenge.title, 'Digital Detox Habit', 120),
    description: clampString(challenge.description, 240),
    islamicValue: clampString(challenge.islamicValue, 80),
    durationLabel: clampString(challenge.durationLabel, 40),
    completedDates,
    isCustom: Boolean(challenge.isCustom),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

function buildReflectionPayload(uid: string, reflection: ReflectionEntry) {
  const id = sanitizeId(reflection.id, 'ref');
  const mood: ReflectionEntry['mood'] = VALID_MOODS.includes(reflection.mood)
    ? reflection.mood
    : 'Grateful';
  const base: Record<string, unknown> = {
    id,
    ownerId: uid,
    date: ensureDateKey(reflection.date),
    mood,
    note: ensureNonEmptyString(reflection.note, 'Daily Muhasabah reflection.', 1000),
    createdAt: serverTimestamp(),
  };

  if (reflection.aiInsight) {
    const insight = clampString(reflection.aiInsight.muhasabahInsight, 1000);
    const dua = clampString(reflection.aiInsight.duaOrDhikrSuggestion, 500);
    const niyyah = clampString(reflection.aiInsight.tomorrowIntention, 500);
    if (insight) base.muhasabahInsight = insight;
    if (dua) base.duaOrDhikrSuggestion = dua;
    if (niyyah) base.tomorrowIntention = niyyah;
  }

  return base;
}

function buildActivityPayload(uid: string, activity: ActivityItem) {
  const id = sanitizeId(activity.id, 'act');
  const category: ActivityItem['category'] = VALID_ACTIVITY_CATEGORIES.includes(activity.category)
    ? activity.category
    : 'Screen Time';
  return {
    id,
    ownerId: uid,
    title: ensureNonEmptyString(activity.title, 'Logged activity', 160),
    category,
    createdAt: serverTimestamp(),
  };
}

export async function initializeAndLoadCloudAccount(
  user: User,
  localFallbackState: UserState
): Promise<LoadedCloudAccount> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;

  const userDocRef = doc(db, 'users', uid);
  const privateDocRef = doc(db, 'users', uid, 'private', 'info');

  let userSnap;
  try {
    userSnap = await getDoc(userDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const email = clampString(user.email, 160);
  const photoURL = clampString(user.photoURL, 500);
  const defaultDisplayName = ensureNonEmptyString(
    user.displayName || (email ? email.split('@')[0] : '') || localFallbackState.profileName,
    'Muslim User',
    80
  );

  if (!userSnap.exists()) {
    try {
      await setDoc(userDocRef, {
        uid,
        displayName: defaultDisplayName,
        dailyGoalMinutes: clampNumber(localFallbackState.dailyGoalMinutes, 30, 480, 180),
        breakIntervalMinutes: clampNumber(localFallbackState.breakIntervalMinutes, 5, 120, 25),
        darkMode: Boolean(localFallbackState.darkMode),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }

    try {
      await setDoc(privateDocRef, {
        uid,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }

    // Seed initial habits and migrate local guest entries on first login
    const baseChallenges =
      localFallbackState.challenges.length > 0
        ? ensurePlannerItems(ensureMonthlyHabits(localFallbackState.challenges))
        : [...DEFAULT_CHALLENGES, ...DEFAULT_MONTHLY_HABITS, ...DEFAULT_PLANNER_ITEMS];
    const challengesToMigrate = baseChallenges.slice(0, 60);
    const entriesToMigrate = localFallbackState.screenEntries.slice(0, 20);
    const reflectionsToMigrate = localFallbackState.reflections.slice(0, 15);
    const activitiesToMigrate = localFallbackState.activities.slice(0, 15);

    const batch = writeBatch(db);

    for (const ch of challengesToMigrate) {
      const payload = buildChallengePayload(uid, ch);
      batch.set(doc(db, 'users', uid, 'challenges', payload.id), payload);
    }
    for (const entry of entriesToMigrate) {
      const payload = buildScreenEntryPayload(uid, entry);
      batch.set(doc(db, 'users', uid, 'screenEntries', payload.id), payload);
    }
    for (const ref of reflectionsToMigrate) {
      const payload = buildReflectionPayload(uid, ref);
      batch.set(
        doc(db, 'users', uid, 'reflections', String(payload.id)),
        payload
      );
    }
    for (const act of activitiesToMigrate) {
      const payload = buildActivityPayload(uid, act);
      batch.set(doc(db, 'users', uid, 'activities', payload.id), payload);
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}/batch-init`);
    }

    return {
      userState: {
        profileName: defaultDisplayName,
        dailyGoalMinutes: clampNumber(localFallbackState.dailyGoalMinutes, 30, 480, 180),
        breakIntervalMinutes: clampNumber(localFallbackState.breakIntervalMinutes, 5, 120, 25),
        darkMode: Boolean(localFallbackState.darkMode),
        challenges: challengesToMigrate,
        screenEntries: entriesToMigrate,
        reflections: reflectionsToMigrate,
        activities: activitiesToMigrate,
      },
      email,
      photoURL,
    };
  }

  // Existing profile: read private info and subcollections cleanly
  const profileData = userSnap.data();

  let privateSnap;
  try {
    privateSnap = await getDoc(privateDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  if (!privateSnap.exists()) {
    try {
      await setDoc(privateDocRef, {
        uid,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  } else {
    const existingPrivate = privateSnap.data();
    if (existingPrivate.email !== email || existingPrivate.photoURL !== photoURL) {
      try {
        await updateDoc(privateDocRef, {
          email,
          photoURL,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, privatePath);
      }
    }
  }

  const entriesPath = `users/${uid}/screenEntries`;
  const challengesPath = `users/${uid}/challenges`;
  const reflectionsPath = `users/${uid}/reflections`;
  const activitiesPath = `users/${uid}/activities`;

  let entriesSnap;
  try {
    entriesSnap = await getDocs(
      query(collection(db, 'users', uid, 'screenEntries'), orderBy('createdAt', 'desc'), limit(60))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, entriesPath);
  }

  let challengesSnap;
  try {
    challengesSnap = await getDocs(
      query(collection(db, 'users', uid, 'challenges'), orderBy('createdAt', 'asc'), limit(100))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, challengesPath);
  }

  let reflectionsSnap;
  try {
    reflectionsSnap = await getDocs(
      query(collection(db, 'users', uid, 'reflections'), orderBy('createdAt', 'desc'), limit(40))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, reflectionsPath);
  }

  let activitiesSnap;
  try {
    activitiesSnap = await getDocs(
      query(collection(db, 'users', uid, 'activities'), orderBy('createdAt', 'desc'), limit(20))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, activitiesPath);
  }

  const screenEntries: ScreenTimeEntry[] = entriesSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: String(data.id ?? d.id),
      date: String(data.date ?? ensureDateKey('')),
      category: VALID_CATEGORIES.includes(data.category as ScreenCategory)
        ? (data.category as ScreenCategory)
        : 'Study & Productivity',
      minutes: Number(data.minutes ?? 15),
      note: String(data.note ?? ''),
      createdAt: timestampToIso(data.createdAt),
    };
  });

  const challenges: DetoxChallenge[] = challengesSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: String(data.id ?? d.id),
      title: String(data.title ?? 'Habit'),
      description: String(data.description ?? ''),
      islamicValue: String(data.islamicValue ?? 'Amanah'),
      durationLabel: String(data.durationLabel ?? 'Daily'),
      completedDates: Array.isArray(data.completedDates)
        ? data.completedDates.map(String)
        : [],
      isCustom: Boolean(data.isCustom),
    };
  });

  const reflections: ReflectionEntry[] = reflectionsSnap.docs.map((d) => {
    const data = d.data();
    const hasExtra =
      (typeof data.muhasabahInsight === 'string' && data.muhasabahInsight.length > 0) ||
      (typeof data.duaOrDhikrSuggestion === 'string' && data.duaOrDhikrSuggestion.length > 0) ||
      (typeof data.tomorrowIntention === 'string' && data.tomorrowIntention.length > 0);
    return {
      id: String(data.id ?? d.id),
      date: String(data.date ?? ensureDateKey('')),
      mood: VALID_MOODS.includes(data.mood as ReflectionEntry['mood'])
        ? (data.mood as ReflectionEntry['mood'])
        : 'Grateful',
      note: String(data.note ?? ''),
      aiInsight: hasExtra
        ? {
            muhasabahInsight: String(data.muhasabahInsight ?? ''),
            duaOrDhikrSuggestion: String(data.duaOrDhikrSuggestion ?? ''),
            tomorrowIntention: String(data.tomorrowIntention ?? ''),
          }
        : undefined,
      createdAt: timestampToIso(data.createdAt),
    };
  });

  const activities: ActivityItem[] = activitiesSnap.docs.map((d) => {
    const data = d.data();
    return {
      id: String(data.id ?? d.id),
      title: String(data.title ?? ''),
      category: VALID_ACTIVITY_CATEGORIES.includes(data.category as ActivityItem['category'])
        ? (data.category as ActivityItem['category'])
        : 'Screen Time',
      timestamp: timestampToIso(data.createdAt),
    };
  });

  return {
    userState: {
      profileName: ensureNonEmptyString(
        typeof profileData.displayName === 'string' ? profileData.displayName : defaultDisplayName,
        'Muslim User',
        80
      ),
      dailyGoalMinutes: clampNumber(
        Number(profileData.dailyGoalMinutes ?? 180),
        30,
        480,
        180
      ),
      breakIntervalMinutes: clampNumber(
        Number(profileData.breakIntervalMinutes ?? 25),
        5,
        120,
        25
      ),
      darkMode: Boolean(profileData.darkMode),
      screenEntries,
      challenges: ensurePlannerItems(
        ensureMonthlyHabits(challenges.length > 0 ? challenges : DEFAULT_CHALLENGES)
      ),
      reflections,
      activities,
    },
    email: email || String(privateSnap.data()?.email ?? ''),
    photoURL: photoURL || String(privateSnap.data()?.photoURL ?? ''),
  };
}

export async function syncUserPreferences(
  uid: string,
  patch: Partial<{
    displayName: string;
    dailyGoalMinutes: number;
    breakIntervalMinutes: number;
    darkMode: boolean;
  }>
): Promise<void> {
  const path = `users/${uid}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof patch.displayName === 'string') {
    payload.displayName = ensureNonEmptyString(patch.displayName, 'Muslim User', 80);
  }
  if (typeof patch.dailyGoalMinutes === 'number') {
    payload.dailyGoalMinutes = clampNumber(patch.dailyGoalMinutes, 30, 480, 180);
  }
  if (typeof patch.breakIntervalMinutes === 'number') {
    payload.breakIntervalMinutes = clampNumber(patch.breakIntervalMinutes, 5, 120, 25);
  }
  if (typeof patch.darkMode === 'boolean') {
    payload.darkMode = patch.darkMode;
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncCreateScreenEntry(
  uid: string,
  entry: ScreenTimeEntry
): Promise<void> {
  const payload = buildScreenEntryPayload(uid, entry);
  const path = `users/${uid}/screenEntries/${payload.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'screenEntries', payload.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncDeleteScreenEntry(uid: string, entryId: string): Promise<void> {
  const safeId = sanitizeId(entryId, 'st');
  const path = `users/${uid}/screenEntries/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'screenEntries', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncCreateChallenge(
  uid: string,
  challenge: DetoxChallenge
): Promise<void> {
  const payload = buildChallengePayload(uid, challenge);
  const path = `users/${uid}/challenges/${payload.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'challenges', payload.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncUpdateChallengeDates(
  uid: string,
  challengeId: string,
  completedDates: string[]
): Promise<void> {
  const safeId = sanitizeId(challengeId, 'ch');
  const path = `users/${uid}/challenges/${safeId}`;
  const validDates = Array.from(
    new Set(completedDates.filter((d) => VALID_DATE_REGEX.test(d)))
  ).slice(-360);
  try {
    await updateDoc(doc(db, 'users', uid, 'challenges', safeId), {
      completedDates: validDates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function syncUpsertChallengeDates(
  uid: string,
  challenge: DetoxChallenge,
  completedDates: string[]
): Promise<void> {
  const safeId = sanitizeId(challenge.id, 'mh');
  const path = `users/${uid}/challenges/${safeId}`;
  const ref = doc(db, 'users', uid, 'challenges', safeId);
  const validDates = Array.from(
    new Set(completedDates.filter((d) => VALID_DATE_REGEX.test(d)))
  ).slice(-360);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!snap.exists()) {
    const payload = buildChallengePayload(uid, { ...challenge, completedDates: validDates });
    try {
      await setDoc(ref, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  } else {
    try {
      await updateDoc(ref, {
        completedDates: validDates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }
}

export async function syncDeleteChallenge(uid: string, challengeId: string): Promise<void> {
  const safeId = sanitizeId(challengeId, 'ch');
  const path = `users/${uid}/challenges/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'challenges', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncCreateReflection(
  uid: string,
  reflection: ReflectionEntry
): Promise<void> {
  const payload = buildReflectionPayload(uid, reflection);
  const safeId = String(payload.id);
  const path = `users/${uid}/reflections/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'reflections', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncDeleteReflection(uid: string, reflectionId: string): Promise<void> {
  const safeId = sanitizeId(reflectionId, 'ref');
  const path = `users/${uid}/reflections/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reflections', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncCreateActivity(
  uid: string,
  activity: ActivityItem
): Promise<void> {
  const payload = buildActivityPayload(uid, activity);
  const path = `users/${uid}/activities/${payload.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'activities', payload.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
