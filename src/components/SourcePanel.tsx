import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Eraser,
  Flag,
  RefreshCw,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/samples';
import type { ScopeCreepFlag, ScopeItem } from '../types/brief';

interface SourcePanelProps {
  text: string;
  analyzedText: string;
  onChange: (text: string) => void;
  onAnalyze: () => void;
  onClear: () => void;
  onLoadPreset: (presetId: string) => void;
  items: ScopeItem[];
  redFlags: ScopeCreepFlag[];
  highlightedItemId: string | null;
  analyzing: boolean;
}

interface HighlightSegment {
  text: string;
  kind: 'plain' | 'confirmed' | 'unclear' | 'redflag';
  active?: boolean;
  label?: string;
}

export function SourcePanel({
  text,
  analyzedText,
  onChange,
  onAnalyze,
  onClear,
  onLoadPreset,
  items,
  redFlags,
  highlightedItemId,
  analyzing,
}: SourcePanelProps) {
  const isStale = text.trim() !== analyzedText.trim();

  const segments = useMemo<HighlightSegment[]>(() => {
    if (!analyzedText) return [];
    const spans: Array<{
      start: number;
      end: number;
      kind: 'confirmed' | 'unclear' | 'redflag';
      active: boolean;
      label: string;
    }> = [];

    for (const item of items) {
      if (!item.span || item.status === 'missing') continue;
      spans.push({
        start: item.span[0],
        end: item.span[1],
        kind: item.status === 'confirmed' ? 'confirmed' : 'unclear',
        active: item.id === highlightedItemId,
        label: item.slot,
      });
    }

    for (const flag of redFlags) {
      spans.push({
        start: flag.span[0],
        end: flag.span[1],
        kind: 'redflag',
        active: false,
        label: `Red Flag: ${flag.phrase}`,
      });
    }

    // Sort: active first, then earlier start, then redflag priority
    spans.sort((a, b) => a.start - b.start || (a.active ? -1 : 1));

    const result: HighlightSegment[] = [];
    let cursor = 0;

    for (const span of spans) {
      if (span.start < cursor || span.end <= span.start || span.end > analyzedText.length) continue;
      if (span.start > cursor) {
        result.push({ text: analyzedText.slice(cursor, span.start), kind: 'plain' });
      }
      result.push({
        text: analyzedText.slice(span.start, span.end),
        kind: span.kind,
        active: span.active,
        label: span.label,
      });
      cursor = span.end;
    }

    if (cursor < analyzedText.length) {
      result.push({ text: analyzedText.slice(cursor), kind: 'plain' });
    }
    return result;
  }, [analyzedText, items, redFlags, highlightedItemId]);

  return (
    <section
      aria-label="Client message input"
      className="skeuo-card flex w-full min-w-0 flex-col gap-4 rounded-2xl p-4 sm:p-5 lg:sticky lg:top-20"
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-bold text-slate-950">Raw Client Request</h2>
          <p className="text-[11px] font-medium text-slate-600">
            Paste WhatsApp, email, or call notes — never silently edited.
          </p>
        </div>
        <span className="skeuo-well-light shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
          {text.length} chars
        </span>
      </div>

      {/* Live Stale-Text Warning Banner */}
      <AnimatePresence>
        {isStale && (
          <motion.div
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="min-w-0 overflow-hidden"
          >
            <div
              role="status"
              className="stamp-unclear flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <div className="flex min-w-0 items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span className="min-w-0">Text edited — click Re-Analyze to refresh highlights</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Recessed Input Well */}
      <div className="min-w-0 space-y-1.5">
        <label htmlFor="raw-client-request" className="sr-only">
          Raw client message
        </label>
        <textarea
          id="raw-client-request"
          rows={5}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder='e.g., "Build a modern website quickly. Should only take a minute..."'
          className="skeuo-well w-full min-w-0 resize-y rounded-xl p-3 font-sans text-sm leading-relaxed text-slate-900 placeholder:text-slate-500 focus:outline-none"
        />
      </div>

      {/* Quick Preset Pills (horizontally scrollable on mobile) */}
      <div
        className="no-scrollbar flex w-full min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 whitespace-nowrap"
        aria-label="Sample presets"
      >
        <span className="mr-0.5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-600">
          <Sparkles className="h-3 w-3 shrink-0" />
          Try:
        </span>
        {SAMPLE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onLoadPreset(preset.id)}
            className="skeuo-btn shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold text-slate-800"
          >
            {preset.shortLabel}
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={analyzing}
          className="skeuo-btn-accent inline-flex min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-60"
        >
          {isStale ? (
            <RefreshCw className={`h-4 w-4 shrink-0 ${analyzing ? 'animate-spin' : ''}`} />
          ) : (
            <SearchCheck className={`h-4 w-4 shrink-0 ${analyzing ? 'animate-pulse' : ''}`} />
          )}
          <span>
            {analyzing ? 'Analyzing...' : isStale ? 'Re-Analyze Request' : 'Analyze Request'}
          </span>
        </button>

        <button
          type="button"
          onClick={onClear}
          className="skeuo-btn inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800"
        >
          <Eraser className="h-3.5 w-3.5 shrink-0" />
          Clear
        </button>
      </div>

      <div className="paper-rule" />

      {/* Highlighted Verbatim Evidence Mirror */}
      <div className="min-w-0 space-y-2">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-800">Verified Quote Highlights</h3>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold text-slate-700">
            <span className="inline-flex shrink-0 items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-emerald-500 bg-emerald-200" />
              Confirmed
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-amber-500 bg-amber-200" />
              Unclear
            </span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-sm border border-rose-500 bg-rose-200" />
              Red Flag
            </span>
          </div>
        </div>

        <div
          className={`skeuo-well-light min-h-[96px] w-full min-w-0 break-words rounded-xl p-3 font-mono text-xs leading-relaxed text-slate-900 ${
            isStale ? 'opacity-65' : ''
          }`}
        >
          {segments.length === 0 ? (
            <span className="font-sans text-slate-600">
              No text analyzed yet. Paste a message and click Analyze Request.
            </span>
          ) : (
            segments.map((seg, idx) => {
              if (seg.kind === 'plain') {
                return <span key={idx}>{seg.text}</span>;
              }
              const cls =
                seg.kind === 'confirmed'
                  ? seg.active
                    ? 'bg-emerald-300 text-emerald-950 ring-2 ring-emerald-600'
                    : 'bg-emerald-200/80 text-emerald-950 border-b-2 border-emerald-600'
                  : seg.kind === 'unclear'
                    ? seg.active
                      ? 'bg-amber-300 text-amber-950 ring-2 ring-amber-600'
                      : 'bg-amber-200/80 text-amber-950 border-b-2 border-amber-600'
                    : 'bg-rose-200/80 text-rose-950 border-b-2 border-rose-600 underline decoration-wavy decoration-rose-600';
              return (
                <mark
                  key={idx}
                  title={seg.label}
                  className={`rounded px-1 py-0.5 font-medium transition-all ${cls}`}
                >
                  {seg.kind === 'redflag' ? (
                    <>
                      <span className="whitespace-nowrap">
                        <Flag className="mr-1 inline h-2.5 w-2.5 align-[-1px]" />
                        {seg.text.split(' ')[0]}
                      </span>
                      {seg.text.includes(' ') ? ` ${seg.text.slice(seg.text.indexOf(' ') + 1)}` : ''}
                    </>
                  ) : (
                    seg.text
                  )}
                </mark>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
