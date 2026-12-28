import { describe, expect, it } from 'vitest';
import { generateReplyDiff } from '../replyDiff';
import { runLocalAnalysis } from '../ruleScanner';
import { SAMPLE_PRESETS } from '../../data/samples';

describe('replyDiff', () => {
  it('generates verified new answer proposals for previously missing/unclear slots', () => {
    const base = runLocalAnalysis('Build a modern website quickly.');
    const reply =
      'We need 4 pages with a contact form. I will provide the copy and logo. Launch target is next Friday. Done when live on our domain with 2 rounds of revisions.';
    const proposals = generateReplyDiff(base.items, reply);

    expect(proposals.length).toBeGreaterThanOrEqual(4);
    expect(proposals.every((p) => p.matchType === 'exact' || p.matchType === 'normalized')).toBe(
      true
    );
    expect(proposals.every((p) => reply.includes(p.replyQuote))).toBe(true);
    expect(proposals.every((p) => p.approved === null)).toBe(true);
  });

  it('detects conflicts and flags Change Order triggers when reply alters confirmed scope', () => {
    const base = runLocalAnalysis(
      'Make a 3 pages portfolio site with a contact form by next Friday.'
    );
    const reply =
      'Actually make it 6 pages instead of 3, and launch by Wednesday instead of next Friday. Can we also add checkout?';
    const proposals = generateReplyDiff(base.items, reply);

    const pageConflict = proposals.find((p) => p.slot === 'pages');
    const deadlineConflict = proposals.find((p) => p.slot === 'deadline');
    const featureConflict = proposals.find((p) => p.slot === 'features');

    expect(pageConflict?.kind).toBe('conflict');
    expect(pageConflict?.triggersChangeOrder).toBe(true);
    expect(pageConflict?.conflictDetail).toContain('3 to 6 pages');

    expect(deadlineConflict?.kind).toBe('conflict');
    expect(deadlineConflict?.triggersChangeOrder).toBe(true);

    expect(featureConflict?.kind).toBe('conflict');
    expect(featureConflict?.triggersChangeOrder).toBe(true);
  });

  it('prioritizes Cafe expansion sentence ("Can we also add an online checkout?") over earlier menu mention', () => {
    const cafe = SAMPLE_PRESETS.find((p) => p.id === 'cafe-landing')!;
    const base = runLocalAnalysis(cafe.request);
    const proposals = generateReplyDiff(base.items, cafe.sampleReply);
    const featureProp = proposals.find((p) => p.slot === 'features');
    expect(featureProp?.kind).toBe('conflict');
    expect(featureProp?.triggersChangeOrder).toBe(true);
    expect(featureProp?.replyQuote).toContain('online checkout');
    // Already-confirmed "landing page" without conflict is not duplicated as a fake "new" card
    expect(proposals.find((p) => p.slot === 'pages')).toBeUndefined();
  });

  it('returns empty array when reply text is blank', () => {
    const base = runLocalAnalysis('Build a modern website quickly.');
    expect(generateReplyDiff(base.items, '   ')).toEqual([]);
  });
});
