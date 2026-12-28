import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Sparkles } from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/samples';

interface PresetListboxProps {
  value: string;
  onChange: (presetId: string) => void;
  /** "popover" floats below trigger (desktop header); "inline" expands cleanly inside mobile sheet */
  variant?: 'popover' | 'inline';
  label?: string;
}

export function PresetListbox({
  value,
  onChange,
  variant = 'popover',
  label = 'Load sample preset',
}: PresetListboxProps) {
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    SAMPLE_PRESETS.findIndex((p) => p.id === value)
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const selectedPreset = SAMPLE_PRESETS[selectedIndex] ?? SAMPLE_PRESETS[0];

  useEffect(() => {
    setActiveIndex(selectedIndex);
  }, [selectedIndex, open]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  const selectAndClose = (index: number) => {
    const target = SAMPLE_PRESETS[index];
    if (!target) return;
    onChange(target.id);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(selectedIndex);
      } else {
        setActiveIndex((prev) => (prev + 1) % SAMPLE_PRESETS.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(selectedIndex);
      } else {
        setActiveIndex((prev) => (prev - 1 + SAMPLE_PRESETS.length) % SAMPLE_PRESETS.length);
      }
      return;
    }
    if (e.key === 'Home' && open) {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (e.key === 'End' && open) {
      e.preventDefault();
      setActiveIndex(SAMPLE_PRESETS.length - 1);
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault();
      selectAndClose(activeIndex);
      return;
    }
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  const optionsList = (
    <ul
      id={listId}
      role="listbox"
      aria-label={label}
      aria-activedescendant={`${listId}-opt-${activeIndex}`}
      className="space-y-1 p-1.5"
    >
      {SAMPLE_PRESETS.map((preset, idx) => {
        const isSelected = preset.id === value;
        const isHighlighted = idx === activeIndex;
        return (
          <li
            key={preset.id}
            id={`${listId}-opt-${idx}`}
            role="option"
            aria-selected={isSelected}
            onMouseEnter={() => setActiveIndex(idx)}
            onClick={() => selectAndClose(idx)}
            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition ${
              isHighlighted
                ? 'bg-blue-50 text-slate-950 ring-1 ring-blue-300 dark:bg-blue-500/20 dark:text-slate-50 dark:ring-blue-400/50'
                : 'text-slate-800 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-white/5'
            }`}
          >
            <div className="min-w-0">
              <div className="truncate text-xs font-bold">{preset.label}</div>
              <div className="truncate text-[10px] font-medium text-slate-600 dark:text-slate-400">
                {preset.category}
              </div>
            </div>
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                isSelected ? 'stamp-confirmed' : 'opacity-0'
              }`}
              aria-hidden="true"
            >
              <Check className="h-3 w-3 stroke-[2.8]" />
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      ref={containerRef}
      className={`relative min-w-0 ${variant === 'inline' ? 'w-full' : ''}`}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`skeuo-btn flex items-center justify-between gap-2 text-left font-semibold text-slate-800 ${
          variant === 'inline'
            ? 'w-full rounded-xl px-3.5 py-2.5 text-xs'
            : 'min-w-[168px] rounded-lg px-2.5 py-1.5 text-xs'
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-700" />
          <span className="truncate">{selectedPreset.label}</span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-slate-600 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open &&
          (variant === 'popover' ? (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              className="skeuo-card absolute right-0 top-[calc(100%+6px)] z-50 w-64 overflow-hidden rounded-2xl"
            >
              {optionsList}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="skeuo-well mt-2 rounded-2xl">{optionsList}</div>
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}
