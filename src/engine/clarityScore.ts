import { SLOT_LABELS, SLOT_ORDER, type ClarityScore, type ScopeItem } from '../types/brief';

export function getClarityBand(total: number): ClarityScore['band'] {
  if (total >= 75) return 'Ready to Quote';
  if (total >= 40) return 'Needs Clarification';
  return 'Blocked (High Risk)';
}

export function computeClarityScore(items: ScopeItem[]): ClarityScore {
  const breakdown = SLOT_ORDER.map((slot) => {
    const slotItem = items.find((i) => i.slot === slot);
    const status = slotItem ? slotItem.status : 'missing';
    const hasVerifiedEvidence = Boolean(
      slotItem &&
        (slotItem.matchType === 'exact' ||
          slotItem.matchType === 'normalized' ||
          slotItem.matchType === 'fuzzy' ||
          slotItem.userEdited)
    );

    let points = 0;
    if (status === 'confirmed' && hasVerifiedEvidence) {
      points = 20;
    } else if (status === 'unclear' && hasVerifiedEvidence) {
      points = 8;
    } else {
      points = 0;
    }

    return {
      slot,
      label: SLOT_LABELS[slot],
      status,
      points,
    };
  });

  const total = breakdown.reduce((sum, b) => sum + b.points, 0);
  const band = getClarityBand(total);

  return { total, band, breakdown };
}
