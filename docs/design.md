# Krishika: Design specification

Visual reference (design canvas with all screens): https://claude.ai/artifact/2joEZVjonkxpWdqRoHb84V

The UI follows the Apple Design Skill design system (Apple Human Interface Guidelines as tokens and rules). That system supplies type sizes, spacing and control sizes. It defines no colours, so the palette below is Krishika's own.

## 1. Principles

- One primary action per screen, and it is the only green thing on that screen.
- Colour never carries meaning alone: status has a word, tiles have labels.
- Labels say what happens, in title-style capitals: "Speak", "Stop", "Pick Your Crop", "Replay Answer", "Call Kisan Helpline". The on-screen label never says "KCC".
- Familiar controls only: buttons, a two-segment control, a text field, tiles, cards.
- Audio and icons first; nothing requires reading a paragraph or typing.
- Motion is brief and optional; everything works with motion off.

## 2. Colour tokens (`src/styles/variables.css`)

```css
:root {
  --bg: #F3F6F1;        /* screen ground */
  --surface: #FFFFFF;   /* cards, inputs, tiles */
  --ink: #16241B;       /* text, icons, selected segment */
  --ink2: #4E5D54;      /* secondary text */
  --line: #74857A;      /* control borders */
  --accent: #1F7A3F;    /* primary action fill */
  --on-accent: #FFFFFF; /* content on the primary action */
  --note: #E8EDE9;      /* banners and notices */
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0F1612; --surface: #1B2620; --ink: #EAF2EC; --ink2: #A9B8AE;
    --line: #7D8F84; --accent: #1F7A3F; --on-accent: #FFFFFF; --note: #24322A;
  }
}
```

Measured contrast: ink on ground 14.79:1; secondary text on ground 6.38:1; white on accent 5.37:1; borders 3.58:1 on ground and 3.9:1 on surface (light), 4.56:1 or better (dark). Do not introduce other colours. The mascot's own colours are listed in section 6.

## 3. Type

Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro", system-ui, sans-serif`. No web fonts. Set sizes in `rem` (16 px = 1 rem) so the phone's text-size setting scales them; nothing below 11 px.

| Style | Size / line height | Weight | Used for |
| --- | --- | --- | --- |
| Large title | 34 / 41 | 700 | App name "Krishika" |
| Title 1 | 28 / 34 | 700 | Problem name on the answer card; "Listening" |
| Title 3 | 20 / 25 | 600 | Home prompt; live transcript (400) |
| Headline | 17 / 22 | 600 | Section headings, button labels, tile labels |
| Body | 17 / 22 | 400 | Answer text, input text |
| Subhead | 15 / 20 | 400 | Hinglish helper lines; segment labels (600) |
| Footnote | 13 / 18 | 400 or 600 | Badge, eyebrow labels, notices |

## 4. Spacing, size and shape

| Token | Value |
| --- | --- |
| Screen padding | 24 px top, 20 px sides, 24 px + `env(safe-area-inset-bottom)` bottom |
| Gap between blocks | 14 to 16 px |
| Gap between neighbouring controls | 12 px |
| Minimum control size | 44 x 44 px |
| Mic and Stop button | 96 px circle |
| Input and send button height | 48 px |
| Full-width button height | 50 px |
| Crop and symptom tile | 60 px minimum height, 2 per row |
| Corner radius | 14 px cards, tiles and buttons; 12 px input; 999 px badge |
| Border | 1 px `--line` |

The screen scrolls vertically. The header row wraps. No fixed heights on anything that holds text.

## 5. Components

| Component | Spec |
| --- | --- |
| `ModeBadge` | Pill, `--surface` fill, 1 px `--line` border, footnote 600. An 8 px dot plus the word: filled `--ink` dot + "Online"; hollow dot (2 px `--ink` ring) + "Offline" |
| `SegmentedControl` | Full width, 2 equal segments "English" and "Hinglish"; container `--surface` with `--line` border, 3 px inner padding; selected segment filled `--ink` with `--bg` text; each segment 44 px high; `role="group"`, `aria-pressed` on each button |
| Primary round button | 96 px circle, `--accent` fill, `--on-accent` icon (mic 40 px, or a 12 px rounded square for Stop), headline label under it; `aria-label` on the button; no shadow or glow |
| Primary wide button | 50 px, `--accent` fill, `--on-accent` text and icon ("Replay Answer") |
| Secondary wide button | 50 px, `--surface` fill, `--line` border, `--ink` text ("Call Kisan Helpline", "Cancel") |
| Text link button | 44 px, `--ink` text, underlined ("Ask Another Question", "Back" with a chevron and no underline) |
| Text field | 48 px, `--surface`, `--line` border, body size; placeholder "Type in English or Hinglish" in `--ink2`; visually hidden `<label>`; send button 48 px square, `--ink` fill, `--bg` arrow icon, `aria-label="Send question"` |
| `IconTile` | Row layout: 40 px filled icon in `--ink`, then a headline label; `--surface` fill, `--line` border; a real `<button>` |
| Card | `--surface`, `--line` border, 16 px padding; headline title, then a body-size bulleted list with 6 px between items |
| Notice / banner | `--note` fill, no border, 12 x 14 px padding, footnote or headline text in `--ink` |
| Disabled mic (offline) | 56 px circle, `--note` fill, `--line` border, `--ink2` mic-with-slash icon, `disabled` attribute, with the line "Voice needs internet. Typing and crop picking still work." |

Icons are inline SVG, one visual language: 2 px strokes with round caps for UI icons, filled shapes for crop icons. Icon-only buttons always have an `aria-label`; decorative icons have `aria-hidden="true"`.

## 6. Mascot

Krishika is an original rice-seedling character: a round golden grain body, two green leaves on top, large eyes, a small smile. It is a 3D-look inline SVG (gradients, one highlight, a soft ground shadow), with no 3D engine and no image file. It must not copy any existing brand or cartoon character.

- Source: `design/mascot.svg` (idle state, viewBox `0 0 200 220`). Build `components/common/Mascot/Mascot.tsx` from it with a `state: MascotState` prop.
- Size: 96 px wide on home, 150 px on listening, 64 px on the answer card and offline banner.
- Budget: 15 KB or less.
- Accessibility: `role="img"` with `aria-label="Krishika, the crop helper"`.
- Colours: body gradient `#FFF1B8` to `#F4C653` to `#D9972A`; leaves `#7BD389` to `#2E8B4A` to `#1F6B36`; eyes and mouth `#1B2A20`; cheeks `#F08A5D` at 45%; state marks `#4E5D54`.

| State | When | Face and extras | Motion (CSS transforms only) |
| --- | --- | --- | --- |
| `idle` | Waiting for input | Smile | Up-and-down bob, 2.6 s, runs twice on load then stops |
| `listening` | Mic is recording | Small round mouth; two rings around the body in `--accent` at 45% and 22% opacity | Rings pulse |
| `thinking` | Waiting for `/api/ask` | Eyes closed (two arcs), flat mouth, three dots rising at top right | Dots fade in sequence |
| `speaking` | Answer is read aloud | Open mouth `#7A2E1D`; two sound arcs on the right | Mouth scales open and closed |
| `unsure` | Fallback view | Wavy mouth; body tilted 8 degrees (the ground shadow does not tilt); question mark at top right | None |
| `offline` | Mode is offline | Small smile; crossed-out cloud at top right, stroke `#8A4B00`, white fill | None |

All motion is disabled under `prefers-reduced-motion: reduce`. A static mascot with only the `idle` state is acceptable if time runs out.

## 7. Screens

All screens are one column, 390 px wide reference, top to bottom in this order.

### 7.1 Home, online

1. Header row: "Krishika" (large title, the page's `<h1>` lives in static HTML; here it is styled text) and `ModeBadge` "Online".
2. `SegmentedControl` English / Hinglish.
3. Mascot (96 px, `idle`), then "What is wrong with your crop?" (title 3) and "Apni fasal ki samasya batayein" (subhead, `--ink2`), centred.
4. Primary round button with the mic icon; label "Speak".
5. Text field with send button.
6. "Pick Your Crop" (headline) and a 2-column grid of crop tiles.
7. Secondary wide button "Call Kisan Helpline" (`tel:18001801551`), pinned to the bottom of the column.

### 7.2 Home, offline

1. Header row with `ModeBadge` "Offline".
2. `SegmentedControl`.
3. Banner (`--note`): mascot (64 px, `offline`) beside "No internet. Pick your crop." (headline) and "Internet nahi hai, fasal chunein" (subhead).
4. "Pick Your Crop" grid. The picker is the lead action here.
5. Text field with send button.
6. Disabled mic row.
7. "Call Kisan Helpline".

### 7.3 Listening

1. Header row.
2. Mascot (150 px, `listening`), "Listening" (title 1), "Speak in Hindi, Hinglish or English" (subhead).
3. Transcript box (`aria-live="polite"`): eyebrow "You Said" (footnote 600), live transcript (title 3, 400).
4. Primary round button with the stop icon; label "Stop".
5. Secondary wide button "Cancel".

After the final transcript, the same box shows two buttons: primary "Correct" and secondary "Try Again".

### 7.4 Symptom picker

1. "Back" link and `ModeBadge`.
2. The chosen crop's icon and name (title 1).
3. "What Do You See?" (headline) and a 2-column grid of symptom tiles for that crop.
4. "Call Kisan Helpline".

### 7.5 Answer card

1. "Back" link and `ModeBadge`.
2. Mascot (64 px, `speaking` while audio plays) beside: eyebrow "Possible Problem" (footnote 600, `--ink2`), problem name (title 1), "Crop · Hinglish name" (subhead, `--ink2`).
3. Primary wide button "Replay Answer" with a speaker icon.
4. Card "Do Now" with the `do_en` points as a list.
5. Card "Do Not" with the `dont_en` points.
6. If `dose_text` is not null: card "Dose From Source" with the exact text.
7. Notice: "Not yet checked by an expert. Verify with your KVK." (only while `reviewed` is false), then "Source:" and the linked `source_name`.
8. "Call Kisan Helpline".
9. Text link "Ask Another Question".

In Hinglish mode the card titles stay English ("Do Now", "Do Not") and the body shows `answer_hinglish` as three labelled parts.

### 7.6 Fallback

1. "Back" link and `ModeBadge`.
2. Mascot (96 px, `unsure`), "Not Sure" (title 1), "I could not match that to a crop problem. / Pakka nahi pata." (body).
3. Primary wide button "Call Kisan Helpline" (the one green action here).
4. "Or call Bharat-VISTAAR on 155261" (subhead).
5. "Pick Your Crop" grid.

## 8. Assets in `design/`

| File | Use |
| --- | --- |
| `mascot.svg` | Idle mascot; base for the `Mascot` component, favicon, app icon and `og-image.png` |
| `icon-paddy.svg`, `icon-wheat.svg`, `icon-maize.svg`, `icon-litchi.svg` | Crop tile icons, 40 x 40, single colour. Inline them as React components with `fill="currentColor"`; the inner detail lines use `var(--surface)` |

Lentil, makhana and all symptom icons are not drawn yet. Draw them in the same style: 40 x 40 viewBox, filled silhouette, one colour, recognisable at arm's length.

## 9. Accessibility checklist

- Real `<button>`, `<a href>`, `<input>` with `<label>`; no click handlers on `div` or `span`.
- Every control at least 44 px; 12 px between neighbours.
- Text contrast 4.5:1 or better in both appearances (values in section 2).
- Visible focus ring: 2 px `--ink` outline with 2 px offset.
- `aria-live="polite"` on the transcript and on the answer text.
- Layout holds at 200% text size: header wraps, tiles stay 2 per row, the page scrolls.
