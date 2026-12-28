import { SLOT_PATTERNS } from '../data/rules';
import { SLOT_ORDER, type DiffProposal, type ScopeItem } from '../types/brief';
import { verifyQuoteInText } from './quoteVerifier';
import { extractMatch } from './ruleScanner';

const EXPANSION_PATTERN =
  /\b(instead of|actually|can we also add|also add|add an?\s+\w+|change(?:d)? to|move(?:d)? (?:it )?to|rush|extra page|checkout|online checkout|payment|login|cart)\b/i;

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeSnippet(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').replace(/[.,;:!?]+$/g, '').trim();
}

function extractPageCount(text: string): number | null {
  const match = /\b(\d+)\s*(?:-|\s)?pages?\b/i.exec(text);
  return match ? Number(match[1]) : null;
}

export function generateReplyDiff(items: ScopeItem[], replyText: string): DiffProposal[] {
  if (!replyText.trim()) return [];

  const sentences = splitSentences(replyText);
  const proposals: DiffProposal[] = [];

  for (const slot of SLOT_ORDER) {
    const current = items.find((i) => i.slot === slot);
    if (!current) continue;

    // Scan sentence-by-sentence so expansion/conflict sentences (e.g. "Can we also add an online checkout?")
    // always take priority over earlier baseline mentions in the same reply.
    const matchingEntries = sentences
      .map((sentence) => {
        const hit = extractMatch(sentence, SLOT_PATTERNS[slot]);
        if (!hit) return null;
        return {
          sentence,
          matchQuote: hit.quote,
          isExpansion: EXPANSION_PATTERN.test(sentence),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    if (matchingEntries.length === 0) continue;

    const chosen = matchingEntries.find((e) => e.isExpansion) ?? matchingEntries[0];
    const matchingSentence = chosen.sentence;
    const matchQuote = chosen.matchQuote;

    const verification = verifyQuoteInText(replyText, matchingSentence);
    if (!verification.matched) continue;

    const previousNorm = normalizeSnippet(current.sourceQuote ?? '');
    const replyMatchNorm = normalizeSnippet(matchQuote);
    const hasExpansionCue = chosen.isExpansion;

    let isConflict = false;
    let conflictDetail: string | undefined;
    let triggersChangeOrder = false;

    if (current.status === 'confirmed') {
      if (slot === 'pages') {
        const oldCount = extractPageCount(current.sourceQuote ?? '');
        const newCount = extractPageCount(matchingSentence);
        if (newCount && oldCount && newCount !== oldCount) {
          isConflict = true;
          conflictDetail = `Page count changed from ${oldCount} to ${newCount} pages.`;
          triggersChangeOrder = newCount > oldCount;
        } else if (hasExpansionCue) {
          isConflict = true;
          conflictDetail = `Previously confirmed "${current.sourceQuote ?? current.title}" now conflicts with reply update.`;
          triggersChangeOrder = true;
        } else {
          // Confirmed page slot matches baseline without change/conflict — skip duplicate proposal
          continue;
        }
      } else if (slot === 'deadline') {
        if (replyMatchNorm !== previousNorm || hasExpansionCue) {
          isConflict = true;
          conflictDetail = `Deadline shifted compared to confirmed "${current.sourceQuote ?? current.title}".`;
          triggersChangeOrder = true;
        } else {
          continue;
        }
      } else if (slot === 'features') {
        if (hasExpansionCue || !previousNorm.includes(replyMatchNorm)) {
          isConflict = true;
          conflictDetail = `New or modified feature requested beyond confirmed "${current.sourceQuote ?? current.title}".`;
          triggersChangeOrder = true;
        } else {
          continue;
        }
      } else if (replyMatchNorm !== previousNorm && hasExpansionCue) {
        isConflict = true;
        conflictDetail = `Reply alters previously confirmed ${slot.replace(/_/g, ' ')}.`;
        triggersChangeOrder = true;
      } else {
        continue;
      }
    } else if (hasExpansionCue && (slot === 'features' || slot === 'pages')) {
      isConflict = true;
      triggersChangeOrder = true;
      conflictDetail = 'Client reply requests added scope beyond baseline — draft a Change Order before starting.';
    }

    const proposedTitle =
      matchingSentence.length > 96 ? `${matchingSentence.slice(0, 93)}...` : matchingSentence;

    proposals.push({
      id: `diff-${slot}-${isConflict ? 'conflict' : 'new'}`,
      itemId: current.id,
      slot,
      kind: isConflict ? 'conflict' : 'new',
      previousStatus: current.status,
      previousTitle: current.title,
      previousQuote: current.sourceQuote,
      proposedStatus: 'confirmed',
      proposedTitle,
      replyQuote: matchingSentence,
      matchType: verification.matchType,
      similarity: verification.similarity,
      conflictDetail,
      triggersChangeOrder,
      approved: null,
    });
  }

  return proposals;
}
