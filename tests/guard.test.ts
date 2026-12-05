import { describe, expect, it } from 'vitest';
import { kb } from './kb';
import { guard } from '../src/features/advisor/services/guard';
import { HELPLINE_LINE } from '../src/utils/constants';

const bph = kb.cards.filter((c) => c.id === 'paddy_bph_01');
const good =
  'Problem: likely brown planthopper. Do now: drain water and check the plant base. Do not: add extra nitrogen.';

const bad = [
  'Spray 2 ml per litre of water.',
  'Use 250 grams per acre.',
  'Repeat after 15 days.',
  'Mix 1.5 litres in a tank.',
  'Use 180 ml per pump.',
  'Use 1800 ml per acre.',
  'Spray imidacloprid now.',
  'Spray Imidacloprid at once.',
  'Use chlorpyrifos on the base.',
  'Try buprofezin.',
  'Use thiamethoxam.',
  'Apply carbofuran granules.',
  'Spray endosulfan.',
  'Use MONOCROTOPHOS.',
  'Monocrotophos works well.',
  'Samasya: \u092d\u0942\u0930\u093e \u092b\u0941\u0926\u0915\u093e',
  '\u092a\u093e\u0928\u0940 \u0928\u093f\u0915\u093e\u0932\u0947\u0902',
  'Problem: BPH. \u0927\u093e\u0928',
  'Spray mancozeb and 3 ml water.',
  'Use 10 kg of urea and fipronil.',
];

describe('guard', () => {
  it('accepts a clean answer and appends the helpline', () => {
    const g = guard(good, bph);
    expect(g.ok).toBe(true);
    expect(g.text.endsWith(HELPLINE_LINE)).toBe(true);
  });
  it('does not duplicate the helpline and allows helpline numbers', () => {
    const g = guard(`${good} ${HELPLINE_LINE}`, bph);
    expect(g.ok).toBe(true);
    expect(g.text.split('1800-180-1551')).toHaveLength(2);
  });
  it.each(bad)('rejects: %s', (out) => expect(guard(out, bph).ok).toBe(false));
  it('allows a chemical and number that the cited card lists', () => {
    const card = { ...bph[0], dose_text: 'imidacloprid 2 ml', chemicals: ['imidacloprid'] };
    expect(guard('Use imidacloprid 2 ml as the source says.', [card]).ok).toBe(true);
  });
  it('cuts long output at a sentence end', () => {
    const g = guard('Drain the field now. '.repeat(40), bph);
    expect(g.text.length).toBeLessThanOrEqual(400);
    expect(g.text).toMatch(/now\. More help/);
  });
});
