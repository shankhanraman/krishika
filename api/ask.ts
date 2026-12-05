import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { KBCard } from '../src/types/index.js';
import { buildPrompt } from '../shared/prompts.js';
import { sendError, type Req, type Res } from './_lib/errors.js';
import { callGemini, GeminiError } from './_lib/gemini.js';
import { allow, clientIp } from './_lib/rateLimit.js';
import { validate } from './_lib/validate.js';

let cards: Map<string, KBCard> | undefined;
// vercel.json includeFiles ships public/kb/cards.json with this function.
const loadCards = () =>
  (cards ??= new Map(
    (JSON.parse(readFileSync(join(process.cwd(), 'public', 'kb', 'cards.json'), 'utf8')) as KBCard[]).map((c) => [
      c.id,
      c,
    ]),
  ));

/** POST /api/ask: rephrase up to 3 knowledge-base cards with Gemini. Stores nothing. */
export default async function handler(req: Req, res: Res): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendError(res, 405, 'Method not allowed');
  }
  if (!allow(clientIp(req.headers))) {
    res.setHeader('Retry-After', '60');
    return sendError(res, 429, 'Too many questions. Try again in a minute.');
  }
  const byId = loadCards();
  const v = validate(req.body, new Set(byId.keys()));
  if (!v.ok) return sendError(res, 400, v.error);

  const { question, lang, cardIds } = v.value;
  const { system, user } = buildPrompt(
    cardIds.map((id) => byId.get(id)!),
    question,
    lang,
  );
  try {
    const out = await callGemini(system, user);
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(out);
  } catch (e) {
    sendError(res, e instanceof GeminiError ? e.status : 502, e instanceof GeminiError ? e.message : 'Model error');
  }
}
