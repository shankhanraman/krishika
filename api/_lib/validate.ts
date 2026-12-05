import type { AskRequest } from '../../shared/api.types.js';

export type Validation = { ok: true; value: AskRequest } | { ok: false; error: string };

/** question 1-300 chars; lang en or hinglish; 1-3 known card ids. Anything else is a 400. */
export function validate(body: unknown, knownIds: Set<string>): Validation {
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return { ok: false, error: 'Body must be JSON' };
    }
  }
  if (!body || typeof body !== 'object') return { ok: false, error: 'Body must be a JSON object' };
  const { question, lang, cardIds } = body as Record<string, unknown>;
  if (typeof question !== 'string' || question.trim().length < 1 || question.length > 300)
    return { ok: false, error: 'question must be 1 to 300 characters' };
  if (lang !== 'en' && lang !== 'hinglish') return { ok: false, error: 'lang must be en or hinglish' };
  if (!Array.isArray(cardIds) || cardIds.length < 1 || cardIds.length > 3)
    return { ok: false, error: 'cardIds must hold 1 to 3 ids' };
  if (!cardIds.every((id) => typeof id === 'string' && knownIds.has(id)))
    return { ok: false, error: 'Unknown card id' };
  return { ok: true, value: { question, lang, cardIds: cardIds as string[] } };
}
