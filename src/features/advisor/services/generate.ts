import type { Answer, Hit, KBCard, Lang, Mode, Query } from '../../../types';
import { askServer } from '../../../services/api';
import { guard } from './guard';

export const storedText = (card: KBCard, lang: Lang) => (lang === 'en' ? card.answer_en : card.answer_hinglish);

/** Stored card answer offline or from the picker; online, a Gemini rephrase that must pass the guard. */
export async function generate(
  q: Query,
  hits: Hit[],
  mode: Mode,
  lang: Lang,
  onNetworkFail?: () => void,
): Promise<Answer> {
  const cards = hits.map((h) => h.card);
  const top = cards[0];
  const stored: Answer = {
    text: storedText(top, lang),
    lang,
    mode,
    cards,
    usedLLM: false,
    guardPassed: true,
    audioUrl: top.audio ?? undefined,
  };
  if (mode === 'offline' || q.via === 'picker') return stored;
  try {
    const res = await askServer({ question: q.text.slice(0, 300), lang, cardIds: cards.map((c) => c.id) });
    const g = guard(res.text, cards);
    return g.ok ? { ...stored, text: g.text, usedLLM: true } : { ...stored, guardPassed: false };
  } catch {
    onNetworkFail?.();
    return stored;
  }
}
