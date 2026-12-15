import React, { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Plus,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { DetoxChallenge, PlannerCategory, UserState } from '../types';
import { getDateKey } from '../utils/storage';
import { GeometricMark } from './GeometricMark';

interface PlannerViewProps {
  state: UserState;
  onTogglePlannerDate: (itemId: string, dateKey: string) => void;
  onAddPlannerItem: (
    title: string,
    description: string,
    category: PlannerCategory,
    timeWindow: string
  ) => void;
  onDeletePlannerItem: (itemId: string) => void;
}

const PLANNER_SECTIONS: {
  category: PlannerCategory;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    category: 'Wajib',
    title: 'Ibadah Wajib',
    subtitle: 'Five daily obligatory prayers on time',
    icon: Compass,
  },
  {
    category: 'Sunnah',
    title: 'Sunnah Practices',
    subtitle: 'Voluntary worship, adhkar & Quran',
    icon: Sparkles,
  },
  {
    category: 'Other Activity',
    title: 'Other Activities',
    subtitle: 'Study, health, family & purposeful living',
    icon: Sun,
  },
];

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return getDateKey(dt);
}

function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function normalizePlannerCategory(raw: string): PlannerCategory {
  if (raw === 'Wajib' || raw === 'Sunnah' || raw === 'Other Activity') {
    return raw;
  }
  return 'Other Activity';
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  state,
  onTogglePlannerDate,
  onAddPlannerItem,
  onDeletePlannerItem,
}) => {
  const today = getDateKey();
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [activeFilter, setActiveFilter] = useState<PlannerCategory | 'All'>('All');
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  // Add Planner Activity form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategory, setNewCategory] = useState<PlannerCategory>('Sunnah');
  const [newTitle, setNewTitle] = useState('');
  const [newTimeWindow, setNewTimeWindow] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const plannerItems = useMemo(
    () => state.challenges.filter((ch) => ch.id.startsWith('pl-')),
    [state.challenges]
  );

  const groupedItems = useMemo(() => {
    const map: Record<PlannerCategory, DetoxChallenge[]> = {
      Wajib: [],
      Sunnah: [],
      'Other Activity': [],
    };
    for (const item of plannerItems) {
      map[normalizePlannerCategory(item.islamicValue)].push(item);
    }
    return map;
  }, [plannerItems]);

  const progressStats = useMemo(() => {
    const wajibList = groupedItems.Wajib;
    const sunnahList = groupedItems.Sunnah;
    const otherList = groupedItems['Other Activity'];

    const wajibDone = wajibList.filter((i) => i.completedDates.includes(selectedDate)).length;
    const sunnahDone = sunnahList.filter((i) => i.completedDates.includes(selectedDate)).length;
    const otherDone = otherList.filter((i) => i.completedDates.includes(selectedDate)).length;

    const totalItems = plannerItems.length;
    const totalDone = wajibDone + sunnahDone + otherDone;
    const overallPct = totalItems > 0 ? Math.round((totalDone / totalItems) * 100) : 0;

    return {
      Wajib: { done: wajibDone, total: wajibList.length },
      Sunnah: { done: sunnahDone, total: sunnahList.length },
      'Other Activity': { done: otherDone, total: otherList.length },
      totalDone,
      totalItems,
      overallPct,
    };
  }, [groupedItems, plannerItems.length, selectedDate]);

  const handleCreateActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddPlannerItem(
      newTitle.trim(),
      newDescription.trim() || `Planned ${newCategory.toLowerCase()} commitment.`,
      newCategory,
      newTimeWindow.trim() || 'Flexible'
    );
    setNewTitle('');
    setNewTimeWindow('');
    setNewDescription('');
    setShowAddForm(false);
  };

  const visibleSections =
    activeFilter === 'All'
      ? PLANNER_SECTIONS
      : PLANNER_SECTIONS.filter((s) => s.category === activeFilter);

  return (
    <div className="space-y-6">
      {/* Top Quran Cinematic Landscape Banner with Fade Effect */}
      <section
        aria-label="Muslim Planner featured Quran banner"
        className="relative w-full h-[220px] sm:h-[280px] lg:h-[320px] rounded-2xl overflow-hidden border border-[#0B3B66]/12 dark:border-[#38BDF8]/20"
      >
        {!bannerImgFailed ? (
          <img
            src="/src/assets/images/quran_cinematic_vibes_1797221701405.jpg"
            alt="Open Mushaf Quran illuminated by warm lantern light inside a serene mosque sanctuary"
            referrerPolicy="no-referrer"
            decoding="sync"
            fetchPriority="high"
            onError={() => setBannerImgFailed(true)}
            className="w-full h-full object-cover object-center contrast-[1.06] saturate-[1.08] brightness-[1.02]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0B3B66] via-[#0891B2] to-[#081421] flex flex-col items-center justify-center p-8 text-center">
            <GeometricMark className="w-14 h-14 text-[#38BDF8] mb-3" />
            <p className="font-serif text-xl text-white">Daily Ibadah &amp; Quranic Rhythm</p>
          </div>
        )}

        {/* Cinematic Multi-Edge & Bottom Fade Overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081421]/90 via-[#0B3B66]/35 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081421]/60 via-transparent to-[#081421]/45 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 ring-1 ring-inset ring-white/20 dark:ring-[#38BDF8]/20 shadow-[inset_0_0_52px_rgba(8,20,33,0.45)] pointer-events-none"
        />

        {/* Short Quranic Quote Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-[#38BDF8]">
              Quran, Dzikr &amp; Intentional Worship
            </p>
            <p className="font-serif text-lg sm:text-2xl leading-snug">
              &ldquo;Verily, in the remembrance of Allah do hearts find rest.&rdquo;
            </p>
          </div>
          <div className="sm:text-right max-w-xs shrink-0 space-y-1 border-t sm:border-t-0 pt-2 sm:pt-0 border-white/15">
            <p className="text-xs text-[#E0F2FE]/90 italic">
              &ldquo;Anchor your day in Fajr, Quran murojaah, and sincere dzikr.&rdquo;
            </p>
            <p className="text-[11px] font-medium text-[#22D3EE]">
              Surah Ar-Ra&apos;d (13:28)
            </p>
          </div>
        </div>
      </section>

      {/* Header & Date Navigator */}
      <section className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#0891B2] dark:text-[#38BDF8]">
              <CalendarCheck2 className="w-4 h-4 shrink-0" />
              <span>Daily Muslim Planner</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {progressStats.totalDone}/{progressStats.totalItems} planned completed (
                {progressStats.overallPct}%)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight">
              Daily Ibadah &amp; Activity Planner
            </h1>
            <p className="text-sm text-[#0F2537]/75 dark:text-[#F0F9FF]/75 leading-relaxed">
              Anchor your schedule around obligatory prayers (Ibadah Wajib), enrich your day with
              prophetic Sunnah habits, and organize study, health, and family responsibilities.
            </p>
          </div>

          {/* Date Stepper */}
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-1 rounded-xl border border-[#0B3B66]/15 dark:border-white/15 bg-white/85 dark:bg-[#081421] p-1">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
                className="p-2 rounded-lg text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:bg-[#0B3B66]/8 dark:hover:bg-white/10 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <input
                type="date"
                aria-label="Select planner date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value);
                }}
                className="bg-transparent px-2 py-1 text-xs font-mono font-semibold text-[#0B3B66] dark:text-[#38BDF8] focus:outline-none cursor-pointer"
              />
              <button
                type="button"
                aria-label="Next day"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, 1))}
                className="p-2 rounded-lg text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:bg-[#0B3B66]/8 dark:hover:bg-white/10 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65">
              <span>{formatReadableDate(selectedDate)}</span>
              {selectedDate !== today && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDate(today)}
                    className="font-medium text-[#0891B2] dark:text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    Jump to Today
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 3-Pillar Progress Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t border-[#0B3B66]/10 dark:border-white/10">
          {PLANNER_SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const stat = progressStats[sec.category];
            const pct = stat.total > 0 ? Math.round((stat.done / stat.total) * 100) : 0;
            return (
              <div key={sec.category} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F2537] dark:text-white">
                    <Icon className="w-3.5 h-3.5 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
                    <span>{sec.title}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                    {stat.done}/{stat.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#0B3B66]/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0891B2] dark:bg-[#38BDF8] transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Toolbar: Category Filter + Plan New Activity */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter planner categories"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B3B66]/8 dark:bg-white/8"
        >
          {(['All', 'Wajib', 'Sunnah', 'Other Activity'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeFilter === cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeFilter === cat
                  ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                  : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
              }`}
            >
              {cat === 'Wajib' ? 'Ibadah Wajib' : cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Plan Activity
        </button>
      </div>

      {/* Add New Planned Activity Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateActivity}
          className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0F2537] dark:text-white">
              Add to Your Daily Planner
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60 hover:text-[#0F2537] dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-3">
              <label
                htmlFor="planner-category-select"
                className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
              >
                Category
              </label>
              <select
                id="planner-category-select"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as PlannerCategory)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              >
                <option value="Wajib">Ibadah Wajib</option>
                <option value="Sunnah">Sunnah</option>
                <option value="Other Activity">Other Activity</option>
              </select>
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="planner-title-input"
                className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
              >
                Activity Title
              </label>
              <input
                id="planner-title-input"
                type="text"
                required
                maxLength={100}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Recite Surah Al-Mulk, Evening Run, Help Parents"
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="planner-time-input"
                className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
              >
                Time Slot (optional)
              </label>
              <input
                id="planner-time-input"
                type="text"
                maxLength={40}
                value={newTimeWindow}
                onChange={(e) => setNewTimeWindow(e.target.value)}
                placeholder="e.g., 05:30 · After Fajr"
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <label
                htmlFor="planner-desc-input"
                className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1"
              >
                Intention / Note (optional)
              </label>
              <input
                id="planner-desc-input"
                type="text"
                maxLength={200}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Brief reminder or niyyah..."
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Save to Planner
            </button>
          </div>
        </form>
      )}

      {/* Planner Columns */}
      <div
        className={`grid gap-6 ${
          visibleSections.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'
        }`}
      >
        {visibleSections.map((sec) => {
          const Icon = sec.icon;
          const items = groupedItems[sec.category];
          const doneCount = items.filter((item) =>
            item.completedDates.includes(selectedDate)
          ).length;

          return (
            <section
              key={sec.category}
              className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#0B3B66]/10 dark:border-white/10">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0" />
                    <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
                      {sec.title}
                    </h2>
                  </div>
                  <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                    {sec.subtitle}
                  </p>
                </div>
                <span className="font-mono tabular-nums text-xs font-semibold text-[#0B3B66] dark:text-[#38BDF8] whitespace-nowrap shrink-0">
                  {doneCount}/{items.length}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                  No activities planned in {sec.title} yet. Click &ldquo;Plan Activity&rdquo; to
                  add one.
                </div>
              ) : (
                <div className="divide-y divide-[#0B3B66]/8 dark:divide-white/8 mt-1">
                  {items.map((item) => {
                    const isDone = item.completedDates.includes(selectedDate);
                    return (
                      <div key={item.id} className="py-3.5 flex items-start justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => onTogglePlannerDate(item.id, selectedDate)}
                          aria-pressed={isDone}
                          className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer group"
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                              isDone
                                ? 'bg-[#0891B2] dark:bg-[#0284C7] border-[#0891B2] dark:border-[#0284C7] text-white'
                                : 'border-[#0B3B66]/30 dark:border-white/25 group-hover:border-[#0891B2]'
                            }`}
                          >
                            {isDone && <Check className="w-3.5 h-3.5" />}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-medium leading-snug ${
                                isDone
                                  ? 'line-through text-[#0F2537]/45 dark:text-[#F0F9FF]/45'
                                  : 'text-[#0F2537] dark:text-[#F0F9FF]'
                              }`}
                            >
                              {item.title}
                            </p>
                            {item.description && (
                              <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5 leading-relaxed">
                                {item.description}
                              </p>
                            )}
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#0891B2] dark:text-[#38BDF8]">
                              <span className="font-mono tabular-nums">{item.durationLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                                {item.completedDates.length}d total
                              </span>
                            </div>
                          </div>
                        </button>

                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeletePlannerItem(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="p-1.5 rounded-lg text-[#0F2537]/40 dark:text-[#F0F9FF]/40 hover:text-red-600 dark:hover:text-red-400 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
