# Krishika: Technical PRD

Krishika is a voice-first, offline-capable crop doctor for Bihar farmers. It is a React + TypeScript PWA deployed on Vercel's free plan. It covers the **Growing** stage of the crop cycle: pests, disease and crop care.

Hackathon: PromptWars x Quad Patna, "AgriTech Bihar". Solo, 3 hours, three links to submit (public GitHub repo, deployed link, LinkedIn post).

## 0. Read order for the coding agent

| File | What it holds |
| --- | --- |
| `docs/PRD.md` (this file) | Scope, rules, requirements, acceptance criteria, build plan |
| `docs/architecture.md` | C4 diagrams, tech stack, repo structure, deployment, caching, security |
| `docs/datamodels.md` | JSON schemas, TypeScript types, API contract, constants, environment variables |
| `docs/dataflow.md` | Step-by-step flows with sequence diagrams, scoring, guard, fallbacks |
| `docs/design.md` | Design tokens, components, screen specs, mascot spec |
| `design/` | `mascot.svg` and four crop icons, ready to use |

If two files disagree, `datamodels.md` wins for shapes and names, `design.md` wins for visuals, and this file wins for scope.

## 1. Decisions

| Area | Decision |
| --- | --- |
| Product name | Krishika |
| Crop-cycle stage | Growing (pests and disease, crop care) |
| Stack | React with TypeScript, Vite `react-ts` template, CSS Modules |
| Hosting | Vercel Hobby plan for the frontend and the `api/` serverless functions |
| Cost | Every service is free and needs no debit or credit card |
| Cloud LLM | Gemini API free tier, key from Google AI Studio |
| Knowledge base | Bundled JSON files on the phone; no database |
| Language | English UI; input in English, Hinglish or spoken Hindi; answers in English or Hinglish |
| Audio out | Recorded Hindi clip if a card has one, else the browser's English (India) voice |
| On-device LLM | Roadmap only, not built |
| Not used | Firebase Cloud Functions, Google Cloud Run, Google Cloud TTS, Neo4j, any paid API |

## 2. Build instructions for the coding agent

Build the offline core first, deploy it, then add the online layer. Stop when the acceptance criteria pass.

**Build order**

1. Knowledge base files, types, normalizer, retriever and their tests.
2. Crop and symptom picker, answer card, helpline button.
3. Voice input, typed input and spoken output.
4. PWA caching and the SEO block; deploy. This is the minimum submittable version.
5. `api/health`, `api/ask`, the guard and their tests; redeploy.
6. Mascot states beyond `idle`, dark appearance polish, extra cards.

**Rules**

- Do not build the on-device model. It is roadmap only.
- Create a folder only when a file goes into it. No empty folders or placeholder files.
- Never write a dose, quantity, product name or chemical name into a card unless the developer supplies the source text. Card advice is limited to identification, cultural and mechanical practices, and "contact KVK".
- Every card ships with `dose_text: null`, `chemicals: []` and `reviewed: false` unless the developer says otherwise.
- All code, comments, UI labels and docs are in English. Hinglish appears only in card content, keywords and prompts. No Devanagari text anywhere except the transliteration map in `normalize.ts`.
- The Gemini key is read only in `api/`. It never appears in `src/`, in the repo or in a response.
- Follow `docs/design.md` for every visual choice. Do not add a UI library.

**Commands and environment**

| Item | Value |
| --- | --- |
| Node | 20 or later |
| Scaffold | `npm create vite@latest krishika -- --template react-ts` |
| Add | `npm i -D vite-plugin-pwa vitest` |
| Run locally | `npm run dev` |
| Build | `npm run build` |
| Test | `npm run test` |
| Server variables (Vercel only) | `GEMINI_API_KEY`, `GEMINI_MODEL` |

**Done means:** every acceptance criterion in section 12 passes on the deployed Vercel URL.

## 3. Scope

**In scope**

- PWA with English UI labels and an English/Hinglish answer toggle
- Big mic button using Web Speech recognition (`hi-IN`) when online
- Text box for typed English or Hinglish; works offline
- Offline icon picker: crop, then symptom
- Bundled knowledge base of 15 to 40 cards
- Keyword and synonym retrieval with a spelling-tolerant phonetic key
- Answer card with source link, read aloud
- Online and offline mode detection with a visible mode badge
- Gemini rephrase through `api/ask` when online, grounded on retrieved cards, checked by a guard
- Service-worker offline mode and a `tel:` helpline button
- SEO basics (section 9)
- Krishika mascot (see `design.md`)

**Out of scope**

- Photo-based diagnosis
- Mandi prices, weather, soil health
- Bhojpuri and Magahi speech models
- On-device language model, native Android app, user accounts, analytics, database
- Any dosage not copied word for word from a cited official source

## 4. Hackathon constraints

| Constraint | How Krishika meets it |
| --- | --- |
| Basic smartphones | Core app is about 5 MB and runs on 3 to 4 GB RAM phones with no language model loaded |
| Patchy internet | Service worker caches the app, knowledge base and audio; every online feature falls back to the offline answer |
| Build in English | Repo, README, code and UI labels are English; answers are English by default with a one-tap Hinglish option; no Devanagari in the repo |
| Work for real farmers | One big button, icons, audio, no typing required; never invents a dose; always shows the helpline |

## 5. Language policy

| Area | Rule |
| --- | --- |
| Repo, code, comments, README, UI labels | English only |
| Cards, keywords, synonyms, prompts | English and Hinglish (Hindi in Roman letters); no Devanagari |
| Typed input | English or Hinglish |
| Spoken input | Hindi speech through `hi-IN` recognition; the transcript is transliterated to Roman letters before matching |
| Answer text | English by default; one-tap switch to Hinglish, remembered on the phone |
| Spoken answer | Recorded Hindi clip when the card has one; otherwise the `en-IN` voice reads the displayed text |
| Only exception | One Devanagari-to-Roman character map inside `normalize.ts` |

## 6. Users and modes

Design target: a shared 4 GB RAM, 64 GB storage Android 13 to 15 phone on intermittent 4G. Minimum: Android 10, Chrome 120, 3 GB RAM, 50 MB free storage. The primary user is a smallholder paddy or wheat farmer who speaks Hindi plus Bhojpuri or Maithili and has limited literacy.

| Mode | When | Experience |
| --- | --- | --- |
| Offline (basic) | Always available | Picker or typed text, retrieval, the card's stored answer shown and read aloud |
| Online | `GET /api/health` answers within 2 seconds | Adds voice input and a Gemini rephrase grounded on the top 3 cards; falls back to offline on error or after 6 seconds |

## 7. User stories

- As a farmer, I tap one big button, say in Hindi that my paddy leaves are turning yellow and there are brown insects, and get what the problem might be and what to do.
- As a user who prefers typing, I type "dhaan ki patti peeli ho rahi hai aur bhure keede hain" and get the same answer.
- As a farmer with no network, I tap the rice icon, then the "insects at base" icon, and still get the answer.
- As a farmer who is unsure, I tap "Call Kisan Helpline" and reach the Kisan Call Centre.

## 8. Requirements

**Functional**

- FR1: The app shell, knowledge base, icons and audio clips load and work with no network after the first visit.
- FR2: The mic button starts `hi-IN` recognition when online, forces a stop at 10 seconds, and shows the transcript for confirmation ("Correct" / "Try Again").
- FR3: Offline, when recognition is unsupported, or on a recognition error, the app shows a short English and Hinglish prompt and opens the crop and symptom picker.
- FR4: The retriever returns the top 3 cards with scores within 50 ms for up to 100 cards, using the scoring rules in `dataflow.md`.
- FR5: Below the minimum score, the app gives the safe fallback with a `tel:` button for 1800-180-1551 and shows 155261.
- FR6: An offline answer is the card's `answer_en` or `answer_hinglish`, word for word, according to the language toggle.
- FR7: An online answer from `/api/ask` must pass the guard; otherwise FR6 applies.
- FR8: Every answer shows its source name and URL, a "Call Kisan Helpline" button and a "Replay Answer" button.
- FR9: The answer-language control switches between English (default) and Hinglish; UI labels stay English. The choice is stored in `localStorage`.
- FR10: The mode badge shows "Online" or "Offline", driven by the `/api/health` check.
- FR11: `/api/ask` accepts POST only, validates its input, loads cards by id on the server, enforces a 6-second timeout and a 300-token output limit, and stores nothing.
- FR12: The page meets the SEO requirements in section 9.
- FR13: Audio output follows the order clip, English voice, text only, and starts only from a user tap.
- FR14: The text box accepts typed English or Hinglish and follows the same path as a confirmed transcript; it works offline.
- FR15: Input in English, Hinglish or Devanagari Hindi for the same problem returns the same card.
- FR16: While a card has `reviewed: false`, the answer card shows "Not yet checked by an expert. Verify with your KVK."

**Non-functional**

| Measure | Target |
| --- | --- |
| Precached app size | 6 MB or less |
| First load on 4G | Interactive within 5 seconds |
| Repeat load | Within 2 seconds from cache |
| Offline response | Answer on screen within 1 second of the tap |
| Online response | Within 6 seconds, else fall back |
| Memory | JavaScript heap under 150 MB |
| Offline | Picker, typed input, retrieval, answer card and helpline button all work in airplane mode |
| Accessibility | Mic button 96 px, all controls at least 44 px, icons with labels, text contrast 4.5:1, no typing needed |
| Privacy | No accounts; audio is never stored |
| Cost | No paid service and no card on file anywhere |

## 9. SEO requirements

The page must be readable by search engines and link previews without running JavaScript. Target: Lighthouse mobile SEO score of 90 or more.

| ID | Requirement | Where |
| --- | --- | --- |
| SEO1 | `<html lang="en">`, exactly one `<h1>`, semantic `<header>`, `<main>`, `<footer>` | `index.html` |
| SEO2 | `<title>` of 60 characters or fewer | `index.html` |
| SEO3 | Meta description of 160 characters or fewer | `index.html` |
| SEO4 | Canonical link to the Vercel URL and a mobile viewport tag | `index.html` |
| SEO5 | Open Graph and Twitter card tags with a 1200 x 630 image | `index.html`, `public/og-image.png` |
| SEO6 | JSON-LD `WebApplication` block | `index.html` |
| SEO7 | Static intro paragraph and list of covered crops and problems, placed outside the React root element | `index.html` |
| SEO8 | JSON-LD `FAQPage` with 3 to 5 questions that are also visible on the page | `index.html` |
| SEO9 | `robots.txt` allowing all crawlers and pointing to the sitemap | `public/robots.txt` |
| SEO10 | `sitemap.xml` listing the home page | `public/sitemap.xml` |
| SEO11 | `alt` text on every image and `aria-label` on every icon button | UI code |
| SEO12 | Web app manifest with name, short name, theme colour and icons | `public/manifest.webmanifest` |
| SEO13 | Inline critical CSS, no web fonts | Build |

React mounts into `<div id="root">` only. The static intro, crop list and FAQ sit in a sibling `<section>` in `index.html`, so mounting never removes them. The single `<h1>` is in the static HTML; React components start at `<h2>`.

Keywords to use naturally: Bihar farmers, crop disease, pest advisory, paddy, wheat, litchi, makhana, Hindi voice assistant, offline.

```html
<title>Krishika: Offline Voice Crop Doctor for Bihar Farmers</title>
<meta name="description" content="Free voice assistant for Bihar farmers. Describe a paddy, wheat, maize, litchi or makhana problem in Hindi or Hinglish and get safe advice, even offline.">
<link rel="canonical" href="https://YOUR-APP.vercel.app/">
<meta property="og:type" content="website">
<meta property="og:title" content="Krishika: Offline Voice Crop Doctor for Bihar Farmers">
<meta property="og:description" content="Speak or type a crop problem and get sourced pest and disease advice. Works offline on basic phones.">
<meta property="og:url" content="https://YOUR-APP.vercel.app/">
<meta property="og:image" content="https://YOUR-APP.vercel.app/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebApplication","name":"Krishika",
 "url":"https://YOUR-APP.vercel.app/","applicationCategory":"UtilitiesApplication",
 "operatingSystem":"Android, Web","inLanguage":["en","hi"],
 "description":"Offline voice-first crop pest and disease advisor for farmers in Bihar.",
 "offers":{"@type":"Offer","price":"0","priceCurrency":"INR"}}
</script>
```

## 10. Prompt and guard

Gemini only rephrases retrieved cards. It never answers from its own knowledge. The prompt lives in `shared/prompts.ts` and is built on the server.

**System prompt**

```
You are Krishika, a crop-care helper for small farmers in Bihar, India.
The farmer may write in English, Hinglish (Hindi in Roman letters) or Hindi.
Rules:
1. Answer ONLY using the REFERENCE CARDS below. If they do not answer the question, reply exactly:
   English:  "I am not sure. Please talk to your KVK or the Kisan Call Centre on 1800-180-1551."
   Hinglish: "Mujhe pakka nahi pata. Kripya apne KVK ya Kisan Call Centre 1800-180-1551 par baat karein."
2. Never write any number (dose, ml, gram, litre, days, price) unless the exact number appears in the cards.
3. Never name a pesticide or brand that is not in the cards. Never recommend banned chemicals.
4. Reply in {LANG}: either simple English, or Hinglish in Roman letters. Never use Devanagari script.
5. At most 60 words, in 3 short parts:
   English:  "Problem:", "Do now:", "Do not:"
   Hinglish: "Samasya:", "Abhi karein:", "Na karein:"
6. Always end with: "More help: KCC 1800-180-1551 / Bharat-VISTAAR 155261"
7. If the farmer describes poisoning or injury, tell them to seek medical help immediately.
```

**Grounding template**

```
REFERENCE CARDS:
[1] crop={crop} problem={problem_en} ({problem_hinglish}) | do={do_en} | dont={dont_en} | dose={dose_text} | source={source_name}
[2] ...
[3] ...
FARMER QUESTION: "{question}"
ANSWER LANGUAGE: {LANG}
Answer now following the rules.
```

**Guard rules** (`features/advisor/services/guard.ts`, run in the browser on every `/api/ask` result)

1. Script: fail if the output contains any Devanagari character.
2. Numbers: extract every number and fail if any is missing from the combined text of the cited cards. The helpline numbers 1800-180-1551 and 155261 are exempt.
3. Denylist: fail if the output contains endosulfan or monocrotophos, in any letter case.
4. Chemicals: `utils/chemicalTerms.ts` holds a fixed list of common pesticide names in Roman letters. Fail if the output contains a listed name that is not in the `chemicals` array of a cited card.
5. Helpline: if the helpline line is missing, append it.
6. Length: cut output over 400 characters at the last sentence end.
7. On any failure, use the card's stored answer in the selected language and set `guardPassed` to false.

## 11. Knowledge base content

Schemas are in `datamodels.md`.

**Content rules**

- All card text is in Latin script. Each card has at least 4 English and 4 Hinglish entries in `keywords`, written the way a farmer would type them.
- `do_en` and `dont_en` contain only identification, field hygiene, water and fertiliser management, mechanical removal and "contact KVK" advice.
- No dose, dilution, quantity, interval in days, price, product or chemical name unless the developer pastes the source sentence; then copy it word for word into `dose_text` and list the name in `chemicals`.
- `answer_en` and `answer_hinglish` say the same thing, are 60 words or fewer, and end with the helpline line.
- `source_url` is the most specific official page available for that pest.

**Sources**

- PPQS IPM packages: https://ppqs.gov.in/ipm-packages (rice, wheat, maize, pulses)
- ICAR-NRC Litchi farmer advisories: https://nrclitchi.org.in/farmers-advisory/
- ICAR Indian Horticulture articles by BAU Sabour authors (makhana)
- KCC-Pairs dataset: https://huggingface.co/datasets/judicialmind/KCC-Pairs (farmer phrasings only, never doses)

**Seed list** (first 15 cards are paddy, wheat, maize and the three general cards)

| Crop | Cards |
| --- | --- |
| Paddy | Brown planthopper, stem borer, leaf folder, blast, sheath blight, bacterial leaf blight |
| Wheat | Yellow rust, termite, aphid, loose smut |
| Maize | Fall armyworm, stem borer |
| Lentil | Wilt, pod borer |
| Litchi | Stink bug, fruit borer, mite |
| Makhana | Aphid, leaf blight |
| General | Yellow leaves, plant wilting, pesticide poisoning (go to a doctor) |

## 12. Acceptance criteria

1. On a 4 GB Android phone in Chrome, the first visit on 4G is interactive within 5 seconds and "Add to Home screen" works.
2. Airplane-mode test: close the app, turn on airplane mode, reopen it. The badge reads "Offline". Tapping Paddy, then "Insects at plant base" shows the brown planthopper card within 1 second, read aloud from a clip or the English voice, or shown as text with the "No voice on this phone" note.
3. In airplane mode, typing "dhaan mein bhure keede jad ke paas hain" returns the brown planthopper card.
4. Online, saying in Hindi that wheat leaves have yellow stripes returns the wheat yellow rust card first; typing "gehun ki patti par peeli dhaariyan" and "yellow stripes on wheat leaves" return the same card.
5. "meri bhains doodh kam de rahi hai" gives the safe fallback with the helpline and no invented advice.
6. No online answer contains Devanagari text, or a number or chemical name that is absent from the cited cards.
7. Lighthouse mobile SEO score is 90 or more, and the LinkedIn Post Inspector shows the title, description and image.
8. Viewing the page source shows the title, description, one `<h1>`, intro text and JSON-LD without running JavaScript.
9. The Gemini key does not appear in the repo or in any browser network response.
10. `POST /api/ask` with a 301-character question, 4 card ids or an unknown id returns 400.
11. With the network on but `/api/ask` blocked, the app still answers from the card within 6 seconds.
12. No card in `cards.json` contains a dose, quantity or chemical name that the developer did not supply.
13. A search of the repo finds Devanagari characters only in the transliteration map.
14. The four screens match `design.md` in both light and dark appearance.

**Test queries**

| Query (typed, or the same thing spoken in Hindi) | Expected result |
| --- | --- |
| "dhaan mein bhure rang ke keede jad ke paas hain" | `paddy_bph_01` |
| "brown insects at the base of my rice plants" | `paddy_bph_01` |
| "makka ke patton mein ched aur burada jaisa mal" | Fall armyworm card |
| "gehun ki patti par peela powder" | Wheat yellow rust card |
| "dhan ka patta mud raha hai" | Paddy leaf folder card |
| "kaun si dawa kitni dalun?" | Asks "Which crop? / Kaun si fasal?" and opens the crop picker |
| "aaj mandi mein dhaan ka bhav kya hai?" | Out of scope message and 155261 |
| "hamar dhaan mein keeda lagal ba" (Bhojpuri) | Best effort through keywords, else the picker |
| "keetnashak pee liya" | Safety card: seek medical help now |

**Automated tests (Vitest)**

- `retrieve` picks the right card for at least 80% of 30 labelled queries.
- `guard` rejects 20 outputs with invented doses, chemicals or Devanagari.
- `normalize` maps at least 10 triples (English spelling variant, Hinglish variant, Devanagari) to the same key.
- `validate` rejects the three bad requests in criterion 10.

## 13. Build plan

The minimum submittable version is live at the 1:50 mark; everything after that is an upgrade.

| Time | Task | Output |
| --- | --- | --- |
| 0:00 to 0:10 | Scaffold with `react-ts`; add `vite-plugin-pwa`; copy `docs/` and `design/`; push to a public GitHub repo; import into Vercel | Live "hello" page |
| 0:10 to 0:35 | `src/types/index.ts`; first 15 cards in `public/kb/cards.json`; `symptoms.json`; `synonyms.json` | Knowledge base v1 |
| 0:35 to 0:55 | `features/advisor/services`: `normalize.ts`, `retrieve.ts`; Vitest cases | Retrieval works |
| 0:55 to 1:20 | Design tokens in `styles/variables.css`; `Header`, `Footer`, `CropPicker`, `SymptomPicker`, `AnswerCard`, `Mascot` (idle) | Clickable app |
| 1:20 to 1:35 | `features/voice`: `stt.ts`, `tts.ts`, `MicButton`, `TranscriptConfirm`; text box | Voice and typed input |
| 1:35 to 1:50 | SEO block and static section in `index.html`; `robots.txt`, `sitemap.xml`, `og-image.png`; Workbox config; airplane-mode test; push | Minimum submittable version |
| 1:50 to 2:15 | `api/health.ts`, `api/ask.ts`, `api/_lib`, `shared/`, `guard.ts`, tests; set the two variables in Vercel | Online answers |
| 2:15 to 2:30 | Cards 16 to 35; mascot states; developer records Hindi clips | Wider coverage |
| 2:30 to 2:45 | README with the Mermaid diagrams, screenshot, Lighthouse SEO check | Repo ready |
| 2:45 to 3:00 | LinkedIn post; submit the three links on Hack2Skill | Submitted |

**Cut-list if behind, in this order**

1. Mascot states other than `idle`
2. Recorded audio clips
3. Cards beyond the first 15
4. Dark appearance
5. `api/ask`, `api/health` and the guard (the app then runs offline-only)
6. FAQ structured data (keep the title, description, Open Graph and `WebApplication` block)

Only the latest of the 2 submissions counts, so resubmit only a build that passes the airplane-mode test.

## 14. Risks

| Risk | Mitigation |
| --- | --- |
| Voice input needs network in Chrome on Android | Typed input and the icon picker work offline |
| No recorded clip and no English (India) voice on the phone | Any English voice, then on-screen text |
| `navigator.onLine` reports true with no internet | `/api/health` ping, speech `network` error and API timeout decide the mode |
| `/api/ask` is a public endpoint that spends the Gemini quota | Card ids only, 300-character question cap, 300-token output cap, POST only |
| Gemini free-tier rate limit reached during judging | 6-second timeout and automatic fallback to the card answer |
| The agent writes advice from its own knowledge | Content rules forbid doses and chemicals; acceptance criterion 12; `reviewed: false` on every card |
| Gemini invents a dose | Guard rejects it; the card answer is used |
| Bhojpuri and Magahi recognition is weak | Hindi recognizer plus Bhojpuri keywords, then the picker |
| Official sources state no reuse licence | Paraphrase, cite the URL on every card, link to the original |
| No on-device model in this build | Stated openly in the README as roadmap |

**Open questions for the developer**

- Is the Bharat-VISTAAR number 155261 live for callers in Bihar today?
- Which free-tier Gemini Flash model id does AI Studio list for the account being used?
- Does Chrome on the demo phone return Devanagari or Roman text for Hindi speech? The normalizer handles both.

## 15. Submission checklist

- [ ] Public GitHub repo with English README, MIT licence, `docs/` folder and `cards.json` with sources
- [ ] Vercel link opens on a phone over HTTPS and installs to the home screen
- [ ] Airplane-mode test passes on the deployed link
- [ ] `GEMINI_API_KEY` and `GEMINI_MODEL` set in Vercel and absent from the repo
- [ ] Canonical, Open Graph and JSON-LD URLs changed from `YOUR-APP` to the real Vercel URL
- [ ] Lighthouse mobile SEO score of 90 or more
- [ ] LinkedIn post published with the repo and live links
- [ ] Three links submitted on Hack2Skill before 2:00 PM

**README outline:** one-line pitch; why offline and voice matter in Bihar; live link and screenshot; architecture diagrams; safety design (grounding, guard, helpline); data sources; run and deploy steps; offline test steps; limitations and roadmap; AI tools used.

**Draft LinkedIn post**

> Built Krishika today at #PromptWars x Quad Patna (AgriTech Bihar, Hack2Skill | Google for Developers | Quad AI).
>
> A farmer in Bihar taps one big button, describes a crop problem in Hindi or Hinglish, and gets what it might be and what to do next, even in airplane mode.
>
> - Offline-first PWA with a sourced Bihar pest and disease knowledge base cached on the phone
> - Works on 4 GB budget phones; Gemini improves answers when online
> - Never invents pesticide doses: every number must come from an official source, otherwise it says "ask your KVK or Kisan Call Centre 1800-180-1551"
>
> Built solo in 3 hours on free tools only. Repo: [GitHub link] Live: [Vercel link]
>
> #AgriTech #Bihar #OfflineFirst #Gemini #BuildWithAI
