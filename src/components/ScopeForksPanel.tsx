import { motion } from 'motion/react';
import { FilePlus2, GitFork, Info } from 'lucide-react';
import { SLOT_LABELS, type ScopeFork } from '../types/brief';

interface ScopeForksPanelProps {
  forks: ScopeFork[];
  onSelectPreviewOption: (forkId: string, optionId: string) => void;
  onUpdateCustomNote: (forkId: string, note: string) => void;
  onGoToChangeOrders: () => void;
}

export function ScopeForksPanel({
  forks,
  onSelectPreviewOption,
  onUpdateCustomNote,
  onGoToChangeOrders,
}: ScopeForksPanelProps) {
  return (
    <div className="space-y-4">
      {/* Invariant Callout */}
      <div className="skeuo-well-light flex items-start gap-2.5 rounded-2xl p-3.5 text-xs leading-relaxed text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
        <div>
          <strong className="font-bold text-slate-900">Safety Invariant:</strong> Previewing an
          option below lets you compare effort and timeline trade-offs — it{' '}
          <strong className="font-semibold text-slate-900">never</strong> marks a scope slot{' '}
          <code className="font-mono font-semibold">Confirmed</code>. Selecting a{' '}
          <span className="font-semibold text-red-800">High Effort</span> option drafts a sequential{' '}
          <code className="font-mono font-semibold">CO-01</code> Change Order automatically.
        </div>
      </div>

      {forks.length === 0 ? (
        <div className="skeuo-card rounded-2xl p-8 text-center text-sm font-medium text-slate-700">
          All 5 core scope slots are confirmed — zero open Scope Forks right now.
        </div>
      ) : (
        forks.map((fork, idx) => {
          const selectedOpt = fork.options.find((o) => o.id === fork.selectedPreviewOptionId);
          return (
            <motion.article
              key={fork.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, type: 'spring', stiffness: 340, damping: 28 }}
              className="skeuo-card rounded-2xl p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="skeuo-well flex h-7 w-7 items-center justify-center rounded-lg text-blue-700">
                    <GitFork className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                      {SLOT_LABELS[fork.slot]} · Trigger:{' '}
                      <code className="font-mono text-slate-900">&ldquo;{fork.triggerTerm}&rdquo;</code>
                    </span>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    fork.priority === 'P1'
                      ? 'stamp-missing'
                      : fork.priority === 'P2'
                        ? 'stamp-unclear'
                        : 'bg-slate-200 text-slate-800'
                  }`}
                >
                  {fork.priority}
                </span>
              </div>

              <h3 className="mt-2.5 font-display text-sm font-bold text-slate-950">
                {fork.question}
              </h3>

              {/* Option A/B/C Tactile Cards */}
              <div className="mt-3 grid gap-2.5">
                {fork.options.map((opt) => {
                  const active = fork.selectedPreviewOptionId === opt.id;
                  const effortCls =
                    opt.effortDelta === 'High'
                      ? 'stamp-missing'
                      : opt.effortDelta === 'Medium'
                        ? 'stamp-unclear'
                        : 'stamp-confirmed';

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectPreviewOption(fork.id, opt.id)}
                      className={`group flex flex-col rounded-xl border p-3.5 text-left transition ${
                        active
                          ? 'border-blue-600 bg-blue-50/80 shadow-[inset_2px_2px_5px_rgba(29,78,216,0.12)]'
                          : 'skeuo-card-soft hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          {/* Mechanical toggle indicator */}
                          <span
                            className={`switch-track relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                              active ? 'bg-blue-600' : 'bg-slate-300'
                            }`}
                            aria-hidden="true"
                          >
                            <motion.span
                              layout
                              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                              className={`switch-knob h-4 w-4 rounded-full ${
                                active ? 'ml-auto' : 'mr-auto'
                              }`}
                            />
                          </span>
                          <span className="text-xs font-bold text-slate-950">{opt.label}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`${effortCls} rounded-full px-2 py-0.5 font-mono text-[10px] font-bold`}
                          >
                            {opt.effortDelta} · {opt.timelineNote}
                          </span>
                        </div>
                      </div>

                      <p className="mt-1.5 pl-11 text-xs leading-relaxed text-slate-700">
                        {opt.summary}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1.5 pl-11">
                        {opt.deliverableImpact.map((impact) => (
                          <span
                            key={impact}
                            className="rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-slate-700 shadow-xs"
                          >
                            + {impact}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedOpt?.effortDelta === 'High' && (
                <div className="stamp-missing mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold">
                  <span>
                    High-Effort preview synced to a draft Change Order (written approval required).
                  </span>
                  <button
                    type="button"
                    onClick={onGoToChangeOrders}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-red-900 shadow-xs hover:bg-red-50"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    Open CO Draft
                  </button>
                </div>
              )}

              {/* Custom Option Note */}
              <div className="mt-3">
                <label htmlFor={`fork-note-${fork.id}`} className="text-[11px] font-semibold text-slate-700">
                  Custom Option / Client Note (optional)
                </label>
                <input
                  id={`fork-note-${fork.id}`}
                  type="text"
                  value={fork.customNote ?? ''}
                  onChange={(e) => onUpdateCustomNote(fork.id, e.target.value)}
                  placeholder="Add a custom D option or nuance to send with your questions..."
                  className="skeuo-well mt-1 w-full rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
                />
              </div>
            </motion.article>
          );
        })
      )}
    </div>
  );
}
