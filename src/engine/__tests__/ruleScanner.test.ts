import { describe, expect, it } from 'vitest';
import { detectScopeCreepFlags, runLocalAnalysis } from '../ruleScanner';
import { SLOT_ORDER } from '../../types/brief';

describe('ruleScanner', () => {
  it('always emits all 5 mandatory scope slots even on empty input', () => {
    const result = runLocalAnalysis('');
    expect(result.items).toHaveLength(5);
    expect(result.items.map((i) => i.slot)).toEqual(SLOT_ORDER);
    expect(result.items.every((i) => i.status === 'missing' && i.title === 'To be confirmed')).toBe(
      true
    );
    expect(result.scopeForks.length).toBeGreaterThanOrEqual(5);
  });

  it('detects vague subjective terms including "like " and "similar to"', () => {
    const result = runLocalAnalysis(
      "Build a scalable, dynamic portfolio site like Apple's, similar to Stripe, affordable and soon."
    );
    const triggers = result.scopeForks.map((f) => f.triggerTerm.toLowerCase());
    expect(triggers).toContain('scalable');
    expect(triggers).toContain('dynamic');
    expect(triggers).toContain('like');
    expect(triggers).toContain('similar to');
    expect(triggers).toContain('affordable');
    expect(triggers).toContain('soon');
  });

  it('classifies scope-creep red flags with exact quoted spans and risk levels', () => {
    const low = detectScopeCreepFlags('Need 4 pages with a contact form by next Friday.');
    expect(low.scopeCreepRisk).toBe('Low');
    expect(low.redFlags).toHaveLength(0);

    const medium = detectScopeCreepFlags('Maybe a quick tweak after review.');
    expect(medium.scopeCreepRisk).toBe('Medium');
    expect(medium.redFlags[0].quote).toBe('quick tweak');
    expect(medium.redFlags[0].span).toEqual([8, 19]);

    const high = detectScopeCreepFlags(
      'Should only take a minute, include reasonable revisions, and we will figure out the rest later.'
    );
    expect(high.scopeCreepRisk).toBe('High');
    expect(high.redFlags.length).toBeGreaterThanOrEqual(3);
  });

  it('confirms unambiguous facts while keeping deferred/subjective items unclear', () => {
    const result = runLocalAnalysis(
      "Need a landing page by next Friday. I'll send the menu later. Keep it modern."
    );
    const bySlot = Object.fromEntries(result.items.map((i) => [i.slot, i]));
    expect(bySlot.pages.status).toBe('confirmed');
    expect(bySlot.deadline.status).toBe('confirmed');
    expect(bySlot.content.status).toBe('unclear');
    expect(bySlot.features.status).toBe('unclear');
    expect(bySlot.definition_of_done.status).toBe('missing');
  });
});
