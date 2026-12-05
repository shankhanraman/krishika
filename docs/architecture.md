# Krishika: Architecture

Everything the farmer needs runs in the browser. The only server code is two Vercel functions; one of them holds the Gemini key. There is no database.

## 1. C4 level 1: system context

```mermaid
C4Context
  title System context: Krishika
  Person(farmer, "Bihar farmer", "Speaks Hindi or types Hinglish on a basic Android phone")
  System(krishika, "Krishika", "Offline-first voice crop doctor, installed as a PWA")
  System_Ext(speech, "Chrome speech service", "Turns Hindi speech into text; needs network")
  System_Ext(gemini, "Gemini API", "Rephrases a retrieved knowledge-base card")
  System_Ext(helpline, "KCC 1800-180-1551 / Bharat-VISTAAR 155261", "Government phone helplines")
  Rel(farmer, krishika, "Asks by voice, text or icons; reads and hears the answer")
  Rel(krishika, speech, "Sends microphone audio when online")
  Rel(krishika, gemini, "Sends question and card text from its server function")
  Rel(farmer, helpline, "Calls through a tel: button")
```

## 2. C4 level 2: containers

```mermaid
C4Container
  title Container diagram: Krishika
  Person(farmer, "Bihar farmer", "Basic Android phone, patchy network")

  System_Boundary(phone, "Farmer's phone: Chrome") {
    Container(pwa, "Krishika web app", "React, TypeScript", "Mic, text box, icon picker, answer card, normalizer, retriever, guard")
    Container(sw, "Service worker", "Workbox", "Serves the app, knowledge base, icons and audio with no network")
    ContainerDb(kb, "Knowledge base", "JSON files, precached", "cards.json, symptoms.json, synonyms.json")
  }

  System_Boundary(vercel, "Vercel free plan") {
    Container(cdn, "Static hosting", "Vercel CDN, HTTPS", "Delivers the built app on first visit and on updates")
    Container(health, "api/health", "Serverless function", "Answers the online check")
    Container(ask, "api/ask", "Serverless function, TypeScript", "Validates input, loads cards by id, builds the prompt, holds the Gemini key")
  }

  System_Ext(speech, "Chrome speech service", "Hindi speech to text")
  System_Ext(gemini, "Gemini API", "Free-tier Flash model")

  Rel(farmer, pwa, "Speaks, types or taps")
  Rel(pwa, sw, "All file requests", "fetch")
  Rel(sw, cdn, "First load and updates", "HTTPS")
  Rel(pwa, kb, "Reads cards and synonyms", "cached JSON")
  Rel(pwa, speech, "Microphone audio, online only", "Web Speech API")
  Rel(pwa, health, "GET, 2 s timeout", "HTTPS")
  Rel(pwa, ask, "POST question, lang, cardIds; 6 s timeout", "HTTPS, JSON")
  Rel(ask, gemini, "Prompt with card text", "HTTPS, API key")
```

Offline, only the three containers on the phone are involved.

## 3. C4 level 3: components inside the web app

```mermaid
flowchart TD
  subgraph UI["UI (pages/Home, components)"]
    Header["Header: title, mode badge, language control"]
    Mascot["Mascot (state prop)"]
    Mic["voice/MicButton + TranscriptConfirm"]
    Text["Text box"]
    Picker["advisor/CropPicker + SymptomPicker"]
    Card["advisor/AnswerCard"]
    Footer["Footer: Call Kisan Helpline"]
  end
  subgraph Logic["Feature services"]
    STT["voice/stt.ts"]
    TTS["voice/tts.ts"]
    Norm["advisor/normalize.ts"]
    Ret["advisor/retrieve.ts"]
    Gen["advisor/generate.ts"]
    Guard["advisor/guard.ts"]
    KB["knowledgeBase/kbLoader.ts"]
  end
  subgraph Shared["Cross-cutting"]
    Online["hooks/useOnlineStatus + context/OnlineContext"]
    Lang["context/LanguageContext"]
    Api["services/api.ts"]
  end
  Mic --> STT --> Norm
  Text --> Norm
  Norm --> Ret
  Picker --> Ret
  KB --> Ret
  Ret --> Gen
  Gen --> Api
  Gen --> Guard
  Gen --> Card
  Card --> TTS
  Online --> Gen
  Online --> Header
  Lang --> Gen
  Lang --> Card
```

| Component | Runs where | Job |
| --- | --- | --- |
| UI (mic, text box, picker, answer card, badge, mascot) | Browser | Input and output |
| `stt.ts` | Browser, needs network on Android | Hindi speech to text |
| `normalize.ts`, `retrieve.ts` | Browser | Match the question to knowledge-base cards |
| `kbLoader.ts` | Browser | Load and index the three JSON files once |
| `generate.ts` | Browser | Pick stored answer or call `/api/ask`, then run the guard |
| `guard.ts` | Browser | Reject any number, chemical or script not allowed |
| `tts.ts` | Browser | Speak the answer: clip, voice, or text only |
| `api/health` | Vercel | Tell the app whether the online layer is reachable |
| `api/ask` | Vercel | Load cards by id, call Gemini; key stays on the server |
| Service worker | Browser | Precache shell, knowledge base, icons and audio |

## 4. Tech stack

- Build: Node 20 or later, Vite, React, TypeScript, CSS Modules, ESLint and Prettier
- PWA: `vite-plugin-pwa` (Workbox `generateSW`)
- Backend: `api/ask.ts` and `api/health.ts` on Vercel, calling the Gemini API with `fetch`
- Tests: Vitest
- No database, no state library, no router, no UI library, no web fonts

## 5. Repo structure

```
krishika/
├── index.html                      # Vite entry at repo root; SEO tags and static content
│
├── api/                            # BACKEND: Vercel serverless functions
│   ├── ask.ts                      # POST /api/ask, calls Gemini
│   ├── health.ts                   # GET /api/health
│   └── _lib/                       # Helpers, not routes
│       ├── gemini.ts               # Gemini client, 6 s timeout, token limit
│       ├── validate.ts             # Request body validation
│       └── errors.ts               # Consistent error responses
│
├── shared/                         # Imported by both frontend and backend
│   ├── prompts.ts                  # System prompt and grounding template
│   └── api.types.ts                # /api/ask request and response types
│
├── docs/                           # PRD.md, architecture.md, datamodels.md, dataflow.md, design.md
├── design/                         # mascot.svg, icon-paddy.svg, icon-wheat.svg, icon-maize.svg, icon-litchi.svg
│
├── public/
│   ├── favicon.ico
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── manifest.webmanifest
│   ├── og-image.png                # 1200 x 630
│   ├── kb/                         # cards.json, symptoms.json, synonyms.json
│   └── audio/                      # Optional recorded clips
│
├── src/                            # FRONTEND
│   ├── assets/
│   │   └── icons/                  # Crop and symptom icons (copied from design/)
│   │
│   ├── components/                 # Reusable UI
│   │   ├── common/
│   │   │   ├── Button/             # Button.tsx, Button.module.css, index.ts
│   │   │   ├── IconTile/
│   │   │   ├── SegmentedControl/
│   │   │   ├── ModeBadge/
│   │   │   └── Mascot/             # Mascot.tsx, Mascot.module.css
│   │   └── layout/
│   │       ├── Header/             # Title, mode badge, language control
│   │       └── Footer/             # Call Kisan Helpline
│   │
│   ├── features/
│   │   ├── voice/
│   │   │   ├── components/         # MicButton, TranscriptConfirm, ListeningView
│   │   │   ├── hooks/              # useSpeechRecognition.ts, useSpeechSynthesis.ts
│   │   │   ├── services/           # stt.ts, tts.ts
│   │   │   └── index.ts
│   │   ├── advisor/
│   │   │   ├── components/         # CropPicker, SymptomPicker, AnswerCard, Fallback
│   │   │   ├── hooks/              # useAdvisor.ts
│   │   │   ├── services/           # normalize.ts, retrieve.ts, guard.ts, generate.ts
│   │   │   └── index.ts
│   │   └── knowledgeBase/
│   │       ├── services/           # kbLoader.ts
│   │       └── index.ts
│   │
│   ├── pages/
│   │   └── Home/                   # Home.tsx, Home.module.css
│   │
│   ├── hooks/                      # useOnlineStatus.ts (pings /api/health)
│   ├── context/                    # LanguageContext.tsx, OnlineContext.tsx
│   ├── services/                   # api.ts: fetch wrapper for /api/ask and /api/health
│   ├── utils/                      # constants.ts, helplines.ts, chemicalTerms.ts
│   ├── types/                      # index.ts: KBCard, Symptom, Query, Hit, Answer
│   ├── styles/                     # globals.css, variables.css (design tokens)
│   ├── config/                     # appConfig.ts
│   ├── App.tsx
│   └── main.tsx                    # Entry point, registers the service worker
│
├── tests/                          # normalize.test.ts, retrieve.test.ts, guard.test.ts, validate.test.ts
│
├── .env.example                    # GEMINI_API_KEY=, GEMINI_MODEL=
├── .eslintrc.cjs
├── .prettierrc
├── .gitignore                      # includes .env
├── package.json
├── tsconfig.json
├── vite.config.ts                  # vite-plugin-pwa
├── LICENSE
└── README.md
```

**Rules for this layout**

- A feature folder owns its components, hooks and services and exports them through its `index.ts`; other code imports from the feature, not from its inner files.
- `components/common` holds UI with no farming logic; anything that knows about crops or cards belongs in a feature.
- `index.html` sits at the repo root because Vite requires it there.
- The app is a single page with no login, so there is no `routes/`, `store/` or `features/auth/`. Screens (home, listening, answer, fallback) are view states inside `pages/Home`, held in `useAdvisor`.
- `.env` is never committed; the real key lives only in Vercel's environment variables.

## 6. Deployment

1. Push the repo to GitHub as a public repository.
2. Sign in to Vercel with GitHub and import the repo; Vercel detects Vite.
3. Add `GEMINI_API_KEY` and `GEMINI_MODEL` under Project Settings, Environment Variables.
4. Every `git push` to the main branch redeploys the site.

Frontend and functions share one Vercel domain, so no CORS configuration is needed.

## 7. Offline caching (vite-plugin-pwa)

```ts
// vite.config.ts
VitePWA({
  registerType: 'autoUpdate',
  manifest: false,                       // public/manifest.webmanifest is used as-is
  workbox: {
    globPatterns: ['**/*.{js,css,html,json,svg,png,ico,webmanifest,mp3,m4a}'],
    navigateFallbackDenylist: [/^\/api\//],
  },
})
```

- The default glob omits JSON and audio, which would break offline answers. The pattern above is required.
- `/api/ask` and `/api/health` are network-only and never cached.

## 8. Online detection

`navigator.onLine` alone is not trusted, because it reports true on a network with no internet.

- On load and on every browser `online` event, `useOnlineStatus` calls `GET /api/health` with a 2-second timeout. Success sets mode `online`; anything else sets `offline`.
- A browser `offline` event sets `offline` at once.
- A speech-recognition `network` error or an `/api/ask` timeout sets `offline` until the next successful health check.

## 9. Security and privacy

- The Gemini key exists only in Vercel environment variables and is read only inside `api/_lib/gemini.ts`.
- `/api/ask` accepts card ids, never card text, so a caller cannot use it as a general-purpose proxy.
- Input limits: POST only; question 1 to 300 characters; 1 to 3 known card ids; output capped at 300 tokens.
- Nothing is logged or stored. No accounts, cookies or analytics.
- Microphone audio goes to Chrome's speech service only while the farmer is speaking online; the app never stores it.

## 10. Roadmap (not built)

- On-device model: Gemma 3 1B IT int4 (`.task`, 529 to 700 MB) with `@mediapipe/tasks-genai` on WebGPU, for phones with 6 GB RAM or more. Blocked today because the file is gated and needs a public re-host under the Gemma terms.
- Native Android app with offline Hindi speech recognition and synthesis.
- Selling module with mandi prices from Agmarknet through a server function.
- One static HTML page per card for search ranking.
- True 3D mascot (GLB with three.js) loaded only on Wi-Fi.
