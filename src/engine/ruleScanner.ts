import { DEFAULT_SLOT_FORKS, RED_FLAG_RULES, SLOT_PATTERNS, VAGUE_TERMS } from '../data/rules';
import {
  SLOT_LABELS,
  SLOT_ORDER,
  type BriefAnalysis,
  type DeliverableItem,
  type ScopeCreepFlag,
  type ScopeCreepRisk,
  type ScopeFork,
  type ScopeItem,
  type ScopeSlotKey,
} from '../types/brief';
import { computeClarityScore } from './clarityScore';
import { verifyScopeItems } from './quoteVerifier';

const UNAMBIGUOUS_PATTERNS: Partial<Record<ScopeSlotKey, RegExp>> = {
  pages: /\b(\d+\s*(?:-|\s)?pages?|single\s+(?:scrolling\s+)?page|landing page)\b/i,
  features: /\b(contact form|whatsapp order button|google maps|checkout|razorpay|stripe|cart|payment(?:\s+links?)?|booking|login|auth|menu section)\b/i,
  content: /\b(i will provide|we(?:'ll| will) provide|i'?ll provide|client provides|we have our logo|provide (?:the )?(?:text|copy|product photos|final menu))\b/i,
  deadline: /\b(by next \w+|by \w+day(?:\s+morning)?|in \d+\s*(?:days?|weeks?)|\d{1,2}\s*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))\b/i,
  definition_of_done: /\b(done when|sign-?off|\d+\s*rounds?\s+of\s+revisions?|\d+\s*revision rounds?|live on (?:our domain|vercel)|deployed live|test order completes)\b/i,
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildVagueRegex(term: string): RegExp {
  if (term.endsWith(' ')) {
    return new RegExp(`\\b${escapeRegex(term.trim())}\\s+[a-z][\\w'-]*`, 'i');
  }
  return new RegExp(`\\b${escapeRegex(term)}\\b`, 'i');
}

export function extractMatch(
  text: string,
  patterns: RegExp[]
): { quote: string; span: [number, number] } | null {
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match[0]) {
      return {
        quote: match[0],
        span: [match.index, match.index + match[0].length],
      };
    }
  }
  return null;
}

export function detectScopeCreepFlags(text: string): {
  redFlags: ScopeCreepFlag[];
  scopeCreepRisk: ScopeCreepRisk;
} {
  if (!text.trim()) {
    return { redFlags: [], scopeCreepRisk: 'Low' };
  }

  const redFlags: ScopeCreepFlag[] = [];
  for (const rule of RED_FLAG_RULES) {
    const regex = new RegExp(escapeRegex(rule.phrase), 'i');
    const match = regex.exec(text);
    if (match && match[0]) {
      redFlags.push({
        id: `flag-${rule.phrase.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        phrase: rule.phrase,
        quote: match[0],
        span: [match.index, match.index + match[0].length],
        severity: rule.severity,
        warning: rule.warning,
        recommendedGuard: rule.recommendedGuard,
      });
    }
  }

  const hasHigh = redFlags.some((f) => f.severity === 'High');
  const scopeCreepRisk: ScopeCreepRisk =
    hasHigh || redFlags.length >= 3 ? 'High' : redFlags.length >= 1 ? 'Medium' : 'Low';

  return { redFlags, scopeCreepRisk };
}

export function runLocalAnalysis(originalText: string, replyText = ''): BriefAnalysis {
  const lower = originalText.toLowerCase();
  const matchedVagueBySlot = new Map<ScopeSlotKey, { term: string; quote: string; span: [number, number] }>();
  const scopeForks: ScopeFork[] = [];
  const seenForkIds = new Set<string>();

  for (const rule of VAGUE_TERMS) {
    const regex = buildVagueRegex(rule.term);
    const match = regex.exec(originalText);
    if (match && match[0]) {
      const displayTerm = rule.term.trim();
      const forkId = `fork-${displayTerm.toLowerCase().replace(/\s+/g, '-')}`;
      if (!matchedVagueBySlot.has(rule.slot)) {
        matchedVagueBySlot.set(rule.slot, {
          term: displayTerm,
          quote: match[0],
          span: [match.index, match.index + match[0].length],
        });
      }
      if (!seenForkIds.has(forkId)) {
        seenForkIds.add(forkId);
        scopeForks.push({
          id: forkId,
          slot: rule.slot,
          triggerTerm: displayTerm,
          question: rule.question,
          priority: rule.priority,
          options: rule.options,
        });
      }
    }
  }

  const { redFlags, scopeCreepRisk } = detectScopeCreepFlags(originalText);

  const rawItems: ScopeItem[] = SLOT_ORDER.map((slot) => {
    // Check explicit confirmation first for unambiguous facts like "contact form by next Friday"
    const slotMatch = extractMatch(originalText, SLOT_PATTERNS[slot]);
    const strongPattern = UNAMBIGUOUS_PATTERNS[slot];
    const strongMatch = strongPattern ? extractMatch(originalText, [strongPattern]) : null;
    const isDeferredContent = slot === 'content' && /\blater\b/i.test(lower);
    const hasReasonableRevisions = slot === 'definition_of_done' && /reasonable revisions/i.test(lower);

    if (strongMatch && !isDeferredContent && !hasReasonableRevisions) {
      // If a slot has BOTH an explicit value (e.g. "contact form") AND a vague word (e.g. "modern"),
      // keep features unclear so the subjective term still requires clarification, while
      // concrete deadline/pages/content/DoD confirm cleanly.
      const vagueForSlot = matchedVagueBySlot.get(slot);
      if (slot === 'features' && vagueForSlot) {
        return {
          id: `item-${slot}`,
          slot,
          title: `Partial feature ("${strongMatch.quote}"), vague style ("${vagueForSlot.quote}")`,
          status: 'unclear',
          sourceQuote: vagueForSlot.quote,
          quoteOrigin: 'initial',
          matchType: 'none',
          span: vagueForSlot.span,
          rationale: `Includes concrete feature "${strongMatch.quote}" alongside subjective term "${vagueForSlot.term}".`,
          userEdited: false,
        };
      }

      return {
        id: `item-${slot}`,
        slot,
        title: `Confirmed: "${strongMatch.quote}"`,
        status: 'confirmed',
        sourceQuote: strongMatch.quote,
        quoteOrigin: 'initial',
        matchType: 'none',
        span: strongMatch.span,
        rationale: 'Explicit, verifiable commitment found in the client message.',
        userEdited: false,
      };
    }

    const vagueHit = matchedVagueBySlot.get(slot);
    if (vagueHit) {
      return {
        id: `item-${slot}`,
        slot,
        title: `Subjective requirement: "${vagueHit.quote}"`,
        status: 'unclear',
        sourceQuote: vagueHit.quote,
        quoteOrigin: 'initial',
        matchType: 'none',
        span: vagueHit.span,
        rationale: `"${vagueHit.term}" is subjective and can mean very different scopes or timelines.`,
        userEdited: false,
      };
    }

    if (slotMatch) {
      return {
        id: `item-${slot}`,
        slot,
        title: `Needs specifics: "${slotMatch.quote}"`,
        status: 'unclear',
        sourceQuote: slotMatch.quote,
        quoteOrigin: 'initial',
        matchType: 'none',
        span: slotMatch.span,
        rationale: hasReasonableRevisions
          ? '"Reasonable revisions" is open-ended — replace with a hard revision cap.'
          : isDeferredContent
            ? 'Client deferred content delivery — timeline should pause until assets arrive.'
            : 'Mentioned in the message, but concrete boundaries are still missing.',
        userEdited: false,
      };
    }

    return {
      id: `item-${slot}`,
      slot,
      title: 'To be confirmed',
      status: 'missing',
      quoteOrigin: 'none',
      matchType: 'none',
      rationale: `No clear information found for ${SLOT_LABELS[slot].toLowerCase()}.`,
      userEdited: false,
    };
  });

  // Guarantee every unresolved slot has at least one Scope Fork question
  for (const item of rawItems) {
    if (item.status !== 'confirmed' && !scopeForks.some((f) => f.slot === item.slot)) {
      const fallback = DEFAULT_SLOT_FORKS[item.slot];
      scopeForks.push({
        id: `fork-slot-${item.slot}`,
        slot: item.slot,
        triggerTerm: SLOT_LABELS[item.slot],
        question: fallback.question,
        priority: item.slot === 'pages' || item.slot === 'deadline' || item.slot === 'features' ? 'P1' : 'P2',
        options: fallback.options,
      });
    }
  }

  const priorityRank = { P1: 1, P2: 2, P3: 3 };
  scopeForks.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);

  const { verifiedItems, log, report } = verifyScopeItems(rawItems, originalText, replyText);
  const clarityScore = computeClarityScore(verifiedItems);

  const deliverables: DeliverableItem[] = verifiedItems.map((item) => ({
    id: `del-${item.slot}`,
    slot: item.slot,
    text:
      item.status === 'confirmed'
        ? `${SLOT_LABELS[item.slot]}: ${item.title.replace(/^Confirmed:\s*/i, '')}`
        : `${SLOT_LABELS[item.slot]}: To be confirmed with client`,
    included: true,
    status: item.status,
  }));

  return {
    id: `brief-${Date.now()}`,
    originalText,
    replyText,
    items: verifiedItems,
    scopeForks,
    deliverables,
    redFlags,
    scopeCreepRisk,
    verificationLog: log,
    verificationReport: report,
    clarityScore,
    createdAt: new Date().toISOString(),
    modeUsed: 'local',
  };
}
