import { describe, expect, it } from 'vitest';
import { kb } from './kb';
import { decide, lookup, retrieve } from '../src/features/advisor/services/retrieve';

const labelled: [string, string][] = [
  ['dhaan mein bhure rang ke keede jad ke paas hain', 'paddy_bph_01'],
  ['dhaan mein bhure keede jad ke paas hain', 'paddy_bph_01'],
  ['brown insects at the base of my rice plants', 'paddy_bph_01'],
  [
    '\u0927\u093e\u0928 \u092e\u0947\u0902 \u092d\u0942\u0930\u0947 \u0915\u0940\u0921\u093c\u0947 \u091c\u0921\u093c \u0915\u0947 \u092a\u093e\u0938 \u0939\u0948\u0902',
    'paddy_bph_01',
  ],
  ['makka ke patton mein ched aur burada jaisa mal', 'maize_faw_01'],
  ['holes in maize leaves', 'maize_faw_01'],
  ['gehun ki patti par peela powder', 'wheat_yellowrust_01'],
  ['gehun ki patti par peeli dhaariyan', 'wheat_yellowrust_01'],
  ['yellow stripes on wheat leaves', 'wheat_yellowrust_01'],
  [
    '\u0917\u0947\u0939\u0942\u0902 \u0915\u0940 \u092a\u0924\u094d\u0924\u0940 \u092a\u0930 \u092a\u0940\u0932\u0940 \u0927\u093e\u0930\u093f\u092f\u093e\u0902',
    'wheat_yellowrust_01',
  ],
  ['dhan ka patta mud raha hai', 'paddy_leaffolder_01'],
  ['rice leaves folded with white streaks', 'paddy_leaffolder_01'],
  ['keetnashak pee liya', 'general_poison_01'],
  ['someone drank pesticide', 'general_poison_01'],
  ['dhaan ki beech ki kopal sukh gayi', 'paddy_stemborer_01'],
  ['dhaan ki patti par aankh jaise dhabbe', 'paddy_blast_01'],
  ['rice blast spindle spots on leaves', 'paddy_blast_01'],
  ['dhaan ke tane par dhabbe paani ke paas', 'paddy_sheathblight_01'],
  ['dhaan ki patti ke sire sukh rahe', 'paddy_blb_01'],
  ['gehun mein deemak lag gayi', 'wheat_termite_01'],
  ['wheat plants dry from roots termite', 'wheat_termite_01'],
  ['gehun ki bali par keede maahu', 'wheat_aphid_01'],
  ['gehun ki baali kaali ho gayi', 'wheat_loosesmut_01'],
  ['masoor murjha rahi hai', 'lentil_wilt_01'],
  ['masoor ki phali mein chhed', 'lentil_podborer_01'],
  ['litchi ki nayi tehni par keede', 'litchi_stinkbug_01'],
  ['litchi phal mein chhed', 'litchi_fruitborer_01'],
  ['litchi ki mudi pattiyan', 'litchi_mite_01'],
  ['makhana patti par bhure dhabbe', 'makhana_leafblight_01'],
  ['makhana mein maahu', 'makhana_aphid_01'],
];

describe('retrieve', () => {
  it('picks the right card for at least 80% of labelled queries', () => {
    const misses = labelled.filter(([q, id]) => retrieve({ text: q, via: 'text' })[0].card.id !== id);
    expect(misses, JSON.stringify(misses)).toHaveLength(0); // aim for all; the PRD bar is 80%
    expect((labelled.length - misses.length) / labelled.length).toBeGreaterThanOrEqual(0.8);
  });

  it('answers within 50 ms', () => {
    const t = performance.now();
    for (let i = 0; i < 10; i++) retrieve({ text: 'dhaan mein bhure keede jad ke paas', via: 'text' });
    expect((performance.now() - t) / 10).toBeLessThan(50);
  });

  it('looks up the picker path, falling back to the general card', () => {
    expect(lookup('paddy', 'insects_at_base')?.id).toBe('paddy_bph_01');
    expect(lookup('wheat', 'yellow_leaves')?.id).toBe('general_yellow_01');
    expect(lookup('lentil', 'wilting')?.id).toBe('lentil_wilt_01');
  });
});

describe('decide', () => {
  it('gives the safe fallback for an unrelated question', () =>
    expect(decide('meri bhains doodh kam de rahi hai').kind).toBe('fallback'));
  it('asks which crop for a dose question', () => expect(decide('kaun si dawa kitni dalun?').kind).toBe('ask_crop'));
  it('flags mandi prices as out of scope', () =>
    expect(decide('aaj mandi mein dhaan ka bhav kya hai?').kind).toBe('out_of_scope'));
  it('opens the paddy symptoms for a vague Bhojpuri question', () =>
    expect(decide('hamar dhaan mein keeda lagal ba')).toEqual({ kind: 'pick_symptom', crop: 'paddy' }));
  it.each(['someone drank pesticide', 'I drank poison by mistake', 'keetnashak pee liya'])(
    'always shows the poisoning card for "%s"',
    (q) => {
      const d = decide(q);
      expect(d.kind === 'answer' && d.hits[0].card.id).toBe('general_poison_01');
    },
  );
  it('answers the brown planthopper query', () => {
    const d = decide('dhaan mein bhure keede jad ke paas hain');
    expect(d.kind === 'answer' && d.hits[0].card.id).toBe('paddy_bph_01');
  });
});

describe('knowledge base integrity', () => {
  const HELPLINE = 'More help: KCC 1800-180-1551 / Bharat-VISTAAR 155261';
  const symptomIds = new Set(kb.symptoms.map((s) => s.id));
  it.each(kb.cards.map((c) => [c.id, c] as const))('%s is valid', (_, c) => {
    expect(symptomIds.has(c.symptom_id)).toBe(true);
    expect(c.keywords.length).toBeGreaterThanOrEqual(8);
    expect(c.reviewed).toBe(false);
    for (const a of [c.answer_en, c.answer_hinglish]) {
      expect(a.endsWith(HELPLINE)).toBe(true);
      expect(a.split(/\s+/).length).toBeLessThanOrEqual(60);
    }
    expect(JSON.stringify(c)).not.toMatch(/[\u0900-\u097f]/);
    if (c.dose_text === null) {
      expect(c.chemicals).toEqual([]);
      for (const a of [c.answer_en, c.answer_hinglish]) expect(a.replace(HELPLINE, '')).not.toMatch(/\d/);
    }
  });
  it('has one card per crop and symptom pair', () => {
    const pairs = kb.cards.map((c) => `${c.crop}/${c.symptom_id}`);
    expect(new Set(pairs).size).toBe(pairs.length);
  });
});
