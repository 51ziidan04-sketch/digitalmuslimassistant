import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, RotateCcw, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { UserState } from '../types';
import { getDateKey } from '../utils/storage';
import { GeometricMark } from './GeometricMark';

interface AiAdvisorViewProps {
  state: UserState;
  onLogActivity: (title: string, category: 'AI Guidance') => void;
}

interface AdvisorResult {
  summary: string;
  islamicPrinciple: string;
  reference: string;
  actionableSteps: string[];
  aiHonestyNote: string;
}

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  topic: string;
  text: string;
  result?: AdvisorResult;
}

const TOPICS = [
  'Responsible AI & Academic Honesty',
  'Ethical Social Media Conduct',
  'Evaluating Viral Content (Tabayyun)',
  'Digital Privacy & Lowering the Gaze',
  'Balancing Gaming & Salah',
];

const QUICK_PROMPTS = [
  'How can I use AI to study for exams without violating Amanah or academic honesty?',
  'Friends in my group chat share unverified gossip and screenshots—how should I respond ethically?',
  'I get pulled into short-form videos late at night and miss Fajr energy. What practical Islamic routine helps?',
  'Is it ethical to post AI-edited photos or captions without disclosing them?',
];

export const AiAdvisorView: React.FC<AiAdvisorViewProps> = ({ state, onLogActivity }) => {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [charterImgStage, setCharterImgStage] = useState<'remote' | 'local' | 'fallback'>('remote');
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const today = getDateKey();
  const todayMinutes = state.screenEntries
    .filter((e) => e.date === today)
    .reduce((sum, e) => sum + e.minutes, 0);

  useEffect(() => {
    if (messages.length > 0 || loading) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages.length, loading]);

  const submitQuestion = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const userTurn: ChatTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      topic,
      text: trimmed,
    };

    const historyPayload = messages.slice(-8).map((m) => ({
      role: m.role === 'user' ? ('user' as const) : ('model' as const),
      text: m.role === 'user' ? m.text : JSON.stringify(m.result ?? { summary: m.text }),
    }));

    setMessages((prev) => [...prev, userTurn]);
    setQuestion('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          question: trimmed,
          screenTimeMinutes: todayMinutes,
          dailyGoalMinutes: state.dailyGoalMinutes,
          history: historyPayload,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not retrieve ethical AI guidance.');
      }

      const structured = json as AdvisorResult;
      const assistantTurn: ChatTurn = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        topic,
        text: structured.summary ?? '',
        result: structured,
      };

      setMessages((prev) => [...prev, assistantTurn]);
      onLogActivity(`Consulted AI Ethics Guide on ${topic}`, 'AI Guidance');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI advisor.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuestion(question);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitQuestion(question);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight">
            Sharia &amp; AI Ethics Advisor
          </h1>
          <p className="text-sm text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mt-1">
            Navigate social media dilemmas, digital privacy, and honest Artificial Intelligence usage
            with grounded Islamic principles.
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B3B66]/20 dark:border-[#38BDF8]/30 text-xs font-medium text-[#0B3B66] dark:text-[#38BDF8] hover:bg-[#0B3B66]/6 dark:hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Chat
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Question Composer */}
        <div className="lg:col-span-5 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-2">
              Focus Area
            </p>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    topic === t
                      ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
                      : 'bg-[#0B3B66]/8 dark:bg-white/8 text-[#0F2537]/80 dark:text-[#F0F9FF]/80 hover:bg-[#0B3B66]/15'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <label
              htmlFor="advisor-question"
              className="block text-xs font-semibold text-[#0F2537]/75 dark:text-[#F0F9FF]/75"
            >
              {messages.length > 0 ? 'Ask a Follow-up Question' : 'Ask a Digital Ethics Question'}
            </label>
            <textarea
              id="advisor-question"
              rows={4}
              maxLength={1500}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe a digital habit, social media situation, or AI study dilemma..."
              className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] p-3 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
            />
            <button
              type="submit"
              disabled={!question.trim() || loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Consulting Guide...' : messages.length > 0 ? 'Send Follow-up' : 'Get Ethical Guidance'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#0B3B66]/10 dark:border-white/10">
            <p className="text-xs font-semibold text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-2.5">
              Common Youth Scenarios
            </p>
            <div className="space-y-2">
              {QUICK_PROMPTS.map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={loading}
                  onClick={() => void submitQuestion(qp)}
                  className="w-full text-left text-xs p-2.5 rounded-xl border border-[#0B3B66]/12 dark:border-white/10 hover:border-[#0891B2] dark:hover:border-[#38BDF8]/50 disabled:opacity-50 text-[#0F2537]/85 dark:text-[#F0F9FF]/85 transition-colors cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Multi-Turn Chat Thread or Charter */}
        <div className="lg:col-span-7 glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 flex flex-col justify-between">
          {error && (
            <div className="rounded-xl border border-red-300 dark:border-red-500/40 bg-red-50/80 dark:bg-red-950/30 p-4 text-sm text-red-800 dark:text-red-300 mb-5">
              {error}
            </div>
          )}

          {messages.length > 0 ? (
            <div className="space-y-6">
              {messages.map((turn) =>
                turn.role === 'user' ? (
                  <div key={turn.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0B3B66] dark:bg-[#0284C7] text-white px-4 py-3 space-y-1">
                      <p className="text-[11px] text-[#38BDF8] dark:text-[#E0F2FE] font-medium">
                        You · {turn.topic}
                      </p>
                      <p className="text-sm leading-relaxed">{turn.text}</p>
                    </div>
                  </div>
                ) : (
                  <div
                    key={turn.id}
                    className="rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 bg-white/75 dark:bg-[#081421]/75 p-5 sm:p-6 space-y-5"
                  >
                    {turn.result ? (
                      <>
                        <div>
                          <p className="text-xs font-semibold text-[#0891B2] dark:text-[#38BDF8] mb-1">
                            Core Principle · {turn.result.islamicPrinciple}
                          </p>
                          <p className="text-base text-[#0F2537] dark:text-white leading-relaxed">
                            {turn.result.summary}
                          </p>
                        </div>

                        <div className="py-3.5 border-y border-[#0B3B66]/10 dark:border-white/10">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mb-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-[#0891B2] dark:text-[#38BDF8]" />
                            <span>Quranic &amp; Hadith Foundation</span>
                          </div>
                          <p className="font-serif text-lg text-[#0B3B66] dark:text-[#38BDF8] leading-snug">
                            {turn.result.reference}
                          </p>
                        </div>

                        {Array.isArray(turn.result.actionableSteps) &&
                          turn.result.actionableSteps.length > 0 && (
                            <div>
                              <h3 className="text-xs font-semibold text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-2.5">
                                Practical Action Steps
                              </h3>
                              <ol className="space-y-2 text-sm text-[#0F2537]/85 dark:text-[#F0F9FF]/85">
                                {turn.result.actionableSteps.map((step, i) => (
                                  <li key={i} className="flex items-start gap-2.5">
                                    <span className="font-mono text-xs text-[#0891B2] dark:text-[#38BDF8] mt-0.5">
                                      0{i + 1}.
                                    </span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}

                        <div className="pt-3.5 border-t border-[#0B3B66]/10 dark:border-white/10 flex items-start gap-2.5 text-xs text-[#0F2537]/80 dark:text-[#F0F9FF]/80">
                          <ShieldCheck className="w-4 h-4 text-[#0891B2] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-[#0F2537] dark:text-white">
                              Responsible AI &amp; Amanah Check:{' '}
                            </span>
                            {turn.result.aiHonestyNote}
                          </div>
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-[#0F2537] dark:text-white">{turn.text}</p>
                    )}
                  </div>
                )
              )}

              {loading && (
                <div className="py-6 text-center space-y-2">
                  <Sparkles className="w-6 h-6 text-[#0891B2] dark:text-[#38BDF8] mx-auto animate-pulse" />
                  <p className="text-xs text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
                    Preparing grounded Islamic digital ethics guidance...
                  </p>
                </div>
              )}
              <div ref={threadEndRef} />
            </div>
          ) : loading ? (
            <div className="py-16 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-[#0891B2] dark:text-[#38BDF8] mx-auto animate-pulse" />
              <p className="text-sm text-[#0F2537]/70 dark:text-[#F0F9FF]/70">
                Preparing grounded Islamic digital ethics guidance...
              </p>
            </div>
          ) : (
            <div className="py-2 space-y-5">
              <div className="space-y-2">
                <h2 className="font-serif text-2xl text-[#0B3B66] dark:text-[#38BDF8]">
                  Digital Adab &amp; Responsible AI Charter
                </h2>
                <p className="text-sm text-[#0F2537]/75 dark:text-[#F0F9FF]/75 leading-relaxed">
                  Choose a scenario on the left or ask your own question. Every response highlights
                  three pillars:
                </p>
              </div>
              <div className="divide-y divide-[#0B3B66]/10 dark:divide-white/10 text-sm">
                <div className="py-3">
                  <p className="font-medium text-[#0F2537] dark:text-white">
                    01. Sidq (Truthfulness) with AI
                  </p>
                  <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
                    Use AI as a study tutor and brainstorming partner—never submit generated work as
                    solely your own effort.
                  </p>
                </div>
                <div className="py-3">
                  <p className="font-medium text-[#0F2537] dark:text-white">
                    02. Tabayyun (Verification) Before Sharing
                  </p>
                  <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
                    Pause before reposting screenshots, rumors, or unauthenticated religious quotes.
                  </p>
                </div>
                <div className="py-3">
                  <p className="font-medium text-[#0F2537] dark:text-white">
                    03. Hifz al-Lisan (Dignified Speech) Online
                  </p>
                  <p className="text-xs text-[#0F2537]/65 dark:text-[#F0F9FF]/65 mt-0.5">
                    Comment with wisdom and good character—the digital record is part of our deeds.
                  </p>
                </div>
              </div>

              <div className="pt-2 px-1">
                <div className="w-full p-2.5 rounded-3xl bg-gradient-to-br from-[#15803D]/30 via-[#16A34A]/15 to-[#15803D]/5 dark:from-[#22C55E]/25 dark:via-[#16A34A]/15 dark:to-transparent shadow-[0_12px_36px_-10px_rgba(21,128,61,0.35)]">
                  <div className="relative w-full aspect-square rounded-2xl overflow-hidden ring-1 ring-[#15803D]/25 dark:ring-[#22C55E]/25">
                    {charterImgStage !== 'fallback' ? (
                      <img
                        src={
                          charterImgStage === 'remote'
                            ? 'https://i.postimg.cc/sxdFBpp9/IMG-3983.jpg'
                            : '/src/assets/images/hero_islamic_sanctuary_1796960420703.jpg'
                        }
                        alt="Hifz al-Lisan dignified speech visual"
                        referrerPolicy="no-referrer"
                        decoding="sync"
                        fetchPriority="high"
                        onError={() =>
                          setCharterImgStage((prev) =>
                            prev === 'remote' ? 'local' : 'fallback'
                          )
                        }
                        className="w-full h-full object-cover contrast-[1.08] saturate-[1.09] brightness-[1.02] [image-rendering:high-quality]"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0B3B66] to-[#0891B2] flex flex-col items-center justify-center p-4 text-center text-white">
                        <GeometricMark className="w-10 h-10 text-[#38BDF8] mb-2" />
                        <p className="font-serif text-base">Hifz al-Lisan</p>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_28px_rgba(21,128,61,0.28)] bg-gradient-to-t from-[#15803D]/20 via-transparent to-[#15803D]/10" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
