# Task 02 — Audio engine

**Goal:** implement `src/lib/audio/` exactly per `docs/AUDIO.md` (§1 API, §2 graph, §3 safety), with tests T1–T11 (T10 was removed with the generative bed) running in a real browser engine.

## Deliverables
1. `src/lib/audio/`: `types.ts`, `protocol.ts` (`beatAt`, clamping), `levels.ts` (`dbToGain`, ceilings, **all constants from AUDIO §3 in one file**), `layers/binaural.ts`, `layers/monaural.ts`, `layers/isochronic.ts`, `layers/noise.ts` (seeded generator; pink & brown; crossfaded loop), `safety.ts` (limiter chain, fades), `engine.ts` (`createEngine`), `index.ts`. Files small, pure helpers separated from node wiring.
2. Engine accepts any `BaseAudioContext`; never constructs a context; no DOM.
3. `engine.now` returns the real scheduled values (left/right Hz, beat Hz) computed from the same pure functions.
4. Clamping returns `{ warnings: string[] }` from `start`/`update` (no throws in normal use).
5. **Tests (Vitest browser mode with the Playwright provider, Chromium; also run the click/ceiling tests in WebKit if practicable):** T1–T9 and T11 from AUDIO §6, with helpers in `src/lib/audio/testing/` (Hann FFT, parabolic peak, RMS/dB, envelope, slope fit). Tests render through `createEngine(new OfflineAudioContext(2, sr*secs, 44100))`. Thresholds are from the table — do **not** loosen them; if one fails, fix the engine, and if you believe a threshold is wrong, say so in the final report and keep the spec value in the test.
6. **Hidden harness** `src/routes/dev/engine/+page.svelte` (`noindex`, not linked, excluded from any sitemap): Begin button (creates a real `AudioContext` in the click handler), mode/carrier/beat/noise controls, master volume capped by the engine ceiling, live `engine.now` readout, stop. Plain, unstyled-ish but uses tokens. This is for the lead's ears.
7. Update `docs/AUDIO.md` only if you discover a factual error; otherwise leave it.

8. Set `package.json` `name` to `steady-state` and refresh `package-lock.json` accordingly (task 01 left it as `site`).

## Acceptance
- DoD in `AGENTS.md`.
- `npm test` output lists T1–T9, T11 passing; show the measured values (peak Hz, dB, slopes) in the final message.
- In the harness (via Playwright): clicking Begin yields `audioContext.state === 'running'`; with the default settings the first 100 ms is silent-ish and the output never exceeds the ceiling (read via an `AnalyserNode` in the test).

## Out of scope
Player UI, session catalog wiring, any music/bed layer (there is no `bed` param in v1), Media Session, iOS bridge.

**Commit:** `feat(audio): web audio engine with tone and noise layers, safety chain and offline tests`
