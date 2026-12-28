import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCheck,
  Menu,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import type { AnalyzerMode, ClarityScore } from '../types/brief';
import { ClarityGauge } from './ClarityGauge';
import { PresetListbox } from './PresetListbox';

export type ThemeMode = 'light' | 'dark';

interface HeaderProps {
  clarityScore: ClarityScore;
  mode: AnalyzerMode;
  onModeChange: (mode: AnalyzerMode) => void;
  activePresetId: string;
  onLoadPreset: (presetId: string) => void;
  onOpenSettings: () => void;
  onOpenVerification: () => void;
  onBackToLanding: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSetTheme: (theme: ThemeMode) => void;
  canUndo: boolean;
  onUndo: () => void;
  onResetDraft: () => void;
  rejectedCount: number;
  verifiedCount: number;
}

const MODE_OPTIONS: Array<{ id: AnalyzerMode; label: string; title: string }> = [
  { id: 'local', label: 'Local', title: 'Offline deterministic analysis (zero network calls)' },
  { id: 'proxy', label: 'Proxy', title: 'Optional /api/analyze serverless proxy with fallback' },
  { id: 'byok', label: 'BYOK', title: 'Optional sessionStorage API key with fallback' },
];

export function Header({
  clarityScore,
  mode,
  onModeChange,
  activePresetId,
  onLoadPreset,
  onOpenSettings,
  onOpenVerification,
  onBackToLanding,
  theme,
  onToggleTheme,
  onSetTheme,
  canUndo,
  onUndo,
  onResetDraft,
  rejectedCount,
  verifiedCount,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="no-print sticky top-0 z-30 w-full border-b border-slate-300/70 bg-[#eef1f5]/95 backdrop-blur-md dark:border-white/10 dark:bg-[#0e131b]/95">
        <div className="mx-auto flex w-full max-w-[1440px] min-w-0 items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-4 md:gap-2.5 md:py-2.5">
          {/* Left: Landing icon/button + BriefReady v2 */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2 md:gap-2.5">
            <button
              type="button"
              onClick={onBackToLanding}
              className="skeuo-btn inline-flex h-7 w-7 shrink-0 items-center justify-center gap-1 rounded-lg text-xs font-semibold text-slate-800 sm:h-8 sm:w-8 md:h-auto md:w-auto md:px-2.5 md:py-1.5"
              title="Return to Landing Page"
              aria-label="Back to Landing"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden md:inline">Landing</span>
            </button>

            <div className="flex min-w-0 items-center gap-1.5 md:gap-2">
              <img
                src="/Breif-Ready.svg"
                alt="BriefReady logo"
                className="brand-logo-mark h-7 w-7 shrink-0 rounded-lg object-contain shadow-xs ring-1 ring-slate-300/70 sm:h-8 sm:w-8 dark:ring-white/25"
              />
              <div className="min-w-0 leading-tight">
                <div className="flex min-w-0 items-center gap-1 whitespace-nowrap">
                  <span className="min-w-0 truncate font-display text-[13px] font-extrabold tracking-tight text-slate-950 sm:text-sm">
                    BriefReady
                  </span>
                  <span className="shrink-0 rounded bg-blue-100 px-1 py-0.5 font-mono text-[9px] font-semibold text-blue-800 sm:text-[10px] md:px-1.5">
                    v2
                  </span>
                </div>
                <p className="hidden truncate text-[11px] font-medium text-slate-600 lg:block">
                  Find the disagreement before you build it
                </p>
              </div>
            </div>
          </div>

          {/* Right (<md): strictly [Clarity pill, Guardrail button, Menu toggle] */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 md:hidden">
            <ClarityGauge score={clarityScore} size="sm" />

            <button
              type="button"
              onClick={onOpenVerification}
              className={`relative inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-8 sm:w-8 ${
                rejectedCount > 0 ? 'stamp-missing' : 'skeuo-btn text-slate-800'
              }`}
              title={
                rejectedCount > 0
                  ? `${rejectedCount} Rejected — Inspect Guardrail Log`
                  : `${verifiedCount} Verified — Inspect Guardrail Log`
              }
              aria-label={
                rejectedCount > 0
                  ? `Guardrail log: ${rejectedCount} rejected`
                  : `Guardrail log: ${verifiedCount} verified`
              }
            >
              {rejectedCount > 0 ? (
                <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5 text-emerald-700 sm:h-4 sm:w-4" />
              )}
              {rejectedCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 font-mono text-[9px] font-bold text-white">
                  {rejectedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="skeuo-btn inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-800 sm:h-8 sm:w-8"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              ) : (
                <Menu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              )}
            </button>
          </div>

          {/* Right (md+): Full desktop controls */}
          <div className="hidden min-w-0 items-center gap-2 md:flex">
            <ClarityGauge score={clarityScore} size="sm" />

            {/* Custom Skeuomorphic Preset Listbox (replaces OS select) */}
            <div className="hidden xl:block">
              <PresetListbox value={activePresetId} onChange={onLoadPreset} variant="popover" />
            </div>

            <div
              className="skeuo-well flex shrink-0 items-center rounded-lg p-1"
              role="radiogroup"
              aria-label="Analysis engine mode"
            >
              {MODE_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={opt.title}
                    onClick={() => onModeChange(opt.id)}
                    className={`relative whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="engine-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="skeuo-pill-active absolute inset-0 rounded-md"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tactile Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="skeuo-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-800"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <AnimatePresence mode="wait" initial={false}>
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.16 }}
                  >
                    <Sun className="h-4 w-4 text-amber-300" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.16 }}
                  >
                    <Moon className="h-4 w-4 text-slate-700" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={onOpenVerification}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                rejectedCount > 0 ? 'stamp-missing' : 'skeuo-btn text-slate-800'
              }`}
              title="Inspect Quote Verification Log"
            >
              {rejectedCount > 0 ? (
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              )}
              <span>
                {rejectedCount > 0 ? `${rejectedCount} Rejected` : `${verifiedCount} Verified`}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="skeuo-btn inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              aria-label="Open Settings"
            >
              <Settings className="h-3.5 w-3.5 shrink-0" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Workspace Menu Bottom Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="no-print fixed inset-0 z-40 flex items-end justify-center md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace menu"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-0 bg-slate-900/45 backdrop-blur-[3px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="skeuo-card relative z-10 max-h-[88vh] w-full max-w-[100vw] space-y-4 overflow-y-auto rounded-t-3xl border-t border-slate-300/80 p-5 pb-7"
            >
              <div
                className="mx-auto h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600"
                aria-hidden="true"
              />

              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-slate-950">
                  Workspace Menu
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="skeuo-btn rounded-lg p-1.5 text-slate-700"
                  aria-label="Close workspace menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Tactile Light / Dark Theme Toggle */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Appearance
                </p>
                <div
                  className="skeuo-well grid grid-cols-2 gap-1 rounded-xl p-1"
                  role="radiogroup"
                  aria-label="Theme mode"
                >
                  {(['light', 'dark'] as const).map((t) => {
                    const active = theme === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onSetTheme(t)}
                        className={`relative inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                          active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="theme-pill-mobile"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="skeuo-pill-active absolute inset-0 rounded-lg"
                          />
                        )}
                        {t === 'light' ? (
                          <Sun className="relative z-10 h-3.5 w-3.5" />
                        ) : (
                          <Moon className="relative z-10 h-3.5 w-3.5" />
                        )}
                        <span className="relative z-10 capitalize">{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Engine Mode Selector */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Analysis Engine Mode
                </p>
                <div
                  className="skeuo-well grid grid-cols-3 gap-1 rounded-xl p-1"
                  role="radiogroup"
                  aria-label="Mobile analysis engine mode"
                >
                  {MODE_OPTIONS.map((opt) => {
                    const active = mode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onModeChange(opt.id)}
                        className={`relative rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                          active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="engine-mode-pill-mobile"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="skeuo-pill-active absolute inset-0 rounded-lg"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Skeuomorphic Sample Preset Listbox (NO native OS select!) */}
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Load Sample Preset
                </p>
                <PresetListbox
                  value={activePresetId}
                  onChange={(id) => {
                    onLoadPreset(id);
                    setMobileMenuOpen(false);
                  }}
                  variant="inline"
                  label="Load sample preset"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSettings();
                  }}
                  className="skeuo-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
                >
                  <Settings className="h-4 w-4" />
                  <span>Settings &amp; Keys</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenVerification();
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold ${
                    rejectedCount > 0 ? 'stamp-missing' : 'skeuo-btn text-slate-900'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {rejectedCount > 0 ? `${rejectedCount} Rejected` : `${verifiedCount} Verified`}
                  </span>
                </button>
              </div>

              {/* 1-Click Undo / Reset */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!canUndo}
                  onClick={() => {
                    onUndo();
                    setMobileMenuOpen(false);
                  }}
                  className="skeuo-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 disabled:opacity-45"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  <span>Undo Last</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetDraft();
                    setMobileMenuOpen(false);
                  }}
                  className="skeuo-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Draft</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
