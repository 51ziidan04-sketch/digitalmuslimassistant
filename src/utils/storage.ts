import {
  DEFAULT_CHALLENGES,
  DEFAULT_MONTHLY_HABITS,
  DEFAULT_PLANNER_ITEMS,
} from '../data/islamicData';
import { DetoxChallenge, ScreenTimeEntry, UserState } from '../types';

const STORAGE_KEY = 'digital_muslim_assistant_state_v1';

export function getDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPastDateKey(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return getDateKey(d);
}

function createInitialEntries(): ScreenTimeEntry[] {
  return [
    {
      id: 'seed-1',
      date: getPastDateKey(6),
      category: 'Social Media',
      minutes: 75,
      note: 'Evening feeds & reels',
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
    {
      id: 'seed-2',
      date: getPastDateKey(6),
      category: 'Study & Productivity',
      minutes: 85,
      note: 'Assignment research',
      createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
    {
      id: 'seed-3',
      date: getPastDateKey(5),
      category: 'Video & Streaming',
      minutes: 95,
      note: 'Online lectures & videos',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      id: 'seed-4',
      date: getPastDateKey(4),
      category: 'Social Media',
      minutes: 110,
      note: 'Weekend browsing',
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
      id: 'seed-5',
      date: getPastDateKey(4),
      category: 'Messaging',
      minutes: 90,
      note: 'Group chats',
      createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    },
    {
      id: 'seed-6',
      date: getPastDateKey(3),
      category: 'Quran & Learning',
      minutes: 45,
      note: 'Tafsir study notes',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 'seed-7',
      date: getPastDateKey(3),
      category: 'Social Media',
      minutes: 55,
      note: 'Morning & evening check-in',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 'seed-8',
      date: getPastDateKey(2),
      category: 'Study & Productivity',
      minutes: 80,
      note: 'Class notes review',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 'seed-9',
      date: getPastDateKey(1),
      category: 'Social Media',
      minutes: 50,
      note: 'Short break browsing',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
      id: 'seed-10',
      date: getPastDateKey(1),
      category: 'Quran & Learning',
      minutes: 40,
      note: 'Audio lecture & Arabic',
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    },
    {
      id: 'seed-11',
      date: getDateKey(),
      category: 'Study & Productivity',
      minutes: 65,
      note: 'Focused study block',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'seed-12',
      date: getDateKey(),
      category: 'Social Media',
      minutes: 45,
      note: 'Afternoon social check',
      createdAt: new Date().toISOString(),
    },
  ];
}

export function ensureMonthlyHabits(challenges: DetoxChallenge[]): DetoxChallenge[] {
  const existingIds = new Set(challenges.map((c) => c.id));
  const missingMonthly = DEFAULT_MONTHLY_HABITS.filter((mh) => !existingIds.has(mh.id));
  return missingMonthly.length > 0 ? [...challenges, ...missingMonthly] : challenges;
}

export function ensurePlannerItems(challenges: DetoxChallenge[]): DetoxChallenge[] {
  const existingIds = new Set(challenges.map((c) => c.id));
  const missingPlanner = DEFAULT_PLANNER_ITEMS.filter((pl) => !existingIds.has(pl.id));
  return missingPlanner.length > 0 ? [...challenges, ...missingPlanner] : challenges;
}

export function getDefaultState(): UserState {
  const yesterday = getPastDateKey(1);
  const seededChallenges = DEFAULT_CHALLENGES.map((ch, idx) =>
    idx < 3 ? { ...ch, completedDates: [yesterday] } : ch
  );

  return {
    profileName: 'Zaidan',
    dailyGoalMinutes: 180,
    breakIntervalMinutes: 25,
    screenEntries: createInitialEntries(),
    challenges: [...seededChallenges, ...DEFAULT_MONTHLY_HABITS, ...DEFAULT_PLANNER_ITEMS],
    reflections: [],
    activities: [
      {
        id: 'act-1',
        title: 'Logged 65m focused study block',
        category: 'Screen Time',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: 'act-2',
        title: 'Completed 3 detox habits yesterday',
        category: 'Detox',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    darkMode: false,
  };
}

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const defaults = getDefaultState();
    const loadedChallenges =
      Array.isArray(parsed.challenges) && parsed.challenges.length > 0
        ? ensurePlannerItems(ensureMonthlyHabits(parsed.challenges))
        : defaults.challenges;
    return {
      profileName: typeof parsed.profileName === 'string' && parsed.profileName.trim() ? parsed.profileName : defaults.profileName,
      dailyGoalMinutes: typeof parsed.dailyGoalMinutes === 'number' ? parsed.dailyGoalMinutes : defaults.dailyGoalMinutes,
      breakIntervalMinutes: typeof parsed.breakIntervalMinutes === 'number' ? parsed.breakIntervalMinutes : defaults.breakIntervalMinutes,
      screenEntries: Array.isArray(parsed.screenEntries) ? parsed.screenEntries : defaults.screenEntries,
      challenges: loadedChallenges,
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : defaults.activities,
      darkMode: Boolean(parsed.darkMode),
    };
  } catch {
    return getDefaultState();
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h 00m`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}
