import type { Synonyms } from '../../../types';

// The only Devanagari in the repo: a character map used to turn spoken Hindi
// transcripts into Roman letters before matching.
const VOWELS: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ii',
  उ: 'u',
  ऊ: 'uu',
  ऋ: 'ri',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  ऑ: 'o',
};
const MATRAS: Record<string, string> = {
  'ा': 'aa',
  'ि': 'i',
  'ी': 'ii',
  'ु': 'u',
  'ू': 'uu',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॅ': 'e',
  'ॉ': 'o',
};
const CONSONANTS: Record<string, string> = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'n',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'n',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  क़: 'k',
  ख़: 'kh',
  ग़: 'g',
  ज़: 'z',
  ड़: 'd',
  ढ़: 'dh',
  फ़: 'f',
  य़: 'y',
};
const SIGNS: Record<string, string> = { 'ं': 'n', 'ँ': 'n', 'ः': 'h', '।': ' ', '॥': ' ' };
const VIRAMA = '्';
const NUKTA = '़';
const DIGIT_ZERO = 0x0966;

/** Devanagari to Roman letters; any other text passes through unchanged. */
export function toRoman(text: string): string {
  const chars = [...text.normalize('NFC')];
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c in CONSONANTS) {
      out += CONSONANTS[c];
      let next = chars[i + 1];
      if (next === NUKTA) next = chars[++i + 1];
      if (next === VIRAMA) i++;
      else if (!(next in MATRAS)) out += 'a';
    } else if (c in MATRAS) out += MATRAS[c];
    else if (c in VOWELS) out += VOWELS[c];
    else if (c in SIGNS) out += SIGNS[c];
    else if (c === NUKTA) continue;
    else if (c.charCodeAt(0) >= DIGIT_ZERO && c.charCodeAt(0) <= DIGIT_ZERO + 9)
      out += String(c.charCodeAt(0) - DIGIT_ZERO);
    else out += c;
  }
  return out;
}

/** Spelling-tolerant key: dhaan, dhan and dhaana all give "dhan". */
export function phoneticKey(word: string): string {
  let w = word
    .toLowerCase()
    .replace(/w/g, 'v')
    .replace(/a{2,}/g, 'a')
    .replace(/(ee|ii)+/g, 'i')
    .replace(/(oo|uu)+/g, 'u')
    .replace(/([^aeiou])\1+/g, '$1');
  if (w.length > 4 && w.endsWith('s')) w = w.slice(0, -1);
  // ponytail: drops any final vowel (not just "a") so bhura/bhure/bhuri and keeda/keede share a key.
  if (w.length > 3 && /[aeiou]$/.test(w)) w = w.slice(0, -1);
  return w;
}

const STOPWORDS = new Set(
  [
    'a',
    'an',
    'the',
    'at',
    'in',
    'on',
    'of',
    'my',
    'is',
    'are',
    'am',
    'and',
    'or',
    'to',
    'with',
    'from',
    'it',
    'its',
    'there',
    'have',
    'has',
    'i',
    'me',
    'this',
    'that',
    'what',
    'do',
    'ke',
    'ki',
    'ka',
    'ko',
    'mein',
    'mai',
    'main',
    'hai',
    'hain',
    'ho',
    'hui',
    'hua',
    'hue',
    'raha',
    'rahi',
    'rahe',
    'par',
    'pe',
    'se',
    'aur',
    'ya',
    'bhi',
    'jaisa',
    'jaise',
    'jaisi',
    'kya',
    'meri',
    'mera',
    'mere',
    'hamar',
    'ba',
    'lagal',
    'gaya',
    'gayi',
    'gaye',
    'kar',
    'kuch',
    'bahut',
    'sab',
    'apni',
    'apna',
    'yeh',
    'ye',
    'wo',
    'woh',
  ].map(phoneticKey),
);

let synonymMap = new Map<string, string>();

/** Load synonyms.json; variants and canonical keys become phonetic keys here. */
export function setSynonyms(s: Synonyms): void {
  synonymMap = new Map();
  for (const [canonical, variants] of Object.entries(s))
    for (const v of [canonical, ...variants]) synonymMap.set(phoneticKey(v), canonical);
}

/** Tokens as phonetic keys, stopwords removed, synonyms applied. */
export function normalize(text: string): string[] {
  return toRoman(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(phoneticKey)
    .filter((k) => !STOPWORDS.has(k))
    .map((k) => synonymMap.get(k) ?? k);
}
