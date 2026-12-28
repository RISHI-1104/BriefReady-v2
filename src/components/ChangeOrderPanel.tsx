import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bug,
  CheckCircle2,
  Copy,
  FilePlus2,
  Minus,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatChangeOrderWhatsApp } from '../engine/changeOrder';
import type { ChangeOrder } from '../types/brief';

interface ChangeOrderPanelProps {
  changeOrders: ChangeOrder[];
  revisionsUsed: number;
  revisionCap: 1 | 2 | 3;
  onChangeRevisionsUsed: (next: number) => void;
  onAddManual: () => void;
  onUpdate: (id: string, patch: Partial<ChangeOrder>) => void;
  onDelete: (id: string) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'warning') => void;
}

type RequestKind = 'bug_fix' | 'new_scope';

export function ChangeOrderPanel({
  changeOrders,
  revisionsUsed,
  revisionCap,
  onChangeRevisionsUsed,
  onAddManual,
  onUpdate,
  onDelete,
  onNotify,
}: ChangeOrderPanelProps) {
  const [requestKind, setRequestKind] = useState<RequestKind>('new_scope');
  const nextCoId = `CO-${String(changeOrders.length + 1).padStart(2, '0')}`;
  const overCap = revisionsUsed > revisionCap;
  const atCap = revisionsUsed === revisionCap;

  const handleCopy = async (co: ChangeOrder) => {
    try {
      await navigator.clipboard.writeText(formatChangeOrderWhatsApp(co));
      onNotify(`Copied ${co.id} in WhatsApp-safe format.`, 'success');
    } catch {
      onNotify('Clipboard unavailable — please copy manually.', 'warning');
    }
  };

  return (
    <div className="space-y-4">
      {/* Revision Counter & Bug-vs-Change Classifier Card */}
      <div className="skeuo-card space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-950">
              <FilePlus2 className="h-4 w-4 shrink-0 text-blue-700" />
              Sequential Change Orders (CO-01, CO-02)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Track revision rounds and classify whether a request is a spec bug fix or billable new scope.
            </p>
          </div>

          {/* Revision Used / Cap Counter */}
          <div className="skeuo-well-light flex shrink-0 items-center gap-2 rounded-xl px-2.5 py-1.5">
            <div className="mr-1 leading-tight">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Revisions
              </div>
              <div
                className={`font-mono text-xs font-bold tabular-nums ${
                  overCap
                    ? 'text-red-800'
                    : atCap
                      ? 'text-amber-800'
                      : 'text-slate-900'
                }`}
              >
                {revisionsUsed} / {revisionCap}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onChangeRevisionsUsed(Math.max(0, revisionsUsed - 1))}
              disabled={revisionsUsed <= 0}
              aria-label="Decrease revisions used"
              className="skeuo-btn inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-800 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onChangeRevisionsUsed(revisionsUsed + 1)}
              aria-label="Increase revisions used"
              className="skeuo-btn inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {overCap && (
          <div className="stamp-missing flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              Over Hard Revision Cap ({revisionsUsed} / {revisionCap}). Extra rounds should be logged as a Change Order.
            </span>
          </div>
        )}

        <div className="paper-rule" />

        {/* Bug-vs-Change Segmented Toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Classify Request Before Generating {nextCoId}
            </div>
            <div
              className="skeuo-well mt-1.5 inline-flex max-w-full rounded-xl p-1"
              role="radiogroup"
              aria-label="Request classification"
            >
              {(
                [
                  { id: 'bug_fix', label: 'Spec Bug Fix', Icon: Bug },
                  { id: 'new_scope', label: 'New Scope', Icon: Sparkles },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = requestKind === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRequestKind(id)}
                    className={`relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="co-classifier-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="skeuo-pill-active absolute inset-0 rounded-lg"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {requestKind === 'new_scope' ? (
            <button
              type="button"
              onClick={onAddManual}
              className="skeuo-btn-accent inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              New Change Order ({nextCoId})
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                onNotify(
                  'Logged as a Spec Bug Fix — covered by baseline scope, no Change Order needed.',
                  'success'
                )
              }
              className="skeuo-btn inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-bold text-emerald-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Fix Under Brief (No CO)
            </button>
          )}
        </div>

        {requestKind === 'bug_fix' && (
          <div className="stamp-confirmed flex items-start gap-2 rounded-xl px-3 py-2 text-xs font-semibold">
            <Bug className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>Spec Bug Fix:</strong> Defects that break already-confirmed requirements are fixed under the agreed brief and do <strong>not</strong> trigger a Change Order.
            </span>
          </div>
        )}
      </div>

      {changeOrders.length === 0 ? (
        <div className="skeuo-well-light rounded-2xl p-8 text-center">
          <p className="font-display text-sm font-bold text-slate-900">
            No Change Orders generated yet
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Select a High-Effort option in <strong>Scope Forks</strong>, approve a conflicting scope expansion in{' '}
            <strong>Reply Re-Sync</strong>, or classify a request as <strong>New Scope</strong> above.
          </p>
        </div>
      ) : (
        changeOrders.map((co, idx) => (
          <motion.article
            key={co.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04 }}
            className="skeuo-card space-y-3 rounded-2xl p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="skeuo-btn-primary rounded-lg px-2.5 py-1 font-mono text-xs font-bold">
                  {co.id}
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-600">
                  {co.date}
                </span>
                <select
                  aria-label={`Status for ${co.id}`}
                  value={co.status}
                  onChange={(e) =>
                    onUpdate(co.id, { status: e.target.value as ChangeOrder['status'] })
                  }
                  className="skeuo-well-light rounded-lg px-2 py-1 text-[11px] font-bold uppercase text-slate-800 focus:outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="approved">Approved</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(co)}
                  className="skeuo-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy CO
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(co.id)}
                  className="skeuo-btn rounded-lg p-1.5 text-red-700"
                  aria-label={`Delete ${co.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-[11px] font-semibold text-slate-700">Title</label>
                <input
                  type="text"
                  value={co.title}
                  onChange={(e) => onUpdate(co.id, { title: e.target.value })}
                  className="skeuo-well mt-1 w-full rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700">Effort Shift</label>
                  <select
                    value={co.effortShift}
                    onChange={(e) =>
                      onUpdate(co.id, { effortShift: e.target.value as ChangeOrder['effortShift'] })
                    }
                    className="skeuo-well mt-1 w-full rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-700">Timeline Shift</label>
                  <input
                    type="text"
                    value={co.timelineShift}
                    onChange={(e) => onUpdate(co.id, { timelineShift: e.target.value })}
                    className="skeuo-well mt-1 w-full rounded-xl px-2.5 py-2 font-mono text-xs text-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-700">Description</label>
              <textarea
                rows={2}
                value={co.description}
                onChange={(e) => onUpdate(co.id, { description: e.target.value })}
                className="skeuo-well mt-1 w-full rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none"
              />
            </div>

            <div className="skeuo-well-light rounded-xl p-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Explicitly Not Included
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {co.notIncluded.map((item, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-slate-800 shadow-xs"
                  >
                    &times; {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="stamp-unclear flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{co.approvalNotice}</span>
            </div>
          </motion.article>
        ))
      )}
    </div>
  );
}
