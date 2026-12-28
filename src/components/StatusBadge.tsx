import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import type { RequirementStatus } from '../types/brief';

interface StatusBadgeProps {
  status: RequirementStatus;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  if (status === 'confirmed') {
    return (
      <span
        className={`stamp-confirmed inline-flex items-center gap-1.5 rounded-full font-semibold ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <CheckCircle2 className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
        <span>Confirmed</span>
      </span>
    );
  }

  if (status === 'unclear') {
    return (
      <span
        className={`stamp-unclear inline-flex items-center gap-1.5 rounded-full font-semibold ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        }`}
      >
        <AlertTriangle className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
        <span>Unclear</span>
      </span>
    );
  }

  return (
    <span
      className={`stamp-missing inline-flex items-center gap-1.5 rounded-full font-semibold ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <HelpCircle className={compact ? 'h-3 w-3 shrink-0' : 'h-3.5 w-3.5 shrink-0'} />
      <span>To be confirmed</span>
    </span>
  );
}
