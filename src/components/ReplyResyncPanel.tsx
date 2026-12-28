import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCheck,
  FilePlus2,
  MessageSquareReply,
  Sparkles,
  X,
} from 'lucide-react';
import { SLOT_LABELS, type ChangeOrder, type DiffProposal } from '../types/brief';

interface ReplyResyncPanelProps {
  replyText: string;
  onReplyChange: (text: string) => void;
  onLoadSampleReply: () => void;
  onGenerateDiff: () => void;
  proposals: DiffProposal[];
  changeOrders: ChangeOrder[];
  onApprove: (proposalId: string) => void;
  onReject: (proposalId: string) => void;
  onApproveAll: () => void;
  onDraftChangeOrderFromProposal: (proposal: DiffProposal) => void;
  onJumpToChangeOrders: () => void;
}

export function ReplyResyncPanel({
  replyText,
  onReplyChange,
  onLoadSampleReply,
  onGenerateDiff,
  proposals,
  changeOrders,
  onApprove,
  onReject,
  onApproveAll,
  onDraftChangeOrderFromProposal,
  onJumpToChangeOrders,
}: ReplyResyncPanelProps) {
  const pendingCount = proposals.filter((p) => p.approved === null).length;
  const conflictCount = proposals.filter((p) => p.kind === 'conflict').length;

  return (
    <div className="space-y-4">
      <div className="skeuo-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-slate-950">
              <MessageSquareReply className="h-4 w-4 shrink-0 text-blue-700" />
              Client Reply Re-Sync &amp; Conflict Check
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Paste the client&apos;s reply to verify new answers and flag contradictions against confirmed items.
            </p>
          </div>
          <button
            type="button"
            onClick={onLoadSampleReply}
            className="skeuo-btn inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-700" />
            Load sample reply
          </button>
        </div>

        <label htmlFor="client-reply-textarea" className="sr-only">
          Client reply message
        </label>
        <textarea
          id="client-reply-textarea"
          rows={4}
          value={replyText}
          onChange={(e) => onReplyChange(e.target.value)}
          placeholder='Paste the client reply (e.g., "We need 4 pages... I will provide copy by tomorrow...")'
          className="skeuo-well mt-3 w-full resize-y rounded-xl p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-500 focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onGenerateDiff}
            className="skeuo-btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
          >
            Compare Reply &amp; Detect Conflicts
          </button>
          {pendingCount > 0 && (
            <button
              type="button"
              onClick={onApproveAll}
              className="skeuo-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-emerald-800"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Approve All Verified ({pendingCount})
            </button>
          )}
        </div>
      </div>

      {/* Proposal Diff Cards */}
      {proposals.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-bold text-slate-800">
              {proposals.length} Proposed Update{proposals.length === 1 ? '' : 's'}
            </span>
            {conflictCount > 0 && (
              <span className="stamp-missing inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                <AlertTriangle className="h-3 w-3" />
                {conflictCount} Conflict{conflictCount === 1 ? '' : 's'} Caught
              </span>
            )}
          </div>

          {proposals.map((prop, idx) => {
            const isConflict = prop.kind === 'conflict';
            const linkedCo = changeOrders.find(
              (co) => co.sourceType === 'reply_conflict' && co.sourceId === prop.id
            );
            const nextCoLabel = `CO-${String(changeOrders.length + 1).padStart(2, '0')}`;

            return (
              <motion.article
                key={prop.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={`skeuo-card rounded-2xl p-4 ${
                  isConflict
                    ? 'border-l-4 border-l-red-500 ring-1 ring-amber-400/70 dark:border-l-red-400 dark:ring-amber-400/40'
                    : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-bold text-slate-950">
                      {SLOT_LABELS[prop.slot]}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isConflict ? 'stamp-missing' : 'stamp-confirmed'
                      }`}
                    >
                      {isConflict ? (
                        <>
                          <AlertTriangle className="h-3 w-3" /> Conflict
                        </>
                      ) : (
                        'New Answer'
                      )}
                    </span>
                    {prop.triggersChangeOrder && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-900">
                        <FilePlus2 className="h-3 w-3" />
                        {linkedCo ? `${linkedCo.id} Drafted` : 'Needs CO'}
                      </span>
                    )}
                  </div>

                  <span className="font-mono text-[10px] font-semibold uppercase text-slate-600">
                    verified: {prop.matchType}
                  </span>
                </div>

                {/* Amplified Conflict Highlight + 1-Click "Draft CO-01" Jump */}
                {isConflict && (prop.conflictDetail || prop.triggersChangeOrder) && (
                  <div className="stamp-unclear mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs">
                    <div className="flex min-w-0 items-start gap-2 font-semibold">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0">
                        {prop.conflictDetail ?? 'Reply introduces expanded scope beyond the baseline brief.'}
                      </span>
                    </div>

                    {prop.triggersChangeOrder &&
                      (linkedCo ? (
                        <button
                          type="button"
                          onClick={onJumpToChangeOrders}
                          className="skeuo-btn inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold text-blue-800"
                        >
                          <span>Open {linkedCo.id}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDraftChangeOrderFromProposal(prop)}
                          className="skeuo-btn-primary inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold"
                        >
                          <FilePlus2 className="h-3 w-3" />
                          <span>Draft {nextCoLabel}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ))}
                  </div>
                )}

                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  <div className="skeuo-well-light min-w-0 rounded-xl p-2.5 text-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                      Before ({prop.previousStatus})
                    </div>
                    <p className="mt-1 break-words font-medium text-slate-800">
                      {prop.previousTitle}
                    </p>
                  </div>
                  <div className="skeuo-well min-w-0 rounded-xl p-2.5 text-xs">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Reply Evidence
                    </div>
                    <p className="mt-1 break-words font-mono text-[11px] font-medium text-slate-900">
                      &ldquo;{prop.replyQuote}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {prop.approved === null ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onApprove(prop.id)}
                        className="skeuo-btn-accent inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve{prop.triggersChangeOrder ? ` & Draft ${linkedCo ? linkedCo.id : nextCoLabel}` : ''}
                      </button>
                      <button
                        type="button"
                        onClick={() => onReject(prop.id)}
                        className="skeuo-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  ) : prop.approved ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="stamp-confirmed inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold">
                        <Check className="h-3.5 w-3.5" />
                        Approved into Brief
                      </span>
                      {linkedCo && (
                        <button
                          type="button"
                          onClick={onJumpToChangeOrders}
                          className="skeuo-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-blue-800"
                        >
                          View {linkedCo.id}
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      Rejected — Kept Previous State
                    </span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
