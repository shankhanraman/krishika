import cards from '../public/kb/cards.json';
import symptoms from '../public/kb/symptoms.json';
import synonyms from '../public/kb/synonyms.json';
import type { KBCard, Symptom, Synonyms } from '../src/types';
import { setKB } from '../src/features/advisor/services/retrieve';

export const kb = { cards: cards as KBCard[], symptoms: symptoms as Symptom[], synonyms: synonyms as Synonyms };
setKB(kb);
