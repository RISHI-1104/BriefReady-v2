import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileJson2,
  Link2,
  Mail,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { OUT_OF_SCOPE_OPTIONS } from '../data/rules';
import {
  buildAuditBundleJson,
  buildCompactShareSummary,
  buildEmailQuestionsMessage,
  buildJsonExport,
  buildMarkdownBrief,
  buildWhatsAppQuestionsMessage,
  downloadTextFile,
} from '../engine/exporter';
import {
  MAX_SHARE_URL_LENGTH,
  buildSharePayload,
  encodeShareLink,
} from '../engine/shareCodec';
import {
  SLOT_LABELS,
  type BriefAnalysis,
  type BriefPreferences,
  type ChangeOrder,
} from '../types/brief';

interface ExportPanelProps {
  analysis: BriefAnalysis;
  preferences: BriefPreferences;
  changeOrders: ChangeOrder[];
  onUpdatePreferences: (patch: Partial<BriefPreferences>) => void;
  onToggleDeliverable: (id: string) => void;
  onEditDeliverableText: (id: string, text: string) => void;
  onAddDeliverable: (text: string) => void;
  onDeleteDeliverable: (id: string) => void;
  onNotify: (text: string, tone?: 'info' | 'success' | 'warning') => void;
}

export function ExportPanel({
  analysis,
  preferences,
  changeOrders,
  onUpdatePreferences,
  onToggleDeliverable,
  onEditDeliverableText,
  onAddDeliverable,
  onDeleteDeliverable,
  onNotify,
}: ExportPanelProps) {
  const [newDeliverable, setNewDeliverable] = useState('');
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [shareTooLong, setShareTooLong] = useState(false);
  const [shareLen, setShareLen] = useState(0);
  const [sharing, setSharing] = useState(false);

  const autoBrief = useMemo(
    () => buildMarkdownBrief(analysis, preferences, changeOrders),
    [analysis, preferences, changeOrders]
  );
  const autoQuestions = useMemo(
    () => buildWhatsAppQuestionsMessage(analysis, preferences, shareUrl && !shareTooLong ? shareUrl : undefined),
    [analysis, preferences, shareUrl, shareTooLong]
  );

  const briefValue = preferences.customBriefOverride ?? autoBrief;
  const questionsValue = preferences.customQuestionsOverride ?? autoQuestions;

  const copyText = async (text: string, successLabel: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(successLabel, 'success');
    } catch {
      onNotify('Clipboard blocked — select text in the box below to copy manually.', 'warning');
    }
  };

  const toggleOutOfScope = (id: string) => {
    const exists = preferences.outOfScopeIds.includes(id);
    const next = exists
      ? preferences.outOfScopeIds.filter((item) => item !== id)
      : [...preferences.outOfScopeIds, id];
    onUpdatePreferences({ outOfScopeIds: next });
  };

  const handleAddDeliverable = () => {
    const trimmed = newDeliverable.trim();
    if (!trimmed) return;
    onAddDeliverable(trimmed);
    setNewDeliverable('');
  };

  const handleGenerateShareLink = async () => {
    setSharing(true);
    try {
      const payload = buildSharePayload(analysis, preferences);
      const encoded = await encodeShareLink(payload);
      setShareUrl(encoded.url);
      setShareLen(encoded.length);
      setShareTooLong(encoded.tooLong);

      if (encoded.tooLong) {
        onNotify(
          `Share URL is ${encoded.length} chars (> ${MAX_SHARE_URL_LENGTH}). Use the compact summary fallback.`,
          'warning'
        );
      } else {
        await copyText(encoded.url, `Client approval link copied (${encoded.length} chars)!`);
      }
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Unable to encode share link.',
        'warning'
      );
    } finally {
      setSharing(false);
    }
  };

  const activeExclusions = OUT_OF_SCOPE_OPTIONS.filter((o) =>
    preferences.outOfScopeIds.includes(o.id)
  );

  return (
    <div className="space-y-4">
      {/* Quick Action Bar */}
      <div className="skeuo-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-950">
              Export, Guardrails &amp; Share
            </h3>
            <p className="text-xs text-slate-600">
              Everything below is editable before copying, sharing, or printing a vector A4 PDF.
            </p>
          </div>

          {/* Confirmed-Only Brief Toggle */}
          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({ confirmedOnlyMode: !preferences.confirmedOnlyMode })
            }
            className="skeuo-well-light inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-800"
          >
            <span
              className={`switch-track relative inline-flex h-4 w-8 items-center rounded-full p-0.5 transition-colors ${
                preferences.confirmedOnlyMode ? 'bg-emerald-600' : 'bg-slate-400'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={`switch-knob h-3 w-3 rounded-full ${
                  preferences.confirmedOnlyMode ? 'ml-auto' : 'mr-auto'
                }`}
              />
            </span>
            <span>Confirmed-Only Brief</span>
          </button>
        </div>

        {/* Export Action Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => copyText(questionsValue, 'Copied WhatsApp-safe message!')}
            className="skeuo-btn-accent inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Copy for WhatsApp
          </button>

          <button
            type="button"
            onClick={() =>
              copyText(
                buildEmailQuestionsMessage(analysis, preferences),
                'Copied email clarification questions!'
              )
            }
            className="skeuo-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800"
          >
            <Mail className="h-3.5 w-3.5" />
            Copy Email
          </button>

          <button
            type="button"
            onClick={handleGenerateShareLink}
            disabled={sharing}
            className="skeuo-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-blue-900"
          >
            <Link2 className="h-3.5 w-3.5" />
            {sharing ? 'Encoding...' : 'Share Client Link'}
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile('briefready-brief.md', briefValue, 'text/markdown;charset=utf-8');
              onNotify('Downloaded briefready-brief.md', 'success');
            }}
            className="skeuo-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Download .md
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                'briefready-brief.json',
                buildJsonExport(analysis, preferences, changeOrders),
                'application/json;charset=utf-8'
              );
              onNotify('Downloaded briefready-brief.json', 'success');
            }}
            className="skeuo-btn inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Download .json
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="skeuo-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>

          <button
            type="button"
            onClick={() => {
              downloadTextFile(
                'briefready-audit-bundle.json',
                buildAuditBundleJson(analysis, preferences, changeOrders),
                'application/json;charset=utf-8'
              );
              onNotify('Downloaded briefready-audit-bundle.json (offline provenance bundle).', 'success');
            }}
            className="skeuo-btn col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-emerald-800 sm:col-span-3"
          >
            <FileJson2 className="h-3.5 w-3.5 shrink-0" />
            Download Audit Bundle (.json)
          </button>
        </div>

        {/* Share URL Result or >2000 char Warning */}
        {shareUrl && (
          <div className="mt-3 space-y-2">
            {shareTooLong ? (
              <div className="stamp-unclear rounded-xl p-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Link is {shareLen} characters (over the 2,000-char safe limit)
                  </span>
                </div>
                <p className="mt-1">
                  Some messaging apps truncate long hash links. Copy this compact summary instead:
                </p>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      buildCompactShareSummary(analysis, preferences),
                      'Copied compact WhatsApp-safe summary!'
                    )
                  }
                  className="skeuo-btn mt-2 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-900"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Compact Summary
                </button>
              </div>
            ) : (
              <div className="skeuo-well flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                <span className="truncate font-mono text-[11px] text-slate-800">{shareUrl}</span>
                <button
                  type="button"
                  onClick={() => copyText(shareUrl, 'Share link copied!')}
                  className="skeuo-btn shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold text-slate-900"
                >
                  Copy URL
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Out-of-Scope Chips, Hard Revision Cap & Commercial Terms */}
      <div className="skeuo-card space-y-4 rounded-2xl p-4 sm:p-5">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Out-of-Scope Exclusions
          </h4>
          <div className="mt-2 flex flex-wrap gap-2">
            {OUT_OF_SCOPE_OPTIONS.map((opt) => {
              const active = preferences.outOfScopeIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleOutOfScope(opt.id)}
                  title={opt.description}
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active ? 'skeuo-btn-primary' : 'skeuo-btn text-slate-800'
                  }`}
                >
                  <span
                    className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                      active
                        ? 'border-emerald-300 bg-emerald-400 text-slate-950'
                        : 'border-slate-400 bg-white'
                    }`}
                  >
                    {active && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="paper-rule" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Hard Revision Cap
            </span>
            <p className="text-[11px] text-slate-600">
              Replaces vague &ldquo;reasonable revisions.&rdquo;
            </p>
            <div className="skeuo-well mt-2 inline-flex rounded-xl p-1">
              {([1, 2, 3] as const).map((cap) => {
                const active = preferences.revisionCap === cap;
                return (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => onUpdatePreferences({ revisionCap: cap })}
                    className={`relative rounded-lg px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                      active ? 'text-white' : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="revision-cap-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="skeuo-pill-active absolute inset-0 rounded-lg"
                      />
                    )}
                    <span className="relative z-10">
                      {cap} round{cap === 1 ? '' : 's'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdatePreferences({
                includeAdvanceIpClause: !preferences.includeAdvanceIpClause,
              })
            }
            className="skeuo-well-light flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left"
          >
            <span
              className={`switch-track relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                preferences.includeAdvanceIpClause ? 'bg-blue-600' : 'bg-slate-400'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className={`switch-knob h-4 w-4 rounded-full ${
                  preferences.includeAdvanceIpClause ? 'ml-auto' : 'mr-auto'
                }`}
              />
            </span>
            <div>
              <div className="text-xs font-bold text-slate-900">
                30–50% Advance &amp; IP on Full Payment
              </div>
              <div className="text-[11px] text-slate-600">
                Include standard payment/ownership clause
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Fully Editable Deliverables Checklist */}
      <div className="skeuo-card rounded-2xl p-4 sm:p-5">
        <h4 className="font-display text-sm font-bold text-slate-950">
          Editable Deliverables Checklist
        </h4>
        <div className="mt-3 space-y-2">
          {analysis.deliverables.map((del) => (
            <div
              key={del.id}
              className="skeuo-well-light flex items-center gap-2 rounded-xl px-2.5 py-2"
            >
              <input
                type="checkbox"
                checked={del.included}
                onChange={() => onToggleDeliverable(del.id)}
                aria-label={`Include deliverable ${del.text}`}
                className="h-4 w-4 shrink-0 rounded accent-blue-700"
              />
              <input
                type="text"
                value={del.text}
                onChange={(e) => onEditDeliverableText(del.id, e.target.value)}
                className={`flex-1 bg-transparent text-xs font-medium focus:outline-none ${
                  del.included ? 'text-slate-900' : 'text-slate-500 line-through'
                }`}
              />
              <button
                type="button"
                onClick={() => onDeleteDeliverable(del.id)}
                className="rounded-md p-1 text-slate-600 hover:bg-red-100 hover:text-red-800"
                aria-label={`Delete deliverable ${del.text}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newDeliverable}
            onChange={(e) => setNewDeliverable(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddDeliverable();
            }}
            placeholder="Add custom deliverable (e.g., Vercel deploy + DNS guide)..."
            className="skeuo-well flex-1 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddDeliverable}
            className="skeuo-btn inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Directly Editable Final Brief Textarea */}
      <div className="skeuo-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="editable-final-brief" className="font-display text-sm font-bold text-slate-950">
            Final Brief (Markdown — Directly Editable)
          </label>
          {preferences.customBriefOverride !== undefined && (
            <button
              type="button"
              onClick={() => onUpdatePreferences({ customBriefOverride: undefined })}
              className="skeuo-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              Reset to Auto-Generated
            </button>
          )}
        </div>
        <textarea
          id="editable-final-brief"
          rows={10}
          value={briefValue}
          onChange={(e) => onUpdatePreferences({ customBriefOverride: e.target.value })}
          className="skeuo-well mt-2.5 w-full resize-y rounded-xl p-3 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none"
        />
      </div>

      {/* Directly Editable Client Questions Textarea */}
      <div className="skeuo-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="editable-client-questions" className="font-display text-sm font-bold text-slate-950">
            WhatsApp-Safe Client Questions (Directly Editable)
          </label>
          {preferences.customQuestionsOverride !== undefined && (
            <button
              type="button"
              onClick={() => onUpdatePreferences({ customQuestionsOverride: undefined })}
              className="skeuo-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-800"
            >
              <RotateCcw className="h-3 w-3" />
              Reset to Auto-Generated
            </button>
          )}
        </div>
        <textarea
          id="editable-client-questions"
          rows={8}
          value={questionsValue}
          onChange={(e) => onUpdatePreferences({ customQuestionsOverride: e.target.value })}
          className="skeuo-well mt-2.5 w-full resize-y rounded-xl p-3 font-mono text-xs leading-relaxed text-slate-900 focus:outline-none"
        />
      </div>

      {/* Dedicated Vector A4 Print Sheet (shown only in @media print) */}
      <div className="print-only-sheet">
        <div className="mb-4 border-b-2 border-slate-900 pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/Breif-Ready.svg"
                alt="BriefReady logo"
                className="brand-logo-mark h-10 w-10 shrink-0 rounded-lg object-contain"
              />
              <div>
                <h1 className="font-display text-2xl font-extrabold text-slate-950">
                  BriefReady v2 — Project Scope Brief
                </h1>
                <p className="text-xs text-slate-700">
                  Find the disagreement before you build it · Generated {new Date().toISOString().slice(0, 10)}
                </p>
              </div>
            </div>
            <div className="text-right font-mono text-xs">
              <div className="font-bold">Clarity: {analysis.clarityScore.total}/100</div>
              <div>{analysis.clarityScore.band}</div>
              <div>Risk: {analysis.scopeCreepRisk}</div>
            </div>
          </div>
        </div>

        <div className="print-card">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Original Client Request
          </h2>
          <p className="mt-1 font-mono text-xs">{analysis.originalText}</p>
        </div>

        <div className="print-card">
          <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            5 Mandatory Scope Slots
          </h2>
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-300">
                <th className="py-1.5 pr-2">Slot</th>
                <th className="py-1.5 pr-2">Status</th>
                <th className="py-1.5">Summary / Verbatim Evidence</th>
              </tr>
            </thead>
            <tbody>
              {analysis.items.map((item) => (
                <tr key={item.id} className="border-b border-slate-200">
                  <td className="py-1.5 pr-2 font-semibold">{SLOT_LABELS[item.slot]}</td>
                  <td className="py-1.5 pr-2 uppercase">
                    {item.status === 'missing' ? 'To be confirmed' : item.status}
                  </td>
                  <td className="py-1.5">
                    {preferences.confirmedOnlyMode && item.status !== 'confirmed'
                      ? 'To be confirmed'
                      : item.title}
                    {item.sourceQuote ? ` ("${item.sourceQuote}")` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="print-card">
          <h2 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
            Deliverables Checklist
          </h2>
          <ul className="space-y-1 text-xs">
            {analysis.deliverables
              .filter((d) => d.included)
              .map((d) => (
                <li key={d.id}>
                  {d.status === 'confirmed' ? '☑' : '☐'} {d.text}
                </li>
              ))}
          </ul>
        </div>

        <div className="print-card text-xs">
          <h2 className="mb-1 font-bold uppercase tracking-wider text-slate-700">
            Guardrails &amp; Commercial Terms
          </h2>
          <p>
            <strong>Hard Revision Cap:</strong> {preferences.revisionCap} round
            {preferences.revisionCap === 1 ? '' : 's'}
          </p>
          <p className="mt-1">
            <strong>Out of Scope:</strong>{' '}
            {activeExclusions.map((e) => e.label).join(', ') || 'None selected'}
          </p>
          {preferences.includeAdvanceIpClause && (
            <p className="mt-1">
              <strong>Payment &amp; IP:</strong> 30–50% advance to start; full IP transfers upon full payment.
            </p>
          )}
        </div>

        {changeOrders.length > 0 && (
          <div className="print-card text-xs">
            <h2 className="mb-1.5 font-bold uppercase tracking-wider text-slate-700">
              Change Orders
            </h2>
            {changeOrders.map((co) => (
              <div key={co.id} className="mb-2 border-b border-slate-200 pb-1.5 last:border-0">
                <strong>
                  {co.id}: {co.title}
                </strong>{' '}
                ({co.effortShift} effort, {co.timelineShift}) — {co.description}
                <div className="italic">{co.approvalNotice}</div>
              </div>
            ))}
          </div>
        )}

        <div className="print-card mt-4 grid grid-cols-2 gap-8 pt-6 text-xs">
          <div>
            <div className="border-b border-slate-900 pb-6" />
            <div className="mt-1 font-semibold">Client Signature &amp; Date</div>
          </div>
          <div>
            <div className="border-b border-slate-900 pb-6" />
            <div className="mt-1 font-semibold">Builder Signature &amp; Date</div>
          </div>
        </div>
      </div>
    </div>
  );
}
