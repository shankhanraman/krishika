import { describe, expect, it, vi } from 'vitest';
import { kb } from './kb';
import type { Hit } from '../src/types';

const askServer = vi.fn();
vi.mock('../src/services/api', () => ({ askServer: (...args: unknown[]) => askServer(...args) }));
const { generate } = await import('../src/features/advisor/services/generate');

const bph = kb.cards.find((c) => c.id === 'paddy_bph_01')!;
const hits: Hit[] = [{ card: bph, score: 9 }];
const q = { text: 'brown insects on rice', via: 'text' as const };

describe('generate', () => {
  // No beforeEach reset: on vitest 5.1 a mockReset/mockClear here makes the throwing mock below fail the test.
  // The two "no API call" tests run first, before anything calls askServer.

  it('offline: stored answer in the chosen language, no API call', async () => {
    const a = await generate(q, hits, 'offline', 'hinglish');
    expect(a.text).toBe(bph.answer_hinglish);
    expect(a.usedLLM).toBe(false);
    expect(askServer).not.toHaveBeenCalled();
  });

  it('picker path never calls the API, even online', async () => {
    const a = await generate({ text: '', via: 'picker' }, hits, 'online', 'en');
    expect(a.text).toBe(bph.answer_en);
    expect(askServer).not.toHaveBeenCalled();
  });

  it('online: sends the question, language and card ids; uses a clean answer', async () => {
    askServer.mockResolvedValue({
      text: 'Problem: brown planthopper. Do now: drain the field. Do not: add nitrogen.',
      model: 'm',
    });
    const a = await generate(q, hits, 'online', 'en');
    expect(askServer).toHaveBeenCalledWith({ question: q.text, lang: 'en', cardIds: ['paddy_bph_01'] });
    expect(a.usedLLM).toBe(true);
    expect(a.guardPassed).toBe(true);
    expect(a.text).toMatch(/add nitrogen\. More help: KCC/);
  });

  it('online: guard failure falls back to the stored answer', async () => {
    askServer.mockResolvedValue({ text: 'Spray imidacloprid 2 ml per litre.', model: 'm' });
    const a = await generate(q, hits, 'online', 'en');
    expect(a.text).toBe(bph.answer_en);
    expect(a.usedLLM).toBe(false);
    expect(a.guardPassed).toBe(false);
  });

  it('online: API error or timeout falls back and reports the network failure', async () => {
    askServer.mockImplementation(async () => {
      throw new DOMException('signal timed out', 'TimeoutError');
    });
    const onFail = vi.fn();
    const a = await generate(q, hits, 'online', 'en', onFail);
    expect(a.text).toBe(bph.answer_en);
    expect(onFail).toHaveBeenCalledOnce();
  });
});
