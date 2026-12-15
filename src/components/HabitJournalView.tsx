import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Loader2,
  NotebookPen,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { DEFAULT_MONTHLY_HABITS } from '../data/islamicData';
import { DriveSyncStatus } from '../services/googleDriveSync';
import { DetoxChallenge, ReflectionEntry, UserState } from '../types';
import { formatMinutes, getDateKey } from '../utils/storage';
import { GoogleSignInButton } from './GoogleSignInButton';
import { HabitPieChart } from './HabitPieChart';

interface HabitJournalViewProps {
  state: UserState;
  onToggleMonthlyHabitDate: (habitId: string, dateKey: string) => void;
  onSyncScreenTimeToHabits: (dateKey: string, habitIdsToMark: string[]) => void;
  onAddCustomMonthlyHabit: (title: string, description: string) => void;
  onDeleteMonthlyHabit: (habitId: string) => void;
  onSaveJournalEntry: (entry: Omit<ReflectionEntry, 'id' | 'createdAt'>) => void;
  onDeleteJournalEntry: (reflectionId: string) => void;
  driveStatus: DriveSyncStatus;
  driveLastSavedAt: string | null;
  driveError: string | null;
  driveBusy: boolean;
  onConnectDrive: () => void;
  onSaveToDriveNow: () => void;
  onReloadFromDrive: () => void;
}

const THIRTY_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, (m || 1) - 1, 1);
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const JOURNAL_MOODS: ReflectionEntry['mood'][] = [
  'Grateful',
  'Focused',
  'Peaceful',
  'Motivated',
  'Struggling',
];

export const HabitJournalView: React.FC<HabitJournalViewProps> = ({
  state,
  onToggleMonthlyHabitDate,
  onSyncScreenTimeToHabits,
  onAddCustomMonthlyHabit,
  onDeleteMonthlyHabit,
  onSaveJournalEntry,
  onDeleteJournalEntry,
  driveStatus,
  driveLastSavedAt,
  driveError,
  driveBusy,
  onConnectDrive,
  onSaveToDriveNow,
  onReloadFromDrive,
}) => {
  const today = getDateKey();
  const currentMonthKey = getCurrentMonthKey();
  const todayDayOfMonth = Math.min(30, new Date().getDate());

  // 30-Day Monthly Habit Tracker & Daily Journal state
  const [activeTrackerTab, setActiveTrackerTab] = useState<'habits' | 'journal'>('habits');
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);
  const [showAddHabitForm, setShowAddHabitForm] = useState(false);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitDesc, setNewHabitDesc] = useState('');

  // Daily Journal composer & filters
  const [journalDate, setJournalDate] = useState<string>(today);
  const [journalMood, setJournalMood] = useState<ReflectionEntry['mood']>('Grateful');
  const [journalNote, setJournalNote] = useState('');
  const [journalGratitude, setJournalGratitude] = useState('');
  const [journalIntention, setJournalIntention] = useState('');
  const [journalSavedNotice, setJournalSavedNotice] = useState(false);
  const [journalSearch, setJournalSearch] = useState('');
  const [journalMoodFilter, setJournalMoodFilter] = useState<ReflectionEntry['mood'] | 'All'>('All');
  const [journalScope, setJournalScope] = useState<'month' | 'all'>('month');

  // Automatically roll forward if the user keeps the tab open across midnight into a new month
  useEffect(() => {
    setSelectedMonth((prev) => (prev === currentMonthKey ? prev : currentMonthKey));
  }, [currentMonthKey]);

  const todayMinutes = useMemo(
    () =>
      state.screenEntries
        .filter((e) => e.date === today)
        .reduce((sum, e) => sum + e.minutes, 0),
    [state.screenEntries, today]
  );

  const isOverGoal = todayMinutes > state.dailyGoalMinutes;

  // Screen Time Adaptation Metrics for Habit Tracker
  const screenTimeAlignment = useMemo(() => {
    let quranMins = 0;
    let studyMins = 0;
    let leisureMins = 0;

    const byDateCategory = new Map<string, { quran: number; study: number; positiveBalance: boolean }>();
    const dayTotals = new Map<string, { prod: number; leisure: number; total: number }>();

    for (const entry of state.screenEntries) {
      const bucket = dayTotals.get(entry.date) ?? { prod: 0, leisure: 0, total: 0 };
      bucket.total += entry.minutes;
      if (entry.category === 'Quran & Learning' || entry.category === 'Study & Productivity') {
        bucket.prod += entry.minutes;
      } else {
        bucket.leisure += entry.minutes;
      }
      dayTotals.set(entry.date, bucket);

      if (entry.date === today) {
        if (entry.category === 'Quran & Learning') quranMins += entry.minutes;
        else if (entry.category === 'Study & Productivity') studyMins += entry.minutes;
        else leisureMins += entry.minutes;
      }
    }

    for (const entry of state.screenEntries) {
      const prev = byDateCategory.get(entry.date) ?? {
        quran: 0,
        study: 0,
        positiveBalance: false,
      };
      if (entry.category === 'Quran & Learning') prev.quran += entry.minutes;
      if (entry.category === 'Study & Productivity') prev.study += entry.minutes;
      const totals = dayTotals.get(entry.date);
      if (totals) {
        prev.positiveBalance =
          totals.prod >= totals.leisure && totals.total <= state.dailyGoalMinutes;
      }
      byDateCategory.set(entry.date, prev);
    }

    const suggestedHabitIdsToday: string[] = [];
    if (quranMins > 0) suggestedHabitIdsToday.push('mh-quran');
    if (studyMins > 0) suggestedHabitIdsToday.push('mh-study');
    if (quranMins + studyMins >= leisureMins && todayMinutes > 0 && !isOverGoal) {
      suggestedHabitIdsToday.push('mh-positive');
    }

    return {
      quranMins,
      studyMins,
      leisureMins,
      byDateCategory,
      suggestedHabitIdsToday,
    };
  }, [state.screenEntries, state.dailyGoalMinutes, today, todayMinutes, isOverGoal]);

  // Monthly habits list (5 core habits + custom "Other" habits)
  const monthlyHabits = useMemo<DetoxChallenge[]>(() => {
    const existingMh = state.challenges.filter((ch) => ch.id.startsWith('mh-'));
    const map = new Map(existingMh.map((ch) => [ch.id, ch]));
    const orderedDefaults = DEFAULT_MONTHLY_HABITS.map((def) => map.get(def.id) ?? def);
    const customMonthly = existingMh.filter((ch) => ch.id.startsWith('mh-custom-'));
    return [...orderedDefaults, ...customMonthly];
  }, [state.challenges]);

  const monthStats = useMemo(() => {
    const totalPossible = monthlyHabits.length * 30;
    let totalCompleted = 0;
    const perHabitCounts = new Map<string, number>();

    for (const habit of monthlyHabits) {
      const count = THIRTY_DAYS.filter((dayNum) => {
        const key = `${selectedMonth}-${String(dayNum).padStart(2, '0')}`;
        return habit.completedDates.includes(key);
      }).length;
      perHabitCounts.set(habit.id, count);
      totalCompleted += count;
    }

    const overallPct =
      totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

    return { totalCompleted, totalPossible, overallPct, perHabitCounts };
  }, [monthlyHabits, selectedMonth]);

  const journalDayContext = useMemo(() => {
    const entries = state.screenEntries.filter((e) => e.date === journalDate);
    const totalMinutes = entries.reduce((sum, e) => sum + e.minutes, 0);
    const completedHabits = monthlyHabits.filter((h) =>
      h.completedDates.includes(journalDate)
    ).length;
    return { totalMinutes, completedHabits, totalHabits: monthlyHabits.length };
  }, [state.screenEntries, monthlyHabits, journalDate]);

  const journalMonthCount = useMemo(
    () => state.reflections.filter((r) => r.date.startsWith(selectedMonth)).length,
    [state.reflections, selectedMonth]
  );

  const filteredJournalEntries = useMemo(() => {
    const q = journalSearch.trim().toLowerCase();
    return state.reflections
      .filter((r) => (journalScope === 'month' ? r.date.startsWith(selectedMonth) : true))
      .filter((r) => (journalMoodFilter === 'All' ? true : r.mood === journalMoodFilter))
      .filter((r) => {
        if (!q) return true;
        return (
          r.note.toLowerCase().includes(q) ||
          r.mood.toLowerCase().includes(q) ||
          r.date.includes(q) ||
          (r.aiInsight?.duaOrDhikrSuggestion ?? '').toLowerCase().includes(q) ||
          (r.aiInsight?.tomorrowIntention ?? '').toLowerCase().includes(q)
        );
      })
      .slice()
      .sort((a, b) =>
        a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)
      );
  }, [state.reflections, journalScope, selectedMonth, journalMoodFilter, journalSearch]);

  const handleCreateCustomMonthlyHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    onAddCustomMonthlyHabit(
      newHabitTitle.trim(),
      newHabitDesc.trim() || 'Personal 30-day Screen Time balance habit.'
    );
    setNewHabitTitle('');
    setNewHabitDesc('');
    setShowAddHabitForm(false);
  };

  const handleSubmitJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalNote.trim()) return;
    const dua = journalGratitude.trim();
    const intention = journalIntention.trim();
    onSaveJournalEntry({
      date: journalDate || today,
      mood: journalMood,
      note: journalNote.trim(),
      aiInsight:
        dua || intention
          ? {
              muhasabahInsight: '',
              duaOrDhikrSuggestion: dua,
              tomorrowIntention: intention,
            }
          : undefined,
    });
    setJournalNote('');
    setJournalGratitude('');
    setJournalIntention('');
    const entryMonth = (journalDate || today).slice(0, 7);
    if (entryMonth && entryMonth !== selectedMonth) {
      setSelectedMonth(entryMonth);
    }
    setJournalSavedNotice(true);
    window.setTimeout(() => setJournalSavedNotice(false), 3000);
  };

  const getHabitScreenHint = (habitId: string): string | null => {
    if (habitId === 'mh-quran') {
      return screenTimeAlignment.quranMins > 0
        ? `${formatMinutes(screenTimeAlignment.quranMins)} Quran & Learning today`
        : 'Adapts to Quran & Learning logs';
    }
    if (habitId === 'mh-study') {
      return screenTimeAlignment.studyMins > 0
        ? `${formatMinutes(screenTimeAlignment.studyMins)} Study logged today`
        : 'Adapts to Study & Productivity logs';
    }
    if (habitId === 'mh-physic') {
      return 'Offline physical movement away from screens';
    }
    if (habitId === 'mh-positive') {
      return todayMinutes === 0
        ? 'Adapts to positive vs social screen balance'
        : isOverGoal
          ? 'Limit exceeded today · reduce leisure feeds'
          : 'Balanced within your daily screen goal';
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0891B2] dark:text-[#38BDF8]">
            <NotebookPen className="w-4 h-4 shrink-0" />
            <span>Monthly Consistency &amp; Muhasabah</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {monthStats.totalCompleted}/{monthStats.totalPossible} ({monthStats.overallPct}%)
            </span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            30-Day Habit Tracker &amp; Daily Journal
          </h1>
          <p className="text-sm text-[#0F2537]/75 dark:text-[#F0F9FF]/75 leading-relaxed">
            Build steady monthly habits across Quran reading, study, physical activity, and positive
            content, and capture daily Muhasabah reflections synced across your devices and Google Drive.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] px-4 py-3">
            <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60">Active Habits</p>
            <p className="text-lg font-semibold font-mono tabular-nums text-[#0B3B66] dark:text-[#38BDF8]">
              {monthlyHabits.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] px-4 py-3">
            <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60">Journal Entries</p>
            <p className="text-lg font-semibold font-mono tabular-nums text-[#0891B2] dark:text-[#22D3EE]">
              {state.reflections.length}
            </p>
          </div>
        </div>
      </section>

      {/* Daily Habit Tracker & Daily Journal Menu */}
      <section className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-5">
        {/* Sub-Tab Bar inside Daily Habit Tracker Menu */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0B3B66]/10 dark:border-white/10">
          <div
            role="tablist"
            aria-label="Daily Habit Tracker views"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B3B66]/8 dark:bg-white/8"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTrackerTab === 'habits'}
              onClick={() => setActiveTrackerTab('habits')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTrackerTab === 'habits'
                  ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                  : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>30-Day Habit Tracker</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTrackerTab === 'journal'}
              onClick={() => setActiveTrackerTab('journal')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTrackerTab === 'journal'
                  ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                  : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Daily Journal</span>
              <span className="font-mono tabular-nums opacity-75">
                ({state.reflections.length})
              </span>
            </button>
          </div>

          {/* Month Switcher + Contextual Action */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 bg-white/80 dark:bg-[#081421] p-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                className="p-1.5 rounded-lg text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:bg-[#0B3B66]/8 dark:hover:bg-white/10 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-xs font-semibold text-[#0B3B66] dark:text-[#38BDF8] whitespace-nowrap">
                {formatMonthLabel(selectedMonth)}
              </span>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                className="p-1.5 rounded-lg text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:bg-[#0B3B66]/8 dark:hover:bg-white/10 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {selectedMonth !== currentMonthKey && (
              <button
                type="button"
                onClick={() => setSelectedMonth(currentMonthKey)}
                className="px-3 py-2 rounded-xl border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 text-xs font-medium text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 cursor-pointer whitespace-nowrap shrink-0"
              >
                Current Month
              </button>
            )}

            {activeTrackerTab === 'habits' && (
              <button
                type="button"
                onClick={() => setShowAddHabitForm((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 text-xs font-medium text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Other Habit
              </button>
            )}
          </div>
        </div>

        {/* Google Drive Habit Sync Status Bar */}
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {driveStatus === 'saving' || driveStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] animate-spin shrink-0" />
            ) : driveStatus === 'saved' ? (
              <CheckCircle2 className="w-4 h-4 text-[#0891B2] dark:text-[#22D3EE] shrink-0" />
            ) : driveStatus === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            ) : (
              <HardDrive className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-semibold text-[#0F2537] dark:text-white">
                  {driveStatus === 'saving'
                    ? 'Saving...'
                    : driveStatus === 'loading'
                      ? 'Loading from Drive...'
                      : driveStatus === 'saved'
                        ? 'Saved to Drive'
                        : driveStatus === 'needs_confirm'
                          ? 'Google Drive Ready'
                          : driveStatus === 'needs_reconnect'
                            ? 'Reconnect Google Drive'
                            : driveStatus === 'error'
                              ? 'Google Drive Sync Issue'
                              : 'Google Drive Sync'}
                </span>
                <span aria-hidden="true" className="text-[#0F2537]/35 dark:text-white/25">
                  ·
                </span>
                <span className="text-[#0F2537]/70 dark:text-[#F0F9FF]/70 truncate">
                  {driveStatus === 'error' && driveError
                    ? driveError
                    : driveStatus === 'saved' && driveLastSavedAt
                      ? `HabitTracker/habits-data.json · Updated ${driveLastSavedAt}`
                      : driveStatus === 'disconnected'
                        ? 'Sign in with Google to save habits to HabitTracker/habits-data.json'
                        : driveStatus === 'needs_reconnect'
                          ? 'Authorize Drive access to auto-load and save HabitTracker/habits-data.json'
                          : driveStatus === 'needs_confirm'
                            ? 'Confirm to save and auto-sync HabitTracker/habits-data.json'
                            : 'HabitTracker/habits-data.json'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {driveStatus === 'disconnected' && (
              <GoogleSignInButton
                label="Sign in with Google"
                busy={driveBusy}
                compact
                onClick={onConnectDrive}
              />
            )}

            {driveStatus === 'needs_reconnect' && (
              <GoogleSignInButton
                label="Connect Google Drive"
                busy={driveBusy}
                compact
                onClick={onConnectDrive}
              />
            )}

            {driveStatus === 'needs_confirm' && (
              <button
                type="button"
                disabled={driveBusy}
                onClick={onSaveToDriveNow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <HardDrive className="w-3.5 h-3.5" />
                Save to Drive
              </button>
            )}

            {(driveStatus === 'saved' || driveStatus === 'error') && (
              <>
                <button
                  type="button"
                  disabled={driveBusy}
                  onClick={onReloadFromDrive}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0B3B66]/18 dark:border-white/15 text-xs font-medium text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Load from Drive
                </button>
                <button
                  type="button"
                  disabled={driveBusy}
                  onClick={onSaveToDriveNow}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0891B2] hover:bg-[#0B3B66] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-45 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  Save Now
                </button>
              </>
            )}
          </div>
        </div>

        {activeTrackerTab === 'habits' ? (
          <>
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0891B2] dark:text-[#38BDF8] mb-1">
                <span>30-Day Monthly Cycle</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {monthStats.totalCompleted}/{monthStats.totalPossible} ({monthStats.overallPct}%)
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-semibold text-[#0F2537] dark:text-white">
                30-Day Habit Tracker
              </h2>
              <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
                Reading Quran, Study, Physical Activity, Positive Content &amp; Other · Refreshes
                automatically each month
              </p>
            </div>

            {/* Screen Time Adaptation Bar */}
            <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#0F2537]/80 dark:text-[#F0F9FF]/80">
                <span>
                  <strong className="text-[#0B3B66] dark:text-[#38BDF8]">
                    Screen Time Adaptation:
                  </strong>{' '}
                  Quran &amp; Learning{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatMinutes(screenTimeAlignment.quranMins)}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[#0F2537]/30 dark:text-white/25">
                  ·
                </span>
                <span>
                  Study{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatMinutes(screenTimeAlignment.studyMins)}
                  </span>
                </span>
                <span aria-hidden="true" className="text-[#0F2537]/30 dark:text-white/25">
                  ·
                </span>
                <span>
                  Social &amp; Media{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatMinutes(screenTimeAlignment.leisureMins)}
                  </span>
                </span>
              </div>

              <button
                type="button"
                disabled={screenTimeAlignment.suggestedHabitIdsToday.length === 0}
                onClick={() => {
                  setSelectedMonth(currentMonthKey);
                  const syncDateKey = `${currentMonthKey}-${String(todayDayOfMonth).padStart(2, '0')}`;
                  onSyncScreenTimeToHabits(syncDateKey, screenTimeAlignment.suggestedHabitIdsToday);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0891B2] hover:bg-[#0B3B66] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-45 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Sync Today&apos;s Logs
              </button>
            </div>

            {/* Custom Other Habit Form */}
            {showAddHabitForm && (
              <form
                onSubmit={handleCreateCustomMonthlyHabit}
                className="rounded-xl border border-[#0B3B66]/12 dark:border-white/10 p-4 space-y-3 bg-white/70 dark:bg-[#081421]/70"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={newHabitTitle}
                    onChange={(e) => setNewHabitTitle(e.target.value)}
                    placeholder="Habit title (e.g., Evening Walk, Tafsir Notes)"
                    className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                  />
                  <input
                    type="text"
                    maxLength={140}
                    value={newHabitDesc}
                    onChange={(e) => setNewHabitDesc(e.target.value)}
                    placeholder="Short note (optional)"
                    className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddHabitForm(false)}
                    className="px-3 py-1.5 text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-[#0B3B66] dark:bg-[#0284C7] text-white text-xs font-medium cursor-pointer"
                  >
                    Save Habit
                  </button>
                </div>
              </form>
            )}

            {/* Percentage Pie Chart Breakdown */}
            <HabitPieChart
              habits={monthlyHabits}
              perHabitCounts={monthStats.perHabitCounts}
              totalCompleted={monthStats.totalCompleted}
              totalPossible={monthStats.totalPossible}
              overallPct={monthStats.overallPct}
              monthLabel={formatMonthLabel(selectedMonth)}
            />

            {/* 30-Day Grid */}
            <div className="overflow-x-auto pb-1">
              <table className="w-full border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-[#0B3B66]/12 dark:border-white/10">
                    <th className="py-2 pr-3 text-left text-xs font-semibold text-[#0F2537]/75 dark:text-[#F0F9FF]/75 w-52">
                      Habit · 30 Days
                    </th>
                    {THIRTY_DAYS.map((dayNum) => {
                      const isTodayCol =
                        selectedMonth === currentMonthKey && dayNum === todayDayOfMonth;
                      return (
                        <th
                          key={dayNum}
                          className={`py-2 px-0.5 text-center font-mono tabular-nums text-[10px] font-medium ${
                            isTodayCol
                              ? 'text-[#0891B2] dark:text-[#22D3EE] font-bold'
                              : 'text-[#0F2537]/55 dark:text-[#F0F9FF]/55'
                          }`}
                        >
                          {String(dayNum).padStart(2, '0')}
                        </th>
                      );
                    })}
                    <th className="py-2 pl-3 text-right text-xs font-semibold text-[#0F2537]/75 dark:text-[#F0F9FF]/75 whitespace-nowrap">
                      Score
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B3B66]/8 dark:divide-white/8">
                  {monthlyHabits.map((habit) => {
                    const count = monthStats.perHabitCounts.get(habit.id) ?? 0;
                    const hint = getHabitScreenHint(habit.id);
                    return (
                      <tr key={habit.id} className="group">
                        <td className="py-3 pr-3 align-middle">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#0F2537] dark:text-white truncate">
                                {habit.title}
                              </p>
                              <p className="text-[11px] text-[#0F2537]/60 dark:text-[#F0F9FF]/60 truncate">
                                {hint ?? habit.description}
                              </p>
                            </div>
                            {habit.isCustom && (
                              <button
                                type="button"
                                onClick={() => onDeleteMonthlyHabit(habit.id)}
                                aria-label={`Remove ${habit.title}`}
                                className="p-1 text-[#0F2537]/40 hover:text-red-600 dark:hover:text-red-400 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>

                        {THIRTY_DAYS.map((dayNum) => {
                          const dateKey = `${selectedMonth}-${String(dayNum).padStart(2, '0')}`;
                          const checked = habit.completedDates.includes(dateKey);
                          const isTodayCell =
                            selectedMonth === currentMonthKey && dayNum === todayDayOfMonth;
                          const dayAlignment = screenTimeAlignment.byDateCategory.get(dateKey);
                          const hasLoggedMatch =
                            (habit.id === 'mh-quran' && (dayAlignment?.quran ?? 0) > 0) ||
                            (habit.id === 'mh-study' && (dayAlignment?.study ?? 0) > 0) ||
                            (habit.id === 'mh-positive' && Boolean(dayAlignment?.positiveBalance));

                          return (
                            <td key={dayNum} className="py-2 px-0.5 text-center align-middle">
                              <button
                                type="button"
                                onClick={() => onToggleMonthlyHabitDate(habit.id, dateKey)}
                                title={`${habit.title} · ${dateKey}${hasLoggedMatch ? ' (Screen Time logged)' : ''}`}
                                aria-label={`${habit.title} day ${dayNum} (${checked ? 'completed' : 'not completed'})`}
                                aria-pressed={checked}
                                className={`w-6 h-6 rounded-md inline-flex items-center justify-center transition-colors cursor-pointer ${
                                  checked
                                    ? 'bg-[#0891B2] dark:bg-[#0284C7] text-white'
                                    : hasLoggedMatch
                                      ? 'bg-[#22D3EE]/20 dark:bg-[#38BDF8]/20 border border-[#0891B2]/50 text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0891B2]/30'
                                      : isTodayCell
                                        ? 'border-2 border-[#0891B2] dark:border-[#38BDF8] bg-white dark:bg-[#081421] hover:bg-[#0891B2]/15'
                                        : 'border border-[#0B3B66]/18 dark:border-white/15 bg-white/70 dark:bg-[#081421]/70 hover:border-[#0891B2]'
                                }`}
                              >
                                {checked && <Check className="w-3.5 h-3.5" />}
                              </button>
                            </td>
                          );
                        })}

                        <td className="py-3 pl-3 text-right align-middle font-mono tabular-nums text-xs font-semibold text-[#0B3B66] dark:text-[#38BDF8] whitespace-nowrap">
                          {count}/30
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          /* Daily Journal Tab */
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0891B2] dark:text-[#38BDF8] mb-1">
                <span>Daily Journal</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {journalMonthCount} in {formatMonthLabel(selectedMonth)}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-semibold text-[#0F2537] dark:text-white">
                Daily Reflection &amp; Habit Journal
              </h2>
              <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
                Record your daily thoughts, gratitude, and tomorrow&apos;s intention alongside your
                habits and screen time balance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
              {/* Journal Composer */}
              <form onSubmit={handleSubmitJournal} className="lg:col-span-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="journal-date-input"
                      className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
                    >
                      Journal Date
                    </label>
                    <input
                      id="journal-date-input"
                      type="date"
                      value={journalDate}
                      max={today}
                      onChange={(e) => setJournalDate(e.target.value)}
                      className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs font-mono text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                    />
                  </div>
                  <div className="flex flex-col justify-end">
                    <div className="rounded-xl border border-[#0B3B66]/10 dark:border-white/10 bg-[#F5FAFD] dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537]/80 dark:text-[#F0F9FF]/80 flex items-center justify-between gap-2">
                      <span>Day Snapshot</span>
                      <span className="font-mono tabular-nums font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                        {formatMinutes(journalDayContext.totalMinutes)} ·{' '}
                        {journalDayContext.completedHabits}/{journalDayContext.totalHabits}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Habits Check-in for Journal Date */}
                <div>
                  <p className="text-xs font-medium text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-1.5">
                    Habits for {journalDate}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {monthlyHabits.map((habit) => {
                      const done = habit.completedDates.includes(journalDate);
                      return (
                        <button
                          key={habit.id}
                          type="button"
                          onClick={() => onToggleMonthlyHabitDate(habit.id, journalDate)}
                          aria-pressed={done}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            done
                              ? 'bg-[#0891B2] dark:bg-[#0284C7] text-white'
                              : 'border border-[#0B3B66]/15 dark:border-white/15 text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:border-[#0891B2]'
                          }`}
                        >
                          {done && <Check className="w-3 h-3" />}
                          <span>{habit.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Heart & Focus State */}
                <div>
                  <p className="text-xs font-medium text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-1.5">
                    Mood &amp; Heart State
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {JOURNAL_MOODS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setJournalMood(m)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          journalMood === m
                            ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
                            : 'bg-[#0B3B66]/8 dark:bg-white/8 text-[#0F2537]/80 dark:text-[#F0F9FF]/80 hover:bg-[#0B3B66]/15'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Main Journal Note */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="daily-journal-note"
                      className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75"
                    >
                      Journal Entry
                    </label>
                    <span className="text-[11px] font-mono tabular-nums text-[#0F2537]/50 dark:text-[#F0F9FF]/50">
                      {journalNote.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="daily-journal-note"
                    required
                    rows={4}
                    maxLength={1000}
                    value={journalNote}
                    onChange={(e) => setJournalNote(e.target.value)}
                    placeholder="Write about your day, Quran reading, study focus, physical exercise, or what helped you avoid distractions..."
                    className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] p-3 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="journal-gratitude"
                      className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
                    >
                      Gratitude / Dua (optional)
                    </label>
                    <input
                      id="journal-gratitude"
                      type="text"
                      maxLength={500}
                      value={journalGratitude}
                      onChange={(e) => setJournalGratitude(e.target.value)}
                      placeholder="Alhamdulillah for..."
                      className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="journal-intention"
                      className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
                    >
                      Tomorrow&apos;s Intention (optional)
                    </label>
                    <input
                      id="journal-intention"
                      type="text"
                      maxLength={500}
                      value={journalIntention}
                      onChange={(e) => setJournalIntention(e.target.value)}
                      placeholder="Tomorrow I intend to..."
                      className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={!journalNote.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-45 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Save Journal Entry
                  </button>
                  {journalSavedNotice && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
                      <CheckCircle2 className="w-4 h-4" />
                      Saved to Daily Journal
                    </span>
                  )}
                </div>
              </form>

              {/* Journal History */}
              <div className="lg:col-span-7 lg:border-l lg:border-[#0B3B66]/10 dark:lg:border-white/10 lg:pl-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B3B66]/8 dark:bg-white/8">
                    <button
                      type="button"
                      onClick={() => setJournalScope('month')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        journalScope === 'month'
                          ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                          : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70'
                      }`}
                    >
                      {formatMonthLabel(selectedMonth)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setJournalScope('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        journalScope === 'all'
                          ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                          : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70'
                      }`}
                    >
                      All Entries
                    </button>
                  </div>

                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="w-3.5 h-3.5 text-[#0F2537]/45 dark:text-[#F0F9FF]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={journalSearch}
                      onChange={(e) => setJournalSearch(e.target.value)}
                      placeholder="Search journal..."
                      aria-label="Search daily journal entries"
                      className="w-full rounded-xl border border-[#0B3B66]/18 dark:border-white/15 bg-white dark:bg-[#081421] pl-8 pr-3 py-1.5 text-xs text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                    />
                  </div>
                </div>

                {/* Mood Filter Bar */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['All', ...JOURNAL_MOODS] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setJournalMoodFilter(m)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        journalMoodFilter === m
                          ? 'bg-[#0891B2] dark:bg-[#0284C7] text-white'
                          : 'text-[#0F2537]/65 dark:text-[#F0F9FF]/65 hover:bg-[#0B3B66]/8 dark:hover:bg-white/8'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {filteredJournalEntries.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border-t border-[#0B3B66]/10 dark:border-white/10">
                    <p className="text-sm font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75">
                      No journal entries found
                      {journalScope === 'month'
                        ? ` for ${formatMonthLabel(selectedMonth)}`
                        : ''}
                      .
                    </p>
                    <p className="text-xs text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                      Write your first reflection on the left to build a daily habit journal.
                    </p>
                    {(journalScope === 'month' ||
                      journalMoodFilter !== 'All' ||
                      journalSearch.trim() !== '') && (
                      <button
                        type="button"
                        onClick={() => {
                          setJournalScope('all');
                          setJournalMoodFilter('All');
                          setJournalSearch('');
                        }}
                        className="mt-2 inline-flex items-center px-3 py-1.5 rounded-lg border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 text-xs font-medium text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 cursor-pointer"
                      >
                        Show All Entries
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-[#0B3B66]/10 dark:divide-white/10 max-h-[460px] overflow-y-auto pr-1">
                    {filteredJournalEntries.map((entry) => {
                      const entryHabitsDone = monthlyHabits.filter((h) =>
                        h.completedDates.includes(entry.date)
                      ).length;
                      return (
                        <article key={entry.id} className="py-3.5 first:pt-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65">
                              <span className="font-mono tabular-nums font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                                {entry.date}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#0891B2] dark:text-[#22D3EE]">
                                {entry.mood}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {entryHabitsDone}/{monthlyHabits.length} habits
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteJournalEntry(entry.id)}
                              aria-label={`Delete journal entry from ${entry.date}`}
                              className="p-1.5 rounded-lg text-[#0F2537]/45 dark:text-[#F0F9FF]/45 hover:text-red-600 dark:hover:text-red-400 cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <p className="text-sm text-[#0F2537] dark:text-[#F0F9FF] leading-relaxed whitespace-pre-line">
                            {entry.note}
                          </p>

                          {(entry.aiInsight?.duaOrDhikrSuggestion ||
                            entry.aiInsight?.tomorrowIntention ||
                            entry.aiInsight?.muhasabahInsight) && (
                            <div className="space-y-1 text-xs text-[#0F2537]/75 dark:text-[#F0F9FF]/75 pt-1">
                              {entry.aiInsight.duaOrDhikrSuggestion && (
                                <p>
                                  <span className="font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                                    Gratitude / Dua:
                                  </span>{' '}
                                  {entry.aiInsight.duaOrDhikrSuggestion}
                                </p>
                              )}
                              {entry.aiInsight.tomorrowIntention && (
                                <p>
                                  <span className="font-semibold text-[#0891B2] dark:text-[#22D3EE]">
                                    Tomorrow&apos;s Intention:
                                  </span>{' '}
                                  {entry.aiInsight.tomorrowIntention}
                                </p>
                              )}
                              {entry.aiInsight.muhasabahInsight && (
                                <p className="italic text-[#0F2537]/65 dark:text-[#F0F9FF]/65">
                                  {entry.aiInsight.muhasabahInsight}
                                </p>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
