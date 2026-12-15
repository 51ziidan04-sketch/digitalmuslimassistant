import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ScreenCategory, ScreenTimeEntry, UserState } from '../types';
import { formatMinutes, getDateKey, getPastDateKey } from '../utils/storage';
import { GeometricMark } from './GeometricMark';

interface ScreenTimeViewProps {
  state: UserState;
  onAddEntry: (entry: Omit<ScreenTimeEntry, 'id' | 'createdAt'>) => void;
  onDeleteEntry: (id: string) => void;
  onUpdateGoal: (minutes: number) => void;
  onUpdateBreakInterval: (minutes: number) => void;
}

const CATEGORIES: ScreenCategory[] = [
  'Study & Productivity',
  'Quran & Learning',
  'Social Media',
  'Video & Streaming',
  'Messaging',
];

const CATEGORY_COLORS: Record<ScreenCategory, string> = {
  'Study & Productivity': '#0891B2',
  'Quran & Learning': '#38BDF8',
  'Social Media': '#DC2626',
  'Video & Streaming': '#2563EB',
  Messaging: '#0B3B66',
};

export const ScreenTimeView: React.FC<ScreenTimeViewProps> = ({
  state,
  onAddEntry,
  onDeleteEntry,
  onUpdateGoal,
  onUpdateBreakInterval,
}) => {
  const today = getDateKey();

  const [date, setDate] = useState(today);
  const [category, setCategory] = useState<ScreenCategory>('Social Media');
  const [minutes, setMinutes] = useState<number>(30);
  const [note, setNote] = useState('');
  const [filterCategory, setFilterCategory] = useState<ScreenCategory | 'All'>('All');
  const [selectedDay, setSelectedDay] = useState<string>(today);
  const [screenImgStage, setScreenImgStage] = useState<'remote' | 'local' | 'fallback'>('remote');

  // Break reminder interactive timer
  const [secondsLeft, setSecondsLeft] = useState(state.breakIntervalMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [breakAlertActive, setBreakAlertActive] = useState(false);

  useEffect(() => {
    if (!timerRunning) {
      setSecondsLeft(state.breakIntervalMinutes * 60);
    }
  }, [state.breakIntervalMinutes, timerRunning]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setBreakAlertActive(true);
          return state.breakIntervalMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, state.breakIntervalMinutes]);

  const todayMinutes = useMemo(
    () =>
      state.screenEntries
        .filter((e) => e.date === today)
        .reduce((sum, e) => sum + e.minutes, 0),
    [state.screenEntries, today]
  );

  const isOverGoal = todayMinutes > state.dailyGoalMinutes;
  const overMinutes = Math.max(0, todayMinutes - state.dailyGoalMinutes);
  const progressRatio = Math.min(
    100,
    Math.round((todayMinutes / Math.max(1, state.dailyGoalMinutes)) * 100)
  );

  // Build last 7 days data
  const weeklyData = useMemo(() => {
    const days: { dateKey: string; label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const key = getPastDateKey(i);
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label =
        i === 0
          ? 'Today'
          : d.toLocaleDateString('en-US', { weekday: 'short' });
      const total = state.screenEntries
        .filter((e) => e.date === key)
        .reduce((sum, e) => sum + e.minutes, 0);
      days.push({ dateKey: key, label, total });
    }
    return days;
  }, [state.screenEntries]);

  const weeklyAverage = useMemo(() => {
    const sum = weeklyData.reduce((acc, d) => acc + d.total, 0);
    return Math.round(sum / 7);
  }, [weeklyData]);

  const maxChartValue = Math.max(
    state.dailyGoalMinutes + 40,
    ...weeklyData.map((d) => d.total),
    120
  );

  const selectedDayEntries = useMemo(
    () => state.screenEntries.filter((e) => e.date === selectedDay),
    [state.screenEntries, selectedDay]
  );

  const categoryTotalsToday = useMemo(() => {
    const map: Record<ScreenCategory, number> = {
      'Study & Productivity': 0,
      'Quran & Learning': 0,
      'Social Media': 0,
      'Video & Streaming': 0,
      Messaging: 0,
    };
    state.screenEntries
      .filter((e) => e.date === today)
      .forEach((e) => {
        map[e.category] += e.minutes;
      });
    return CATEGORIES.map((name) => ({ name, minutes: map[name] })).filter(
      (c) => c.minutes > 0
    );
  }, [state.screenEntries, today]);

  const filteredHistory = useMemo(() => {
    return state.screenEntries
      .filter((e) => filterCategory === 'All' || e.category === filterCategory)
      .slice()
      .sort((a, b) =>
        a.date < b.date ? 1 : a.date > b.date ? -1 : a.createdAt.localeCompare(b.createdAt)
      );
  }, [state.screenEntries, filterCategory]);

  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (minutes <= 0 || minutes > 720) return;
    onAddEntry({
      date,
      category,
      minutes: Math.round(minutes),
      note: note.trim() || `${category} session`,
    });
    setNote('');
  };

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header Split with HD Photo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#0891B2] dark:text-[#38BDF8] mb-2">
              Screen Time Management · Usage Analytics &amp; Boundaries
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight">
              Screen Time Management
            </h1>
            <p className="text-sm text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mt-2 leading-relaxed">
              Monitor daily digital consumption, review weekly screen time trends, and customize
              usage boundaries grounded in stewardship of time.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#0B3B66]/10 dark:border-white/10 inline-flex items-center gap-2 text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
            <Info className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
            <span>Self-logged tracker · No background device OS telemetry is accessed</span>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 min-h-[260px] sm:min-h-[300px]">
          {screenImgStage !== 'fallback' ? (
            <img
              src={
                screenImgStage === 'remote'
                  ? 'https://i.postimg.cc/sDFRMJTv/IMG-3984.jpg'
                  : '/src/assets/images/hero_islamic_sanctuary_1796960420703.jpg'
              }
              alt="Screen Time Management featured visual"
              referrerPolicy="no-referrer"
              decoding="sync"
              fetchPriority="high"
              onError={() =>
                setScreenImgStage((prev) => (prev === 'remote' ? 'local' : 'fallback'))
              }
              className="w-full h-full object-cover contrast-[1.06] saturate-[1.08] brightness-[1.02] [image-rendering:high-quality]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0B3B66] via-[#0891B2] to-[#081421] flex flex-col items-center justify-center p-6 text-white">
              <GeometricMark className="w-12 h-12 text-[#38BDF8] mb-2" />
              <p className="font-serif text-lg">Mindful Screen Balance</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#081421]/80 via-[#0B3B66]/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <p className="font-serif text-xl">
              &ldquo;Guard your hours so technology serves your purpose.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Explicit Goal Exceeded Visual Feedback Banner */}
      {isOverGoal ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 dark:border-red-500/40 bg-red-50/90 dark:bg-red-950/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-700 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-red-900 dark:text-red-200">
                Daily Screen Time Goal Exceeded by {formatMinutes(overMinutes)}
              </h2>
              <p className="text-xs text-red-800/85 dark:text-red-300/85 mt-1">
                You have logged {formatMinutes(todayMinutes)} against your{' '}
                {formatMinutes(state.dailyGoalMinutes)} daily limit. Step away for wudu, two
                rak&apos;at, or screen-free rest.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(true);
              setBreakAlertActive(false);
            }}
            className="px-4 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Start Break Timer
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#0891B2]/25 dark:border-cyan-400/30 bg-cyan-50/75 dark:bg-cyan-950/35 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#0891B2] dark:text-[#22D3EE] shrink-0" />
            <p className="text-xs sm:text-sm text-[#0B3B66] dark:text-cyan-100">
              <span className="font-semibold">Within Daily Goal:</span>{' '}
              <span className="font-mono tabular-nums">
                {formatMinutes(todayMinutes)} / {formatMinutes(state.dailyGoalMinutes)}
              </span>{' '}
              logged today ({progressRatio}%).
            </p>
          </div>
        </div>
      )}

      {/* Break Complete Banner */}
      {breakAlertActive && (
        <div
          role="status"
          className="rounded-2xl border border-[#0891B2]/40 dark:border-[#38BDF8]/40 bg-sky-50/90 dark:bg-[#0D2034] p-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-[#0B3B66] dark:text-[#38BDF8]" />
            <p className="text-sm font-medium text-[#0F2537] dark:text-white">
              Break Reminder: Your {state.breakIntervalMinutes}-minute focus interval is complete.
              Rest your eyes, make Dhikr, and hydrate.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBreakAlertActive(false)}
            className="px-3 py-1.5 rounded-lg bg-[#0B3B66] dark:bg-[#0284C7] text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Grid: Weekly Analytics Chart + Input & Goal Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Analytics SVG Chart */}
        <div className="lg:col-span-7 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
                  Weekly Screen Time Analytics
                </h2>
                <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                  7-day average:{' '}
                  <span className="font-mono tabular-nums">{formatMinutes(weeklyAverage)}</span> ·
                  Click any bar to inspect day
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-[#0B3B66] dark:bg-[#22D3EE] inline-block" />
                  Goal ({formatMinutes(state.dailyGoalMinutes)})
                </span>
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 560 220"
                className="w-full h-56 select-none"
                role="img"
                aria-label="Weekly screen time bar chart"
              >
                {/* Horizontal gridlines */}
                {[0.25, 0.5, 0.75, 1].map((step) => {
                  const y = 185 - step * 155;
                  return (
                    <line
                      key={step}
                      x1="36"
                      x2="544"
                      y1={y}
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity="0.08"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Goal threshold dashed line */}
                {(() => {
                  const goalY = 185 - (state.dailyGoalMinutes / maxChartValue) * 155;
                  return (
                    <line
                      x1="36"
                      x2="544"
                      y1={goalY}
                      y2={goalY}
                      className="stroke-[#0B3B66] dark:stroke-[#22D3EE]"
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                  );
                })()}

                {/* Bars */}
                {weeklyData.map((day, idx) => {
                  const barHeight = Math.max(4, (day.total / maxChartValue) * 155);
                  const x = 54 + idx * 70;
                  const y = 185 - barHeight;
                  const exceeded = day.total > state.dailyGoalMinutes;
                  const isSelected = selectedDay === day.dateKey;
                  return (
                    <g
                      key={day.dateKey}
                      onClick={() => setSelectedDay(day.dateKey)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width="38"
                        height={barHeight}
                        rx="6"
                        fill={exceeded ? '#DC2626' : '#0891B2'}
                        fillOpacity={isSelected ? 1 : 0.78}
                        stroke={isSelected ? '#38BDF8' : 'none'}
                        strokeWidth={isSelected ? 2 : 0}
                      />
                      <text
                        x={x + 19}
                        y={y - 6}
                        textAnchor="middle"
                        fontSize="10"
                        className="fill-[#0F2537] dark:fill-[#F0F9FF] font-mono"
                      >
                        {day.total}m
                      </text>
                      <text
                        x={x + 19}
                        y="206"
                        textAnchor="middle"
                        fontSize="11"
                        className="fill-[#0F2537]/70 dark:fill-[#F0F9FF]/70"
                      >
                        {day.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Selected Day Summary */}
          <div className="mt-4 pt-4 border-t border-[#0B3B66]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
              Selected date: <strong className="font-mono">{selectedDay}</strong>
            </span>
            <span className="font-mono tabular-nums font-medium text-[#0F2537] dark:text-white">
              {selectedDayEntries.length} logs ·{' '}
              {formatMinutes(selectedDayEntries.reduce((s, e) => s + e.minutes, 0))} total
            </span>
          </div>
        </div>

        {/* Log Screen Time + Goal & Break Timer */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSubmitEntry}
            className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
              Log Screen Time Entry
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  max={today}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs font-mono text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                  Minutes (1–720)
                </label>
                <input
                  type="number"
                  min={1}
                  max={720}
                  value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs font-mono tabular-nums text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ScreenCategory)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                Activity Note (optional)
              </label>
              <input
                type="text"
                maxLength={100}
                placeholder="e.g., Tafsir video or Instagram check"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save Usage Log
            </button>
          </form>

          {/* Daily Goal & Break Timer */}
          <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="daily-goal-range"
                  className="text-xs font-semibold text-[#0F2537] dark:text-white"
                >
                  Daily Usage Goal
                </label>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#0891B2] dark:text-[#38BDF8]">
                  {formatMinutes(state.dailyGoalMinutes)}
                </span>
              </div>
              <input
                id="daily-goal-range"
                type="range"
                min={30}
                max={480}
                step={15}
                value={state.dailyGoalMinutes}
                onChange={(e) => onUpdateGoal(Number(e.target.value))}
                className="w-full accent-[#0891B2] cursor-pointer"
              />
            </div>

            <div className="pt-4 border-t border-[#0B3B66]/10 dark:border-white/10">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-xs font-semibold text-[#0F2537] dark:text-white">
                    Break Reminder Timer
                  </h3>
                  <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                    Interval: {state.breakIntervalMinutes}m
                  </p>
                </div>
                <span className="text-xl font-mono tabular-nums font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                  {formatCountdown(secondsLeft)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B3B66]/8 dark:bg-white/8">
                  {[20, 25, 45].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        onUpdateBreakInterval(preset);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        state.breakIntervalMinutes === preset
                          ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                          : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70'
                      }`}
                    >
                      {preset}m
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBreakAlertActive(false);
                      setTimerRunning((r) => !r);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0891B2] hover:bg-[#0B3B66] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {timerRunning ? 'Pause' : 'Start'}
                  </button>
                  <button
                    type="button"
                    aria-label="Reset break timer"
                    onClick={() => {
                      setTimerRunning(false);
                      setBreakAlertActive(false);
                      setSecondsLeft(state.breakIntervalMinutes * 60);
                    }}
                    className="p-1.5 rounded-lg border border-[#0B3B66]/20 dark:border-white/15 text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:bg-[#0B3B66]/8 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Category Breakdown */}
      <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6">
        <h2 className="text-base font-semibold text-[#0F2537] dark:text-white mb-4">
          Today&apos;s Category Breakdown
        </h2>
        {categoryTotalsToday.length === 0 ? (
          <p className="text-sm text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
            No screen time logged yet for today. Add an entry above to see your category split.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryTotalsToday.map((cat) => {
              const pct = Math.round((cat.minutes / Math.max(1, todayMinutes)) * 100);
              return (
                <div key={cat.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-[#0F2537] dark:text-[#F0F9FF]">
                      {cat.name}
                    </span>
                    <span className="font-mono tabular-nums text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
                      {formatMinutes(cat.minutes)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#0B3B66]/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: CATEGORY_COLORS[cat.name],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Screen Time History Table */}
      <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
            Screen Time History
          </h2>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B3B66]/8 dark:bg-white/8">
            {(['All', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filterCategory === cat
                    ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                    : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
            No screen time records match this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#0B3B66]/12 dark:border-white/10 text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                  <th className="py-2.5 pr-4 font-medium">Date</th>
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="py-2.5 pr-4 font-medium">Note</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Duration</th>
                  <th className="py-2.5 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B3B66]/8 dark:divide-white/8 text-sm">
                {filteredHistory.slice(0, 15).map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#0B3B66]/4 dark:hover:bg-white/4 transition-colors"
                  >
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-xs text-[#0F2537]/80 dark:text-[#F0F9FF]/80 whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-[#0F2537] dark:text-white whitespace-nowrap">
                      {entry.category}
                    </td>
                    <td className="py-2.5 pr-4 text-[#0F2537]/75 dark:text-[#F0F9FF]/75 max-w-xs truncate">
                      {entry.note}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-[#0B3B66] dark:text-[#38BDF8] font-medium whitespace-nowrap">
                      {formatMinutes(entry.minutes)}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={`Delete ${entry.category} entry`}
                        className="p-1.5 rounded-lg text-[#0F2537]/50 dark:text-[#F0F9FF]/50 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
