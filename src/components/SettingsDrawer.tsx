import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { KeyRound, RotateCcw, Shield, Trash2, X } from 'lucide-react';
import { GEMINI_MODELS, GROQ_MODELS, type AiProvider } from '../types/brief';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  provider: AiProvider;
  onProviderChange: (provider: AiProvider) => void;
  model: string;
  onModelChange: (model: string) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  onResetDraft: () => void;
}

export function SettingsDrawer({
  open,
  onClose,
  provider,
  onProviderChange,
  model,
  onModelChange,
  apiKey,
  onApiKeyChange,
  onResetDraft,
}: SettingsDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const modelList = provider === 'gemini' ? GEMINI_MODELS : GROQ_MODELS;

  return (
    <AnimatePresence>
      {open && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="BriefReady Settings"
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
            className="skeuo-card relative z-10 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-slate-300/80 p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">Settings & AI Keys</h2>
                <p className="text-xs text-slate-600">
                  Local Mode is always default. Optional keys stay strictly in sessionStorage.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="skeuo-btn rounded-lg p-1.5 text-slate-700"
                aria-label="Close Settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="paper-rule my-4" />

            <div className="space-y-4">
              {/* Privacy note */}
              <div className="skeuo-well-light flex items-start gap-2.5 rounded-xl p-3">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div className="text-xs leading-relaxed text-slate-700">
                  <strong className="font-semibold text-slate-900">Zero-backend privacy:</strong>{' '}
                  Drafts auto-save to your browser&apos;s <code className="font-mono">localStorage</code>.
                  BYOK API keys are stored ONLY in <code className="font-mono">sessionStorage</code> and cleared when the tab closes.
                </div>
              </div>

              {/* Provider Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800">Optional AI Provider</label>
                <div className="skeuo-well grid grid-cols-2 gap-1 rounded-xl p-1">
                  {(['gemini', 'groq'] as const).map((p) => {
                    const active = provider === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          onProviderChange(p);
                          onModelChange(p === 'gemini' ? GEMINI_MODELS[0] : GROQ_MODELS[0]);
                        }}
                        className={`relative rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                          active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="provider-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="skeuo-pill-active absolute inset-0 rounded-lg"
                          />
                        )}
                        <span className="relative z-10">
                          {p === 'gemini' ? 'Google Gemini' : 'Groq Cloud'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Model Selector */}
              <div className="space-y-1.5">
                <label htmlFor="settings-model-select" className="text-xs font-semibold text-slate-800">
                  Model
                </label>
                <select
                  id="settings-model-select"
                  value={model}
                  onChange={(e) => onModelChange(e.target.value)}
                  className="skeuo-well w-full rounded-xl px-3 py-2 font-mono text-xs font-medium text-slate-900 focus:outline-none"
                >
                  {modelList.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-600">
                  {provider === 'gemini'
                    ? 'Uses responseMimeType: "application/json" + responseJsonSchema.'
                    : 'Uses JSON object mode with 12s timeout & Zod v4 validation.'}
                </p>
              </div>

              {/* API Key Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="settings-api-key"
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <KeyRound className="h-3.5 w-3.5 text-slate-600" />
                  <span>BYOK API Key (sessionStorage only)</span>
                </label>
                <input
                  id="settings-api-key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => onApiKeyChange(e.target.value)}
                  placeholder={provider === 'gemini' ? 'AIza...' : 'gsk_...'}
                  autoComplete="off"
                  className="skeuo-well w-full rounded-xl px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
                />
                {apiKey && (
                  <button
                    type="button"
                    onClick={() => onApiKeyChange('')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear key from sessionStorage
                  </button>
                )}
              </div>

              <div className="paper-rule my-2" />

              {/* Reset Draft */}
              <div className="skeuo-card-soft rounded-xl p-3.5">
                <h3 className="text-xs font-bold text-slate-900">Reset Local Workspace Draft</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                  Clears saved edits, Out-of-Scope toggles, Change Orders, and Reply Re-Sync diffs from{' '}
                  <code className="font-mono">localStorage</code>, restoring Preset 1.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onResetDraft();
                    onClose();
                  }}
                  className="skeuo-btn mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Draft
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
