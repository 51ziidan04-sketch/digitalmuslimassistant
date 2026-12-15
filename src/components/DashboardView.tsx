import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { ISLAMIC_REMINDERS } from '../data/islamicData';
import { IslamicReminder, NavTab, UserState } from '../types';
import { formatMinutes, getDateKey } from '../utils/storage';
import { GeometricMark } from './GeometricMark';

interface DashboardViewProps {
  state: UserState;
  onNavigate: (tab: NavTab) => void;
  onSendReminderToStudio: (reminder: IslamicReminder) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onNavigate,
  onSendReminderToStudio,
}) => {
  const [reminderIndex, setReminderIndex] = useState<number>(() =>
    Math.floor(Math.random() * ISLAMIC_REMINDERS.length)
  );
  const [heroImgStage, setHeroImgStage] = useState<'remote' | 'local' | 'fallback'>('remote');
  const [midImgStage, setMidImgStage] = useState<'remote' | 'local' | 'fallback'>('remote');

  const today = getDateKey();
  const todayMinutes = state.screenEntries
    .filter((e) => e.date === today)
    .reduce((sum, e) => sum + e.minutes, 0);

  const isOverGoal = todayMinutes > state.dailyGoalMinutes;
  const deltaMinutes = Math.abs(todayMinutes - state.dailyGoalMinutes);

  const detoxChallenges = state.challenges.filter(
    (ch) => !ch.id.startsWith('mh-') && !ch.id.startsWith('pl-')
  );
  const completedTodayCount = detoxChallenges.filter((ch) =>
    ch.completedDates.includes(today)
  ).length;
  const totalChallengesCount = detoxChallenges.length;
  const detoxProgressPct =
    totalChallengesCount > 0
      ? Math.round((completedTodayCount / totalChallengesCount) * 100)
      : 0;

  const allTimeCompletedCount = detoxChallenges.reduce(
    (sum, ch) => sum + ch.completedDates.length,
    0
  );

  const hasReflectedToday = state.reflections.some((r) => r.date === today);
  const currentReminder = ISLAMIC_REMINDERS[reminderIndex % ISLAMIC_REMINDERS.length];

  const handleNextReminder = () => {
    setReminderIndex((prev) => (prev + 1) % ISLAMIC_REMINDERS.length);
  };

  return (
    <div className="space-y-8">
      {/* Top Landscape Hero Banner with Fade Effect & Mini Quotes */}
      <section
        aria-label="Featured landscape banner"
        className="relative w-full h-[230px] sm:h-[300px] lg:h-[350px] rounded-2xl overflow-hidden border border-[#0B3B66]/12 dark:border-[#38BDF8]/20"
      >
        {heroImgStage !== 'fallback' ? (
          <img
            src={
              heroImgStage === 'remote'
                ? 'https://i.postimg.cc/52VSThzP/IMG-3996.jpg'
                : '/src/assets/images/hero_islamic_sanctuary_1796960420703.jpg'
            }
            alt="Digital Muslim Assistant landscape banner"
            referrerPolicy="no-referrer"
            decoding="sync"
            fetchPriority="high"
            onError={() =>
              setHeroImgStage((prev) => (prev === 'remote' ? 'local' : 'fallback'))
            }
            className="w-full h-full object-cover object-center contrast-[1.06] saturate-[1.08] brightness-[1.02] [image-rendering:high-quality]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0B3B66] via-[#0891B2] to-[#081421] flex flex-col items-center justify-center p-8 text-center">
            <GeometricMark className="w-14 h-14 text-[#38BDF8] mb-3" />
            <p className="font-serif text-xl text-white">Sanctuary of Intentional Time</p>
          </div>
        )}

        {/* Elegant Multi-Edge & Bottom Fade Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081421]/90 via-[#0B3B66]/35 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081421]/55 via-transparent to-[#081421]/45 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 ring-1 ring-inset ring-white/20 dark:ring-[#38BDF8]/20 shadow-[inset_0_0_52px_rgba(8,20,33,0.45)] pointer-events-none"
        />

        {/* Mini Quotes Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-[#38BDF8]">
              Hifz al-Waqt · Mindful Digital Life
            </p>
            <p className="font-serif text-lg sm:text-2xl leading-snug">
              &ldquo;Guard your hours with purpose; barakah lives in intentional presence.&rdquo;
            </p>
          </div>
          <div className="sm:text-right max-w-xs shrink-0 space-y-1 border-t sm:border-t-0 pt-2 sm:pt-0 border-white/15">
            <p className="text-xs text-[#E0F2FE]/90 italic">
              &ldquo;Use technology as a servant to your faith, never as a master of your time.&rdquo;
            </p>
            <p className="text-[11px] font-medium text-[#22D3EE]">
              Daily Reflection · Digital Amanah
            </p>
          </div>
        </div>
      </section>

      {/* Welcome Intro Strip */}
      <section className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#0891B2] dark:text-[#38BDF8]">
            Assalamu&apos;alaikum, {state.profileName} · Welcome Back
          </p>
          <h1
            className="text-2xl sm:text-3xl lg:text-[2.25rem] font-semibold tracking-tight leading-[1.15] text-[#0F2537] dark:text-[#F0F9FF]"
            style={{ textWrap: 'balance' }}
          >
            Be Smart. Be Safe. Be a Responsible Muslim.
          </h1>
          <p className="text-sm sm:text-base text-[#0F2537]/75 dark:text-[#F0F9FF]/75 leading-relaxed">
            Technology with Purpose, Digital Life with Islamic Values. Track your daily screen
            intentions, practice focused digital detox habits, and apply AI with honesty and
            integrity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('screentime')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Clock className="w-4 h-4" />
            Log Screen Time
          </button>
          <button
            type="button"
            onClick={() => onNavigate('detox')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 text-[#0B3B66] dark:text-[#F0F9FF] hover:bg-[#0B3B66]/6 dark:hover:bg-[#38BDF8]/10 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8]" />
            Daily Detox Hub
          </button>
        </div>
      </section>

      {/* 4-Column Interactive Statistic Cards */}
      <section aria-label="Daily overview metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('screentime')}
          className="text-left glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5 hover:border-[#0891B2] dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer group"
        >
          <div className="flex items-center justify-between text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mb-3">
            <span>Daily Screen Time</span>
            <Clock className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F2537] dark:text-white">
              {formatMinutes(todayMinutes)}
            </span>
            <span className="text-xs font-mono tabular-nums text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
              / {formatMinutes(state.dailyGoalMinutes)} goal
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
            {isOverGoal ? (
              <span className="inline-flex items-center gap-1 text-red-700 dark:text-red-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                Exceeded by {formatMinutes(deltaMinutes)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#0891B2] dark:text-[#22D3EE]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {formatMinutes(deltaMinutes)} remaining
              </span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('detox')}
          className="text-left glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5 hover:border-[#0891B2] dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mb-3">
            <span>Digital Detox Progress</span>
            <ShieldCheck className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F2537] dark:text-white">
              {detoxProgressPct}%
            </span>
            <span className="text-xs font-mono tabular-nums text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
              {completedTodayCount} of {totalChallengesCount} today
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[#0B3B66]/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0891B2] dark:bg-[#22D3EE] transition-all duration-300"
              style={{ width: `${detoxProgressPct}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('detox')}
          className="text-left glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5 hover:border-[#0891B2] dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mb-3">
            <span>Completed Challenges</span>
            <Compass className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F2537] dark:text-white">
              {allTimeCompletedCount}
            </span>
            <span className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
              total completions
            </span>
          </div>
          <p className="mt-3 text-xs text-[#0891B2] dark:text-[#38BDF8] font-medium">
            Consistency builds barakah
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('detox')}
          className="text-left glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5 hover:border-[#0891B2] dark:hover:border-[#38BDF8]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mb-3">
            <span>Daily Reflection Status</span>
            <BookOpen className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8]" />
          </div>
          <div className="text-2xl font-semibold text-[#0F2537] dark:text-white">
            {hasReflectedToday ? 'Completed' : 'Pending'}
          </div>
          <p className="mt-3 text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
            {hasReflectedToday
              ? 'Today’s Muhasabah recorded'
              : 'Take 2 minutes for Muhasabah'}
          </p>
        </button>
      </section>

      {/* Main Content Split: Islamic Daily Reminder + Square Featured Photo + Quick Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Islamic Daily Reminder */}
        <div className="lg:col-span-4 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#0B3B66]/10 dark:border-white/10">
              <div className="flex items-center gap-2 text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
                <span className="font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                  Islamic Daily Reminder
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentReminder.theme}</span>
              </div>
              <button
                type="button"
                onClick={handleNextReminder}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0891B2] dark:text-[#38BDF8] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Next
              </button>
            </div>

            <blockquote className="mt-5 font-serif text-xl sm:text-2xl leading-snug text-[#0F2537] dark:text-[#F0F9FF]">
              &ldquo;{currentReminder.text}&rdquo;
            </blockquote>

            <p className="mt-3 text-xs sm:text-sm font-medium text-[#0891B2] dark:text-[#38BDF8]">
              — {currentReminder.source}
            </p>

            <div className="mt-5 pt-4 border-t border-[#0B3B66]/10 dark:border-white/10">
              <p className="text-xs font-semibold text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                Daily Digital Practice
              </p>
              <p className="text-xs sm:text-sm text-[#0F2537]/80 dark:text-[#F0F9FF]/80 leading-relaxed">
                {currentReminder.reflectionTip}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSendReminderToStudio(currentReminder)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0891B2]/15 hover:bg-[#0891B2]/25 dark:bg-[#38BDF8]/15 dark:hover:bg-[#38BDF8]/25 text-[#0B3B66] dark:text-[#38BDF8] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Layers className="w-3.5 h-3.5" />
              Layer Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('advisor')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:text-[#0B3B66] dark:hover:text-[#38BDF8] cursor-pointer whitespace-nowrap shrink-0"
            >
              AI Ethics Guide
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Center Square Frame Picture + Translated Quote */}
        <div className="lg:col-span-4 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5 flex flex-col justify-between">
          <div className="w-full aspect-square rounded-xl overflow-hidden border border-[#0B3B66]/12 dark:border-white/10">
            {midImgStage !== 'fallback' ? (
              <img
                src={
                  midImgStage === 'remote'
                    ? 'https://i.postimg.cc/1zzzvHxd/IMG-3994.jpg'
                    : '/src/assets/images/detox_courtyard_calm_1796960418165.jpg'
                }
                alt="If our prayers are good, everything else will fall into place — Ghoozi"
                referrerPolicy="no-referrer"
                decoding="sync"
                fetchPriority="high"
                onError={() =>
                  setMidImgStage((prev) => (prev === 'remote' ? 'local' : 'fallback'))
                }
                className="w-full h-full object-cover contrast-[1.08] saturate-[1.09] brightness-[1.02] [image-rendering:high-quality]"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0B3B66] to-[#0891B2] flex flex-col items-center justify-center p-6 text-center text-white">
                <GeometricMark className="w-12 h-12 text-[#38BDF8] mb-2" />
                <p className="font-serif text-lg">Stewardship of Salah</p>
              </div>
            )}
          </div>

          <div className="pt-4 text-center space-y-2">
            <blockquote className="border-[#496f97] font-['Courier_New',Courier,monospace] leading-[20.625px] text-base sm:text-[17px] text-[#0F2537] dark:text-[#F0F9FF]">
              &ldquo;If our prayers are good, everything else will fall into place. Because when our
              connection with Allah is strong, our hearts find peace, our paths become clearer, and
              even the heaviest burdens become easier to carry. Never let the busyness of this world
              make you forget the One who gives meaning to your life. For in every sincere prayer
              lies hope, strength, and a reminder that Allah is always there.&rdquo;
            </blockquote>
            <p className="text-xs font-semibold text-[#0891B2] dark:text-[#38BDF8]">
              — Ghoozi
            </p>
          </div>
        </div>

        {/* Quick Feature Access + Recent Activity */}
        <div className="lg:col-span-4 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-base font-semibold text-[#0F2537] dark:text-white mb-4">
              Quick Access
            </h2>
            <div className="divide-y divide-[#0B3B66]/10 dark:divide-white/10">
              {[
                {
                  tab: 'screentime' as NavTab,
                  label: 'Screen Time & Break Planner',
                  meta: 'Analytics · Goal alerts',
                  icon: Clock,
                },
                {
                  tab: 'detox' as NavTab,
                  label: '7-Habit Detox & Muhasabah',
                  meta: 'Daily checklist · Journal',
                  icon: ShieldCheck,
                },
                {
                  tab: 'advisor' as NavTab,
                  label: 'Sharia Digital & AI Ethics Guide',
                  meta: 'Honest AI · Social conduct',
                  icon: Sparkles,
                },
                {
                  tab: 'studio' as NavTab,
                  label: 'Editable Reminder Layer Studio',
                  meta: 'Toggle layers · Export SVG',
                  icon: Layers,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => onNavigate(item.tab)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:translate-x-0.5 transition-transform cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0F2537] dark:text-[#F0F9FF] truncate group-hover:text-[#0891B2] dark:group-hover:text-[#38BDF8]">
                          {item.label}
                        </p>
                        <p className="text-xs text-[#0F2537]/55 dark:text-[#F0F9FF]/55 truncate">
                          {item.meta}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#0F2537]/40 dark:text-[#F0F9FF]/40 group-hover:text-[#0891B2] dark:group-hover:text-[#38BDF8] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#0B3B66]/10 dark:border-white/10">
            <h3 className="text-xs font-semibold text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-3">
              Recent Activity
            </h3>
            {state.activities.length === 0 ? (
              <p className="text-xs text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                Your screen logs, detox completions, and reflections will appear here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {state.activities.slice(0, 4).map((act) => (
                  <li
                    key={act.id}
                    className="flex items-baseline justify-between gap-3 text-xs"
                  >
                    <span className="text-[#0F2537]/85 dark:text-[#F0F9FF]/85 truncate">
                      {act.title}
                    </span>
                    <span className="text-[#0F2537]/50 dark:text-[#F0F9FF]/50 font-mono tabular-nums whitespace-nowrap shrink-0">
                      {act.category}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
