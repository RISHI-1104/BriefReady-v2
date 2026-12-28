import type {
  MatchType,
  ScopeItem,
  VerificationLogEntry,
  VerificationReport,
} from '../types/brief';

export const FUZZY_SIMILARITY_THRESHOLD = 0.85;

export interface QuoteMatchResult {
  matched: boolean;
  matchType: MatchType;
  span?: [number, number];
  similarity?: number;
}

interface NormalizedWithMap {
  text: string;
  /** Maps index i in normalized string -> index in original string */
  origIndices: number[];
}

/**
 * Normalizes case, smart quotes/dashes, and collapses whitespace while
 * retaining an exact index map back to the original string.
 */
function normalizeWithMap(input: string): NormalizedWithMap {
  const chars: string[] = [];
  const origIndices: number[] = [];
  let prevWasSpace = true; // trim leading whitespace

  for (let i = 0; i < input.length; i += 1) {
    let ch = input[i];
    if (ch === '\u2018' || ch === '\u2019') ch = "'";
    else if (ch === '\u201C' || ch === '\u201D') ch = '"';
    else if (ch === '\u2013' || ch === '\u2014') ch = '-';

    if (/\s/.test(ch)) {
      if (!prevWasSpace) {
        chars.push(' ');
        origIndices.push(i);
        prevWasSpace = true;
      }
      continue;
    }

    chars.push(ch.toLowerCase());
    origIndices.push(i);
    prevWasSpace = false;
  }

  // Trim trailing whitespace and trailing punctuation
  while (chars.length > 0 && /[\s.,;:!?]/.test(chars[chars.length - 1])) {
    chars.pop();
    origIndices.pop();
  }

  return { text: chars.join(''), origIndices };
}

function normalizePlain(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\w\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

interface TokenSpan {
  token: string;
  start: number;
  end: number;
}

function tokenizeWithSpans(text: string): TokenSpan[] {
  const tokens: TokenSpan[] = [];
  const regex = /[\w'-]+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      token: match[0]
        .toLowerCase()
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u2013\u2014]/g, '-'),
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return tokens;
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function computeSimilarity(a: string, b: string): number {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  const dist = levenshteinDistance(a, b);
  return 1 - dist / Math.max(a.length, b.length);
}

/**
 * 3-Tier Quote Verifier:
 *   Tier 1: Exact case-sensitive substring match
 *   Tier 2: Normalized match mapped accurately back to original character indices
 *   Tier 3: Sliding-window token similarity (>= 0.85) for minor typos/punctuation
 */
export function verifyQuoteInText(sourceText: string, quote?: string): QuoteMatchResult {
  if (!quote || !quote.trim() || !sourceText) {
    return { matched: false, matchType: 'none' };
  }

  const trimmed = quote.trim();

  // Tier 1: Exact case-sensitive substring
  const exactIndex = sourceText.indexOf(trimmed);
  if (exactIndex !== -1) {
    return {
      matched: true,
      matchType: 'exact',
      span: [exactIndex, exactIndex + trimmed.length],
      similarity: 1,
    };
  }

  // Tier 2: Normalized match with exact original span mapping
  const normSource = normalizeWithMap(sourceText);
  const normQuote = normalizeWithMap(trimmed).text;
  if (normQuote.length >= 2) {
    const normIdx = normSource.text.indexOf(normQuote);
    if (normIdx !== -1) {
      const origStart = normSource.origIndices[normIdx] ?? 0;
      const lastNormIdx = normIdx + normQuote.length - 1;
      const origEndInclusive = normSource.origIndices[lastNormIdx] ?? origStart;
      return {
        matched: true,
        matchType: 'normalized',
        span: [origStart, Math.min(sourceText.length, origEndInclusive + 1)],
        similarity: 1,
      };
    }
  }

  // Tier 3: Sliding-window token similarity (>= 0.85)
  const sourceTokens = tokenizeWithSpans(sourceText);
  const quoteTokens = tokenizeWithSpans(trimmed);
  const normQuotePlain = normalizePlain(trimmed);

  if (sourceTokens.length > 0 && quoteTokens.length > 0 && normQuotePlain.length >= 4) {
    let bestScore = 0;
    let bestSpan: [number, number] | undefined;

    const minWin = Math.max(1, quoteTokens.length - 1);
    const maxWin = Math.min(sourceTokens.length, quoteTokens.length + 1);

    for (let winSize = minWin; winSize <= maxWin; winSize += 1) {
      for (let i = 0; i <= sourceTokens.length - winSize; i += 1) {
        const candidateStr = sourceTokens
          .slice(i, i + winSize)
          .map((t) => t.token)
          .join(' ');
        const charSim = computeSimilarity(candidateStr, normQuotePlain);

        // Quick token-overlap guard so short unrelated strings don't spike
        const quoteSet = new Set(quoteTokens.map((t) => t.token));
        const candSet = new Set(sourceTokens.slice(i, i + winSize).map((t) => t.token));
        let tokenSimSum = 0;
        for (const qt of quoteSet) {
          let bestToken = 0;
          for (const ct of candSet) {
            bestToken = Math.max(bestToken, computeSimilarity(qt, ct));
          }
          tokenSimSum += bestToken;
        }
        const tokenSim = tokenSimSum / quoteSet.size;
        const blended = Math.min(charSim, tokenSim);

        if (blended > bestScore) {
          bestScore = blended;
          bestSpan = [sourceTokens[i].start, sourceTokens[i + winSize - 1].end];
        }
      }
    }

    if (bestScore >= FUZZY_SIMILARITY_THRESHOLD && bestSpan) {
      return {
        matched: true,
        matchType: 'fuzzy',
        span: bestSpan,
        similarity: Number(bestScore.toFixed(3)),
      };
    }

    return {
      matched: false,
      matchType: 'rejected',
      similarity: Number(bestScore.toFixed(3)),
    };
  }

  return { matched: false, matchType: 'rejected', similarity: 0 };
}

export function buildVerificationReport(entries: VerificationLogEntry[]): VerificationReport {
  let exactCount = 0;
  let normalizedCount = 0;
  let fuzzyCount = 0;
  let rejectedCount = 0;

  for (const entry of entries) {
    if (entry.matchType === 'exact') exactCount += 1;
    else if (entry.matchType === 'normalized') normalizedCount += 1;
    else if (entry.matchType === 'fuzzy') fuzzyCount += 1;
    else if (entry.matchType === 'rejected') rejectedCount += 1;
  }

  return {
    totalChecked: entries.length,
    exactCount,
    normalizedCount,
    fuzzyCount,
    rejectedCount,
    guardrailTriggered: rejectedCount > 0,
    entries,
  };
}

export function verifyScopeItems(
  items: ScopeItem[],
  initialText: string,
  replyText = ''
): { verifiedItems: ScopeItem[]; log: VerificationLogEntry[]; report: VerificationReport } {
  const log: VerificationLogEntry[] = [];

  const verifiedItems = items.map((item) => {
    if (item.status === 'missing' || !item.sourceQuote) {
      return {
        ...item,
        matchType: item.status === 'missing' ? ('none' as MatchType) : item.matchType,
      };
    }

    const origin = item.quoteOrigin === 'reply' ? 'reply' : 'initial';
    const targetText = origin === 'reply' ? replyText : initialText;
    const result = verifyQuoteInText(targetText, item.sourceQuote);

    if (result.matched) {
      const actionTaken =
        result.matchType === 'exact'
          ? 'Tier 1 passed: Exact case-sensitive verbatim substring'
          : result.matchType === 'normalized'
            ? 'Tier 2 passed: Normalized match mapped to original span'
            : `Tier 3 passed: Fuzzy token window (${Math.round((result.similarity ?? 0) * 100)}% match)`;

      log.push({
        id: `vlog-${item.id}-${log.length}`,
        itemId: item.id,
        slot: item.slot,
        claimedQuote: item.sourceQuote,
        origin,
        matchType: result.matchType,
        similarity: result.similarity,
        span: result.span,
        actionTaken,
      });

      return {
        ...item,
        matchType: result.matchType,
        similarity: result.similarity,
        span: origin === 'initial' ? result.span : item.span,
      };
    }

    log.push({
      id: `vlog-${item.id}-${log.length}`,
      itemId: item.id,
      slot: item.slot,
      claimedQuote: item.sourceQuote,
      origin,
      matchType: 'rejected',
      similarity: result.similarity,
      actionTaken: `REJECTED (similarity ${Math.round((result.similarity ?? 0) * 100)}% < 85%): Downgraded to To be confirmed`,
    });

    return {
      ...item,
      status: 'missing' as const,
      title: 'To be confirmed',
      sourceQuote: undefined,
      quoteOrigin: 'none' as const,
      matchType: 'rejected' as const,
      similarity: result.similarity,
      span: undefined,
      rationale: `Guardrail rejected unverified quote: "${item.sourceQuote}"`,
      userEdited: false,
    };
  });

  return { verifiedItems, log, report: buildVerificationReport(log) };
}
