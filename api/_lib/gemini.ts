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

/** One generateContent call. The key is read here and nowhere else. */
export async function callGemini(system: string, user: string): Promise<{ text: string; model: string }> {
  const key = process.env.GEMINI_API_KEY;
  // Accept the id as AI Studio shows it, with or without the "models/" prefix.
  const model = process.env.GEMINI_MODEL?.trim().replace(/^models\//, '');
  if (!key || !model) throw new GeminiError(502, 'Server is not configured');

  const generationConfig: Record<string, unknown> = { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: 0.2 };
  // ponytail: 2.5 Flash spends output tokens on thinking unless told not to; other model ids reject this field.
  if (model.includes('2.5')) generationConfig.thinkingConfig = { thinkingBudget: 0 };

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
  const data = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) throw new GeminiError(502, 'Empty model answer');
  return { text, model };
}
