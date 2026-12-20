# Task 03 — Player UI

**Goal:** the real listening experience on top of the engine: persistent player, session switching, timer, shortcuts, safety notices, Media Session, iOS bridge, persistence. Follows `docs/DESIGN.md` §4–§8 and `docs/ARCHITECTURE.md` §4–§6.

## Deliverables
1. `src/content/schema.ts` (types per ARCHITECTURE §5) + `src/content/sessions.ts` with the 6 sessions of `docs/CONTENT.md` §5 (no `bed` yet). `validate:content` now really validates with zod (ids unique, numbers contiguous, carrier/beat within AUDIO limits, `evidence.grade` ≤ cap for its mode) and fails the build on error.
2. `src/lib/player/`: `SessionController` singleton (Svelte 5 runes) with states `idle | starting | playing | fading-out`, methods `begin()`, `pause()`, `toggle()`, `select(slug)`, `setVolume()`, `setLayerLevel()`, `setTimer(min|null)`, `next()/prev()`. Lazy-loads the engine via dynamic `import('$lib/audio')` on first `begin()`; creates the `AudioContext` **inside the gesture handler**. Persists to `localStorage` with `ss:` prefix (volume, theme, layer levels, last slug, timer, headphonesAcknowledged). Safe when localStorage is unavailable.
3. **iOS/WebKit bridge** (`player/bridge.ts`): on WebKit, `createMediaStreamDestination()` → hidden `<audio playsinline>` with `srcObject`, started in the gesture; elsewhere connect to `ctx.destination`. **Media Session**: metadata (title, "Steady State"), actions `play/pause/previoustrack/nexttrack`. Optional Wake Lock toggle (default off, hidden if unsupported).
4. **Timer:** 25/50/90/∞ (default ∞); at expiry `stop({fadeOutSec: 20})`; display remaining time; survives route changes; correct after tab backgrounding (use timestamps, not tick counting).
5. **UI per DESIGN:** `Readout` (≤10 Hz refresh from `engine.now`, `aria-hidden` + sr-only live sentence updated only on change), `BeatMeter` (scrolling envelope plot ≤ 30 px/s, **no flashing**, static under reduced motion, rendered in `<canvas>` or text — must not pulse), `Slider` ×3 (volume, tones, noise) with text values, timer buttons, `[ ▶ begin ] / [ ❚❚ pause ]`, mobile **sticky transport bar** once playing, `IndexRow` shows `▸` + accent + `aria-current` for the active session. Selecting a row while playing crossfades; while idle it only selects. Nothing autoplays, ever.
6. **Notices** (copy from `docs/CONTENT.md` §4, put in `en.ts`): volume notice before first play; headphones notice only for sessions with `needs.headphones`; once acknowledged (button `[ got it ]`) it collapses to a one-line reminder.
7. **Shortcuts** per DESIGN §6, wired globally with the ignore rules; shortcuts dialog lists them from one shared table.
8. **Persistence across navigation:** player mounted in root layout; navigating `/` → `/about` → `/s/beta-14` keeps audio running; `/s/[slug]` preselects but does not play.
9. **Tests (Playwright, chromium + webkit; use Chromium flag `--autoplay-policy` only if needed, otherwise rely on the click):** Begin → `AudioContext.state === 'running'` (expose a read-only `window.__ss?.audioState` **only when `import.meta.env.DEV` or `?e2e=1`** is set); pause → `suspended` after fade; session switch while playing crossfades (no state change to idle); navigation keeps playing; timer expiry with a fake short timer (inject via a test hook gated like above) ends with fade-out; shortcuts (`space`, `j/k`, `↑/↓`, `m`, `t`, `1–4`, `?`); shortcuts ignored in inputs; keyboard-only full flow; axe on playing state; **no flashing:** assert no element animates faster than 3 Hz (check computed `animation-duration`/`steps` usage and that BeatMeter updates ≤ 30 px/s).
10. Screenshots per DoD, including playing state (mobile sticky bar visible).

## Acceptance
DoD in `AGENTS.md`; all e2e above green; in the final message list measured: time to first sound after Begin, fade-in observed (RMS over first 100 ms), and **explicitly state iOS bridge is not verified on a real device**.

## Out of scope
Generative bed, real copy pages (science etc.), TR strings, PWA.

**Commit:** `feat(player): persistent player, timer, shortcuts, notices, media session, ios bridge`
