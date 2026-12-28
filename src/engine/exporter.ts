import { OUT_OF_SCOPE_OPTIONS } from '../data/rules';
import {
  SLOT_LABELS,
  type BriefAnalysis,
  type BriefPreferences,
  type ChangeOrder,
  type SharePayload,
} from '../types/brief';

function getSelectedOutOfScopeLabels(preferences: BriefPreferences): string[] {
  return OUT_OF_SCOPE_OPTIONS.filter((opt) => preferences.outOfScopeIds.includes(opt.id)).map(
    (opt) => opt.label
  );
}

export function buildMarkdownBrief(
  analysis: BriefAnalysis,
  preferences: BriefPreferences,
  changeOrders: ChangeOrder[]
): string {
  const exclusions = getSelectedOutOfScopeLabels(preferences);
  const lines: string[] = [
    '# Project Brief Draft (BriefReady v2)',
    '',
    `**Clarity Score:** ${analysis.clarityScore.total}/100 — ${analysis.clarityScore.band}`,
    `**Scope-Creep Risk:** ${analysis.scopeCreepRisk} (${analysis.redFlags.length} red flag${analysis.redFlags.length === 1 ? '' : 's'})`,
    `**Mode:** ${preferences.confirmedOnlyMode ? 'Confirmed-Only Brief (unresolved marked To be confirmed)' : 'Full Audit Draft'}`,
    '',
    '## Original Client Request',
    `> ${analysis.originalText.replace(/\n/g, '\n> ')}`,
    '',
    '## Scope Audit (5 Mandatory Slots)',
  ];

  for (const item of analysis.items) {
    if (preferences.confirmedOnlyMode && item.status !== 'confirmed') {
      lines.push(`- **${SLOT_LABELS[item.slot]}** [TO BE CONFIRMED]: To be confirmed`);
      continue;
    }
    const badge =
      item.status === 'confirmed'
        ? 'CONFIRMED'
        : item.status === 'unclear'
          ? 'UNCLEAR'
          : 'TO BE CONFIRMED';
    lines.push(`- **${SLOT_LABELS[item.slot]}** [${badge}]: ${item.title}`);
    if (item.sourceQuote) {
      lines.push(`  - Verbatim quote (${item.matchType}): "${item.sourceQuote}"`);
    }
  }

  lines.push('', '## Deliverables Checklist');
  const included = analysis.deliverables.filter((d) => d.included);
  if (included.length === 0) {
    lines.push('- To be confirmed');
  } else {
    for (const del of included) {
      const check = del.status === 'confirmed' ? '[x]' : '[ ]';
      lines.push(`- ${check} ${del.text}`);
    }
  }

  lines.push('', '## Guardrails & Commercial Terms');
  lines.push(`- **Hard Revision Cap:** ${preferences.revisionCap} round${preferences.revisionCap === 1 ? '' : 's'} (replaces vague "reasonable revisions")`);
  lines.push(
    `- **Not Included (Out of Scope):** ${exclusions.length > 0 ? exclusions.join(', ') : 'None selected'}`
  );
  if (preferences.includeAdvanceIpClause) {
    lines.push('- **Payment & IP Clause:** 30–50% advance to start; full IP and final source files transfer upon full payment.');
  }

  if (analysis.redFlags.length > 0) {
    lines.push('', '## Scope-Creep Red Flags Detected');
    for (const flag of analysis.redFlags) {
      lines.push(`- **[${flag.severity}]** "${flag.quote}" — ${flag.recommendedGuard}`);
    }
  }

  if (changeOrders.length > 0) {
    lines.push('', '## Change Orders');
    for (const co of changeOrders) {
      lines.push(`- **${co.id}** (${co.date}, ${co.status}): ${co.title} — ${co.effortShift} effort, ${co.timelineShift}`);
      lines.push(`  - ${co.approvalNotice}`);
    }
  }

  lines.push('', '## Clarification Questions (Scope Forks)');
  analysis.scopeForks.forEach((fork, idx) => {
    lines.push(`${idx + 1}. **[${fork.priority}] ${fork.question}**`);
    fork.options.forEach((opt) => {
      const marker = fork.selectedPreviewOptionId === opt.id ? ' (previewed)' : '';
      lines.push(`   - ${opt.label}${marker}: ${opt.summary} [${opt.effortDelta} effort, ${opt.timelineNote}]`);
    });
  });

  return lines.join('\n');
}

/**
 * WhatsApp-Safe Formatter:
 *   - Uses *bold* and `- ` bullets only
 *   - Keeps clean spacing around any URL
 *   - NEVER wraps URLs in asterisks or Markdown [label](url) links
 */
export function buildWhatsAppQuestionsMessage(
  analysis: BriefAnalysis,
  preferences: BriefPreferences,
  shareUrl?: string
): string {
  const unresolvedForks = analysis.scopeForks.filter((f) => {
    const slotItem = analysis.items.find((i) => i.slot === f.slot);
    return slotItem?.status !== 'confirmed';
  });

  const exclusions = getSelectedOutOfScopeLabels(preferences);
  const lines: string[] = [
    '*Quick Scope Check before we lock timeline & quote*',
    '',
    `Current Clarity Score: *${analysis.clarityScore.total}/100* (${analysis.clarityScore.band})`,
    '',
  ];

  if (unresolvedForks.length === 0) {
    lines.push('All 5 core scope items are confirmed! Please reply "APPROVED" to lock kickoff.');
  } else {
    lines.push('Could you reply with your choice for each open item?');
    lines.push('');
    unresolvedForks.forEach((fork, idx) => {
      lines.push(`*${idx + 1}. ${fork.question}*`);
      fork.options.forEach((opt) => {
        lines.push(`- ${opt.label} (${opt.effortDelta} effort, ${opt.timelineNote}): ${opt.summary}`);
      });
      if (fork.customNote) {
        lines.push(`- Note: ${fork.customNote}`);
      }
      lines.push('');
    });
    lines.push('Reply like "1A, 2B" and I will send the locked final brief right away.');
  }

  lines.push('');
  lines.push(`*Hard Revision Cap:* ${preferences.revisionCap} round${preferences.revisionCap === 1 ? '' : 's'}`);
  if (exclusions.length > 0) {
    lines.push(`*Out of Scope:* ${exclusions.join(', ')}`);
  }
  if (preferences.includeAdvanceIpClause) {
    lines.push('*Terms:* 30-50% advance to start; IP transfers on full payment.');
  }

  if (shareUrl) {
    lines.push('');
    lines.push('Or tap your picks interactively here:');
    lines.push('');
    lines.push(shareUrl);
    lines.push('');
  }

  return lines.join('\n').trim();
}

export function buildEmailQuestionsMessage(
  analysis: BriefAnalysis,
  preferences: BriefPreferences
): string {
  const unresolvedForks = analysis.scopeForks.filter((f) => {
    const slotItem = analysis.items.find((i) => i.slot === f.slot);
    return slotItem?.status !== 'confirmed';
  });
  const exclusions = getSelectedOutOfScopeLabels(preferences);

  const lines: string[] = [
    'Subject: Quick scope confirmation before we start',
    '',
    'Hi,',
    '',
    'Thanks for sending over your project request. To make sure we build the exact same thing and avoid surprises on timeline or budget, please confirm the options below:',
    '',
  ];

  if (unresolvedForks.length === 0) {
    lines.push('All 5 core scope items are currently confirmed. Please reply to confirm kickoff.');
  } else {
    unresolvedForks.forEach((fork, idx) => {
      lines.push(`${idx + 1}. [${fork.priority}] ${fork.question}`);
      fork.options.forEach((opt) => {
        lines.push(`   - ${opt.label}: ${opt.summary} (${opt.effortDelta} effort, ${opt.timelineNote})`);
      });
      if (fork.customNote) {
        lines.push(`   Note: ${fork.customNote}`);
      }
      lines.push('');
    });
  }

  lines.push('Standard terms included in the draft brief:');
  lines.push(`- Revision cap: ${preferences.revisionCap} round${preferences.revisionCap === 1 ? '' : 's'}`);
  if (exclusions.length > 0) {
    lines.push(`- Not included: ${exclusions.join(', ')}`);
  }
  if (preferences.includeAdvanceIpClause) {
    lines.push('- Payment & IP: 30-50% advance to begin; full IP transfers upon full payment.');
  }
  lines.push('', 'Reply with your picks (e.g., 1A, 2B) and I will share the final signed brief.');
  return lines.join('\n');
}

export function buildJsonExport(
  analysis: BriefAnalysis,
  preferences: BriefPreferences,
  changeOrders: ChangeOrder[]
): string {
  return JSON.stringify(
    {
      schema: 'briefready/v2',
      exportedAt: new Date().toISOString(),
      clarityScore: analysis.clarityScore,
      scopeCreepRisk: analysis.scopeCreepRisk,
      redFlags: analysis.redFlags,
      items: preferences.confirmedOnlyMode
        ? analysis.items.map((item) =>
            item.status === 'confirmed'
              ? item
              : {
                  ...item,
                  title: 'To be confirmed',
                  status: 'missing',
                }
          )
        : analysis.items,
      deliverables: analysis.deliverables,
      scopeForks: analysis.scopeForks,
      changeOrders,
      preferences,
      verificationReport: analysis.verificationReport,
    },
    null,
    2
  );
}

/**
 * Offline Provenance Audit Bundle (.json):
 * Contains raw input text, full 5-slot audit (incl. owner & blocksKickoff),
 * complete verificationLog (including rejected quotes), Clarity Score breakdown,
 * Scope Forks, Change Order history, and revision counter state.
 */
export function buildAuditBundleJson(
  analysis: BriefAnalysis,
  preferences: BriefPreferences,
  changeOrders: ChangeOrder[]
): string {
  const kickoffBlockers = analysis.items
    .filter((i) => i.blocksKickoff)
    .map((i) => ({
      slot: i.slot,
      label: SLOT_LABELS[i.slot],
      status: i.status,
      owner: i.owner ?? 'unassigned',
    }));

  return JSON.stringify(
    {
      schema: 'briefready/audit-bundle-v2',
      exportedAt: new Date().toISOString(),
      originalText: analysis.originalText,
      replyText: analysis.replyText,
      modeUsed: analysis.modeUsed,
      clarityScore: analysis.clarityScore,
      scopeCreepRisk: analysis.scopeCreepRisk,
      redFlags: analysis.redFlags,
      items: analysis.items,
      kickoffBlockers,
      verificationLog: analysis.verificationLog,
      verificationReport: analysis.verificationReport,
      scopeForks: analysis.scopeForks,
      deliverables: analysis.deliverables,
      changeOrders,
      revisions: {
        used: preferences.revisionsUsed ?? 0,
        cap: preferences.revisionCap,
      },
      preferences,
    },
    null,
    2
  );
}

export function buildCompactShareSummary(
  analysis: BriefAnalysis,
  preferences: BriefPreferences
): string {
  const confirmedCount = analysis.items.filter((i) => i.status === 'confirmed').length;
  const openCount = 5 - confirmedCount;
  return [
    '*BriefReady Scope Summary*',
    `Clarity: *${analysis.clarityScore.total}/100* (${analysis.clarityScore.band})`,
    `Confirmed: ${confirmedCount}/5 | To be confirmed: ${openCount}/5`,
    '',
    ...analysis.items.map((i) => {
      const label = i.status === 'confirmed' ? 'Confirmed' : 'To be confirmed';
      const detail = i.status === 'confirmed' ? i.title.replace(/^Confirmed:\s*/i, '') : 'Needs client pick';
      return `- *${SLOT_LABELS[i.slot]}:* ${label} (${detail})`;
    }),
    '',
    `Revision cap: ${preferences.revisionCap} round${preferences.revisionCap === 1 ? '' : 's'}`,
  ].join('\n');
}

export function buildClientReplyFromShare(
  payload: SharePayload,
  picks: Record<string, string>,
  notes: Record<string, string>,
  clientName: string
): string {
  const lines: string[] = [
    `*Scope Picks from ${clientName.trim() || 'Client'}*`,
    `Re: ${payload.title}`,
    '',
  ];

  payload.forks.forEach((fork, idx) => {
    const pickedId = picks[fork.id];
    const opt = fork.options.find((o) => o.id === pickedId);
    if (opt) {
      lines.push(`- *${idx + 1}. ${fork.question}*`);
      lines.push(`  Choice: ${opt.label} (${opt.effort} effort, ${opt.timeline})`);
    } else {
      lines.push(`- *${idx + 1}. ${fork.question}*`);
      lines.push('  Choice: To be discussed');
    }
    if (notes[fork.id]?.trim()) {
      lines.push(`  Note: ${notes[fork.id].trim()}`);
    }
  });

  lines.push('', `Revision cap noted: ${payload.revisionCap} round${payload.revisionCap === 1 ? '' : 's'}.`);
  return lines.join('\n');
}

export function downloadTextFile(
  filename: string,
  content: string,
  mime = 'text/markdown;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
