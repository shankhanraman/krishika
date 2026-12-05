# Krishika: Data flow

Three inputs (voice, typed text, icon picker) lead to one answer path. Offline, every step runs on the phone. Online adds two network calls: speech recognition and `/api/ask`.

## 1. Overview

```mermaid
flowchart TD
  A[Farmer] -->|taps mic, online| STT[Speech recognition hi-IN]
  A -->|types| TXT[Text box]
  A -->|taps icons| PICK[Crop then symptom picker]
  STT -->|transcript| CONF[Confirm: Correct / Try Again]
  CONF --> NORM[normalize: toRoman, phoneticKey, synonyms]
  TXT --> NORM
  NORM --> RET[retrieve: score all cards, top 3]
  PICK -->|crop + symptom_id| LOOK[lookup: exact card]
  RET --> GATE{top score >= MIN_SCORE?}
  GATE -->|no| FB[Fallback: Not sure + helpline + picker]
  GATE -->|yes| MODE{mode}
  LOOK --> MODE
  MODE -->|offline| STORED[Stored answer in selected language]
  MODE -->|online| ASK[POST /api/ask]
  ASK -->|error or > 6 s| STORED
  ASK -->|text| GUARD{guard passes?}
  GUARD -->|no| STORED
  GUARD -->|yes| OUT[Answer card]
  STORED --> OUT
  OUT --> SPEAK[speak: clip, else en-IN voice, else text only]
```

## 2. App start and caching

```mermaid
sequenceDiagram
  participant U as Farmer
  participant B as Browser (React app)
  participant SW as Service worker
  participant V as Vercel
  U->>B: Open Krishika
  B->>SW: Request shell, JS, CSS
  alt first visit
    SW->>V: Fetch all precache files (shell, kb JSON, icons, audio)
    V-->>SW: Files
    SW-->>B: Shell
  else repeat visit
    SW-->>B: Shell from cache (under 2 s)
  end
  B->>SW: GET /kb/cards.json, symptoms.json, synonyms.json
  SW-->>B: JSON from cache
  B->>B: kbLoader builds phonetic keys for keywords and synonyms
  B->>V: GET /api/health (2 s timeout)
  alt answers 200
    B->>B: mode = online, badge "Online"
  else fails or times out
    B->>B: mode = offline, badge "Offline", offline home layout
  end
```

## 3. Flow A: spoken question, online

```mermaid
sequenceDiagram
  participant U as Farmer
  participant B as React app
  participant S as Chrome speech service
  participant A as /api/ask
  participant G as Gemini API
  U->>B: Tap Speak
  B->>B: view = listening, mascot = listening
  B->>S: Start recognition (lang hi-IN, interim results)
  S-->>B: Interim transcript (shown live)
  S-->>B: Final transcript (or app forces stop at 10 s)
  B->>U: Show transcript with Correct / Try Again
  U->>B: Tap Correct
  B->>B: normalize(transcript), retrieve -> top 3 hits
  alt top score < MIN_SCORE
    B->>U: Fallback view (mascot = unsure)
  else
    B->>B: mascot = thinking
    B->>A: POST {question, lang, cardIds} (6 s timeout)
    A->>A: validate, load cards by id, build prompt
    A->>G: generateContent (max 300 output tokens)
    G-->>A: text
    A-->>B: 200 {text, model}
    B->>B: guard(text, cards)
    alt guard ok
      B->>U: Answer card with rephrased text
    else guard fails, or API error, or timeout
      B->>U: Answer card with the card's stored answer
    end
    B->>U: speak(answer), mascot = speaking
  end
```

Recognition errors `network`, `not-allowed`, `no-speech` and `audio-capture` end the flow, show "No internet. Pick your crop. / Internet nahi hai, fasal chunein" (for `network`) or "Could not hear you. Pick your crop." (others), and open the picker. A `network` error also sets mode to offline.

## 4. Flow B: typed question (works offline)

```mermaid
sequenceDiagram
  participant U as Farmer
  participant B as React app
  U->>B: Type "dhaan mein bhure keede hain", tap Send
  B->>B: normalize -> ["dhan", "bhur", "kid", ...] with synonyms applied
  B->>B: retrieve -> top 3 hits
  alt top score >= MIN_SCORE
    alt mode online
      B->>B: Same /api/ask + guard path as Flow A
    else mode offline
      B->>U: Answer card with stored answer (within 1 s)
    end
    B->>U: speak(answer)
  else
    B->>U: Fallback view
  end
```

## 5. Flow C: icon picker (works offline)

```mermaid
sequenceDiagram
  participant U as Farmer
  participant B as React app
  U->>B: Tap crop tile (Paddy)
  B->>U: Show symptoms whose crops include "paddy"
  U->>B: Tap symptom tile (Insects at plant base)
  B->>B: lookup("paddy", "insects_at_base") -> one card, no scoring
  B->>U: Answer card with stored answer
  B->>U: speak(answer)
```

The picker path never calls `/api/ask`: the card is exact, so there is nothing to rephrase.

## 6. The normalize pipeline

| Step | What happens | Example |
| --- | --- | --- |
| 1. `toRoman` | Map each Devanagari consonant, vowel and vowel sign to Roman letters; anusvara and chandrabindu become "n"; Latin text passes through | spoken Hindi for "paddy" becomes `dhaana` |
| 2. Clean | Lowercase, strip punctuation, split on spaces | `Dhaan, mein` becomes `dhaan`, `mein` |
| 3. `phoneticKey` | "aa" to "a"; "ee" and "ii" to "i"; "oo" and "uu" to "u"; collapse doubled consonants; drop a final "a" from tokens longer than 3 letters | `dhaan`, `dhan`, `dhaana` all become `dhan`; `keede` and `kiide` become `kide` |
| 4. Synonyms | Replace each key with its canonical key from `synonyms.json` | `dhan` becomes `paddy`; `kide` becomes `insect` |

Card keywords and synonym variants pass through steps 2 to 4 once, when the knowledge base loads.

## 7. Retrieval scoring

For each card, with `Q` = the set of normalized query keys:

```
score = 0
if card.crop in Q:                                   score += SCORE_CROP_MATCH      (3)
for each phrase in card.keywords:
    if every key of the phrase is in Q:              score += SCORE_KEYWORD_HIT     (2)
for each key in Q:
    if key is in keys(problem_en + problem_hinglish): score += SCORE_TOKEN_OVERLAP   (1)
```

- Sort by score, highest first; ties keep `cards.json` order. Return the top 3.
- If the top score is below `MIN_SCORE` (4), show the fallback.
- If `Q` names no crop and two cards from different crops tie for the top score, ask "Which crop? / Kaun si fasal?" and open the crop picker.
- Out-of-scope words (`mandi`, `bhav`, `price`, `weather`, `mausam`) with no card above `MIN_SCORE` show: "I can help with crop pests and diseases. For prices, call 155261."

## 8. Answer generation and guard

```mermaid
flowchart TD
  H[Hits, mode, lang] --> M{mode online and via != picker?}
  M -->|no| S[text = top card answer_en or answer_hinglish; usedLLM = false]
  M -->|yes| P[askServer question, lang, top 3 card ids]
  P -->|throws or times out| S
  P -->|text| G1{Devanagari present?}
  G1 -->|yes| S
  G1 -->|no| G2{every number in cards? helplines exempt}
  G2 -->|no| S
  G2 -->|yes| G3{denylisted name?}
  G3 -->|yes| S
  G3 -->|no| G4{chemical term not in cards.chemicals?}
  G4 -->|yes| S
  G4 -->|no| G5[append helpline line if missing; cut to 400 chars at sentence end]
  G5 --> R[text = guarded output; usedLLM = true; guardPassed = true]
```

When the guard fails, `guardPassed` is false and the stored answer is used. The user never sees the rejected text.

## 9. Audio output

1. If the top card has `audio`, play that clip with an `<audio>` element. Result `clip`.
2. Else read `speechSynthesis.getVoices()` (wait for `voiceschanged` once), pick the first voice whose `lang` is `en-IN`, else any voice whose `lang` starts with `en`, and speak the displayed text. Result `voice`.
3. Else show the note "No voice on this phone". Result `text-only`.

Audio starts only inside a tap handler (Correct, Send, a symptom tile, or Replay Answer). "Replay Answer" repeats the same step. Leaving the answer view calls `stopSpeaking()`.

## 10. State: views and mascot

| View | Entered when | Mascot state | Leaves to |
| --- | --- | --- | --- |
| `home` | App start, Back, Ask Another Question | `idle` (or `offline`) | `listening`, `symptoms`, `answer`, `fallback` |
| `listening` | Tap Speak (online only) | `listening` | `confirm` (final transcript), `home` (Cancel or error) |
| `confirm` | Final transcript received | `idle` | `answer` or `fallback` (Correct), `listening` (Try Again) |
| `symptoms` | Tap a crop tile | `idle` | `answer` (tap symptom), `home` (Back) |
| `answer` | A card was found | `thinking` while waiting for `/api/ask`, then `speaking`, then `idle` | `home` |
| `fallback` | Score below minimum | `unsure` | `home`, crop picker |

## 11. Failure handling

| Failure | Detected by | Result |
| --- | --- | --- |
| No network at start | `/api/health` fails | Offline home; mic disabled with "Voice needs internet" |
| Network drops while listening | Recognition `network` error | Mode offline; picker opens |
| Mic permission denied | Recognition `not-allowed` | Message "Microphone is blocked. Type or pick your crop."; picker and text box stay |
| Speech API missing | `sttSupported()` is false | Mic hidden; text box and picker only |
| `/api/ask` slow or failing | 6-second `AbortController`, non-200 | Stored answer; mode offline until next health check |
| Gemini breaks a rule | Guard | Stored answer |
| No matching card | Score below `MIN_SCORE` | Fallback view with helpline |
| No voice on phone | `speak` returns `text-only` | Text with the "No voice on this phone" note |
| `localStorage` blocked | `try/catch` | Language defaults to English |
| Knowledge base fails to load | `loadKB` rejects | Full-screen message "Could not load. Check your connection once and reopen." with the helpline button |
