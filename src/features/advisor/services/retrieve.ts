import type { Hit, KBCard, Query, Symptom, Synonyms } from '../../../types';
import {
  CARE_WORDS,
  CROPS,
  MIN_SCORE,
  OUT_OF_SCOPE_WORDS,
  SCORE_CROP_MATCH,
  SCORE_KEYWORD_HIT,
  SCORE_TOKEN_OVERLAP,
} from '../../../utils/constants';
import { normalize, setSynonyms } from './normalize';

interface Entry {
  card: KBCard;
  phrases: string[][];
  nameKeys: Set<string>;
}

let entries: Entry[] = [];
let symptomList: Symptom[] = [];

/** Index the knowledge base once: keyword phrases and problem names become phonetic keys. */
export function setKB(kb: { cards: KBCard[]; symptoms: Symptom[]; synonyms: Synonyms }): void {
  setSynonyms(kb.synonyms);
  symptomList = kb.symptoms;
  entries = kb.cards.map((card) => ({
    card,
    // Phrases that normalize to the same keys (English and Hinglish spellings of one phrase) count once.
    phrases: [
      ...new Map(
        card.keywords
          .map(normalize)
          .filter((p) => p.length > 0)
          .map((p) => [[...new Set(p)].sort().join(' '), p]),
      ).values(),
    ],
    // The crop is scored once by SCORE_CROP_MATCH, so "Rice blast" must not add it again.
    nameKeys: new Set(
      normalize(`${card.problem_en} ${card.problem_hinglish}`).filter((k) => !(CROPS as readonly string[]).includes(k)),
    ),
  }));
}

export const getCards = (): KBCard[] => entries.map((e) => e.card);
export const symptomsFor = (crop: string): Symptom[] => symptomList.filter((s) => s.crops.includes(crop));

function score(e: Entry, q: Set<string>): number {
  let s = q.has(e.card.crop) ? SCORE_CROP_MATCH : 0;
  for (const phrase of e.phrases) if (phrase.every((k) => q.has(k))) s += SCORE_KEYWORD_HIT;
  for (const k of q) if (e.nameKeys.has(k)) s += SCORE_TOKEN_OVERLAP;
  return s;
}

/** Score every card; highest first, ties keep cards.json order (sort is stable). */
export function retrieve(q: Query, k = 3): Hit[] {
  const keys = new Set(normalize(q.text));
  return entries
    .map((e) => ({ card: e.card, score: score(e, keys) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

/** Picker path: exact card for the crop, else the general card for that symptom. */
export function lookup(crop: string, symptomId: string): KBCard | undefined {
  const find = (c: string) => entries.find((e) => e.card.crop === c && e.card.symptom_id === symptomId)?.card;
  return find(crop) ?? find('general');
}

export type Decision =
  | { kind: 'answer'; hits: Hit[] }
  | { kind: 'pick_symptom'; crop: string }
  | { kind: 'ask_crop' | 'out_of_scope' | 'fallback' };

const hasAny = (q: Set<string>, words: string[]) => words.some((w) => normalize(w).some((k) => q.has(k)));

/** What to show for a typed or spoken question. */
export function decide(text: string): Decision {
  const q = new Set(normalize(text));
  const crop = CROPS.find((c) => q.has(c));
  const hits = retrieve({ text, via: 'text' });
  const [top, second] = hits;
  // Safety first: any keyword match on the poisoning card shows it at once, never "Which crop?".
  if (top?.card.symptom_id === 'poisoning' && top.score >= SCORE_KEYWORD_HIT) return { kind: 'answer', hits: [top] };
  if (top && top.score >= MIN_SCORE) {
    if (!crop && second && second.score === top.score && second.card.crop !== top.card.crop)
      return { kind: 'ask_crop' };
    return { kind: 'answer', hits: hits.filter((h) => h.score > 0) };
  }
  if (hasAny(q, OUT_OF_SCOPE_WORDS)) return { kind: 'out_of_scope' };
  if (crop) return { kind: 'pick_symptom', crop };
  if (hasAny(q, CARE_WORDS)) return { kind: 'ask_crop' };
  return { kind: 'fallback' };
}
