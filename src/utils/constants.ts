export const CROPS = ['paddy', 'wheat', 'maize', 'lentil', 'litchi', 'makhana'] as const;

// UI labels stay English in both answer languages (PRD FR9).
export const CROP_LABELS: Record<string, string> = {
  paddy: 'Paddy',
  wheat: 'Wheat',
  maize: 'Maize',
  lentil: 'Lentil',
  litchi: 'Litchi',
  makhana: 'Makhana',
  general: 'Any crop',
};

export const SCORE_CROP_MATCH = 3; // query names the card's crop, after synonyms
export const SCORE_KEYWORD_HIT = 2; // per keywords phrase whose keys all appear in the query
export const SCORE_TOKEN_OVERLAP = 1; // per query key found in problem_en or problem_hinglish
export const MIN_SCORE = 4; // below this, give the safe fallback

export const LISTEN_MAX_MS = 10_000;
export const HEALTH_TIMEOUT_MS = 2_000;
export const ASK_TIMEOUT_MS = 6_000;
export const MAX_QUESTION_CHARS = 300;
export const MAX_ANSWER_CHARS = 400;

export const HELPLINE_KCC = '18001801551'; // display: 1800-180-1551
export const HELPLINE_VISTAAR = '155261';
export const HELPLINE_LINE = 'More help: KCC 1800-180-1551 / Bharat-VISTAAR 155261';

export const DENYLIST = ['endosulfan', 'monocrotophos'];

// Words that mark a question as outside pests and disease (prices, weather).
export const OUT_OF_SCOPE_WORDS = [
  'mandi',
  'bhav',
  'price',
  'prices',
  'rate',
  'daam',
  'weather',
  'mausam',
  'barish',
  'rain',
];
// Words that mark a crop-care question that just lacks the crop.
export const CARE_WORDS = [
  'dawa',
  'dawai',
  'dava',
  'spray',
  'khaad',
  'medicine',
  'pesticide',
  'rog',
  'bimari',
  'beemari',
  'keeda',
  'keede',
  'disease',
  'pest',
];
