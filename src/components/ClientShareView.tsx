import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Copy, GitFork, ShieldAlert } from 'lucide-react';
import { buildClientReplyFromShare } from '../engine/exporter';
import type { SharePayload } from '../types/brief';

interface ClientShareViewProps {
  payload: SharePayload;
  onExitToApp: () => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warning') => void;
}

export function ClientShareView({ payload, onExitToApp, onNotify }: ClientShareViewProps) {
  const [clientName, setClientName] = useState('');
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const handleCopyReply = async () => {
    const reply = buildClientReplyFromShare(payload, picks, notes, clientName);
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      onNotify('Copied your Scope Fork reply! Paste it back in WhatsApp or email.', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify('Clipboard blocked — select the preview text below to copy.', 'warning');
    }
  };

  const replyPreview = buildClientReplyFromShare(payload, picks, notes, clientName);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen px-4 py-8"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/Breif-Ready.svg"
              alt="BriefReady logo"
              className="brand-logo-mark h-9 w-9 shrink-0 rounded-xl object-contain shadow-sm ring-1 ring-slate-300/70 dark:ring-white/25"
            />
            <div>
              <h1 className="font-display text-lg font-extrabold text-slate-950">
                Client Scope Approval View
              </h1>
              <p className="text-xs text-slate-600">
                Zero login · Picks stay local until you copy your reply back
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitToApp}
            className="skeuo-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Open Full Workspace
          </button>
        </div>

        {/* Original Request Card */}
        <div className="skeuo-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {payload.title}
            </span>
            <span className="skeuo-well-light rounded-full px-2.5 py-1 font-mono text-xs font-bold text-slate-800">
              Clarity {payload.score}/100 · {payload.band}
            </span>
          </div>
          <div className="skeuo-well mt-3 rounded-xl p-3 font-mono text-xs leading-relaxed text-slate-900">
            &ldquo;{payload.originalText}&rdquo;
          </div>

          {payload.confirmed.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold text-slate-800">Already Confirmed</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {payload.confirmed.map((c) => (
                  <span
                    key={c.slot}
                    className="stamp-confirmed inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {c.label}: {c.summary}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Scope Fork Pickers */}
        <div className="space-y-4">
          {payload.forks.map((fork, idx) => (
            <div key={fork.id} className="skeuo-card rounded-2xl p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <GitFork className="h-4 w-4 text-blue-700" />
                  <h2 className="font-display text-sm font-bold text-slate-950">
                    {idx + 1}. {fork.question}
                  </h2>
                </div>
                <span className="rounded bg-slate-200 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-800">
                  {fork.priority}
                </span>
              </div>

              <div className="mt-3 grid gap-2">
                {fork.options.map((opt) => {
                  const selected = picks[fork.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPicks((prev) => ({ ...prev, [fork.id]: opt.id }))}
                      className={`flex flex-col rounded-xl border p-3 text-left transition ${
                        selected
                          ? 'border-blue-600 bg-blue-50 shadow-inner'
                          : 'skeuo-well-light hover:border-slate-400'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-950">{opt.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            opt.effort === 'High'
                              ? 'bg-red-100 text-red-900'
                              : opt.effort === 'Medium'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {opt.effort} effort · {opt.timeline}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-700">{opt.summary}</p>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={notes[fork.id] ?? ''}
                onChange={(e) => setNotes((prev) => ({ ...prev, [fork.id]: e.target.value }))}
                placeholder="Optional custom note for this question..."
                className="skeuo-well mt-3 w-full rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          ))}
        </div>

        {/* Terms Notice */}
        <div className="skeuo-well-light flex items-start gap-2.5 rounded-2xl p-4 text-xs text-slate-700">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <strong>Hard Revision Cap:</strong> {payload.revisionCap} round
            {payload.revisionCap === 1 ? '' : 's'}.{' '}
            {payload.outOfScope.length > 0 && (
              <span>
                <strong>Out of scope:</strong> {payload.outOfScope.join(', ')}.
              </span>
            )}
          </div>
        </div>

        {/* Copy Reply Back Card */}
        <div className="skeuo-card rounded-2xl p-5">
          <label htmlFor="share-client-name" className="text-xs font-bold text-slate-800">
            Your Name (optional)
          </label>
          <input
            id="share-client-name"
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="e.g., Priya from Roast & Co."
            className="skeuo-well mt-1.5 w-full rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
          />

          <pre className="skeuo-well mt-3 max-h-48 overflow-auto rounded-xl p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-slate-800">
            {replyPreview}
          </pre>

          <button
            type="button"
            onClick={handleCopyReply}
            className="skeuo-btn-accent mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
          >
            {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied! Send Back to Builder' : 'Copy My Reply Back'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
