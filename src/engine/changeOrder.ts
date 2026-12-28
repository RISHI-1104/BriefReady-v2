import {
  SLOT_LABELS,
  type ChangeOrder,
  type DiffProposal,
  type ScopeFork,
} from '../types/brief';

export const CHANGE_ORDER_APPROVAL_NOTICE =
  'No extra work starts until written approval of this Change Order is received.';

export function formatChangeOrderId(sequenceNumber: number): string {
  return `CO-${String(sequenceNumber).padStart(2, '0')}`;
}

function getNextSequence(existing: ChangeOrder[]): number {
  let max = 0;
  for (const co of existing) {
    const match = /^CO-(\d+)$/i.exec(co.id);
    if (match) {
      max = Math.max(max, Number(match[1]));
    }
  }
  return max + 1;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createChangeOrderFromFork(
  fork: ScopeFork,
  optionId: string,
  nextSeq: number
): ChangeOrder | null {
  const option = fork.options.find((o) => o.id === optionId);
  if (!option || option.effortDelta !== 'High') return null;

  return {
    id: formatChangeOrderId(nextSeq),
    date: todayIsoDate(),
    title: `${SLOT_LABELS[fork.slot]}: ${option.label}`,
    description: `${option.summary} (Deliverables: ${option.deliverableImpact.join(', ')})`,
    reason: `Triggered by High-Effort Scope Fork selection for "${fork.triggerTerm}".`,
    sourceType: 'fork',
    sourceId: fork.id,
    effortShift: 'High',
    timelineShift: option.timelineNote,
    notIncluded: [
      'Unmentioned pages or features outside this option',
      'Paid third-party licenses, domain, or hosting fees',
      'Additional revisions beyond the Hard Revision Cap',
    ],
    approvalNotice: CHANGE_ORDER_APPROVAL_NOTICE,
    status: 'draft',
  };
}

export function createChangeOrderFromConflict(
  proposal: DiffProposal,
  nextSeq: number
): ChangeOrder {
  return {
    id: formatChangeOrderId(nextSeq),
    date: todayIsoDate(),
    title: `Scope change — ${SLOT_LABELS[proposal.slot]}`,
    description: proposal.replyQuote,
    reason: proposal.conflictDetail ?? 'Approved client reply introduced expanded or conflicting scope.',
    sourceType: 'reply_conflict',
    sourceId: proposal.id,
    effortShift: 'High',
    timelineShift: '+3–5 days (to be confirmed)',
    notIncluded: [
      'Extra revisions beyond agreed cap',
      'Third-party API/gateway fees or content writing',
      'Retroactive changes to previously signed-off milestones',
    ],
    approvalNotice: CHANGE_ORDER_APPROVAL_NOTICE,
    status: 'draft',
  };
}

export function createManualChangeOrder(existing: ChangeOrder[]): ChangeOrder {
  return {
    id: formatChangeOrderId(getNextSequence(existing)),
    date: todayIsoDate(),
    title: 'Additional Feature / Revision Request',
    description: 'Describe the added requirement requested after initial scope alignment.',
    reason: 'Manual addition requested outside baseline brief.',
    sourceType: 'manual',
    effortShift: 'Medium',
    timelineShift: '+2–3 days',
    notIncluded: ['Domain/hosting', 'Ongoing post-launch support', 'Extra revision loops'],
    approvalNotice: CHANGE_ORDER_APPROVAL_NOTICE,
    status: 'draft',
  };
}

export function syncChangeOrderForFork(
  existing: ChangeOrder[],
  fork: ScopeFork,
  optionId: string
): ChangeOrder[] {
  const selected = fork.options.find((o) => o.id === optionId);
  const existingIdx = existing.findIndex((co) => co.sourceType === 'fork' && co.sourceId === fork.id);

  if (!selected || selected.effortDelta !== 'High') {
    if (existingIdx !== -1 && existing[existingIdx].status === 'draft') {
      return existing.filter((_, idx) => idx !== existingIdx);
    }
    return existing;
  }

  if (existingIdx !== -1) {
    return existing.map((co, idx) =>
      idx === existingIdx
        ? {
            ...co,
            title: `${SLOT_LABELS[fork.slot]}: ${selected.label}`,
            description: `${selected.summary} (Deliverables: ${selected.deliverableImpact.join(', ')})`,
            timelineShift: selected.timelineNote,
          }
        : co
    );
  }

  const created = createChangeOrderFromFork(fork, optionId, getNextSequence(existing));
  return created ? [...existing, created] : existing;
}

export function upsertChangeOrderForConflict(
  existing: ChangeOrder[],
  proposal: DiffProposal
): ChangeOrder[] {
  if (!proposal.triggersChangeOrder) return existing;
  const alreadyExists = existing.some(
    (co) => co.sourceType === 'reply_conflict' && co.sourceId === proposal.id
  );
  if (alreadyExists) return existing;

  return [...existing, createChangeOrderFromConflict(proposal, getNextSequence(existing))];
}

export function formatChangeOrderWhatsApp(co: ChangeOrder): string {
  const lines: string[] = [
    `*Change Order ${co.id}* (${co.date})`,
    `*Item:* ${co.title}`,
    `*Status:* ${co.status.toUpperCase()}`,
    '',
    `*Description:* ${co.description}`,
    `*Reason:* ${co.reason}`,
    `*Effort / Timeline Shift:* ${co.effortShift} effort | ${co.timelineShift}`,
    '',
    '*Not Included:*',
    ...co.notIncluded.map((n) => `- ${n}`),
    '',
    `*Important:* ${co.approvalNotice}`,
  ];
  return lines.join('\n');
}
