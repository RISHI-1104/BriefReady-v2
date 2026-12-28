import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { ClarityScore } from '../types/brief';

interface ClarityGaugeProps {
  score: ClarityScore;
  size?: 'sm' | 'lg';
}

export function ClarityGauge({ score, size = 'lg' }: ClarityGaugeProps) {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(score.total);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(score.total);
      return;
    }
    const controls = animate(displayValue, score.total, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [score.total, prefersReduced]);

  const radius = size === 'lg' ? 42 : 18;
  const stroke = size === 'lg' ? 8 : 4;
  const dim = (radius + stroke) * 2;
  const center = dim / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.max(0, Math.min(100, score.total)) / 100) * circumference;

  const palette =
    score.total >= 75
      ? {
          stroke: '#059669',
          track: '#d1fae5',
          badgeClass: 'stamp-confirmed',
          textClass: 'text-emerald-800',
          Icon: CheckCircle2,
        }
      : score.total >= 40
        ? {
            stroke: '#d97706',
            track: '#fef3c7',
            badgeClass: 'stamp-unclear',
            textClass: 'text-amber-800',
            Icon: AlertTriangle,
          }
        : {
            stroke: '#dc2626',
            track: '#fee2e2',
            badgeClass: 'stamp-missing',
            textClass: 'text-red-800',
            Icon: ShieldAlert,
          };

  const BandIcon = palette.Icon;

  if (size === 'sm') {
    return (
      <div className="skeuo-well-light inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full py-0.5 pl-1 pr-2 sm:gap-1.5 sm:pr-2.5 md:gap-2 md:py-1 md:pl-1.5 md:pr-3">
        <svg
          width={dim}
          height={dim}
          className="h-6 w-6 shrink-0 -rotate-90 sm:h-7 sm:w-7 md:h-[44px] md:w-[44px]"
          viewBox={`0 0 ${dim} ${dim}`}
          aria-hidden="true"
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={palette.track}
            strokeWidth={stroke}
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </svg>
        <div className="flex items-baseline gap-0.5 md:gap-1">
          <span className={`font-mono text-xs font-bold tabular-nums md:text-sm ${palette.textClass}`}>
            {displayValue}
          </span>
          <span className="text-[10px] font-medium text-slate-600 md:text-[11px]">/100</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="skeuo-well relative flex shrink-0 items-center justify-center rounded-full p-2">
        <svg width={dim} height={dim} className="-rotate-90" aria-label={`Clarity score ${score.total} out of 100`}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#dde4ee"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-2xl font-bold leading-none tabular-nums text-slate-900">
            {displayValue}
          </span>
          <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
            / 100
          </span>
        </div>
      </div>

      <div className="min-w-0 space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Clarity Score
        </p>
        <span
          className={`${palette.badgeClass} inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold`}
        >
          <BandIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{score.band}</span>
        </span>
        <p className="text-xs leading-relaxed text-slate-700">
          5 mandatory slots × 20 pts. Only verified verbatim evidence or approved edits score full credit.
        </p>
      </div>
    </div>
  );
}
