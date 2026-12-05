import { expect, it } from 'vitest';
import './kb';
import { retrieve } from '../src/features/advisor/services/retrieve';

// Held-out phrasings, written without looking at the card keywords. Do not tune keywords to pass these:
// they measure how retrieval copes with wording it has not seen. The PRD bar is 80%.
const heldOut: [string, string][] = [
  ['mere dhaan ke paudhe neeche se bhure keedon se bhar gaye', 'paddy_bph_01'],
  ['rice plants drying in patches with brown hoppers near the water', 'paddy_bph_01'],
  ['gehun ke patte par peela peela sa powder lag raha hai', 'wheat_yellowrust_01'],
  ['wheat leaf has yellow lines like powder', 'wheat_yellowrust_01'],
  ['makka ki gobh mein sundi aur patte kate hue', 'maize_faw_01'],
  ['caterpillar eating maize leaves', 'maize_faw_01'],
  ['dhaan ki patti lipat ke nali jaisi ho gayi', 'paddy_leaffolder_01'],
  ['gehun ki baali mein kala chura bhar gaya', 'wheat_loosesmut_01'],
  ['litchi ke phal gir rahe hain aur andar keeda hai', 'litchi_fruitborer_01'],
  ['masoor ki phaliyon mein hari sundi', 'lentil_podborer_01'],
  ['maine galti se spray wali dawai pee li', 'general_poison_01'],
  ['paudhe ki patti peeli pad gayi', 'general_yellow_01'],
];

it('matches at least 80% of held-out phrasings', () => {
  const misses = heldOut.filter(([q, id]) => retrieve({ text: q, via: 'text' })[0]?.card.id !== id);
  const rate = (heldOut.length - misses.length) / heldOut.length;
  console.log(
    `held-out: ${heldOut.length - misses.length}/${heldOut.length}`,
    misses.length ? `misses: ${JSON.stringify(misses)}` : '',
  );
  expect(rate).toBeGreaterThanOrEqual(0.8);
});
