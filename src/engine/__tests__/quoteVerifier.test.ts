import { describe, expect, it } from 'vitest';
import { verifyQuoteInText, verifyScopeItems } from '../quoteVerifier';
import type { ScopeItem } from '../../types/brief';

describe('quoteVerifier', () => {
  it('Tier 1: matches exact case-sensitive substring with accurate span', () => {
    const text = 'Build a modern website quickly.';
    const res = verifyQuoteInText(text, 'modern');
    expect(res.matched).toBe(true);
    expect(res.matchType).toBe('exact');
    expect(res.span).toEqual([8, 14]);
    expect(text.slice(res.span![0], res.span![1])).toBe('modern');
  });

  it('Tier 2: matches normalized punctuation/whitespace/case and maps back to exact original span', () => {
    const text = 'Client says:  “Modern”   website\nquickly!';
    const res = verifyQuoteInText(text, '"modern" website quickly');
    expect(res.matched).toBe(true);
    expect(res.matchType).toBe('normalized');
    expect(res.span).toBeDefined();
    const slice = text.slice(res.span![0], res.span![1]);
    expect(slice).toContain('Modern');
    expect(slice).toContain('quickly');
  });

  it('Tier 3: accepts fuzzy token window (>= 0.85 similarity) for minor typos', () => {
    const text = 'Need a modern portfolio website launched quickly.';
    const res = verifyQuoteInText(text, 'modern portfolo website');
    expect(res.matched).toBe(true);
    expect(res.matchType).toBe('fuzzy');
    expect(res.similarity).toBeGreaterThanOrEqual(0.85);
    expect(res.span).toBeDefined();
    expect(text.slice(res.span![0], res.span![1])).toBe('modern portfolio website');
  });

  it('rejects fabricated quote and downgrades item to missing with report count', () => {
    const items: ScopeItem[] = [
      {
        id: 'item-deadline',
        slot: 'deadline',
        title: 'Deliver by next month guaranteed',
        status: 'confirmed',
        sourceQuote: 'deliver by next month guaranteed',
        quoteOrigin: 'initial',
        matchType: 'none',
        rationale: 'synthetic test',
        userEdited: false,
      },
      {
        id: 'item-features',
        slot: 'features',
        title: 'Subjective: modern',
        status: 'unclear',
        sourceQuote: 'modern',
        quoteOrigin: 'initial',
        matchType: 'none',
        rationale: 'real quote',
        userEdited: false,
      },
    ];
    const { verifiedItems, log, report } = verifyScopeItems(
      items,
      'Build a modern website quickly.'
    );
    expect(verifiedItems[0].status).toBe('missing');
    expect(verifiedItems[0].title).toBe('To be confirmed');
    expect(verifiedItems[0].matchType).toBe('rejected');
    expect(verifiedItems[1].matchType).toBe('exact');
    expect(log).toHaveLength(2);
    expect(report.guardrailTriggered).toBe(true);
    expect(report.rejectedCount).toBe(1);
    expect(report.exactCount).toBe(1);
  });
});
