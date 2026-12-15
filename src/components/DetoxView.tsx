import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { DetoxChallenge, ReflectionEntry, UserState } from '../types';
import { getDateKey } from '../utils/storage';
import { GeometricMark } from './GeometricMark';

interface DetoxViewProps {
  state: UserState;
  onToggleChallenge: (challengeId: string) => void;
  onAddCustomChallenge: (title: string, description: string, islamicValue: string, durationLabel: string) => void;
  onDeleteChallenge: (challengeId: string) => void;
  onSaveReflection: (entry: Omit<ReflectionEntry, 'id' | 'createdAt'>) => void;
}

const MOODS: ReflectionEntry['mood'][] = [
  'Grateful',
  'Focused',
  'Peaceful',
  'Motivated',
  'Struggling',
];

export const DetoxView: React.FC<DetoxViewProps> = ({
  state,
  onToggleChallenge,
  onAddCustomChallenge,
  onDeleteChallenge,
  onSaveReflection,
}) => {
  const today = getDateKey();
  const [imgFailed, setImgFailed] = useState(false);

  // 30-minute Social Media Fast Timer
  const FAST_DURATION = 30 * 60;
  const [fastSeconds, setFastSeconds] = useState(FAST_DURATION);
  const [fastRunning, setFastRunning] = useState(false);
  const [fastCompleted, setFastCompleted] = useState(false);

  // Custom Challenge Form
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customValue, setCustomValue] = useState('Hifz al-Waqt');
  const [customDuration, setCustomDuration] = useState('30 min');

  // Muhasabah Reflection Form
  const [mood, setMood] = useState<ReflectionEntry['mood']>('Grateful');
  const [note, setNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [latestInsight, setLatestInsight] = useState<ReflectionEntry['aiInsight'] | null>(null);

  useEffect(() => {
    if (!fastRunning) return;
    const timer = window.setInterval(() => {
      setFastSeconds((prev) => {
        if (prev <= 1) {
          setFastRunning(false);
          setFastCompleted(true);
          return FAST_DURATION;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [fastRunning, FAST_DURATION]);

  const detoxChallenges = state.challenges.filter(
    (ch) => !ch.id.startsWith('mh-') && !ch.id.startsWith('pl-')
  );
  const completedToday = detoxChallenges.filter((ch) =>
    ch.completedDates.includes(today)
  ).length;

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleAddChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddCustomChallenge(
      customTitle.trim(),
      customDesc.trim() || 'Personal digital wellness commitment.',
      customValue.trim() || 'Amanah',
      customDuration.trim() || 'Daily'
    );
    setCustomTitle('');
    setCustomDesc('');
    setShowCustomForm(false);
  };

  const handleSubmitReflection = async (withAi: boolean) => {
    if (!note.trim()) return;
    let aiInsight: ReflectionEntry['aiInsight'] | undefined = undefined;

    if (withAi) {
      setAiLoading(true);
      setAiError(null);
      try {
        const res = await fetch('/api/ai/reflection-prompt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            reflectionNote: note.trim(),
            mood,
            challengesCompletedCount: completedToday,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Could not generate reflection guide.');
        }
        aiInsight = json;
        setLatestInsight(json);
      } catch (err) {
        setAiError(err instanceof Error ? err.message : 'Unable to fetch AI reflection feedback.');
      } finally {
        setAiLoading(false);
      }
    }

    onSaveReflection({
      date: today,
      mood,
      note: note.trim(),
      aiInsight,
    });
    setNote('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner with Peaceful Courtyard Photo */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#0891B2] dark:text-[#38BDF8] mb-2">
              Digital Detox Challenge · {completedToday} of {detoxChallenges.length} completed today
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight">
              Intentional Disconnect &amp; Muhasabah
            </h1>
            <p className="text-sm text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mt-2 leading-relaxed">
              Replace mindless feeds with focused study, family presence, Quranic reading, and
              calm evening rest. Every small step protects your heart and time.
            </p>
          </div>

          {/* 30-Min Social Media Fast Timer */}
          <div className="mt-6 pt-5 border-t border-[#0B3B66]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#0F2537] dark:text-white">
                30-Minute Social Media Fast
              </p>
              <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                {fastCompleted
                  ? 'Alhamdulillah! 30-minute fast completed.'
                  : 'Keep feeds closed until the timer settles'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-mono tabular-nums font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                {formatTimer(fastSeconds)}
              </span>
              <button
                type="button"
                onClick={() => {
                  setFastCompleted(false);
                  setFastRunning((r) => !r);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {fastRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {fastRunning ? 'Pause' : 'Start 30m Fast'}
              </button>
              <button
                type="button"
                aria-label="Reset 30 minute timer"
                onClick={() => {
                  setFastRunning(false);
                  setFastCompleted(false);
                  setFastSeconds(FAST_DURATION);
                }}
                className="p-2 rounded-xl border border-[#0B3B66]/20 dark:border-white/15 text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:bg-[#0B3B66]/8 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 min-h-[280px] sm:min-h-[340px]">
          {!imgFailed ? (
            <img
              src="https://i.postimg.cc/yYW7RdHy/IMG-3986.jpg"
              alt="Digital Detox featured reflection visual"
              referrerPolicy="no-referrer"
              decoding="sync"
              fetchPriority="high"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover contrast-[1.06] saturate-[1.08] brightness-[1.02] [image-rendering:high-quality]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0891B2] to-[#0B3B66] flex flex-col items-center justify-center p-6 text-white">
              <GeometricMark className="w-12 h-12 text-[#38BDF8] mb-2" />
              <p className="font-serif text-lg">Offline Tranquility</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#081421]/80 via-[#0B3B66]/20 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
            <p className="font-serif text-xl">
              &ldquo;Disconnect from noise so you can reconnect with purpose.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid: Challenge Checklist + Daily Muhasabah Journal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Detox Challenges */}
        <section className="lg:col-span-7 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
                Daily Detox Commitments
              </h2>
              <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                Check off each habit as you fulfill it today
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomForm((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 text-xs font-medium text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Custom Habit
            </button>
          </div>

          {showCustomForm && (
            <form
              onSubmit={handleAddChallenge}
              className="mb-5 pb-5 border-b border-[#0B3B66]/10 dark:border-white/10 space-y-3"
            >
              <input
                type="text"
                required
                maxLength={100}
                placeholder="Challenge title (e.g., Leave phone outside masjid or bedroom)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  maxLength={60}
                  placeholder="Islamic value (e.g., Khushu)"
                  value={customValue}
                  onChange={(e) => setCustomValue(e.target.value)}
                  className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white"
                />
                <input
                  type="text"
                  maxLength={30}
                  placeholder="Duration (e.g., 1 hour)"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white"
                />
              </div>
              <input
                type="text"
                maxLength={180}
                placeholder="Short description"
                value={customDesc}
                onChange={(e) => setCustomDesc(e.target.value)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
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

          <div className="divide-y divide-[#0B3B66]/10 dark:divide-white/10">
            {detoxChallenges.map((challenge: DetoxChallenge) => {
              const isDoneToday = challenge.completedDates.includes(today);
              return (
                <div
                  key={challenge.id}
                  className="py-3.5 flex items-start justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onToggleChallenge(challenge.id)}
                    className="flex items-start gap-3 text-left flex-1 cursor-pointer group"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isDoneToday
                          ? 'bg-[#0891B2] border-[#0891B2] text-white'
                          : 'border-[#0B3B66]/30 dark:border-white/25 group-hover:border-[#0891B2]'
                      }`}
                    >
                      {isDoneToday && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          isDoneToday
                            ? 'line-through text-[#0F2537]/50 dark:text-[#F0F9FF]/50'
                            : 'text-[#0F2537] dark:text-[#F0F9FF]'
                        }`}
                      >
                        {challenge.title}
                      </p>
                      <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
                        {challenge.description}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#0891B2] dark:text-[#38BDF8]">
                        <span>{challenge.islamicValue}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{challenge.durationLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                          {challenge.completedDates.length} total days
                        </span>
                      </div>
                    </div>
                  </button>

                  {challenge.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteChallenge(challenge.id)}
                      aria-label={`Remove ${challenge.title}`}
                      className="p-1.5 text-[#0F2537]/45 hover:text-red-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Daily Reflection / Muhasabah */}
        <section className="lg:col-span-5 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8]" />
              <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
                Daily Muhasabah (Reflection)
              </h2>
            </div>

            <div>
              <p className="text-xs font-medium text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-2">
                Current Heart &amp; Focus State
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      mood === m
                        ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
                        : 'bg-[#0B3B66]/8 dark:bg-white/8 text-[#0F2537]/80 dark:text-[#F0F9FF]/80 hover:bg-[#0B3B66]/15'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="muhasabah-note"
                className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1.5"
              >
                How did you steward your screens and digital honesty today?
              </label>
              <textarea
                id="muhasabah-note"
                rows={4}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write a brief honest reflection (e.g., avoided doomscrolling before Maghrib, used AI only to clarify math concepts)..."
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] p-3 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
              />
            </div>

            {aiError && (
              <p className="text-xs text-red-700 dark:text-red-400">{aiError}</p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!note.trim() || aiLoading}
                onClick={() => handleSubmitReflection(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#22D3EE] dark:text-white" />
                {aiLoading ? 'Reflecting...' : 'Save + AI Muhasabah Guide'}
              </button>
              <button
                type="button"
                disabled={!note.trim() || aiLoading}
                onClick={() => handleSubmitReflection(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#0B3B66]/20 dark:border-white/15 text-xs font-medium text-[#0F2537] dark:text-white hover:bg-[#0B3B66]/6 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                Save Note Only
              </button>
            </div>

            {latestInsight && (
              <div className="pt-4 border-t border-[#0B3B66]/10 dark:border-white/10 space-y-2 text-xs">
                <p className="font-semibold text-[#0891B2] dark:text-[#38BDF8]">
                  Muhasabah Feedback
                </p>
                <p className="text-[#0F2537]/85 dark:text-[#F0F9FF]/85 leading-relaxed">
                  {latestInsight.muhasabahInsight}
                </p>
                <p className="text-[#0B3B66] dark:text-cyan-300 font-medium">
                  Dhikr / Dua: {latestInsight.duaOrDhikrSuggestion}
                </p>
                <p className="text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
                  Tomorrow&apos;s Niyyah: {latestInsight.tomorrowIntention}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#0B3B66]/10 dark:border-white/10">
            <h3 className="text-xs font-semibold text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-2.5">
              Recent Reflections ({state.reflections.length})
            </h3>
            {state.reflections.length === 0 ? (
              <p className="text-xs text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                No reflections saved yet. Your daily Muhasabah journal will appear here.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {state.reflections.slice(0, 5).map((r) => (
                  <div
                    key={r.id}
                    className="py-2 border-b border-[#0B3B66]/8 dark:border-white/8 last:border-b-0"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#0F2537]/55 dark:text-[#F0F9FF]/55 mb-1">
                      <span className="inline-flex items-center gap-1 text-[#0891B2] dark:text-[#38BDF8] font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        {r.mood}
                      </span>
                      <span className="font-mono tabular-nums">{r.date}</span>
                    </div>
                    <p className="text-xs text-[#0F2537]/85 dark:text-[#F0F9FF]/85 leading-relaxed">
                      {r.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
