import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Flag,
  OctagonAlert,
  Play,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  SLOT_LABELS,
  type ClarityScore,
  type RequirementStatus,
  type ScopeCreepFlag,
  type ScopeCreepRisk,
  type ScopeItem,
  type SlotOwner,
  type VerificationReport,
} from '../types/brief';
import { ClarityGauge } from './ClarityGauge';
import { StatusBadge } from './StatusBadge';

interface AuditPanelProps {
  items: ScopeItem[];
  clarityScore: ClarityScore;
  redFlags: ScopeCreepFlag[];
  scopeCreepRisk: ScopeCreepRisk;
  verificationReport: VerificationReport;
  guardrailPulseId: number;
  onHighlightItem: (id: string | null) => void;
  onUpdateItemTitle: (id: string, title: string) => void;
  onUpdateItemOwner: (id: string, owner?: SlotOwner) => void;
  onToggleBlocksKickoff: (id: string) => void;
  onTestGuardrail: () => void;
  onLoadFullDemo: () => void;
  onOpenVerification: () => void;
}

const OWNER_OPTIONS: Array<{ id: SlotOwner; label: string }> = [
  { id: 'client', label: 'Client' },
  { id: 'builder', label: 'Builder' },
  { id: 'vendor', label: 'Vendor' },
];

type StatusFilter = 'all' | RequirementStatus;

const FILTERS: Array<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'All (5)' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'unclear', label: 'Unclear' },
  { id: 'missing', label: 'To be confirmed' },
];

export function AuditPanel({
  items,
  clarityScore,
  redFlags,
  scopeCreepRisk,
  verificationReport,
  guardrailPulseId,
  onHighlightItem,
  onUpdateItemTitle,
  onUpdateItemOwner,
  onToggleBlocksKickoff,
  onTestGuardrail,
  onLoadFullDemo,
  onOpenVerification,
}: AuditPanelProps) {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const blockerCount = items.filter((item) => item.blocksKickoff).length;

  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.status === filter);

  const riskPercent =
    scopeCreepRisk === 'High' ? 92 : scopeCreepRisk === 'Medium' ? 54 : 16;
  const riskBarColor =
    scopeCreepRisk === 'High'
      ? 'bg-red-600'
      : scopeCreepRisk === 'Medium'
        ? 'bg-amber-500'
        : 'bg-emerald-600';
  const riskBadgeClass =
    scopeCreepRisk === 'High'
      ? 'stamp-missing'
      : scopeCreepRisk === 'Medium'
        ? 'stamp-unclear'
        : 'stamp-confirmed';

  return (
    <div className="space-y-4">
      {/* Top Clarity & Action Card */}
      <div className="skeuo-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <ClarityGauge score={clarityScore} size="lg" />

          <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
            <button
              type="button"
              onClick={onLoadFullDemo}
              className="skeuo-btn-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
            >
              <Play className="h-3.5 w-3.5" />
              Load Full Demo
            </button>

            <button
              type="button"
              onClick={onTestGuardrail}
              className="skeuo-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-red-800"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Test Guardrail
            </button>

            <button
              type="button"
              onClick={onOpenVerification}
              className="skeuo-well-light inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-200/70"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
              {verificationReport.exactCount +
                verificationReport.normalizedCount +
                verificationReport.fuzzyCount}{' '}
              verified · {verificationReport.rejectedCount} rejected
            </button>
            {blockerCount > 0 && (
              <span className="stamp-missing inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold">
                <OctagonAlert className="h-3.5 w-3.5 shrink-0" />
                {blockerCount} Kickoff Blocker{blockerCount === 1 ? '' : 's'}
              </span>
            )}
          </div>
        </div>

        {/* 5-Slot Mini Breakdown Bar */}
        <div className="mt-4 grid min-w-0 grid-cols-5 gap-1.5">
          {clarityScore.breakdown.map((b) => (
            <div
              key={b.slot}
              className="skeuo-well-light flex min-w-0 flex-col items-center rounded-lg px-1 py-1.5 text-center"
            >
              <span className="truncate text-[10px] font-semibold text-slate-700 max-w-full">
                {b.label.split(' ')[0]}
              </span>
              <span
                className={`mt-0.5 font-mono text-[11px] font-bold tabular-nums ${
                  b.points === 20
                    ? 'text-emerald-800'
                    : b.points === 8
                      ? 'text-amber-800'
                      : 'text-red-800'
                }`}
              >
                +{b.points}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Scope-Creep Red Flag Risk Meter */}
      <div className="skeuo-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-slate-800" />
            <h3 className="font-display text-sm font-bold text-slate-950">
              Scope-Creep Red Flag Meter
            </h3>
          </div>
          <span
            className={`${riskBadgeClass} inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold`}
          >
            {scopeCreepRisk} Risk ({redFlags.length})
          </span>
        </div>

        <div className="skeuo-well mt-3 h-3 w-full overflow-hidden rounded-full p-0.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${riskPercent}%` }}
            transition={{ type: 'spring', stiffness: 180, damping: 24 }}
            className={`h-full rounded-full ${riskBarColor}`}
          />
        </div>

        {redFlags.length === 0 ? (
          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" />
            No classic scope-creep phrases detected in this message.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {redFlags.map((flag) => (
              <div
                key={flag.id}
                className="rounded-xl border border-rose-200 bg-rose-50/75 px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-rose-900">
                    &ldquo;{flag.quote}&rdquo;
                  </span>
                  <span className="rounded bg-rose-200/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-950">
                    {flag.severity} · [{flag.span[0]}, {flag.span[1]}]
                  </span>
                </div>
                <p className="mt-1 text-slate-800">{flag.warning}</p>
                <p className="mt-0.5 font-semibold text-rose-900">
                  Guard: {flag.recommendedGuard}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filter Tabs with layoutId Spring */}
      <div
        className="skeuo-well flex flex-wrap gap-1 rounded-xl p-1"
        role="tablist"
        aria-label="Filter scope items by status"
      >
        {FILTERS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`relative flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                active ? 'text-slate-950' : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="audit-filter-slider"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="skeuo-pill-active-light absolute inset-0 rounded-lg"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 5 Mandatory Scope Slot Cards */}
      <div className="space-y-3">
        {visibleItems.length === 0 ? (
          <div className="skeuo-well-light rounded-2xl p-6 text-center text-xs font-medium text-slate-600">
            No slots match this filter.
          </div>
        ) : (
          visibleItems.map((item, idx) => {
            const isGuardrailCaught = item.matchType === 'rejected' && item.slot === 'deadline';
            return (
              <motion.article
                key={`${item.id}-${isGuardrailCaught ? guardrailPulseId : 'base'}`}
                initial={
                  isGuardrailCaught && guardrailPulseId > 0
                    ? { x: -8, scale: 1.01 }
                    : { opacity: 0, y: 10 }
                }
                animate={
                  isGuardrailCaught && guardrailPulseId > 0
                    ? { x: [0, -8, 8, -5, 5, 0], scale: [1, 1.015, 1], opacity: 1 }
                    : { opacity: 1, y: 0, x: 0 }
                }
                transition={
                  isGuardrailCaught && guardrailPulseId > 0
                    ? { duration: 0.48, ease: 'easeInOut' }
                    : { delay: idx * 0.04, type: 'spring', stiffness: 360, damping: 30 }
                }
                onMouseEnter={() => onHighlightItem(item.id)}
                onMouseLeave={() => onHighlightItem(null)}
                className={`skeuo-card relative overflow-hidden rounded-2xl p-4 transition-shadow ${
                  isGuardrailCaught ? 'ring-2 ring-red-400' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-slate-950">
                      {SLOT_LABELS[item.slot]}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-slate-600">
                      {item.status === 'confirmed'
                        ? '20 pts'
                        : item.status === 'unclear'
                          ? '8 pts'
                          : '0 pts'}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>

                {/* Inline Editable Summary */}
                <div className="mt-2.5">
                  <label htmlFor={`slot-title-${item.id}`} className="sr-only">
                    Editable summary for {SLOT_LABELS[item.slot]}
                  </label>
                  <input
                    id={`slot-title-${item.id}`}
                    type="text"
                    value={item.title}
                    onChange={(e) => onUpdateItemTitle(item.id, e.target.value)}
                    className="skeuo-well w-full rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none"
                  />
                </div>

                {/* Verbatim Quote Slot */}
                {item.sourceQuote && (
                  <div className="skeuo-well-light mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2">
                    <span className="font-mono text-[11px] font-medium text-slate-800">
                      &ldquo;{item.sourceQuote}&rdquo;
                    </span>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-slate-700">
                      <span className="rounded bg-white px-1.5 py-0.5 shadow-sm">
                        {item.matchType}
                        {item.matchType === 'fuzzy' && item.similarity
                          ? ` ${Math.round(item.similarity * 100)}%`
                          : ''}
                      </span>
                      {item.span && (
                        <span className="text-slate-600">
                          [{item.span[0]}, {item.span[1]}]
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Guardrail Stamp Overlay Badge when rejected */}
                {isGuardrailCaught && (
                  <motion.div
                    initial={{ scale: 1.6, rotate: -10, opacity: 0 }}
                    animate={{ scale: 1, rotate: -2, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    className="stamp-missing mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wide"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Guardrail Caught &amp; Downgraded
                  </motion.div>
                )}

                <p className="mt-2 text-[11px] leading-relaxed text-slate-700">
                  {item.rationale}
                </p>

                {/* Named Owner & Kickoff Blocker Tactile Pills */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                      <User className="h-3 w-3 shrink-0" />
                      Owner
                    </span>
                    {OWNER_OPTIONS.map((opt) => {
                      const active = item.owner === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onUpdateItemOwner(item.id, active ? undefined : opt.id)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                            active
                              ? 'skeuo-btn-primary'
                              : 'skeuo-btn text-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    aria-pressed={Boolean(item.blocksKickoff)}
                    onClick={() => onToggleBlocksKickoff(item.id)}
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                      item.blocksKickoff ? 'stamp-missing' : 'skeuo-btn text-slate-700'
                    }`}
                  >
                    <OctagonAlert className="h-3 w-3 shrink-0" />
                    <span>{item.blocksKickoff ? 'Blocks Kickoff' : 'Flag Blocker'}</span>
                  </button>
                </div>
              </motion.article>
            );
          })
        )}
      </div>
    </div>
  );
}
