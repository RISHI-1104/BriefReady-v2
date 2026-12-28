import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  DatabaseZap,
  FileCheck2,
  GitFork,
  HelpCircle,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  WifiOff,
  Code2,
} from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/samples';
import type { ThemeMode } from './Header';

interface LandingPageProps {
  onStartWorkspace: (presetId?: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const TRUST_ITEMS = [
  { icon: Lock, label: 'Zero Login' },
  { icon: DatabaseZap, label: 'Zero Database' },
  { icon: WifiOff, label: 'Works Offline (Local Mode Default)' },
  { icon: ShieldCheck, label: 'WCAG AA Status Badges' },
  { icon: Code2, label: 'Open Source' },
];

const PIPELINE_STEPS = [
  {
    num: '01',
    title: 'Paste Raw Request',
    desc: 'Drop in messy WhatsApp or email messages. Instant local scan flags vague terms and scope-creep red flags.',
    icon: ClipboardList,
    chip: 'Zero network delay',
  },
  {
    num: '02',
    title: 'Catch Gaps & Send Scope Forks',
    desc: 'Every missing or subjective slot becomes an A/B/C Scope Fork showing Low / Medium / High effort trade-offs.',
    icon: GitFork,
    chip: 'Never guesses silently',
  },
  {
    num: '03',
    title: 'Lock Verified Brief & CO-01',
    desc: 'Re-sync client replies with conflict checks, generate Change Orders, and export WhatsApp-safe text or A4 PDF.',
    icon: FileCheck2,
    chip: 'Verbatim quote guardrail',
  },
];

export function LandingPage({ onStartWorkspace, theme, onToggleTheme }: LandingPageProps) {
  const [withBriefReady, setWithBriefReady] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen"
    >
      {/* Top Studio Bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/Breif-Ready.svg"
            alt="BriefReady logo"
            className="brand-logo-mark h-9 w-9 shrink-0 rounded-xl object-contain shadow-sm ring-1 ring-slate-300/70 dark:ring-white/25"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-base font-extrabold tracking-tight text-slate-950">
                BriefReady
              </span>
              <span className="rounded-md bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-800">
                v2
              </span>
            </div>
            <p className="truncate text-[11px] font-medium text-slate-600">
              Team CodeOps · CodeOfDuty Hackathon
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="skeuo-btn inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-800"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onStartWorkspace()}
            className="skeuo-btn inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 sm:px-4"
          >
            <span>Open Workspace</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        {/* Hero Section: The Split-Mind Visualizer */}
        <section className="pt-4 text-center sm:pt-8">
          <div className="skeuo-well-light inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700">
            <Sparkles className="h-3.5 w-3.5 text-blue-700" />
            <span>Understand the scope risk in under 30 seconds</span>
          </div>

          <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl">
            Find the disagreement{' '}
            <span className="bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
              before you build it.
            </span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
            One vague client message hides two completely different projects. BriefReady turns fuzzy
            requests into verified quotes, <strong className="font-semibold text-slate-900">To be confirmed</strong> slots, Scope Forks, and signed Change Orders.
          </p>

          {/* Hero Interactive Toggle: Without <-> With BriefReady */}
          <div className="mt-7 flex flex-col items-center gap-3">
            <div
              className="skeuo-well inline-flex items-center gap-1 rounded-2xl p-1.5"
              role="radiogroup"
              aria-label="Compare workflow without and with BriefReady"
            >
              <button
                type="button"
                role="radio"
                aria-checked={!withBriefReady}
                onClick={() => setWithBriefReady(false)}
                className={`relative rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  !withBriefReady ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {!withBriefReady && (
                  <motion.span
                    layoutId="hero-compare-slider"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="skeuo-pill-active absolute inset-0 rounded-xl"
                  />
                )}
                <span className="relative z-10">Without BriefReady</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={withBriefReady}
                onClick={() => setWithBriefReady(true)}
                className={`relative rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  withBriefReady ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {withBriefReady && (
                  <motion.span
                    layoutId="hero-compare-slider"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="skeuo-pill-active absolute inset-0 rounded-xl"
                  />
                )}
                <span className="relative z-10">With BriefReady</span>
              </button>
            </div>
          </div>

          {/* Client Bubble */}
          <div className="mt-7 flex flex-col items-center">
            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="skeuo-card relative inline-flex max-w-md flex-col items-center rounded-2xl px-6 py-4"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Raw Client Message
              </span>
              <p className="mt-1 font-mono text-base font-semibold text-slate-950 sm:text-lg">
                &ldquo;Build a modern website quickly.&rdquo;
              </p>
            </motion.div>

            {/* Hairline vertical connector */}
            <div className="relative flex h-8 w-full max-w-4xl items-center justify-center">
              <div className="h-full w-px bg-gradient-to-b from-slate-400 to-slate-300" />
            </div>

            {/* Split-Mind Cards + Animated Bridge */}
            <AnimatePresence mode="wait">
              {!withBriefReady ? (
                <motion.div
                  key="without"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.28 }}
                  className="grid w-full max-w-4xl gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center"
                >
                  {/* Builder card */}
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="skeuo-card rounded-2xl p-5 text-left"
                  >
                    <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-800">
                      What the Builder Pictured
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-slate-950">
                      3 pages, clean template, 2 weeks
                    </h3>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-700 blur-[0.4px]">
                      <div className="skeuo-well-light rounded-lg px-3 py-2">
                        &bull; Assumed client sends copy today
                      </div>
                      <div className="skeuo-well-light rounded-lg px-3 py-2">
                        &bull; Assumed static brochure site
                      </div>
                      <div className="skeuo-well-light rounded-lg px-3 py-2">
                        &bull; Unspoken risk: &ldquo;1–2 quick tweaks&rdquo;
                      </div>
                    </div>
                  </motion.div>

                  {/* Bridge */}
                  <div className="flex flex-col items-center gap-1.5 py-1">
                    <div className="hidden h-px w-12 bg-red-400/70 md:block" />
                    <span className="stamp-missing inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Hidden Disagreement
                    </span>
                    <div className="hidden h-px w-12 bg-red-400/70 md:block" />
                  </div>

                  {/* Client card */}
                  <motion.div
                    animate={{ y: [0, 3, 0] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                    className="skeuo-card rounded-2xl p-5 text-left"
                  >
                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-900">
                      What the Client Pictured
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-slate-950">
                      Animated online store, checkout, by Friday
                    </h3>
                    <div className="mt-3 space-y-1.5 text-xs text-slate-700 blur-[0.4px]">
                      <div className="skeuo-well-light rounded-lg px-3 py-2">
                        &bull; Expected payments &amp; cart flow
                      </div>
                      <div className="skeuo-well-light rounded-lg px-3 py-2">
                        &bull; Expected custom scroll animations
                      </div>
                      <div className="skeuo-well-light rounded-lg px-3 py-2">
                        &bull; Expected unlimited free tweaks
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div
                  key="with"
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.28 }}
                  className="grid w-full max-w-4xl gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center"
                >
                  {/* Structured Audit Preview */}
                  <div className="skeuo-card rounded-2xl p-5 text-left">
                    <div className="flex items-center justify-between">
                      <span className="stamp-unclear inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold">
                        <AlertTriangle className="h-3 w-3" />
                        Clarity: 16 / 100
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-slate-600">
                        5/5 slots audited
                      </span>
                    </div>
                    <div className="mt-3.5 space-y-2 text-xs">
                      <div className="skeuo-well-light flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                        <span className="font-semibold text-slate-900">Features: &ldquo;modern&rdquo;</span>
                        <span className="stamp-unclear inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold">
                          <AlertTriangle className="h-3 w-3" />
                          Unclear
                        </span>
                      </div>
                      <div className="skeuo-well-light flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                        <span className="font-semibold text-slate-900">Deadline: &ldquo;quickly&rdquo;</span>
                        <span className="stamp-unclear inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold">
                          <AlertTriangle className="h-3 w-3" />
                          Unclear
                        </span>
                      </div>
                      <div className="skeuo-well-light flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                        <span className="font-semibold text-slate-900">Pages / Content / Done</span>
                        <span className="stamp-missing inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold">
                          <HelpCircle className="h-3 w-3" />
                          To be confirmed
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Animated Hairline Bridge */}
                  <div className="flex flex-col items-center gap-1.5 py-1">
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="hidden h-px w-12 bg-gradient-to-r from-emerald-600 to-blue-600 md:block"
                    />
                    <span className="stamp-confirmed inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold whitespace-nowrap">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Hidden Disagreement Caught
                    </span>
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                      className="hidden h-px w-12 bg-gradient-to-r from-blue-600 to-emerald-600 md:block"
                    />
                  </div>

                  {/* Scope Fork Preview */}
                  <div className="skeuo-card rounded-2xl p-5 text-left">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-bold text-blue-900">
                        Scope Fork Options Sent
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-700">CO-01 ready</span>
                    </div>
                    <div className="mt-3.5 space-y-2 text-xs">
                      <div className="skeuo-well-light flex items-center justify-between rounded-xl px-3 py-2">
                        <span className="font-semibold text-slate-900">A. Clean &amp; minimal</span>
                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                          Low · +0d
                        </span>
                      </div>
                      <div className="skeuo-well-light flex items-center justify-between rounded-xl px-3 py-2">
                        <span className="font-semibold text-slate-900">B. Editorial + motion</span>
                        <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                          Med · +3–5d
                        </span>
                      </div>
                      <div className="skeuo-well-light flex items-center justify-between rounded-xl px-3 py-2">
                        <span className="font-semibold text-slate-900">C. Animated storefront</span>
                        <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-red-900">
                          High · CO-01
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Interactive Mini-Try Strip */}
          <div className="mx-auto mt-9 max-w-3xl">
            <div className="skeuo-card rounded-2xl p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Try a Real Client Message — Zero Login
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {SAMPLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onStartWorkspace(preset.id)}
                    className="skeuo-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800"
                  >
                    <span>{preset.shortLabel}</span>
                    <span className="text-[10px] font-medium text-slate-600">· {preset.category}</span>
                  </button>
                ))}
              </div>
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => onStartWorkspace(SAMPLE_PRESETS[0].id)}
                  className="skeuo-btn-accent inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold"
                >
                  <span>Start Scoping — Zero Login</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Tactile Pipeline Showcase */}
        <section className="mt-14">
          <div className="text-center">
            <h2 className="font-display text-2xl font-extrabold text-slate-950">
              How BriefReady Protects Your Week
            </h2>
            <p className="mt-1.5 text-sm text-slate-700">
              Built to stop silent assumptions, scope creep, and unpaid &ldquo;quick tweaks.&rdquo;
            </p>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PIPELINE_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: idx * 0.08, type: 'spring', stiffness: 320, damping: 28 }}
                  className="skeuo-card flex flex-col rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <div className="skeuo-well flex h-10 w-10 items-center justify-center rounded-xl text-blue-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-600">{step.num}</span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-700">
                    {step.desc}
                  </p>
                  <div className="mt-4">
                    <span className="skeuo-well-light inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-800">
                      {step.chip}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Trust & Integrity Strip */}
        <section className="mt-10">
          <div className="skeuo-well-light flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 rounded-2xl px-5 py-3.5">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800"
                >
                  <Icon className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-300/70 bg-[#e7ecf2]/60 py-6 dark:border-white/10 dark:bg-black/20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-700 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/Breif-Ready.svg"
              alt="BriefReady logo"
              className="brand-logo-mark h-7 w-7 shrink-0 rounded-lg object-contain ring-1 ring-slate-300/70 dark:ring-white/25"
            />
            <div>
              <strong className="font-semibold text-slate-900">Team CodeOps</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onStartWorkspace()}
            className="skeuo-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900"
          >
            Reopen Workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </footer>
    </motion.div>
  );
}
