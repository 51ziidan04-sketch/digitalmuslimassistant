export type NavTab =
  | 'dashboard'
  | 'screentime'
  | 'habitjournal'
  | 'detox'
  | 'planner'
  | 'dalil'
  | 'advisor'
  | 'studio';

export type PlannerCategory = 'Wajib' | 'Sunnah' | 'Other Activity';

export type ScreenCategory =
  | 'Social Media'
  | 'Video & Streaming'
  | 'Messaging'
  | 'Study & Productivity'
  | 'Quran & Learning';

export interface ScreenTimeEntry {
  id: string;
  date: string; // YYYY-MM-DD
  category: ScreenCategory;
  minutes: number;
  note: string;
  createdAt: string;
}

export interface DetoxChallenge {
  id: string;
  title: string;
  description: string;
  islamicValue: string;
  durationLabel: string;
  completedDates: string[]; // YYYY-MM-DD[]
  isCustom?: boolean;
}

export interface ReflectionEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 'Grateful' | 'Focused' | 'Struggling' | 'Peaceful' | 'Motivated';
  note: string;
  aiInsight?: {
    muhasabahInsight: string;
    duaOrDhikrSuggestion: string;
    tomorrowIntention: string;
  };
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: 'Screen Time' | 'Detox' | 'Reflection' | 'AI Guidance' | 'Studio';
  timestamp: string;
}

export interface IslamicReminder {
  id: string;
  text: string;
  source: string;
  theme: string;
  reflectionTip: string;
}

export interface UserState {
  profileName: string;
  dailyGoalMinutes: number;
  breakIntervalMinutes: number;
  screenEntries: ScreenTimeEntry[];
  challenges: DetoxChallenge[];
  reflections: ReflectionEntry[];
  activities: ActivityItem[];
  darkMode: boolean;
}
