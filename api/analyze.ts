// Optional Vercel Serverless Proxy for BriefReady v2.
// Reads GROQ_API_KEY or GEMINI_API_KEY from server environment variables only.
// Never bundled into client JS.

declare const process: { env: Record<string, string | undefined> };

const ALLOWED_GROQ_MODELS = new Set(['openai/gpt-oss-20b', 'qwen/qwen3.8-27b']);
const ALLOWED_GEMINI_MODELS = new Set(['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite']);

const SYSTEM_PROMPT =
  'You are BriefReady, a strict scoping analyst. Return JSON with key "items" covering ALL 5 slots: pages, features, content, deadline, definition_of_done. Every confirmed or unclear sourceQuote MUST be an exact verbatim substring from the client message. Never invent quotes.';

interface ProxyRequest {
  method?: string;
  body?: { text?: string; provider?: 'gemini' | 'groq'; model?: string };
}

interface ProxyResponse {
  status: (code: number) => { json: (body: unknown) => void };
}

export default async function handler(req: ProxyRequest, res: ProxyResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ fallback: true, error: 'Method not allowed' });
  }

  const text = req.body?.text?.trim();
  if (!text) {
    return res.status(400).json({ fallback: true, error: 'Missing request text' });
  }

  const requestedProvider = req.body?.provider;
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  const useProvider =
    requestedProvider === 'gemini' && geminiKey
      ? 'gemini'
      : requestedProvider === 'groq' && groqKey
        ? 'groq'
        : geminiKey
          ? 'gemini'
          : groqKey
            ? 'groq'
            : null;

  if (!useProvider) {
    return res.status(503).json({
      fallback: true,
      error: 'No server GROQ_API_KEY or GEMINI_API_KEY configured — using Local Mode',
    });
  }

  try {
    if (useProvider === 'gemini' && geminiKey) {
      const model =
        req.body?.model && ALLOWED_GEMINI_MODELS.has(req.body.model)
          ? req.body.model
          : 'gemini-3.5-flash-lite';
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              { role: 'user', parts: [{ text: `${SYSTEM_PROMPT}\n\nClient message:\n${text}` }] },
            ],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          fallback: true,
          error:
            upstream.status === 429
              ? 'Gemini rate limit reached (HTTP 429)'
              : `Gemini returned HTTP ${upstream.status}`,
        });
      }

      const data = (await upstream.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return res.status(200).json({
        fallback: false,
        provider: 'gemini',
        model,
        result: data.candidates?.[0]?.content?.parts?.[0]?.text ?? '',
      });
    }

    const model =
      req.body?.model && ALLOWED_GROQ_MODELS.has(req.body.model)
        ? req.body.model
        : 'openai/gpt-oss-20b';
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey ?? ''}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: text },
        ],
      }),
    });

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        fallback: true,
        error:
          upstream.status === 429
            ? 'Groq rate limit reached (HTTP 429)'
            : `Groq returned HTTP ${upstream.status}`,
      });
    }

    const data = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return res.status(200).json({
      fallback: false,
      provider: 'groq',
      model,
      result: data.choices?.[0]?.message?.content ?? '',
    });
  } catch {
    return res.status(502).json({
      fallback: true,
      error: 'Upstream proxy error — using Local Mode',
    });
  }
}
