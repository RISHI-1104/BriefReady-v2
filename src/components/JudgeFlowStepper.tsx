import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  RotateCcw,
  Undo2,
} from 'lucide-react';

export type WorkspaceTabId = 'audit' | 'forks' | 'resync' | 'co' | 'export';

interface JudgeFlowStepperProps {
  activeTab: WorkspaceTabId;
  onSelectTab: (tab: WorkspaceTabId) => void;
  auditDone: boolean;
  forksDone: boolean;
  resyncDone: boolean;
  pendingConflicts: number;
  changeOrderCount: number;
  canUndo: boolean;
  onUndo: () => void;
  onResetDraft: () => void;
}

export function JudgeFlowStepper({
  activeTab,
  onSelectTab,
  auditDone,
  forksDone,
  resyncDone,
  pendingConflicts,
  changeOrderCount,
  canUndo,
  onUndo,
  onResetDraft,
}: JudgeFlowStepperProps) {
  const steps: Array<{
    id: WorkspaceTabId;
    label: string;
    done: boolean;
    alert?: boolean;
    meta?: string;
  }> = [
    { id: 'audit', label: 'Audit', done: auditDone },
    { id: 'forks', label: 'Forks', done: forksDone },
    {
      id: 'resync',
      label: 'Re-Sync',
      done: resyncDone,
      alert: pendingConflicts > 0,
      meta: pendingConflicts > 0 ? `${pendingConflicts}` : undefined,
    },
    {
      id: 'co',
      label: 'CO-01',
      done: changeOrderCount > 0,
      meta: changeOrderCount > 0 ? `${changeOrderCount}` : undefined,
    },
    { id: 'export', label: 'Export', done: false },
  ];

  return (
    <div className="no-print skeuo-card-soft mb-3 flex w-full min-w-0 flex-col gap-2 rounded-2xl px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      {/* Compact Judge Flow Stepper */}
      <div
        className="no-scrollbar flex min-w-0 flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 whitespace-nowrap sm:pb-0"
        aria-label="Judge demo flow stepper"
      >
        <span className="mr-1 hidden shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-600 sm:inline">
          Flow:
        </span>
        {steps.map((step, idx) => {
          const isActive = activeTab === step.id;
          return (
            <div key={step.id} className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onSelectTab(step.id)}
                className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-bold transition ${
                  isActive
                    ? 'skeuo-btn-accent'
                    : step.alert
                      ? 'stamp-missing'
                      : step.done
                        ? 'stamp-confirmed'
                        : 'skeuo-btn text-slate-700'
                }`}
              >
                {step.alert && !isActive ? (
                  <AlertTriangle className="h-3 w-3 shrink-0" />
                ) : step.done && !isActive ? (
                  <Check className="h-3 w-3 shrink-0 stroke-[3]" />
                ) : (
                  <span className="font-mono text-[10px] opacity-80">{idx + 1}</span>
                )}
                <span>{step.label}</span>
                {step.meta && (
                  <span
                    className={`rounded-full px-1 font-mono text-[9px] font-bold ${
                      isActive ? 'bg-white/25 text-white' : 'bg-white/70 text-slate-900'
                    }`}
                  >
                    {step.meta}
                  </span>
                )}
              </button>
              {idx < steps.length - 1 && (
                <ChevronRight
                  className="h-3 w-3 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* 1-Click Undo / Reset Draft Controls */}
      <div className="flex shrink-0 items-center justify-end gap-1.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          disabled={!canUndo}
          onClick={onUndo}
          className="skeuo-btn inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
          title="Undo last workspace change"
        >
          <Undo2 className="h-3 w-3 shrink-0" />
          <span>Undo</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onResetDraft}
          className="skeuo-btn inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold text-red-800"
          title="Reset draft to Preset 1 (can undo)"
        >
          <RotateCcw className="h-3 w-3 shrink-0" />
          <span>Reset</span>
        </motion.button>
      </div>
    </div>
  );
}
