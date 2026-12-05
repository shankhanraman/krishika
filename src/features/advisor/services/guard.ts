import type { KBCard } from '../../../types';
import { CHEMICAL_TERMS } from '../../../utils/chemicalTerms';
import { DENYLIST, HELPLINE_LINE, MAX_ANSWER_CHARS } from '../../../utils/constants';

const DEVANAGARI = /[\u0900-\u097F]/;
const NUMBER = /\d+(?:\.\d+)?/g;
const stripHelplines = (s: string) => s.replace(/1800-?180-?1551|155261/g, ' ');

/** Check an online answer against the cited cards. On failure the caller uses the stored answer. */
export function guard(output: string, cards: KBCard[]): { ok: boolean; reason?: string; text: string } {
  const fail = (reason: string) => ({ ok: false, reason, text: output });
  if (DEVANAGARI.test(output)) return fail('script');

  const cardText = cards
    .map((c) => [c.problem_en, c.do_en, c.dont_en, c.answer_en, c.answer_hinglish, c.dose_text ?? ''].join(' '))
    .join(' ');
  const allowedNumbers = new Set(stripHelplines(cardText).match(NUMBER) ?? []);
  for (const n of stripHelplines(output).match(NUMBER) ?? []) if (!allowedNumbers.has(n)) return fail(`number ${n}`);

  const lower = output.toLowerCase();
  const banned = DENYLIST.find((d) => lower.includes(d));
  if (banned) return fail(`denylist ${banned}`);
  const allowedChemicals = new Set(cards.flatMap((c) => c.chemicals.map((x) => x.toLowerCase())));
  const chemical = CHEMICAL_TERMS.find((t) => lower.includes(t) && !allowedChemicals.has(t));
  if (chemical) return fail(`chemical ${chemical}`);

  let body = output.replace(HELPLINE_LINE, '').replace(/\s+/g, ' ').trim();
  const limit = MAX_ANSWER_CHARS - HELPLINE_LINE.length - 1;
  if (body.length > limit) {
    const cut = body.slice(0, limit);
    const end = Math.max(cut.lastIndexOf('.'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
    body = end > 0 ? cut.slice(0, end + 1) : cut;
  }
  return { ok: true, text: `${body} ${HELPLINE_LINE}` };
}
