# Task 04 — Generative ambient bed ("the music")

**Goal:** an endless, seeded, tasteful ambient bed that runs under the tone layer, implemented in `src/lib/audio/bed/`. This is the part tests can't judge: finish with a **human listening review**; do not claim it sounds good.

## Sonic brief (be strict — these choices avoid "cheesy synth pad")
- **No melody, no rhythm, no percussion, no transients.** Slow evolution only. Think organ/drone/harmonic-series textures; Eno-style incommensurate loop lengths.
- **Tonality:** a tonic (e.g. A1 = 55 Hz and octaves) with a **modal pitch set** (Dorian or Aeolian on A; allow Lydian variant) chosen deterministically from the seed. Voices sit mostly on tonic / fifth / ninth / seventh; avoid leading-tone tension.
- **Voices:** 3–5 simultaneous voices, each = 2–3 slightly detuned sine/triangle partials (±3–7 cents) → one-pole lowpass whose cutoff drifts slowly (LFO 0.008–0.03 Hz between ~500 and ~2200 Hz). **Attack 6–12 s, release 8–16 s**, new note onset density ≤ 1 per ~4 s overall.
- **Space:** stereo spread by per-voice slow auto-pan (≤ 0.02 Hz) and a **generated impulse-response convolver** (exponentially decaying filtered noise, 6–9 s, 30 ms pre-delay, wet ≈ 35 %). No external IR files.
- **Warmth:** mild soft-clip (`WaveShaper`, tanh) before the reverb; high-shelf −6 dB above 6 kHz. Peak-normalised so the bed layer ceiling in AUDIO §3 holds with the tone layer at its maximum.
- **Carrier harmony rule:** the tone layer's carrier is chosen to be a tonic-octave of the bed (110/220/440 Hz) or an interval of it; the bed keeps *less* energy within ±40 Hz of `carrier` and `carrier + beat` than neighbouring bands (verify by spectrum in a test) so there is no acoustic roughness fighting the binaural beat. Report the measured dB difference.
- **Determinism:** `events(seed, fromSec, toSec)` is a **pure function** (hash of `(seed, barIndex)`, bars of e.g. 8 s); no sequential RNG. Same seed ⇒ same piece, from any start offset.

## Deliverables
1. `src/lib/audio/bed/` : `events.ts` (pure), `voice.ts`, `reverb.ts` (IR generator), `scheduler.ts` (look-ahead scheduling on the audio clock, ≤ 2 s ahead, re-armed by the **player** — engine exposes `bed.arm(untilSec)`), `drone-pad.ts` (id `drone-pad`, version 1), registry in `index.ts`.
2. Integrate into `engine.ts` (`EngineParams.bed`), crossfade on seed change, `offsetSec` support. The engine adds a **warning** if a bed is requested with an unknown id.
3. Player: arm loop on a timer + `visibilitychange`; UI gets a `bed` fader (`Slider`, default −22 dB re master, ceiling per AUDIO §3).
4. Content: add `bed: { id: 'drone-pad', version: 1, seed, … }` to sessions 001, 003, 004 (distinct seeds), 002 and 005 and 006 stay bed-less. Seeds recorded in `sessions.ts`.
5. Tests: T10 determinism (bit-identical; offset-30 equals tail of full render within float epsilon), T7 ceiling with bed + tone at max, T5 click test on seed change and on start/stop, carrier-roughness spectrum test above, CPU sanity (offline render of 5 minutes of bed completes in < 30 s on this machine; report the number).
6. **Listening kit:** `npm run render:wav -- --session beta-14 --minutes 3` writes a 3-minute 16-bit WAV to `.artifacts/listen/` (Node script using headless Chromium `OfflineAudioContext`; no new runtime deps). Also add the bed to the `/dev/engine` harness.

## Acceptance
DoD in `AGENTS.md`; tests above green with measured numbers reported; WAV files for sessions 001, 003, 004 (3 min each) exist in `.artifacts/listen/`. **State in the final message that subjective quality is pending human review.**

## Out of scope
Recorded/third-party audio, more than one bed id, UI copy beyond the fader label.

**Commit:** `feat(audio): seeded generative drone-pad bed with offline render tool`
