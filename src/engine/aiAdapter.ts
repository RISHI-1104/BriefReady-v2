import { z } from 'zod';
import {
  GEMINI_MODELS,
  GROQ_MODELS,
  ScopeSlotKeySchema,
  type AiProvider,
  type AnalyzerMode,
  type BriefAnalysis,
} from '../types/brief';
import { computeClarityScore } from './clarityScore';
import { verifyScopeItems } from './quoteVerifier';
import { runLocalAnalysis } from './ruleScanner';

const AiSlotUpdateSchema = z.object({
  items: z.array(
    z.object({
      slot: ScopeSlotKeySchema,
      title: z.string(),
      status: z.enum(['confirmed', 'unclear', 'missing']),
      sourceQuote: z.string().optional(),
      rationale: z.string(),
    })
  ),
});

const GEMINI_RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          slot: {
            type: 'string',
            enum: ['pages', 'features', 'content', 'deadline', 'definition_of_done'],
          },
          title: { type: 'string' },
          status: { type: 'string', enum: ['confirmed', 'unclear', 'missing'] },
          sourceQuote: { type: 'string' },
          rationale: { type: 'string' },
        },
        required: ['slot', 'title', 'status', 'rationale'],
      },
    },
  },
  required: ['items'],
} as const;

export interface AnalyzeOptions {
  mode: AnalyzerMode;
  provider?: AiProvider;
  model?: string;
  apiKey?: string;
}

export interface AnalyzeResult {
  analysis: BriefAnalysis;
  fallbackNotice?: string;
}

const SYSTEM_PROMPT = `You are BriefReady, a strict scoping analyst.
Classify the client message into ALL 5 mandatory slots: pages, features, content, deadline, definition_of_done.
Rules:
- Never guess missing facts. Use status "missing" and title "To be confirmed".
- For "confirmed" or "unclear" items, sourceQuote MUST be an EXACT verbatim substring from the client message. Never invent quotes.
Return JSON: { "items": [ { "slot": "...", "title": "...", "status": "confirmed|unclear|missing", "sourceQuote": "...", "rationale": "..." } ] }`;

export async function analyzeRequest(
  originalText: string,
  options: AnalyzeOptions
): Promise<AnalyzeResult> {
  const localBase = runLocalAnalysis(originalText);

  if (options.mode === 'local' || !originalText.trim()) {
    return { analysis: localBase };
  }

  const provider: AiProvider = options.provider ?? 'gemini';
  const model =
    options.model ?? (provider === 'gemini' ? GEMINI_MODELS[0] : GROQ_MODELS[0]);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    let rawJsonText = '';

    if (options.mode === 'proxy') {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: originalText, provider, model }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => ({}))) as {
        result?: string;
        fallback?: boolean;
        error?: string;
      };
      if (!res.ok || data.fallback) {
        throw new Error(
          res.status === 429
            ? 'Rate limit reached (HTTP 429)'
            : data.error ?? `Proxy returned HTTP ${res.status}`
        );
      }
      rawJsonText = data.result ?? '';
    } else if (options.mode === 'byok') {
      if (!options.apiKey?.trim()) {
        throw new Error('No API key saved in Settings (sessionStorage)');
      }

      if (provider === 'groq') {
        const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${options.apiKey.trim()}`,
          },
          body: JSON.stringify({
            model,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: originalText },
            ],
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(res.status === 429 ? 'Groq free-tier rate limit (429)' : `Groq error HTTP ${res.status}`);
        }
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        rawJsonText = json.choices?.[0]?.message?.content ?? '';
      } else {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(options.apiKey.trim())}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: `${SYSTEM_PROMPT}\n\nClient message:\n${originalText}` }],
              },
            ],
            generationConfig: {
              responseMimeType: 'application/json',
              responseJsonSchema: GEMINI_RESPONSE_JSON_SCHEMA,
            },
          }),
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(
            res.status === 429 ? 'Gemini free-tier rate limit (429)' : `Gemini error HTTP ${res.status}`
          );
        }
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        rawJsonText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      }
    }

    const parsedJson = JSON.parse(rawJsonText);
    const parsed = AiSlotUpdateSchema.safeParse(parsedJson);
    if (!parsed.success) {
      throw new Error('AI response failed Zod schema validation');
    }

    const mergedItems = localBase.items.map((baseItem) => {
      const aiItem = parsed.data.items.find((i) => i.slot === baseItem.slot);
      if (!aiItem) return baseItem;
      return {
        ...baseItem,
        title: aiItem.status === 'missing' ? 'To be confirmed' : aiItem.title,
        status: aiItem.status,
        sourceQuote: aiItem.status === 'missing' ? undefined : aiItem.sourceQuote,
        quoteOrigin: aiItem.sourceQuote && aiItem.status !== 'missing' ? ('initial' as const) : ('none' as const),
        rationale: aiItem.rationale,
      };
    });

    const { verifiedItems, log, report } = verifyScopeItems(mergedItems, originalText);
    return {
      analysis: {
        ...localBase,
        items: verifiedItems,
        verificationLog: log,
        verificationReport: report,
        clarityScore: computeClarityScore(verifiedItems),
        modeUsed: options.mode,
      },
    };
  } catch (err) {
    const reason =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Request timed out (12s)'
        : err instanceof Error
          ? err.message
          : 'Network error';
    return {
      analysis: localBase,
      fallbackNotice: `Switched to Instant Local Mode (${reason}).`,
    };
  } finally {
    clearTimeout(timeout);
  }
}
