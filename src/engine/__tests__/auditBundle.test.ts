import { describe, expect, it } from 'vitest';
import { buildAuditBundleJson } from '../exporter';
import { verifyScopeItems } from '../quoteVerifier';
import { runLocalAnalysis } from '../ruleScanner';
import { createManualChangeOrder } from '../changeOrder';
import { computeClarityScore } from '../clarityScore';
import { DEFAULT_PREFERENCES, PersistedDraftSchema } from '../../types/brief';

describe('auditBundle & v2 persistence fields', () => {
  it('exports originalText, 5-slot audit with owner/blocker, rejected verificationLog, clarity breakdown, forks, CO-01, and revisions', () => {
    const base = runLocalAnalysis('Build a modern website quickly.');
    const injected = base.items.map((item) =>
      item.slot === 'deadline'
        ? {
            ...item,
            status: 'confirmed' as const,
            sourceQuote: 'guaranteed launch in 2 hours',
            quoteOrigin: 'initial' as const,
          }
        : item.slot === 'content'
          ? { ...item, owner: 'client' as const, blocksKickoff: true }
          : item
    );

    const { verifiedItems, log, report } = verifyScopeItems(injected, base.originalText);
    const enriched = {
      ...base,
      items: verifiedItems,
      verificationLog: log,
      verificationReport: report,
      clarityScore: computeClarityScore(verifiedItems),
    };
    const co = createManualChangeOrder([]);
    const prefs = { ...DEFAULT_PREFERENCES, revisionsUsed: 1, revisionCap: 2 as const };

    const parsed = JSON.parse(buildAuditBundleJson(enriched, prefs, [co]));

    expect(parsed.schema).toBe('briefready/audit-bundle-v2');
    expect(parsed.originalText).toBe('Build a modern website quickly.');
    expect(parsed.items).toHaveLength(5);
    expect(parsed.kickoffBlockers).toEqual([
      { slot: 'content', label: 'Content Ownership', status: 'missing', owner: 'client' },
    ]);
    expect(parsed.verificationLog.some((e: { matchType: string }) => e.matchType === 'rejected')).toBe(true);
    expect(parsed.clarityScore.breakdown).toHaveLength(5);
    expect(parsed.scopeForks.length).toBeGreaterThan(0);
    expect(parsed.changeOrders).toHaveLength(1);
    expect(parsed.changeOrders[0].id).toBe('CO-01');
    expect(parsed.revisions).toEqual({ used: 1, cap: 2 });

    // Confirm localStorage schema accepts new optional fields
    const draftCheck = PersistedDraftSchema.safeParse({
      version: 2,
      activePresetId: 'modern-website',
      rawText: enriched.originalText,
      analysis: enriched,
      proposals: [],
      changeOrders: [co],
      preferences: prefs,
    });
    expect(draftCheck.success).toBe(true);
  });

  it('remains backward-compatible with older saved drafts missing owner, blocksKickoff, and revisionsUsed', () => {
    const base = runLocalAnalysis('Simple landing page');
    const draftCheck = PersistedDraftSchema.safeParse({
      version: 2,
      activePresetId: 'cafe-landing',
      rawText: base.originalText,
      analysis: base,
      proposals: [],
      changeOrders: [],
      preferences: {
        outOfScopeIds: ['seo'],
        revisionCap: 2,
        includeAdvanceIpClause: true,
        confirmedOnlyMode: true,
      },
    });
    expect(draftCheck.success).toBe(true);
  });
});
