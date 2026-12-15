import React, { useMemo, useState } from 'react';
import { DetoxChallenge } from '../types';

interface HabitPieChartProps {
  habits: DetoxChallenge[];
  perHabitCounts: Map<string, number>;
  totalCompleted: number;
  totalPossible: number;
  overallPct: number;
  monthLabel: string;
}

const HABIT_CHART_PALETTE = [
  '#0891B2', // Cyan-Teal
  '#2563EB', // Royal Blue
  '#10B981', // Emerald
  '#0EA5E9', // Sky Blue
  '#6366F1', // Indigo
  '#F59E0B', // Amber
  '#14B8A6', // Teal
  '#8B5CF6', // Violet
];

const RADIUS = 74;
const STROKE_WIDTH = 34;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const HabitPieChart: React.FC<HabitPieChartProps> = ({
  habits,
  perHabitCounts,
  totalCompleted,
  totalPossible,
  overallPct,
  monthLabel,
}) => {
  const [chartMode, setChartMode] = useState<'goal' | 'share'>('goal');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const activeId = pinnedId ?? hoveredId;

  const { segments, remainingCount, remainingPct, topSegment } = useMemo(() => {
    const raw = habits.map((habit, index) => {
      const count = perHabitCounts.get(habit.id) ?? 0;
      const habitCompletionPct = Math.round((count / 30) * 100);
      const goalContributionPct =
        totalPossible > 0 ? Math.round((count / totalPossible) * 1000) / 10 : 0;
      const checkmarkSharePct =
        totalCompleted > 0 ? Math.round((count / totalCompleted) * 1000) / 10 : 0;

      return {
        id: habit.id,
        title: habit.title,
        color: HABIT_CHART_PALETTE[index % HABIT_CHART_PALETTE.length],
        count,
        habitCompletionPct,
        goalContributionPct,
        checkmarkSharePct,
      };
    });

    const denominator = chartMode === 'goal' ? totalPossible : totalCompleted;
    const nonZeroCount = raw.filter((item) => item.count > 0).length;
    const remCount = Math.max(0, totalPossible - totalCompleted);
    const hasRemainingSlice = chartMode === 'goal' && remCount > 0 && totalCompleted > 0;
    const needsGap = nonZeroCount > 1 || hasRemainingSlice;

    let runningOffset = 0;
    const computed = raw.map((item) => {
      const ratio = denominator > 0 ? item.count / denominator : 0;
      const rawLength = ratio * CIRCUMFERENCE;
      const gap = needsGap && rawLength > 0 ? Math.min(2.2, rawLength * 0.28) : 0;
      const dashLength = rawLength > 0 ? Math.max(2, rawLength - gap) : 0;
      const offset = runningOffset;
      runningOffset += rawLength;

      return {
        ...item,
        rawLength,
        dashLength,
        offset,
      };
    });

    const sortedByCount = computed
      .slice()
      .sort((a, b) => b.count - a.count);

    return {
      segments: computed,
      remainingCount: remCount,
      remainingPct: totalPossible > 0 ? Math.max(0, 100 - overallPct) : 100,
      topSegment: sortedByCount[0] && sortedByCount[0].count > 0 ? sortedByCount[0] : null,
    };
  }, [habits, perHabitCounts, totalPossible, totalCompleted, overallPct, chartMode]);

  const activeSegment = useMemo(
    () => segments.find((seg) => seg.id === activeId) ?? null,
    [segments, activeId]
  );

  const handleTogglePin = (id: string) => {
    setPinnedId((prev) => (prev === id ? null : id));
  };

  // Center display values
  const centerDisplay = useMemo(() => {
    if (activeSegment) {
      if (chartMode === 'goal') {
        return {
          pctText: `${activeSegment.habitCompletionPct}%`,
          primaryLabel: activeSegment.title,
          secondaryLabel: `${activeSegment.count}/30 days · ${activeSegment.goalContributionPct}% of goal`,
        };
      }
      return {
        pctText: `${activeSegment.checkmarkSharePct}%`,
        primaryLabel: activeSegment.title,
        secondaryLabel: `${activeSegment.count} of ${totalCompleted} checks`,
      };
    }

    if (chartMode === 'goal') {
      return {
        pctText: `${overallPct}%`,
        primaryLabel: 'Monthly Checkmarks',
        secondaryLabel: `${totalCompleted}/${totalPossible} completed`,
      };
    }

    if (totalCompleted === 0 || !topSegment) {
      return {
        pctText: '0%',
        primaryLabel: 'No Checkmarks Yet',
        secondaryLabel: `Check boxes for ${monthLabel}`,
      };
    }

    return {
      pctText: `${topSegment.checkmarkSharePct}%`,
      primaryLabel: `Top: ${topSegment.title}`,
      secondaryLabel: `${totalCompleted} total checkmarks`,
    };
  }, [
    activeSegment,
    chartMode,
    overallPct,
    totalCompleted,
    totalPossible,
    topSegment,
    monthLabel,
  ]);

  return (
    <div className="border-t border-b border-[#0B3B66]/10 dark:border-white/10 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-[#0F2537] dark:text-white">
            Checkmark Completion Breakdown
          </h3>
          <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
            Live percentage pie chart calculated from your checkmarks in {monthLabel}
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="group"
          aria-label="Pie chart calculation mode"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B3B66]/8 dark:bg-white/8 shrink-0"
        >
          <button
            type="button"
            onClick={() => {
              setChartMode('goal');
              setPinnedId(null);
            }}
            aria-pressed={chartMode === 'goal'}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              chartMode === 'goal'
                ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
            }`}
          >
            Monthly Goal %
          </button>
          <button
            type="button"
            onClick={() => {
              setChartMode('share');
              setPinnedId(null);
            }}
            aria-pressed={chartMode === 'share'}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              chartMode === 'share'
                ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
            }`}
          >
            Checkmark Share %
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Donut / Pie Chart SVG */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-52 h-52 sm:w-56 sm:h-56 select-none">
            <svg
              viewBox="0 0 220 220"
              role="img"
              aria-label={`Habit completion percentage pie chart for ${monthLabel}: ${centerDisplay.pctText} ${centerDisplay.primaryLabel}`}
              className="w-full h-full overflow-visible"
            >
              {/* Base Track Ring (shows remaining capacity in goal mode, or empty state) */}
              <circle
                cx="110"
                cy="110"
                r={RADIUS}
                fill="none"
                strokeWidth={STROKE_WIDTH}
                className="stroke-[#0B3B66]/10 dark:stroke-white/10 transition-colors"
              />

              {/* Habit Slices */}
              <g transform="rotate(-90 110 110)">
                {segments.map((seg) => {
                  if (seg.dashLength <= 0) return null;
                  const isActive = activeId === seg.id;
                  const isDimmed = activeId !== null && !isActive;

                  return (
                    <circle
                      key={seg.id}
                      cx="110"
                      cy="110"
                      r={RADIUS}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isActive ? STROKE_WIDTH + 5 : STROKE_WIDTH}
                      strokeDasharray={`${seg.dashLength} ${CIRCUMFERENCE - seg.dashLength}`}
                      strokeDashoffset={-seg.offset}
                      strokeLinecap="butt"
                      opacity={isDimmed ? 0.32 : 1}
                      onMouseEnter={() => setHoveredId(seg.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => handleTogglePin(seg.id)}
                      className="cursor-pointer transition-all duration-200 ease-out focus:outline-none"
                    >
                      <title>
                        {`${seg.title}: ${seg.count}/30 checkmarks (${
                          chartMode === 'goal'
                            ? `${seg.habitCompletionPct}% habit rate · ${seg.goalContributionPct}% of monthly goal`
                            : `${seg.checkmarkSharePct}% of checkmarks`
                        })`}
                      </title>
                    </circle>
                  );
                })}
              </g>
            </svg>

            {/* Center Percentage KPI Readout */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
              <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-[#0B3B66] dark:text-white leading-none">
                {centerDisplay.pctText}
              </span>
              <span className="mt-1.5 text-[11px] font-semibold text-[#0891B2] dark:text-[#38BDF8] max-w-[118px] truncate">
                {centerDisplay.primaryLabel}
              </span>
              <span className="mt-0.5 text-[10px] font-mono tabular-nums text-[#0F2537]/60 dark:text-[#F0F9FF]/60 max-w-[126px] truncate">
                {centerDisplay.secondaryLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Habit Breakdown Legend & Percentages */}
        <div className="lg:col-span-7 divide-y divide-[#0B3B66]/8 dark:divide-white/8">
          {segments.map((seg) => {
            const isActive = activeId === seg.id;
            const displayPct =
              chartMode === 'goal' ? seg.habitCompletionPct : seg.checkmarkSharePct;
            const barWidthPct = Math.min(100, Math.max(0, displayPct));

            return (
              <button
                key={seg.id}
                type="button"
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => handleTogglePin(seg.id)}
                aria-pressed={pinnedId === seg.id}
                className={`w-full text-left py-2.5 px-2.5 rounded-lg flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0891B2]/10 dark:bg-[#38BDF8]/12'
                    : 'hover:bg-[#0B3B66]/4 dark:hover:bg-white/4'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-xs sm:text-sm font-medium text-[#0F2537] dark:text-white truncate">
                    {seg.title}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div
                    aria-hidden="true"
                    className="hidden sm:block w-24 h-1.5 rounded-full bg-[#0B3B66]/8 dark:bg-white/10 overflow-hidden"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300 ease-out"
                      style={{
                        width: `${barWidthPct}%`,
                        backgroundColor: seg.color,
                      }}
                    />
                  </div>

                  <span className="font-mono tabular-nums text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 w-12 text-right">
                    {seg.count}/30
                  </span>

                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-[#0B3B66] dark:text-[#38BDF8] w-14 text-right">
                    {displayPct}%
                  </span>
                </div>
              </button>
            );
          })}

          {/* Summary Footer Row */}
          <div className="pt-3 px-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65">
            {chartMode === 'goal' ? (
              <>
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-[3px] bg-[#0B3B66]/15 dark:bg-white/15 shrink-0"
                  />
                  <span>Remaining unchecked</span>
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>
                    {remainingCount}/{totalPossible}
                  </span>
                  <span className="font-semibold text-[#0F2537] dark:text-white w-14 text-right">
                    {remainingPct}%
                  </span>
                </div>
              </>
            ) : (
              <>
                <span>Total checkmarks counted in {monthLabel}</span>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>{totalCompleted} checks</span>
                  <span className="font-semibold text-[#0F2537] dark:text-white w-14 text-right">
                    {totalCompleted > 0 ? '100%' : '0%'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
