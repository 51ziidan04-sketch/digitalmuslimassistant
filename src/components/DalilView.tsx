import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Layers, Search, X } from 'lucide-react';
import { DALIL_SECTIONS, DalilSection, DalilVerse } from '../data/dalilData';
import { IslamicReminder } from '../types';
import { GeometricMark } from './GeometricMark';

interface DalilViewProps {
  onSendToStudio: (reminder: IslamicReminder) => void;
}

type CategoryFilter = 'all' | DalilSection['id'];

export const DalilView: React.FC<DalilViewProps> = ({ onSendToStudio }) => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [dzikirTime, setDzikirTime] = useState<'morning' | 'afternoon'>(() =>
    new Date().getHours() >= 15 ? 'afternoon' : 'morning'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const totalCount = useMemo(
    () => DALIL_SECTIONS.reduce((sum, sec) => sum + sec.verses.length, 0),
    []
  );

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DALIL_SECTIONS.filter((sec) => filter === 'all' || sec.id === filter)
      .map((sec) => ({
        ...sec,
        verses: sec.verses.filter((v) => {
          if (sec.id === 'dzikir') {
            if (dzikirTime === 'morning' && v.timeOfDay === 'afternoon') return false;
            if (dzikirTime === 'afternoon' && v.timeOfDay === 'morning') return false;
          }
          if (!q) return true;
          const activeArabic =
            sec.id === 'dzikir' && dzikirTime === 'afternoon' && v.arabicAfternoon
              ? v.arabicAfternoon
              : v.arabic;
          const activeTranslation =
            sec.id === 'dzikir' && dzikirTime === 'afternoon' && v.translationAfternoon
              ? v.translationAfternoon
              : v.translation;
          return (
            v.surahRef.toLowerCase().includes(q) ||
            (v.subtitle ?? '').toLowerCase().includes(q) ||
            (v.repeatLabel ?? '').toLowerCase().includes(q) ||
            (sec.sourceAttribution ?? '').toLowerCase().includes(q) ||
            sec.title.toLowerCase().includes(q) ||
            activeTranslation.toLowerCase().includes(q) ||
            (v.note ?? '').toLowerCase().includes(q) ||
            activeArabic.includes(searchQuery.trim())
          );
        }),
      }))
      .filter((sec) => sec.verses.length > 0);
  }, [filter, dzikirTime, searchQuery]);

  const getResolvedText = (verse: DalilVerse) => {
    const useAfternoon = verse.sectionId === 'dzikir' && dzikirTime === 'afternoon';
    return {
      arabic: useAfternoon && verse.arabicAfternoon ? verse.arabicAfternoon : verse.arabic,
      translation:
        useAfternoon && verse.translationAfternoon
          ? verse.translationAfternoon
          : verse.translation,
    };
  };

  const handleCopy = async (verse: DalilVerse) => {
    const resolved = getResolvedText(verse);
    const payload = `${verse.surahRef}${verse.subtitle ? ` — ${verse.subtitle}` : ''}\n${resolved.arabic}\n"${resolved.translation}"${verse.note ? `\n(${verse.note})` : ''}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedId(verse.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === verse.id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleOpenInStudio = (verse: DalilVerse) => {
    const resolved = getResolvedText(verse);
    onSendToStudio({
      id: verse.id,
      theme: verse.subtitle ?? verse.sectionTitle,
      text: resolved.translation,
      source: verse.surahRef,
      reflectionTip: verse.note ?? verse.sectionTitle,
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Landscape Banner (Under Top Logo) with 4K Clarity, Fade Effect & Quotes */}
      <section
        aria-label="Dalil featured landscape banner"
        className="relative w-full aspect-[16/7] min-h-[220px] max-h-[380px] rounded-2xl overflow-hidden border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 bg-[#081421]"
      >
        {!bannerImgFailed ? (
          <img
            src="https://i.postimg.cc/ydCKZhbB/IMG-4002.jpg"
            alt="Quranic Dalil featured landscape visual"
            referrerPolicy="no-referrer"
            decoding="sync"
            fetchPriority="high"
            onError={() => setBannerImgFailed(true)}
            className="w-full h-full object-cover object-center contrast-[1.09] saturate-[1.1] brightness-[1.03] [image-rendering:high-quality]"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0B3B66] via-[#0891B2] to-[#081421] flex flex-col items-center justify-center p-8 text-center">
            <GeometricMark className="w-14 h-14 text-[#38BDF8] mb-3" />
            <p className="font-serif text-xl text-white">Quranic Foundations</p>
          </div>
        )}

        {/* Smooth Multi-Edge & Bottom Fade Overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081421]/92 via-[#0B3B66]/35 to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081421]/60 via-transparent to-[#081421]/45 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 ring-1 ring-inset ring-white/20 dark:ring-[#38BDF8]/20 shadow-[inset_0_0_52px_rgba(8,20,33,0.45)] pointer-events-none"
        />

        {/* Quotes Overlay */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-[#38BDF8]">
              Al-Furqan · Light for the Digital Age
            </p>
            <p className="font-serif text-lg sm:text-2xl leading-snug">
              &ldquo;Guidance from the Quran illuminates every choice, online and offline.&rdquo;
            </p>
          </div>
          <div className="sm:text-right max-w-xs shrink-0 space-y-1 border-t sm:border-t-0 pt-2 sm:pt-0 border-white/15">
            <p className="text-xs text-[#E0F2FE]/90 italic">
              &ldquo;Before you scroll, click, or share — let revelation be your compass.&rdquo;
            </p>
            <p className="text-[11px] font-medium text-[#22D3EE]">
              Tabayyun · Hifz al-Waqt · Adab
            </p>
          </div>
        </div>
      </section>

      {/* Header */}
      <section className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-[#0891B2] dark:text-[#38BDF8]">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Quranic Dalil &amp; Adhkar</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{totalCount} Entries</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Quranic Guidance &amp; Daily Dzikir
          </h1>
          <p className="text-sm text-[#0F2537]/75 dark:text-[#F0F9FF]/75 leading-relaxed">
            Foundational verses from the Noble Quran guiding time stewardship, prioritizing salah,
            ethical social media conduct, and Dzikir Pagi &amp; Petang compiled by Syaikh Sa&apos;id
            bin &apos;Ali bin Wahf Al-Qahtani.
          </p>
        </div>

        {/* Search Box */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#0F2537]/45 dark:text-[#F0F9FF]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Surah or keyword..."
            aria-label="Search Dalil verses"
            className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] pl-10 pr-9 py-2.5 text-sm text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#0F2537]/50 hover:text-[#0B3B66] dark:text-[#F0F9FF]/50 dark:hover:text-[#38BDF8] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </section>

      {/* Interactive Category Filter Controls */}
      <div
        role="tablist"
        aria-label="Dalil themes"
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          onClick={() => setFilter('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            filter === 'all'
              ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
              : 'bg-white/80 dark:bg-[#0D2034] border border-[#0B3B66]/15 dark:border-white/10 text-[#0F2537]/80 dark:text-[#F0F9FF]/80 hover:border-[#0891B2]'
          }`}
        >
          All Dalil ({totalCount})
        </button>
        {DALIL_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            role="tab"
            aria-selected={filter === sec.id}
            onClick={() => setFilter(sec.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              filter === sec.id
                ? 'bg-[#0B3B66] dark:bg-[#0284C7] text-white'
                : 'bg-white/80 dark:bg-[#0D2034] border border-[#0B3B66]/15 dark:border-white/10 text-[#0F2537]/80 dark:text-[#F0F9FF]/80 hover:border-[#0891B2]'
            }`}
          >
            {sec.number}. {sec.shortLabel} ({sec.verses.length})
          </button>
        ))}
      </div>

      {/* Sections & Verses */}
      {filteredSections.length === 0 ? (
        <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-10 text-center space-y-3">
          <p className="text-sm font-medium text-[#0F2537] dark:text-white">
            No matching Dalil found for &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredSections.map((section) => (
            <section key={section.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#0B3B66]/12 dark:border-white/10">
                <div className="space-y-0.5">
                  <h2 className="text-lg sm:text-xl font-semibold text-[#0B3B66] dark:text-[#38BDF8] tracking-tight">
                    {section.number}. {section.title}
                  </h2>
                  {section.sourceAttribution && (
                    <p className="text-xs font-medium text-[#0891B2] dark:text-[#22D3EE]">
                      Source: {section.sourceAttribution}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {section.id === 'dzikir' && (
                    <div
                      role="group"
                      aria-label="Select morning or afternoon dzikir"
                      className="inline-flex items-center p-0.5 rounded-lg bg-[#0B3B66]/8 dark:bg-white/8"
                    >
                      <button
                        type="button"
                        onClick={() => setDzikirTime('morning')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          dzikirTime === 'morning'
                            ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                            : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
                        }`}
                      >
                        Morning (Pagi)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDzikirTime('afternoon')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          dzikirTime === 'afternoon'
                            ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                            : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70 hover:text-[#0F2537] dark:hover:text-white'
                        }`}
                      >
                        Afternoon (Petang)
                      </button>
                    </div>
                  )}
                  <span className="text-xs font-mono tabular-nums text-[#0F2537]/55 dark:text-[#F0F9FF]/55">
                    {section.verses.length}{' '}
                    {section.id === 'dzikir'
                      ? section.verses.length === 1
                        ? 'dhikr'
                        : 'adhkar'
                      : section.verses.length === 1
                        ? 'verse'
                        : 'verses'}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {section.verses.map((verse) => {
                  const resolved = getResolvedText(verse);
                  return (
                  <article
                    key={verse.id}
                    className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5 sm:p-7 space-y-4"
                  >
                    {/* Header Metadata & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                        <span className="font-semibold text-[#0B3B66] dark:text-[#38BDF8]">
                          {verse.surahRef}
                        </span>
                        {verse.subtitle && (
                          <>
                            <span aria-hidden="true" className="text-[#0F2537]/35 dark:text-white/30">
                              ·
                            </span>
                            <span className="font-medium text-[#0891B2] dark:text-[#22D3EE]">
                              {verse.subtitle}
                            </span>
                          </>
                        )}
                        {verse.repeatLabel && (
                          <>
                            <span aria-hidden="true" className="text-[#0F2537]/35 dark:text-white/30">
                              ·
                            </span>
                            <span className="font-mono tabular-nums text-xs font-medium text-[#0F2537]/70 dark:text-[#F0F9FF]/75">
                              {verse.repeatLabel}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleCopy(verse)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0B3B66]/15 dark:border-white/15 text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 hover:border-[#0891B2] hover:text-[#0891B2] dark:hover:text-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {copiedId === verse.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#0891B2] dark:text-[#22D3EE]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenInStudio(verse)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0891B2]/12 hover:bg-[#0891B2]/20 dark:bg-[#38BDF8]/15 dark:hover:bg-[#38BDF8]/25 text-[#0B3B66] dark:text-[#38BDF8] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          <span>Layer Studio</span>
                        </button>
                      </div>
                    </div>

                    {/* Arabic Verse Block */}
                    <div
                      dir="rtl"
                      lang="ar"
                      style={{ fontFamily: '"Amiri", "Traditional Arabic", serif' }}
                      className="rounded-xl bg-[#F5FAFD] dark:bg-[#081421] border border-[#0B3B66]/8 dark:border-white/8 px-4 sm:px-6 py-4 sm:py-5 text-right text-2xl sm:text-[1.75rem] leading-[2.25] text-[#0B3B66] dark:text-[#F0F9FF]"
                    >
                      {resolved.arabic}
                    </div>

                    {/* Translation & Context Note */}
                    <div className="space-y-2">
                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#0F2537]/85 dark:text-[#F0F9FF]/85">
                        &ldquo;{resolved.translation}&rdquo;
                      </p>
                      {verse.note && (
                        <p className="text-xs text-[#0891B2] dark:text-[#38BDF8] font-medium">
                          Note: {verse.note}
                        </p>
                      )}
                    </div>
                  </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
