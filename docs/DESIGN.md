# Design standards

**Inspiration, not imitation.** The reference (musicforprogramming.net) shows a direction: monospace, text-only, dark, a player that never leaves. We share that spirit; we copy none of its code, copy, fonts, palette values or branding. Our own signatures: a *live frequency readout*, *band-coded accent colours*, and *bracketed text controls*.

## 1. Principles
1. **Text is the interface.** No icons, no images, no illustrations, no gradients, no shadows, no rounded corners. Unicode glyphs only (`▶ ❚❚ ▸ ▁▂▃▄▅▆▇█`).
2. **Quiet.** The page should disappear while you work. Nothing moves unless the user caused it, or it conveys real state.
3. **Honest.** The readout shows the *actual* values the audio engine is producing. No mystical visuals, no "healing" language.
4. **Keyboard-first, touch-friendly.** Everything operable by keyboard; hit targets ≥ 44×44 px on touch.
5. **Fast.** The shell renders without the audio engine.

## 2. Tokens
`src/styles/tokens.css` is the single source of truth (colour, type, space, layout, motion). Components use `var(--…)` only.

| Role | Dark | Light | Notes |
|---|---|---|---|
| `--c-bg` / `--c-raised` | `#111214` / `#181a1d` | `#ece9e1` / `#e3dfd5` | page / panels |
| `--c-fg` | `#e4e2dc` | `#1b1a18` | body text, 14:1+ |
| `--c-dim` | `#8f8d87` | `#5f5d57` | secondary text; also **control borders** |
| `--c-faint` | `#4a4944` | `#b4b0a4` | **hairlines only. Never text. Never the only boundary of a control.** |
| theta / alpha / beta / gamma / noise | violet / teal / amber / rose / neutral | darker variants | one accent per session via `data-band` |

All text pairs verified ≥ 4.5:1 on both surfaces. Accent as *text* is allowed; accent as the *only* indicator of state is not (add a glyph or underline too: colour-blind users).

Theme: follows OS; the `[ theme ]` toggle cycles `auto → dark → light`, persisted. No flash on load (inline script in `app.html`).

## 3. Typography
- **IBM Plex Mono** only. Weights 300 (display), 400 (body), 500 (emphasis/active). Italic 400 for notes/citations. Latin + latin-ext subsets (Turkish).
- Body `--fs-base` (15→18 px, fluid, rem-based so browser font settings are respected — unlike vw-sized text). Line height `--lh: 1.6`.
- Display (session title): `--fs-display`, weight 300, tight tracking, `text-wrap: balance`.
- Prose max `--measure` (72ch). Never justify. Left-aligned, ragged right.
- Numerals are always monospace and aligned: frequencies as `220.00 Hz` (2 decimals, fixed width), times as `mm:ss`.
- Headings are the same size as body, distinguished by weight/`#` prefix or colour, except the session title. (Terminal feel; keeps hierarchy honest.)

## 4. Layout
- Spacing is a grid of **`1lh` vertical** and **`1ch` horizontal**. Allowed gaps: `--s-1…4`, `--x-1…3`. No other spacing values.
- `--page-max` 120ch, centred; side padding `--x-2` (mobile `--x-1`).
- **≥ `--bp-rail` (64rem): two columns** — left *rail* (`--rail` 40ch): site name, session index, nav; right *stage*: the session. Rail scrolls independently; stage is sticky to the top.
- **< `--bp-rail`: one column** — header, stage, then the index. A compact **sticky transport bar** (`[ ▶ ] 001 Alpha 10 Hz  12:41`) pins to the bottom once a session is playing, so the user can leave the stage and keep control.

```
DESKTOP ≥ 64rem
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ steady-state                                        [ theme: auto ]  [ ? shortcuts ] │
├──────────────────────────────────────┬───────────────────────────────────────────────┤
│ SESSIONS                             │  001 · ALPHA · BINAURAL · EVIDENCE C          │
│ ▸ 001  Alpha 10 Hz        binaural   │                                               │
│   002  Alpha 10 Hz        speakers   │  Alpha 10 Hz                                  │
│   003  Theta 6 Hz         binaural   │  Calm, steady focus.                          │
│   004  Beta 14 Hz         binaural   │                                               │
│   005  Gamma 40 Hz        isochronic │  [ ▶ begin ]                      00:00 / ∞   │
│   006  Brown noise        masking    │                                               │
│                                      │  L 220.00 Hz   R 230.00 Hz   Δ 10.00 Hz       │
│ science · safety · about · source    │  ▁▂▃▄▅▆▇█▇▆▅▄▃▂▁▂▃▄▅▆▇█▇▆▅▄▃▂▁                 │
│                                      │                                               │
│                                      │  volume   [━━━━●─────────]  35%               │
│                                      │  tones    [━━━●──────────]  −24 dB            │
│                                      │  noise    [●─────────────]  off               │
│                                      │  timer    [ 25 ] [ 50 ] [ 90 ] [ ∞ ]          │
│                                      │                                               │
│                                      │  ⚠ Binaural beats need stereo headphones.     │
│                                      │  Evidence is mixed. Read the sources →        │
└──────────────────────────────────────┴───────────────────────────────────────────────┘

MOBILE < 64rem                         sticky transport (once playing)
┌────────────────────────┐             ┌────────────────────────┐
│ steady-state   [theme] │             │ [ ❚❚ ] 001 Alpha 10 Hz │
│ 001 · ALPHA · EVIDENCE C│             │ 12:41 · vol 35%        │
│ Alpha 10 Hz            │             └────────────────────────┘
│ … stage … then index … │
└────────────────────────┘
```

### 4b. Composition v2 (supersedes the empty look of the first shell)
The first shell was too sparse and read as unfinished. Rules:
- **Desktop (≥ `--bp-rail`) is an app shell:** `height: 100dvh`, the *page* never scrolls; rail and stage scroll independently inside themselves. The stage content is composed to **fill the viewport** at 1280×720 and 1440×900 (no big empty bottom half).
- **Scale is the design.** Session title at `--fs-display` (up to ~8.5rem, weight 300). Live numbers at `--fs-readout`. The Begin control at `--fs-begin`, as bracketed text (`[ ▶ begin ]`) that looks **live**, not disabled (inverted accent block on hover/focus). Rail rows at `--fs-rail` with 2lh row height.
- **Inverted-block emphasis** (our version of the reference's signature, built independently): selected/hover rail row = accent background + `--c-bg` text, **plus** the `▸` glyph (never colour alone).
- **Stage order, top to bottom:** eyebrow (`001 · ALPHA · BINAURAL · EVIDENCE C`) → display title → one-line hedged summary → Begin → readout in three labelled columns (`LEFT / RIGHT / BEAT`, accent-coloured numbers, tabular) → **BeatMeter band** (full stage width, 5–7 text lines of block characters; a plot of the beat waveform over a labelled 1-second window — truthful, static or ≤30 px/s scroll, never flashing) → control grid (volume / tones / noise / timer) → notices. Thick 3px accent rule under the title is allowed (a rule, not a gradient).
- **Header:** wordmark `steady-state` followed by a `▮` cursor that blinks at 1 Hz with `steps()` (disabled under reduced motion); right side `[ theme ] [ ? ]`.
- **Texture without decoration:** dotted text leaders between rail title and mode (`Alpha 10 Hz ····· binaural`), 1px `--c-faint` rules, generous but deliberate whitespace. No images, gradients or shadows still apply.
- **Mobile:** same hierarchy, title scaled by the clamp, controls stacked, sticky bottom bar placeholder; no horizontal scroll at 320 px.
- Dark first; the light theme must look equally intentional.

## 5. Components (all in `src/lib/ui/`)
| Component | Spec |
|---|---|
| **Button** | Text in brackets: `[ ▶ begin ]`. Native `<button>`. Border = none; brackets are text. Hover/focus: swap to accent-wash background + underline. Active: `translateY(0)` (no movement). Disabled: `--c-dim`, `aria-disabled`. Min height 44 px (touch) via padding. |
| **Slider** | Native `<input type=range>` restyled: 1px `--c-dim` track drawn as `━`-like line, square thumb, accent fill. Shows value as text to the right. Arrow keys ±1 step, PageUp/Down ±10. |
| **Readout** | `L 220.00 Hz  R 230.00 Hz  Δ 10.00 Hz`, tabular, updated at ≤ 10 Hz from the engine's real parameter values. `aria-hidden`; a visually-hidden sentence is updated **only on change** and announced politely ("Playing alpha, 10 hertz difference"). |
| **BeatMeter** | The beat as a *static, scrolling* character waveform (`▁▂▃▄▅▆▇█`) across the stage width. It is a plot of the signal's envelope vs time — it does **not** flash. See §8. |
| **IndexRow** | `▸ 001  Alpha 10 Hz   binaural` — the selected/playing row has the `▸` glyph + accent colour + `aria-current`. Whole row is one link. |
| **Notice** | `⚠ text` in `--c-fg` on `--c-raised` with a 1px `--c-dim` border-left. Not a modal; never blocks. |
| **Rule** | 1px `--c-faint` line, or a row of `─`. Decorative (`aria-hidden`). |
| **Kbd** | `<kbd>` styled as `[ space ]`. |
| **Dialog** (shortcuts only) | Native `<dialog>`, focus-trapped, Esc closes, focus returns. Only dialog on the site. |

States to implement for every interactive component: default, hover, `:focus-visible`, active, disabled, loading (text `…` not a spinner).

## 6. Interaction
**Keyboard** (global, ignored when focus is in an input/textarea/select or a modifier is held): `space` play/pause · `↑ ↓` volume ±5 · `j k` next/previous session · `m` mute · `t` cycle theme · `1 2 3 4` timer 25/50/90/∞ · `?` shortcuts dialog. Never hijack `space`/`enter` on a focused button or link.
**Focus:** `:focus-visible` → `outline: var(--focus-width) solid var(--c-accent); outline-offset: var(--focus-offset)`. Always visible, never removed. Skip-link first in the DOM.
**Autoplay:** never. First sound only after an explicit *Begin*. Fade-in is mandatory (`AUDIO.md`).
**Session switch while playing:** crossfade, no stop. Page navigation does not interrupt audio.
**Errors:** inline text in `--c-danger` with a leading `✕`, plus `role="alert"` only for failures that stop audio.

## 7. Motion
Allowed: 120–200 ms opacity/colour transitions; a 1 Hz-or-slower steps() cursor blink on the `▮` after the prompt; the BeatMeter scroll (slow, §8). Forbidden: parallax, scroll-jacking, bounces, spinners, any autoplaying decorative animation. `prefers-reduced-motion` disables **all** animation and the meter scrolls statically (redraws only on state change).

## 8. Photosensitivity & hearing safety (hard rules)
1. **No element may flash, blink, or change brightness/colour at more than 3 Hz** (WCAG 2.3.1), and none at all with reduced-motion. The beat is *never* visualised as a pulsing/flickering element, whatever its Hz — a 10 Hz flicker is a seizure risk. The BeatMeter shows the waveform as a plot that scrolls at ≤ 30 px/s.
2. No full-screen flashes/transitions. No strobing on state changes.
3. The UI must nudge toward low device volume before first play (Notice) — copy in `CONTENT.md`.

## 9. Accessibility checklist (CI: axe + manual list in PR)
Landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, logical heading order, `lang` attribute, skip link, all controls labelled, visible focus, 200% zoom without horizontal scroll, 320 px reflow, `prefers-reduced-motion`, `prefers-contrast: more` tightens `--c-dim` to `--c-fg` for secondary text, touch targets ≥ 44 px, no information by colour alone, live regions only for state changes (never for ticking values).

## 10. Voice
Plain, calm, specific, a little dry. No wellness clichés ("unlock", "supercharge", "biohack", "healing", "vibrations", "frequency of the universe"). Numbers over adjectives. Say what the thing *is* and what the evidence *is*. Full rules and banned phrases: `CONTENT.md` §3.
