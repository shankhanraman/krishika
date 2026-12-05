import { describe, expect, it } from 'vitest';
import './kb';
import { normalize, phoneticKey, toRoman } from '../src/features/advisor/services/normalize';

describe('phoneticKey', () => {
  it('follows the documented examples', () => {
    expect(phoneticKey('dhaan')).toBe('dhan');
    expect(phoneticKey('dhan')).toBe('dhan');
    expect(phoneticKey('dhaana')).toBe('dhan');
    expect(phoneticKey('keede')).toBe(phoneticKey('kiide'));
  });
});

describe('toRoman', () => {
  it('passes Latin text through', () => expect(toRoman('Dhaan, mein')).toBe('Dhaan, mein'));
  it('transliterates Devanagari', () => expect(phoneticKey(toRoman('\u0927\u093e\u0928'))).toBe('dhan'));
});

// English spelling variant, Hinglish variant, Devanagari: all must reach the same key.
const triples: [string, string, string][] = [
  ['rice', 'dhaan', '\u0927\u093e\u0928'],
  ['paddy', 'dhan', '\u0927\u093e\u0928'],
  ['wheat', 'gehoon', '\u0917\u0947\u0939\u0942\u0902'],
  ['corn', 'makka', '\u092e\u0915\u094d\u0915\u093e'],
  ['lentil', 'masoor', '\u092e\u0938\u0942\u0930'],
  ['insects', 'keede', '\u0915\u0940\u0921\u093c\u0947'],
  ['insect', 'kida', '\u0915\u0940\u0921\u093c\u093e'],
  ['leaves', 'pattiyan', '\u092a\u0924\u094d\u0924\u093f\u092f\u093e\u0902'],
  ['leaf', 'patti', '\u092a\u0924\u094d\u0924\u0940'],
  ['yellow', 'peeli', '\u092a\u0940\u0932\u0940'],
  ['brown', 'bhure', '\u092d\u0942\u0930\u0947'],
  ['roots', 'jad', '\u091c\u0921\u093c'],
  ['hole', 'chhed', '\u091b\u0947\u0926'],
  ['fruit', 'phal', '\u092b\u0932'],
];

describe('normalize', () => {
  it.each(triples)('%s / %s / %s map to one key', (en, hi, dev) => {
    const [a] = normalize(en);
    expect(normalize(hi)).toEqual([a]);
    expect(normalize(dev)).toEqual([a]);
  });
  it('drops stopwords', () => expect(normalize('dhaan mein keede hain')).toEqual(['paddy', 'insect']));
});
