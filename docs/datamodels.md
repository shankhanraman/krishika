# Krishika: Data models

All data is static JSON bundled with the app. There is no database. This file is the source of truth for every shape and name.

## 1. Entity overview

```mermaid
erDiagram
  CROP ||--o{ CARD : "has problems"
  SYMPTOM ||--o{ CARD : "identifies"
  CROP }o--o{ SYMPTOM : "shown for"
  CARD ||--o{ KEYWORD : "matched by"
  SYNONYM_GROUP ||--o{ VARIANT : "maps to one key"
  CARD {
    string id PK
    string crop FK
    string symptom_id FK
    string problem_en
    string answer_en
    string answer_hinglish
    string dose_text "nullable"
    boolean reviewed
  }
  SYMPTOM {
    string id PK
    string label_en
    string label_hinglish
    string icon
  }
  CROP {
    string key PK "paddy, wheat, maize, lentil, litchi, makhana"
  }
```

Crops are not a separate file; a crop is the `crop` key used in cards, symptoms and synonyms. The crop list for the picker lives in `utils/constants.ts`.

## 2. `public/kb/cards.json`

An array of cards. One card is one crop and problem pair.

```json
{
  "id": "paddy_bph_01",
  "crop": "paddy",
  "crop_hinglish": "dhaan",
  "symptom_id": "insects_at_base",
  "problem_en": "Brown planthopper (BPH)",
  "problem_hinglish": "bhura fudka",
  "keywords": ["brown insects", "insects at base", "hopper burn", "plants drying in circles",
               "bhure keede", "jad ke paas keede", "paudhe sukh rahe", "gol ghere mein sukhna"],
  "do_en": "Drain water from the field. Check the base of the plants. Ask your KVK before any spray.",
  "dont_en": "Do not add extra nitrogen fertiliser.",
  "answer_en": "Problem: likely brown planthopper. Do now: drain water from the field and check the base of the plants. Ask your KVK before any spray. Do not: add extra nitrogen fertiliser. More help: KCC 1800-180-1551 / Bharat-VISTAAR 155261",
  "answer_hinglish": "Samasya: shayad bhura fudka. Abhi karein: khet se paani nikalein aur paudhon ke neeche ka hissa dekhein. Spray se pehle KVK se poochhein. Na karein: zyada nitrogen khaad na daalein. More help: KCC 1800-180-1551 / Bharat-VISTAAR 155261",
  "dose_text": null,
  "chemicals": [],
  "source_name": "PPQS IPM: Management of Rice Brown Plant Hopper",
  "source_url": "https://ppqs.gov.in/ipm-packages/pest-specific",
  "audio": null,
  "icon": "/icons/insect_base.svg",
  "reviewed": false
}
```

| Field | Type | Required | Rule |
| --- | --- | --- | --- |
| `id` | string | yes | Unique; pattern `<crop>_<slug>_<nn>` |
| `crop` | string | yes | One of the crop keys, or `general` |
| `crop_hinglish` | string | yes | Roman letters |
| `symptom_id` | string | yes | Must exist in `symptoms.json`; each crop and symptom pair maps to exactly one card |
| `problem_en` | string | yes | Display name of the problem |
| `problem_hinglish` | string | yes | Roman letters |
| `keywords` | string[] | yes | At least 4 English and 4 Hinglish phrases |
| `do_en`, `dont_en` | string | yes | Non-chemical advice only (see PRD content rules) |
| `answer_en`, `answer_hinglish` | string | yes | 60 words or fewer; same meaning; end with the helpline line |
| `dose_text` | string or null | yes | `null` unless copied word for word from the source |
| `chemicals` | string[] | yes | Names that appear in `dose_text`; empty otherwise |
| `source_name`, `source_url` | string | yes | Official page for this pest |
| `audio` | string or null | yes | Path under `/audio/`, or `null` when no clip is recorded |
| `icon` | string | yes | Path of the symptom or problem icon |
| `reviewed` | boolean | yes | `false` until an agronomist or KVK checks the card |

## 3. `public/kb/symptoms.json`

```json
[
  { "id": "insects_at_base", "label_en": "Insects at plant base", "label_hinglish": "Jad ke paas keede", "icon": "/icons/insect_base.svg", "crops": ["paddy"] },
  { "id": "yellow_leaves",   "label_en": "Yellow leaves",         "label_hinglish": "Peeli pattiyan",    "icon": "/icons/yellow_leaf.svg", "crops": ["paddy", "wheat", "maize"] }
]
```

| Field | Type | Rule |
| --- | --- | --- |
| `id` | string | Unique; referenced by `KBCard.symptom_id` |
| `label_en`, `label_hinglish` | string | Shown on the picker tile according to the language toggle |
| `icon` | string | Path of the tile icon |
| `crops` | string[] | The picker shows this symptom only for these crops |

## 4. `public/kb/synonyms.json`

Maps every spelling variant to one canonical key. Keys and variants are stored as written; `kbLoader` converts them to phonetic keys at load time.

```json
{
  "paddy":  ["dhaan", "dhan", "chawal", "rice"],
  "wheat":  ["gehun", "gehu", "gehoon"],
  "maize":  ["makka", "makai", "bhutta", "corn"],
  "lentil": ["masoor", "masur", "dal"],
  "insect": ["keeda", "keede", "kida", "kire", "pest", "bug"],
  "leaf":   ["patti", "patta", "patte", "leaves"],
  "yellow": ["peela", "peeli", "pila", "pili"]
}
```

## 5. TypeScript types (`src/types/index.ts`)

```ts
export type Lang = 'en' | 'hinglish';
export type Mode = 'offline' | 'online';
export type View = 'home' | 'listening' | 'confirm' | 'symptoms' | 'answer' | 'fallback';
export type MascotState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'unsure' | 'offline';

export interface KBCard {
  id: string; crop: string; crop_hinglish: string; symptom_id: string;
  problem_en: string; problem_hinglish: string; keywords: string[];
  do_en: string; dont_en: string;
  answer_en: string; answer_hinglish: string;
  dose_text: string | null; chemicals: string[];
  source_name: string; source_url: string;
  audio: string | null; icon: string; reviewed: boolean;
}

export interface Symptom { id: string; label_en: string; label_hinglish: string; icon: string; crops: string[]; }
export type Synonyms = Record<string, string[]>;

export interface Query { text: string; via: 'voice' | 'text' | 'picker'; crop?: string; symptomId?: string; }
export interface Hit { card: KBCard; score: number; }
export interface Answer {
  text: string; lang: Lang; mode: Mode; cards: KBCard[];
  usedLLM: boolean; guardPassed: boolean; audioUrl?: string;
}
```

## 6. Service function signatures

```ts
// features/voice/services
export function sttSupported(): boolean;
export function listen(opts: { lang: 'hi-IN'; maxMs?: number }): Promise<string>;   // rejects with the error code
export function speak(a: Answer): Promise<'clip' | 'voice' | 'text-only'>;
export function stopSpeaking(): void;

// features/knowledgeBase/services
export function loadKB(): Promise<{ cards: KBCard[]; symptoms: Symptom[]; synonyms: Synonyms }>;

// features/advisor/services
export function toRoman(text: string): string;        // Devanagari -> Roman letters; other text unchanged
export function phoneticKey(word: string): string;    // spelling-tolerant key
export function normalize(text: string): string[];    // tokens as phonetic keys, synonyms applied
export function retrieve(q: Query, k?: number): Hit[];
export function lookup(crop: string, symptomId: string): KBCard | undefined;   // picker path
export function generate(q: Query, hits: Hit[], mode: Mode, lang: Lang): Promise<Answer>;
export function guard(output: string, cards: KBCard[]): { ok: boolean; reason?: string; text: string };

// services/api.ts
export function checkHealth(timeoutMs?: number): Promise<boolean>;
export function askServer(req: AskRequest, timeoutMs?: number): Promise<AskResponse>;
```

## 7. API contract (`shared/api.types.ts`)

### `POST /api/ask`

```ts
export interface AskRequest  { question: string; lang: 'en' | 'hinglish'; cardIds: string[]; }
export interface AskResponse { text: string; model: string; }
export interface ApiError    { error: string; }
```

| Status | Meaning |
| --- | --- |
| 200 | `AskResponse` |
| 400 | Bad input (see validation) |
| 405 | Method is not POST |
| 502 | Gemini returned an error |
| 504 | Gemini did not answer within 6 seconds |

**Validation (`api/_lib/validate.ts`)**: `question` is a string of 1 to 300 characters; `lang` is `en` or `hinglish`; `cardIds` holds 1 to 3 ids that all exist in `cards.json`. Anything else returns 400 without calling Gemini.

The function imports `public/kb/cards.json`, looks the ids up, builds the prompt from `shared/prompts.ts`, calls the model named in `GEMINI_MODEL` with `GEMINI_API_KEY`, limits output to 300 tokens, and returns the text.

### `GET /api/health`

Returns `200 { "ok": true }`. No other behaviour.

## 8. Constants (`src/utils/constants.ts`)

```ts
export const CROPS = ['paddy', 'wheat', 'maize', 'lentil', 'litchi', 'makhana'] as const;

export const SCORE_CROP_MATCH = 3;      // query names the card's crop, after synonyms
export const SCORE_KEYWORD_HIT = 2;     // per keywords phrase whose keys all appear in the query
export const SCORE_TOKEN_OVERLAP = 1;   // per query key found in problem_en or problem_hinglish
export const MIN_SCORE = 4;             // below this, give the safe fallback

export const LISTEN_MAX_MS = 10_000;
export const HEALTH_TIMEOUT_MS = 2_000;
export const ASK_TIMEOUT_MS = 6_000;
export const MAX_QUESTION_CHARS = 300;
export const MAX_ANSWER_CHARS = 400;

export const HELPLINE_KCC = '18001801551';          // display: 1800-180-1551
export const HELPLINE_VISTAAR = '155261';
export const HELPLINE_LINE = 'More help: KCC 1800-180-1551 / Bharat-VISTAAR 155261';

export const DENYLIST = ['endosulfan', 'monocrotophos'];
```

`utils/chemicalTerms.ts` exports `CHEMICAL_TERMS: string[]`, a fixed list of common pesticide names in lowercase Roman letters, used only by the guard.

## 9. Browser storage

| Key | Where | Value | Purpose |
| --- | --- | --- | --- |
| `krishika.lang` | `localStorage` | `"en"` or `"hinglish"` | Remember the answer language |

Wrap reads and writes in `try/catch`; default to `"en"` if storage is unavailable. Nothing else is stored.

## 10. Environment variables

| Name | Where | Value |
| --- | --- | --- |
| `GEMINI_API_KEY` | Vercel project settings only | Key from Google AI Studio |
| `GEMINI_MODEL` | Vercel project settings only | Free-tier Flash model id shown in Google AI Studio |

`.env.example` lists both names with empty values. No variable is exposed to the browser, so none uses the `VITE_` prefix.

## 11. Data integrity checks (run in a Vitest file)

- Every `card.symptom_id` exists in `symptoms.json`.
- No two cards share the same `crop` and `symptom_id`.
- Every card has at least 8 keywords.
- `answer_en` and `answer_hinglish` end with `HELPLINE_LINE` and are 60 words or fewer.
- No card field contains a Devanagari character.
- If `dose_text` is `null`, then `chemicals` is empty and the answers contain no digits other than the helpline numbers.
