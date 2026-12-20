# Architecture

Working name: **Steady State** (from *auditory steady-state response*, the real term for brain responses to rhythmic sound). The name is a placeholder: it lives in `src/lib/config.ts` and nowhere else hard-coded.

## 1. What this is

A free, open-source website where anyone can play focus sessions: **sound that is generated live in the browser** at specific, visible frequencies (binaural / isochronic / monaural tones, and noise; licensed recorded music may follow in a later phase). Text-first, keyboard-first, terminal-flavoured interface in the spirit of musicforprogramming.net, but an independent design, code and brand.

**Honesty principle.** Evidence that rhythmic sound improves focus is *mixed and modest*. The site never says "proven". Every session shows its evidence grade and sources (see `CONTENT.md`). This is a product feature, not a disclaimer.

### Non-goals (v1)
Accounts, social features, playlists of third-party songs, streaming of copyrighted music, **generative or AI-composed music** (every sound must trace to published research, not to our taste), medical/therapy positioning, native apps, a backend of any kind, analytics.

## 2. The central decision: audio is *computed*, not *hosted*

| Option | Licensing | Cost at scale | Fit |
|---|---|---|---|
| Host mixes like MFP | Must clear every track | Bandwidth grows with listeners (≈60–110 MB/hour/listener) | ✗ for a free OSS project |
| **Generate in browser (Web Audio)** | **None: output is ours (code MIT / presets CC0)** | **Zero — static files only** | **✓ chosen** |
| Hybrid later: recorded beds | Only CC0 / CC-BY / CC-BY-SA / PD, verified per file | R2/Pages, egress-free | Phase 2, see ROADMAP |

Consequences: the entire site is static files; sessions work **offline** (PWA); a session is a few hundred bytes of JSON; any contributor can add a session by PR.

## 3. Stack (decided — do not substitute)

| Concern | Choice | Why |
|---|---|---|
| Framework | **SvelteKit 2 + Svelte 5 (runes) + TypeScript strict** | A root layout keeps the player mounted across navigation → **audio never cuts on route change**. Small bundles. Same lineage as MFP. |
| Output | `@sveltejs/adapter-static`, everything prerendered | Host anywhere; free hosting |
| Styling | Plain CSS: tokens (`src/styles/tokens.css`) + Svelte scoped styles | The look *is* `ch`/`lh` units; frameworks fight that |
| Fonts | IBM Plex Mono (OFL) via `@fontsource/ibm-plex-mono`, self-hosted, latin + latin-ext (Turkish needs ğşıİçöü) | Zero third-party requests |
| Audio | **Raw Web Audio API.** No Tone.js. | Exact frequency control, tiny, testable |
| Tests | Vitest (+ browser mode), Playwright (chromium + webkit), `@axe-core/playwright` | Audio verified in a real engine |
| Package mgr | npm, Node ≥ 22 | Already on the machine; no extra tooling |
| Hosting (recommended) | Cloudflare Pages (static, unmetered bandwidth). Build stays host-agnostic. | Free; R2 later for recorded audio |
| License | Code **MIT**; original text CC BY-SA 4.0; presets CC0 | Max reuse |

## 4. System overview

```
┌──────────────────────────── browser (everything runs here) ────────────────────────────┐
│                                                                                        │
│  routes/ (prerendered)           lib/player (DOM-aware)           lib/audio (pure)     │
│  ┌─────────────────────┐        ┌─────────────────────────┐      ┌───────────────────┐ │
│  │ +layout.svelte      │ mounts │ SessionController       │ calls│ createEngine(ctx) │ │
│  │  └ <Player/> (once) ├───────▶│  state: idle/loading/   ├─────▶│  layers: tones,   │ │
│  │ /          home     │        │         playing/fading  │      │   noise           │ │
│  │ /s/[slug]  session  │        │  settings → localStorage│      │  safety chain     │ │
│  │ /science /safety …  │        │  MediaSession, WakeLock │      │  protocol f(t)    │ │
│  └─────────────────────┘        │  iOS media-stream bridge│      └─────────┬─────────┘ │
│           ▲                     └────────────┬────────────┘                │ output node│
│           │ typed data                       │                              ▼           │
│  ┌────────┴──────────┐                       └──────────────▶ AudioContext.destination  │
│  │ src/content/      │                          (or MediaStreamDestination → <audio>)   │
│  │ sessions.ts       │                                                                  │
│  │ references.ts     │                                                                  │
│  └───────────────────┘                                                                  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Module boundaries (enforced by lint)
- `src/lib/audio/**` — **framework-free, DOM-free.** Takes any `BaseAudioContext` (so tests use `OfflineAudioContext`), returns an `output: AudioNode`. Never creates the context itself. Never imports Svelte.
- `src/lib/player/**` — the only place that touches `AudioContext` construction, `<audio>`, Media Session, Wake Lock, localStorage, timers. Svelte 5 runes state.
- `src/lib/ui/**` — presentational primitives (Button, Slider, Readout, Meter, Rule…). No audio knowledge.
- `src/content/**` — typed data. Validated by zod at build time (`npm run validate:content` is part of `npm run build`).
- `src/routes/**` — thin composition only.
- The engine is **lazy-loaded** (`await import('$lib/audio')`) on the first *Begin* click; the shell must work and be fast without it.

## 5. Data model (sketch — types live in `src/content/schema.ts`)

```ts
type Band = 'theta' | 'alpha' | 'beta' | 'gamma' | 'noise';
type EvidenceGrade = 'A' | 'B' | 'C' | 'D';           // see CONTENT.md; caps apply
type Mode = 'binaural' | 'isochronic' | 'monaural' | 'none';

interface Session {
  number: number;                 // 1 → "001"
  slug: string;                   // url + stable id, never changes
  band: Band;                     // drives accent colour
  title: Record<Locale,string>;   // i18n keys, not raw text
  tone?: { mode: Mode; carrierHz: number; timeline: Array<{ atSec: number; beatHz: number }> };
  noise?: { type: 'white'|'pink'|'brown'; levelDb: number };
  provenance: { refs: string[]; adaptedFrom?: string }; // REQUIRED: the published source(s) these numbers come from (CONTENT §2b)
  durationSec: number | null;     // null = endless
  evidence: { grade: EvidenceGrade; summaryKey: string; refs: string[] };
  needs: { headphones: boolean };
}
```
`beatHz(t)` is a **pure function of time** (piecewise-linear over `timeline`). Seeking, offline rendering and tests all rely on this.

## 6. State & persistence
- Runtime state: one `SessionController` singleton (runes). States: `idle → starting → playing → pausing → idle`, plus `fading-out` for timer end.
- Persisted (localStorage, key prefix `ss:`): volume, theme, layer mixes, last session slug, timer length, `headphonesAcknowledged`. No server, no cookies, nothing leaves the device.
- Theme: `data-theme` on `<html>`, set by an inline script in `app.html` *before paint* (no flash).

## 7. Routing
`/` home (last/default session loaded, **never autoplays**) · `/s/[slug]` deep link · `/science` · `/science/myths` · `/safety` · `/about` · `/contribute` · `/404`. Later: `/lab` (custom builder), `/rss.xml`. A hidden `/dev/engine` harness (noindex, excluded from sitemap/nav) exists from task 02 for manual listening.

## 8. Quality bars (CI-enforced where marked)
- **A11y:** WCAG 2.2 AA; axe: 0 serious/critical (CI). Full keyboard operation. Contrast verified for the token palette.
- **Performance:** shell JS ≤ 60 KB gzip excluding engine (CI size check); LCP < 1.5 s on throttled 4G; Lighthouse ≥ 95 in all four categories (task 06).
- **Privacy:** zero third-party requests (Playwright test fails on any non-same-origin request).
- **Safety:** level ceilings and fades verified by offline-render tests (`AUDIO.md` §6).
- **Offline:** after first load, sessions play with the network disabled (task 06).

## 9. Known risks
1. **iOS Safari**: Web Audio obeys the silent switch and is suspended when backgrounded/locked. Mitigation: route the engine output through `MediaStreamAudioDestinationNode` into a hidden `<audio>` element on iOS (media playback category), plus Media Session. **Must be verified on a real iPhone — agents cannot do this; report as "unverified".**
2. **Parameter provenance.** A session whose numbers cannot be traced to a verified published source must not ship (`CONTENT.md` §2b). `validate:content` enforces the field exists; the lead reviews the sources themselves.
3. **Evidence overreach** in copy → copy rules + banned phrases in `CONTENT.md`; reviewed by the lead.
4. **Binaural beats need stereo headphones**; on speakers the effect is absent. UI gates this for binaural sessions only.

## 10. Decision log
`docs/DECISIONS.md` (append-only). The lead records architecture decisions here; implementers append small clarifications.
