import type { KBCard, Symptom, Synonyms } from '../../../types';

/** Fetch the three knowledge-base files (served from the service-worker cache offline). */
export async function loadKB(): Promise<{ cards: KBCard[]; symptoms: Symptom[]; synonyms: Synonyms }> {
  const get = async <T>(name: string): Promise<T> => {
    const r = await fetch(`/kb/${name}.json`);
    if (!r.ok) throw new Error(`Could not load ${name}`);
    return r.json();
  };
  const [cards, symptoms, synonyms] = await Promise.all([
    get<KBCard[]>('cards'),
    get<Symptom[]>('symptoms'),
    get<Synonyms>('synonyms'),
  ]);
  return { cards, symptoms, synonyms };
}
