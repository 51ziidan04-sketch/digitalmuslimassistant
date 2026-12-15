import React, { useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_SVG_CARD } from '../data/islamicData';

interface SvgStudioViewProps {
  initialHeadline?: string;
  initialSubtitle?: string;
  initialReference?: string;
  onLogActivity: (title: string, category: 'Studio') => void;
}

interface LayerInfo {
  id: string;
  name: string;
  visible: boolean;
}

interface EditableTextNode {
  index: number;
  id: string;
  content: string;
}

function sanitizeSvgMarkup(rawSvg: string): string {
  return DOMPurify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true },
    ADD_ATTR: ['data-layer-name', 'rx', 'ry', 'letter-spacing', 'text-anchor'],
  });
}

function parseSvgStructure(svgString: string): {
  layers: LayerInfo[];
  texts: EditableTextNode[];
} {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgString, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return { layers: [], texts: [] };

    const gNodes = Array.from(svgEl.children).filter(
      (el) => el.tagName.toLowerCase() === 'g'
    );
    const layers: LayerInfo[] = gNodes.map((g, idx) => ({
      id: g.getAttribute('id') || `layer-${idx + 1}`,
      name:
        g.getAttribute('data-layer-name') ||
        g.getAttribute('id') ||
        `Layer ${idx + 1}`,
      visible: g.getAttribute('display') !== 'none',
    }));

    const textNodes = Array.from(svgEl.querySelectorAll('text'));
    const texts: EditableTextNode[] = textNodes.map((t, index) => ({
      index,
      id: t.getAttribute('id') || `Text ${index + 1}`,
      content: (t.textContent ?? '').replace(/\s+/g, ' ').trim(),
    }));

    return { layers, texts };
  } catch {
    return { layers: [], texts: [] };
  }
}

export const SvgStudioView: React.FC<SvgStudioViewProps> = ({
  initialHeadline,
  initialSubtitle,
  initialReference,
  onLogActivity,
}) => {
  const [svgMarkup, setSvgMarkup] = useState<string>(() =>
    sanitizeSvgMarkup(DEFAULT_SVG_CARD)
  );
  const [aiTheme, setAiTheme] = useState('Islamic Geometric Sanctuary');
  const [aiHeadline, setAiHeadline] = useState(
    initialHeadline || 'Technology with Purpose'
  );
  const [aiSubtitle, setAiSubtitle] = useState(
    initialSubtitle || 'Guard your heart, your eyes, and your hours in every digital space.'
  );
  const [aiReference, setAiReference] = useState(
    initialReference || 'SURAH AL-ASR · 103:1–3'
  );
  const [palette, setPalette] = useState<'blue' | 'white' | 'midnight'>('blue');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quick color controls
  const [bgColor, setBgColor] = useState('#0B3B66');
  const [accentColor, setAccentColor] = useState('#22D3EE');
  const [textColor, setTextColor] = useState('#FFFFFF');

  // If navigated from Dashboard Daily Reminder, update the live SVG text nodes immediately
  useEffect(() => {
    if (!initialHeadline && !initialSubtitle && !initialReference) return;
    setAiHeadline(initialHeadline || 'Islamic Digital Reminder');
    setAiSubtitle(initialSubtitle || '');
    setAiReference(initialReference || '');

    const parser = new DOMParser();
    const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
    const headlineEl = doc.querySelector('#svg-headline');
    const subtitleEl = doc.querySelector('#svg-subtitle');
    const refEl = doc.querySelector('#svg-reference');

    if (headlineEl && initialHeadline) headlineEl.textContent = initialHeadline;
    if (refEl && initialReference) refEl.textContent = initialReference.toUpperCase();
    if (subtitleEl && initialSubtitle) {
      const words = initialSubtitle.split(' ');
      const mid = Math.ceil(words.length / 2);
      const line1 = words.slice(0, mid).join(' ');
      const line2 = words.slice(mid).join(' ');
      subtitleEl.innerHTML = '';
      const t1 = doc.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      t1.setAttribute('x', '400');
      t1.setAttribute('dy', '0');
      t1.textContent = line1;
      subtitleEl.appendChild(t1);
      if (line2) {
        const t2 = doc.createElementNS('http://www.w3.org/2000/svg', 'tspan');
        t2.setAttribute('x', '400');
        t2.setAttribute('dy', '26');
        t2.textContent = line2;
        subtitleEl.appendChild(t2);
      }
    }
    const serialized = new XMLSerializer().serializeToString(doc.documentElement);
    setSvgMarkup(sanitizeSvgMarkup(serialized));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHeadline, initialSubtitle, initialReference]);

  const sanitizedSvg = useMemo(() => sanitizeSvgMarkup(svgMarkup), [svgMarkup]);
  const { layers, texts } = useMemo(
    () => parseSvgStructure(sanitizedSvg),
    [sanitizedSvg]
  );

  const mutateSvg = (mutator: (svgEl: SVGSVGElement, doc: Document) => void) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitizedSvg, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return;
    mutator(svgEl, doc);
    const serialized = new XMLSerializer().serializeToString(svgEl);
    setSvgMarkup(sanitizeSvgMarkup(serialized));
  };

  const handleToggleLayer = (layerId: string) => {
    mutateSvg((svgEl) => {
      const target = Array.from(svgEl.children).find(
        (el, i) => (el.getAttribute('id') || `layer-${i + 1}`) === layerId
      );
      if (!target) return;
      const isHidden = target.getAttribute('display') === 'none';
      if (isHidden) {
        target.removeAttribute('display');
      } else {
        target.setAttribute('display', 'none');
      }
    });
  };

  const handleReorderLayer = (layerId: string, direction: 'up' | 'down') => {
    mutateSvg((svgEl) => {
      const gNodes = Array.from(svgEl.children).filter(
        (el) => el.tagName.toLowerCase() === 'g'
      );
      const idx = gNodes.findIndex(
        (el, i) => (el.getAttribute('id') || `layer-${i + 1}`) === layerId
      );
      if (idx === -1) return;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= gNodes.length) return;

      const nodeA = gNodes[idx];
      const nodeB = gNodes[swapIdx];
      if (direction === 'up') {
        svgEl.insertBefore(nodeA, nodeB);
      } else {
        svgEl.insertBefore(nodeB, nodeA);
      }
    });
  };

  const handleEditTextNode = (textIndex: number, newValue: string) => {
    mutateSvg((svgEl) => {
      const nodes = Array.from(svgEl.querySelectorAll('text'));
      const target = nodes[textIndex];
      if (!target) return;
      target.textContent = newValue;
    });
  };

  const handleApplyPaletteColors = (bg: string, accent: string, text: string) => {
    setBgColor(bg);
    setAccentColor(accent);
    setTextColor(text);
    mutateSvg((svgEl) => {
      const bgRect = svgEl.querySelector('#layer-backdrop rect, rect');
      if (bgRect) bgRect.setAttribute('fill', bg);

      svgEl
        .querySelectorAll('#layer-geometry [stroke], #layer-arch [stroke]')
        .forEach((el) => el.setAttribute('stroke', accent));

      const headline = svgEl.querySelector('#svg-headline');
      if (headline) headline.setAttribute('fill', text);
      const subtitle = svgEl.querySelector('#svg-subtitle');
      if (subtitle) subtitle.setAttribute('fill', text);
      const ref = svgEl.querySelector('#svg-reference');
      if (ref) ref.setAttribute('fill', accent);
    });
  };

  const handleGenerateAiCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiHeadline.trim()) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/generate-svg-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: aiTheme,
          headline: aiHeadline,
          subtitle: aiSubtitle,
          reference: aiReference,
          palette,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not generate layered SVG card.');
      }
      setSvgMarkup(sanitizeSvgMarkup(json.svgMarkup));
      onLogActivity(`Designed layered SVG card: "${aiHeadline.slice(0, 32)}"`, 'Studio');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate SVG.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExportSvg = () => {
    const blob = new Blob([sanitizedSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'digital-muslim-reminder.svg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onLogActivity('Exported editable reminder graphic (.svg)', 'Studio');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#0F2537] dark:text-white tracking-tight">
            Editable Reminder Layer Studio
          </h1>
          <p className="text-sm text-[#0F2537]/70 dark:text-[#F0F9FF]/70 mt-1">
            Generate layered Islamic geometric reminder graphics, toggle &amp; reorder vector layers,
            edit typography live, and export clean SVG files.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSvgMarkup(sanitizeSvgMarkup(DEFAULT_SVG_CARD))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B3B66]/20 dark:border-white/15 text-xs font-medium text-[#0F2537] dark:text-white hover:bg-[#0B3B66]/6 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Template
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export .SVG
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Sanitized SVG Canvas + AI Composer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-5">
            <div className="flex items-center justify-between text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60 mb-3">
              <span>Live Vector Canvas · Sanitized SVG Layers</span>
              <span className="font-mono tabular-nums">{layers.length} layers</span>
            </div>
            <div
              className="w-full rounded-xl overflow-hidden border border-[#0B3B66]/10 dark:border-white/10 bg-[#0B3B66]/5 [&_svg]:w-full [&_svg]:h-auto [&_svg]:block"
              dangerouslySetInnerHTML={{ __html: sanitizedSvg }}
            />
          </div>

          <form
            onSubmit={handleGenerateAiCard}
            className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
                AI Layered Graphic Generator
              </h2>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B3B66]/8 dark:bg-white/8">
                {(['blue', 'white', 'midnight'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPalette(p)}
                    className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                      palette === p
                        ? 'bg-white dark:bg-[#0284C7] text-[#0B3B66] dark:text-white shadow-sm'
                        : 'text-[#0F2537]/70 dark:text-[#F0F9FF]/70'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                  Geometric Theme
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={aiTheme}
                  onChange={(e) => setAiTheme(e.target.value)}
                  className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                  Quran / Hadith Citation
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={aiReference}
                  onChange={(e) => setAiReference(e.target.value)}
                  className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                Headline
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={aiHeadline}
                onChange={(e) => setAiHeadline(e.target.value)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2537]/75 dark:text-[#F0F9FF]/75 mb-1">
                Reminder Quote / Message
              </label>
              <input
                type="text"
                maxLength={220}
                value={aiSubtitle}
                onChange={(e) => setAiSubtitle(e.target.value)}
                className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-sm text-[#0F2537] dark:text-white"
              />
            </div>

            {error && (
              <p className="text-xs text-red-700 dark:text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B3B66] hover:bg-[#0891B2] dark:bg-[#0284C7] dark:hover:bg-[#06B6D4] disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#22D3EE] dark:text-white" />
              {generating ? 'Composing Layered SVG...' : 'Generate New Layered SVG Card'}
            </button>
          </form>
        </div>

        {/* Right: Layer Controls, Live Text Editing & Color Restyling */}
        <div className="lg:col-span-5 space-y-6">
          {/* Layer Stack */}
          <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6">
            <h2 className="text-base font-semibold text-[#0F2537] dark:text-white mb-1">
              Vector Layers (&lt;g&gt;)
            </h2>
            <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60 mb-4">
              Toggle visibility or reorder paint stack order
            </p>

            {layers.length === 0 ? (
              <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                No &lt;g&gt; layer groups detected in the current SVG.
              </p>
            ) : (
              <div className="divide-y divide-[#0B3B66]/10 dark:divide-white/10">
                {layers.map((layer, idx) => (
                  <div
                    key={layer.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          layer.visible
                            ? 'text-[#0F2537] dark:text-white'
                            : 'text-[#0F2537]/40 dark:text-[#F0F9FF]/40 line-through'
                        }`}
                      >
                        {layer.name}
                      </p>
                      <p className="text-[11px] font-mono text-[#0F2537]/50 dark:text-[#F0F9FF]/50 truncate">
                        #{layer.id}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleReorderLayer(layer.id, 'up')}
                        aria-label={`Move ${layer.name} down in paint order`}
                        className="p-1.5 rounded-lg text-[#0F2537]/65 dark:text-[#F0F9FF]/65 hover:bg-[#0B3B66]/8 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === layers.length - 1}
                        onClick={() => handleReorderLayer(layer.id, 'down')}
                        aria-label={`Move ${layer.name} up in paint order`}
                        className="p-1.5 rounded-lg text-[#0F2537]/65 dark:text-[#F0F9FF]/65 hover:bg-[#0B3B66]/8 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleLayer(layer.id)}
                        aria-label={`Toggle visibility for ${layer.name}`}
                        className="p-1.5 rounded-lg text-[#0891B2] dark:text-[#38BDF8] hover:bg-[#0B3B66]/8 cursor-pointer"
                      >
                        {layer.visible ? (
                          <Eye className="w-4 h-4" />
                        ) : (
                          <EyeOff className="w-4 h-4 opacity-50" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Text Editor */}
          <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
              Live Typography Copy (&lt;text&gt;)
            </h2>
            {texts.length === 0 ? (
              <p className="text-xs text-[#0F2537]/60 dark:text-[#F0F9FF]/60">
                No &lt;text&gt; elements present.
              </p>
            ) : (
              texts.map((t) => (
                <div key={`${t.id}-${t.index}`}>
                  <label className="block text-[11px] font-mono text-[#0F2537]/60 dark:text-[#F0F9FF]/60 mb-1">
                    {t.id}
                  </label>
                  <input
                    type="text"
                    value={t.content}
                    onChange={(e) => handleEditTextNode(t.index, e.target.value)}
                    className="w-full rounded-xl border border-[#0B3B66]/20 dark:border-white/15 bg-white dark:bg-[#081421] px-3 py-2 text-xs text-[#0F2537] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0891B2]"
                  />
                </div>
              ))
            )}
          </div>

          {/* Live Color Restyler */}
          <div className="glass-surface rounded-2xl border border-[#0B3B66]/12 dark:border-[#38BDF8]/20 p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#0F2537] dark:text-white">
              Restyle Colors
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <label className="block text-xs text-[#0F2537]/75 dark:text-[#F0F9FF]/75">
                <span className="block mb-1">Backdrop</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) =>
                    handleApplyPaletteColors(e.target.value, accentColor, textColor)
                  }
                  className="w-full h-9 rounded-lg cursor-pointer border border-[#0B3B66]/20"
                />
              </label>
              <label className="block text-xs text-[#0F2537]/75 dark:text-[#F0F9FF]/75">
                <span className="block mb-1">Cyan / Arch</span>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) =>
                    handleApplyPaletteColors(bgColor, e.target.value, textColor)
                  }
                  className="w-full h-9 rounded-lg cursor-pointer border border-[#0B3B66]/20"
                />
              </label>
              <label className="block text-xs text-[#0F2537]/75 dark:text-[#F0F9FF]/75">
                <span className="block mb-1">Typography</span>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) =>
                    handleApplyPaletteColors(bgColor, accentColor, e.target.value)
                  }
                  className="w-full h-9 rounded-lg cursor-pointer border border-[#0B3B66]/20"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleApplyPaletteColors('#0B3B66', '#22D3EE', '#FFFFFF')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0B3B66] text-white cursor-pointer"
              >
                Ocean Blue &amp; Cyan
              </button>
              <button
                type="button"
                onClick={() => handleApplyPaletteColors('#F5FAFD', '#0891B2', '#0F2537')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F5FAFD] text-[#0F2537] border border-[#0B3B66]/20 cursor-pointer"
              >
                Ice White &amp; Cyan
              </button>
              <button
                type="button"
                onClick={() => handleApplyPaletteColors('#081421', '#38BDF8', '#F0F9FF')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#081421] text-[#F0F9FF] cursor-pointer"
              >
                Midnight Cyan
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
