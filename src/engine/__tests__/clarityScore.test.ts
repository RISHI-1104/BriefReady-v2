import { describe, expect, it } from 'vitest';
import { computeClarityScore, getClarityBand } from '../clarityScore';
import { SLOT_ORDER, type ScopeItem } from '../../types/brief';

function makeItems(
  statuses: Array<'confirmed' | 'unclear' | 'missing'>,
  matchType: ScopeItem['matchType'] = 'exact'
): ScopeItem[] {
  return SLOT_ORDER.map((slot, idx) => ({
    id: `item-${slot}`,
    slot,
    title: statuses[idx] === 'missing' ? 'To be confirmed' : 'Valid item',
    status: statuses[idx],
    sourceQuote: statuses[idx] === 'missing' ? undefined : 'verified quote',
    quoteOrigin: statuses[idx] === 'missing' ? 'none' : 'initial',
    matchType: statuses[idx] === 'missing' ? 'none' : matchType,
    rationale: '',
    userEdited: false,
  }));
}

describe('clarityScore', () => {
  it('scores 0 and returns Blocked (High Risk) when all 5 slots are missing', () => {
    const score = computeClarityScore(
      makeItems(['missing', 'missing', 'missing', 'missing', 'missing'])
    );
    expect(score.total).toBe(0);
    expect(score.band).toBe('Blocked (High Risk)');
  });

  it('scores 40 (5 unclear x 8 pts) and crosses into Needs Clarification band', () => {
    const score = computeClarityScore(
      makeItems(['unclear', 'unclear', 'unclear', 'unclear', 'unclear'])
    );
    expect(score.total).toBe(40);
    expect(score.band).toBe('Needs Clarification');
  });

  it('validates exact band boundary thresholds 39 / 40 / 74 / 75 / 100', () => {
    expect(getClarityBand(0)).toBe('Blocked (High Risk)');
    expect(getClarityBand(39)).toBe('Blocked (High Risk)');
    expect(getClarityBand(40)).toBe('Needs Clarification');
    expect(getClarityBand(74)).toBe('Needs Clarification');
    expect(getClarityBand(75)).toBe('Ready to Quote');
    expect(getClarityBand(100)).toBe('Ready to Quote');
  });

  it('scores 80 (4 confirmed) and 100 (5 confirmed) including fuzzy verified quotes', () => {
    const four = computeClarityScore(
      makeItems(['confirmed', 'confirmed', 'confirmed', 'confirmed', 'missing'], 'fuzzy')
    );
    expect(four.total).toBe(80);
    expect(four.band).toBe('Ready to Quote');

    const five = computeClarityScore(
      makeItems(['confirmed', 'confirmed', 'confirmed', 'confirmed', 'confirmed'], 'exact')
    );
    expect(five.total).toBe(100);
    expect(five.band).toBe('Ready to Quote');
  });

  it('awards 0 pts to unverified/rejected quotes even if status is confirmed', () => {
    const unverified = computeClarityScore(
      makeItems(['confirmed', 'confirmed', 'confirmed', 'confirmed', 'confirmed'], 'rejected')
    );
    expect(unverified.total).toBe(0);
    expect(unverified.band).toBe('Blocked (High Risk)');
  });
});
