import { describe, expect, it } from 'vitest';
import { validate } from '../api/_lib/validate';
import handler from '../api/ask';
import { geminiConfig } from '../api/_lib/gemini';
import type { Res } from '../api/_lib/errors';

const known = new Set(['paddy_bph_01', 'wheat_yellowrust_01', 'maize_faw_01', 'paddy_blast_01']);
const ok = { question: 'brown insects on rice', lang: 'en', cardIds: ['paddy_bph_01'] };

describe('validate', () => {
  it('accepts a good request', () => expect(validate(ok, known).ok).toBe(true));
  it('rejects a 301-character question', () =>
    expect(validate({ ...ok, question: 'a'.repeat(301) }, known).ok).toBe(false));
  it('rejects 4 card ids', () => expect(validate({ ...ok, cardIds: [...known] }, known).ok).toBe(false));
  it('rejects an unknown id', () => expect(validate({ ...ok, cardIds: ['made_up_01'] }, known).ok).toBe(false));
  it('rejects an empty question and a bad lang', () => {
    expect(validate({ ...ok, question: '' }, known).ok).toBe(false);
    expect(validate({ ...ok, lang: 'hi' }, known).ok).toBe(false);
  });
});

function call(method: string, body?: unknown) {
  const out = { status: 0, body: undefined as unknown };
  const res: Res = {
    status(c) {
      out.status = c;
      return res;
    },
    json(b) {
      out.body = b;
    },
    setHeader() {},
  };
  return handler({ method, body }, res).then(() => out);
}

describe('POST /api/ask', () => {
  it('returns 405 for GET', async () => expect((await call('GET')).status).toBe(405));
  it.each([
    ['301-character question', { ...ok, question: 'a'.repeat(301) }],
    ['4 card ids', { ...ok, cardIds: ['paddy_bph_01', 'paddy_blast_01', 'maize_faw_01', 'wheat_yellowrust_01'] }],
    ['unknown id', { ...ok, cardIds: ['made_up_01'] }],
  ])('returns 400 for a %s without calling Gemini', async (_, body) =>
    expect((await call('POST', body)).status).toBe(400),
  );
  it('returns 502 when the key is not configured', async () => {
    delete process.env.GEMINI_API_KEY;
    expect((await call('POST', ok)).status).toBe(502);
  });
});

describe('rate limit', () => {
  it('allows 10 questions a minute per IP, then refuses until the window passes', async () => {
    const { allow } = await import('../api/_lib/rateLimit');
    const t = 1_000_000;
    for (let i = 0; i < 10; i++) expect(allow('203.0.113.7', t + i)).toBe(true);
    expect(allow('203.0.113.7', t + 10)).toBe(false);
    expect(allow('198.51.100.1', t + 10)).toBe(true); // other IPs unaffected
    expect(allow('203.0.113.7', t + 60_001)).toBe(true);
  });

  it('returns 429 from the handler once the limit is hit', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const res: Res = {
        status(c) {
          statuses.push(c);
          return res;
        },
        json() {},
        setHeader() {},
      };
      await handler({ method: 'POST', body: {}, headers: { 'x-forwarded-for': '192.0.2.50, 10.0.0.1' } }, res);
    }
    expect(statuses.slice(0, 10).every((s) => s === 400)).toBe(true);
    expect(statuses[10]).toBe(429);
  });
});

describe('geminiConfig', () => {
  it('uses thinkingLevel for 3.x and thinkingBudget only for 2.5', () => {
    expect(geminiConfig('gemini-3.6-flash')).toEqual({
      maxOutputTokens: 300,
      thinkingConfig: { thinkingLevel: 'minimal' },
    });
    expect(geminiConfig('gemini-2.5-flash-lite').thinkingConfig).toEqual({ thinkingBudget: 0 });
    expect(geminiConfig('gemini-2.0-flash').thinkingConfig).toBeUndefined();
  });
});
