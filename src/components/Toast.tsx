import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'info' | 'success' | 'warning';
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastProps) {
  return (
    <div
      className="no-print pointer-events-none fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const tone = toast.tone ?? 'info';
          const Icon =
            tone === 'success' ? CheckCircle2 : tone === 'warning' ? AlertTriangle : Info;
          const iconColor =
            tone === 'success'
              ? 'text-emerald-700'
              : tone === 'warning'
                ? 'text-amber-700'
                : 'text-blue-700';
          const borderColor =
            tone === 'success'
              ? 'border-emerald-300 dark:border-emerald-500/50'
              : tone === 'warning'
                ? 'border-amber-300 dark:border-amber-500/50'
                : 'border-slate-300 dark:border-white/15';

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className={`skeuo-card pointer-events-auto flex items-start gap-2.5 rounded-xl border ${borderColor} px-3.5 py-2.5 text-xs font-medium text-slate-900`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              <div className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1 leading-relaxed">
                <span>{toast.text}</span>
                {toast.actionLabel && toast.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.onAction?.();
                      onDismiss(toast.id);
                    }}
                    className="skeuo-btn rounded-md px-2 py-0.5 text-[11px] font-bold text-blue-800"
                  >
                    {toast.actionLabel}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="rounded-md p-0.5 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
