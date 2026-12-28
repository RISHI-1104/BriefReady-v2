import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { SLOT_LABELS, type VerificationReport } from '../types/brief';

interface VerificationDrawerProps {
  open: boolean;
  onClose: () => void;
  report: VerificationReport;
}

export function VerificationDrawer({ open, onClose, report }: VerificationDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Quote Verification Report"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-slate-900/35 backdrop-blur-[3px]"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="skeuo-card relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-slate-300/80 p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    report.guardrailTriggered ? 'stamp-missing' : 'stamp-confirmed'
                  }`}
                >
                  {report.guardrailTriggered ? (
                    <ShieldAlert className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    Quote Verification Log
                  </h2>
                  <p className="text-xs text-slate-600">
                    3-Tier guardrail: Exact → Normalized → Fuzzy (≥ 85%)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="skeuo-btn rounded-lg p-1.5 text-slate-700"
                aria-label="Close Verification Log"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Summary KPI Wells */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[
                { label: 'Exact', val: report.exactCount, cls: 'text-emerald-800' },
                { label: 'Norm.', val: report.normalizedCount, cls: 'text-blue-800' },
                { label: 'Fuzzy', val: report.fuzzyCount, cls: 'text-amber-800' },
                { label: 'Rejected', val: report.rejectedCount, cls: 'text-red-800' },
              ].map((stat) => (
                <div key={stat.label} className="skeuo-well-light rounded-xl px-2 py-2.5 text-center">
                  <div className={`font-mono text-lg font-bold tabular-nums ${stat.cls}`}>
                    {stat.val}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-700">{stat.label}</div>
                </div>
              ))}
            </div>

            {report.guardrailTriggered && (
              <div className="stamp-missing mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Guardrail Active:</strong> {report.rejectedCount} unverified or fabricated quote
                  {report.rejectedCount === 1 ? ' was' : 's were'} automatically blocked and downgraded to{' '}
                  <strong>To be confirmed</strong>.
                </span>
              </div>
            )}

            <div className="paper-rule my-4" />

            {report.entries.length === 0 ? (
              <div className="skeuo-well-light rounded-xl p-6 text-center text-xs text-slate-600">
                No quotes checked yet. Paste a client request and run Analyze to inspect every span.
              </div>
            ) : (
              <div className="space-y-2.5">
                {report.entries.map((entry) => {
                  const isRejected = entry.matchType === 'rejected';
                  const isFuzzy = entry.matchType === 'fuzzy';
                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border p-3 ${
                        isRejected
                          ? 'border-red-300 bg-red-50/70'
                          : isFuzzy
                            ? 'border-amber-300 bg-amber-50/60'
                            : 'skeuo-card-soft'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {SLOT_LABELS[entry.slot]}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            isRejected
                              ? 'stamp-missing'
                              : isFuzzy
                                ? 'stamp-unclear'
                                : 'stamp-confirmed'
                          }`}
                        >
                          {isRejected ? (
                            <ShieldAlert className="h-3 w-3" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {entry.matchType}
                          {entry.similarity !== undefined && entry.matchType === 'fuzzy'
                            ? ` (${Math.round(entry.similarity * 100)}%)`
                            : ''}
                        </span>
                      </div>

                      <div className="skeuo-well mt-2 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-800">
                        &ldquo;{entry.claimedQuote}&rdquo;
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                        <span>{entry.actionTaken}</span>
                        {entry.span && (
                          <span className="font-mono text-[10px] font-semibold text-slate-600">
                            [{entry.span[0]}, {entry.span[1]}]
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
