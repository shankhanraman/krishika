export class GeminiError extends Error {
  constructor(
    public status: 502 | 504,
    message: string,
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 6_000;
const MAX_OUTPUT_TOKENS = 300;

/**
 * Thinking spends the 300-token cap and the 6 s timeout, so keep it low.
 * 2.5 takes thinkingBudget 0. 3.x takes thinkingLevel instead (both at once is a 400) and wants its default temperature.
 * ponytail: 'minimal' suits the Flash-Lite models; 3.7/3.8 Flash reject it (400), which falls back to stored answers.
 */
export function geminiConfig(model: string): Record<string, unknown> {
  if (model.startsWith('gemini-3'))
    return { maxOutputTokens: MAX_OUTPUT_TOKENS, thinkingConfig: { thinkingLevel: 'minimal' } };
  const config: Record<string, unknown> = { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: 0.2 };
  if (model.includes('2.5')) config.thinkingConfig = { thinkingBudget: 0 };
  return config;
}

/** One generateContent call. The key is read here and nowhere else. */
export async function callGemini(system: string, user: string): Promise<{ text: string; model: string }> {
  const key = process.env.GEMINI_API_KEY;
  // Accept the id as AI Studio shows it, with or without the "models/" prefix.
  const model = process.env.GEMINI_MODEL?.trim().replace(/^models\//, '');
  if (!key || !model) throw new GeminiError(502, 'Server is not configured');

  const generationConfig = geminiConfig(model);

  let r: Response;
  try {
    r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig,
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
  } catch (e) {
    const timedOut = e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError');
    throw new GeminiError(timedOut ? 504 : 502, timedOut ? 'Model timed out' : 'Model unreachable');
  }
  if (!r.ok) throw new GeminiError(502, `Model error ${r.status}`);
  const data = (await r.json()) as {
    candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  };
  // A cut-off answer can drop a safety step; the stored answer is better.
  if (data.candidates?.[0]?.finishReason === 'MAX_TOKENS') throw new GeminiError(502, 'Model answer cut off');
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) throw new GeminiError(502, 'Empty model answer');
  return { text, model };
}
