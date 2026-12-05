# Krishika

A voice-first, offline-capable crop doctor for Bihar farmers. Speak in Hindi, type in English or Hinglish, or tap your crop and what you see. Krishika answers from a sourced pest and disease knowledge base that lives on the phone, so it still works in airplane mode.

Live: https://krishika.vercel.app/ (replace with your Vercel URL)

## Why offline and voice

Many farmers in Bihar share basic Android phones on patchy 4G, and many read little. Krishika is one big button, icons and audio. The core app is under 500 KB, caches itself on the first visit, and never needs a network to answer.

## How it works

```mermaid
flowchart TD
  A[Farmer] -->|taps mic, online| STT[Speech recognition hi-IN]
  A -->|types| TXT[Text box]
  A -->|taps icons| PICK[Crop then symptom picker]
  STT --> CONF[Confirm: Correct / Try Again]
  CONF --> NORM[normalize: Devanagari to Roman, phonetic key, synonyms]
  TXT --> NORM
  NORM --> RET[retrieve: score all cards, top 3]
  PICK --> LOOK[lookup: exact card]
  RET --> GATE{score >= 4?}
  GATE -->|no| FB[Fallback + helpline + picker]
  GATE -->|yes| MODE{online?}
  LOOK --> STORED
  MODE -->|no| STORED[Stored card answer]
  MODE -->|yes| ASK[POST /api/ask, Gemini rephrase]
  ASK -->|error or over 6 s| STORED
  ASK --> GUARD{guard passes?}
  GUARD -->|no| STORED
  GUARD -->|yes| OUT[Answer card, read aloud]
  STORED --> OUT
```

Full diagrams (C4 context, containers, components, sequences) are in [docs/architecture.md](docs/architecture.md) and [docs/dataflow.md](docs/dataflow.md).

## Safety design

- **Grounded**: Gemini only rephrases the top 3 retrieved cards. `/api/ask` takes card ids, never card text, and builds the prompt on the server.
- **Guard**: every online answer is checked in the browser. Any Devanagari, any number not in the cited cards, any banned or unlisted pesticide name, and the farmer gets the stored card answer instead.
- **No invented doses**: every card ships with `dose_text: null`, `chemicals: []` and `reviewed: false`. The answer card says "Not yet checked by an expert. Verify with your KVK."
- **Helpline always visible**: Kisan Call Centre 1800-180-1551 and Bharat-VISTAAR 155261.
- **Quota protection**: `/api/ask` allows 10 questions a minute per IP and answers 429 beyond that; the app then shows the stored card answer. The limit is in memory per function instance, so it slows scripted abuse but is not a hard cap.
- **Headers**: `vercel.json` sets a Content-Security-Policy (scripts from the app's own origin only), `nosniff`, `DENY` framing, a strict referrer policy, and limits the microphone to this site.

## Data sources

Advice is paraphrased, with a link on every card, from:

- PPQS IPM packages: https://ppqs.gov.in/ipm-packages (rice, wheat, maize, pulses)
- ICAR-NRC Litchi farmer advisories: https://nrclitchi.org.in/farmers-advisory/
- ICAR Indian Horticulture articles by BAU Sabour authors (makhana)

The knowledge base is [public/kb/cards.json](public/kb/cards.json): 22 cards across paddy, wheat, maize, lentil, litchi, makhana and three general cards.

## Run and deploy

Node 20 or later.

```bash
npm install
npm run dev     # http://localhost:5173 (offline mode: there is no /api locally)
npm run test    # Vitest: normalize, retrieve (labelled + held-out), guard, generate, API validation, rate limit, KB integrity
npm run lint    # ESLint
npm run format  # Prettier
npm run build
```

On Windows, run the tests from a path with an upper-case drive letter (`C:\...`). Vitest fails to load when the shell's path starts with `c:\`.

Deploy: push to GitHub, import the repo in Vercel (it detects Vite), then set `GEMINI_API_KEY` and `GEMINI_MODEL` under Project Settings, Environment Variables. The key is read only in `api/_lib/gemini.ts`.

After the first deploy, replace `krishika.vercel.app` with your real URL in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Offline test

1. Open the deployed link once on the phone and wait for it to load.
2. Close the app and turn on airplane mode.
3. Reopen it. The badge reads "Offline".
4. Tap Paddy, then "Insects at plant base". The brown planthopper card appears and is read aloud.
5. Type "dhaan mein bhure keede jad ke paas hain". The same card appears.

## Limitations and roadmap

- No card has been checked by an agronomist yet. Source URLs should be confirmed by a KVK expert before real use.
- Voice input uses Chrome's online speech service, so it needs internet. Typing and the picker work offline.
- Bhojpuri and Magahi are matched only through keywords. A vague question that names a crop opens that crop's symptom picker.
- Roadmap: an on-device model (Gemma on WebGPU) for 6 GB phones, a native Android app with offline Hindi speech, recorded Hindi audio clips, and one static page per card.

## AI tools used

Built with Claude Code from the specs in [docs/](docs/). Online answers use the Gemini API free tier.

## Licence

MIT
