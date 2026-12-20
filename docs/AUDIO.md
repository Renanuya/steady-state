# Audio engine specification

Module: `src/lib/audio/` — framework-free, DOM-free. Written against `BaseAudioContext` so the same code runs live (`AudioContext`) and in tests/offline rendering (`OfflineAudioContext`).

## 1. Public API (stable surface; internals free)

```ts
export interface EngineParams {
  tone?:  { mode: 'binaural'|'isochronic'|'monaural'; carrierHz: number; timeline: Array<{atSec:number; beatHz:number}>; levelDb: number };
  noise?: { type: 'white'|'pink'|'brown'; levelDb: number };
  bed?:   { id: string; version: number; seed: number; params?: Record<string,number>; levelDb: number }; // task 04
}
export interface Engine {
  readonly output: AudioNode;             // connect to destination (or the iOS bridge)
  start(params: EngineParams, opts?: { fadeInSec?: number; offsetSec?: number }): void;
  update(params: Partial<EngineParams>): void;   // click-free; crossfades layer swaps
  setMasterDb(db: number): void;          // clamped to the ceiling, ramped
  stop(opts?: { fadeOutSec?: number }): Promise<void>;
  readonly now: { tSec: number; leftHz: number|null; rightHz: number|null; beatHz: number|null }; // REAL values, for the readout
  dispose(): void;
}
export function createEngine(ctx: BaseAudioContext): Engine;
export function beatAt(timeline: Array<{atSec:number;beatHz:number}>, tSec: number): number; // pure
export function dbToGain(db: number): number;                                                 // pure
```

## 2. Signal graph

```
 tone layer ─┐                                  (each layer ends in its own GainNode = layer fader + crossfade)
 noise layer ┼─▶ mix bus ─▶ masterGain ─▶ safety limiter ─▶ output
 bed layer  ─┘
```

**Tone layers**
- **binaural:** two `OscillatorNode` (sine). Left = `carrierHz`, right = `carrierHz + beatHz(t)`. Hard-panned with a `ChannelMergerNode(2)` (not StereoPanner). Pure sines, no harmonics.
- **monaural:** both oscillators (`carrierHz`, `carrierHz+beat`) summed to *both* channels (acoustic beating; works on speakers).
- **isochronic:** one sine at `carrierHz`, amplitude-gated at `beatHz(t)` by a smoothed pulse: `GainNode.gain` driven by an LFO `OscillatorNode` with a custom `PeriodicWave` (≈50 % duty, raised-cosine edges ≥ 5 ms so there are no clicks). Same signal on both channels.
- All frequency changes via `AudioParam` automation (`setValueAtTime` / `linearRampToValueAtTime`) on the **audio clock** (`ctx.currentTime`). Never drive audio timing from `setInterval`. Timeline segments are scheduled as ramps ahead of time (look-ahead ≤ 2 s, re-armed from a timer in the *player*, not the engine).
- Carrier: 100–500 Hz (default 220). Binaural beat: 0.5–30 Hz. Isochronic/monaural beat: 0.5–45 Hz. Out-of-range input is clamped and reported, never silently accepted.

**Noise layer** — seeded, generated into a looping `AudioBuffer` (≥ 20 s, loop point crossfaded, so no audible seam). White = flat; pink = −3 dB/oct (e.g. Voss–McCartney or filtered); brown = −6 dB/oct (integrated white, leaky, normalised). RMS-normalised so switching type does not change loudness by more than ±1 dB.

**Bed layer (task 04)** — generative ambient. Interface `{ id, version, schedule(ctx, out, seed, fromSec, toSec) }`; events are a **pure function** `events(seed, fromSec, toSec)` (hash of `(seed, barIndex)` — no sequential RNG state) so seeking and offline rendering reproduce exactly. Sonic brief in task 04.

## 3. Safety (hard limits — do not raise)

| Item | Value |
|---|---|
| Fade-in on start | **≥ 2.0 s** from silence (exponential/`setTargetAtTime` shape; never start at full gain) |
| Fade-out on stop / timer end | ≥ 1.5 s (timer end: 20 s) then `ctx.suspend()` — never `close()` while the page lives |
| Layer swap / preset change | crossfade ≥ 1.5 s; no click |
| Parameter changes (beat, level) | ramp ≥ 50 ms (no zipper noise) |
| Master ceiling | master gain hard-capped at **−6 dBFS** equivalent; UI volume maps −48 dB … −6 dB |
| Default UI volume | **35 %** of range (≈ −33 dB) |
| Tone layer | default **−24 dB** re master; **ceiling −12 dB** |
| Noise layer | default −30 dB; ceiling −18 dB |
| Limiter | `DynamicsCompressorNode`: threshold −3 dB, knee 0, ratio 20, attack 3 ms, release 100 ms, last in chain |
| Start | only from a user gesture; `ctx.resume()` awaited before first ramp |
| Headphone notice | for `binaural` sessions only (UI task) |

## 4. Timing, seeking, offline
- `offsetSec` lets `start()` begin at any point of the protocol (restore after seek or reload). Everything is derived from `beatAt(timeline, t)`.
- `engine.now` reads *scheduled* values at `ctx.currentTime` (computed from the same pure functions) — the UI readout must never show a number the audio isn't producing.
- Timer (25/50/90 min/∞) lives in the player; at expiry it calls `stop({fadeOutSec: 20})`.

## 5. Platform behaviour
- **Autoplay policy:** `AudioContext` is created/resumed inside the click/keydown handler.
- **iOS Safari:** the silent switch mutes Web Audio and background/lock suspends it. Player-layer bridge: `ctx.createMediaStreamDestination()` → hidden `<audio playsinline>` with `srcObject = stream`, started inside the user gesture; engine `output` connects to the stream destination instead of `ctx.destination` on iOS/WebKit. Plus Media Session (`play`, `pause`, `previoustrack`, `nexttrack`, metadata = session title). **Agents cannot verify on-device: report as unverified.** Fallback if the bridge proves unreliable: pre-rendered seamless-loop assets (integer cycles at 44.1 kHz) played via `<audio loop>` — decide only after a real-device test.
- **Tab throttling:** the engine must not depend on timers staying precise in background tabs (everything is pre-scheduled on the audio clock; the player re-arms look-ahead on `visibilitychange`).
- **Wake Lock:** optional toggle, default off.

## 6. Verification (required tests; run in a real browser engine; no mocks)

All tests render with `OfflineAudioContext` (44.1 kHz stereo) through `createEngine`, then analyse the buffer (Hann window FFT, parabolic peak interpolation).

| # | Test | Pass condition |
|---|---|---|
| T1 | Binaural 220 Hz + 10 Hz, 4 s | Left spectral peak = 220 ± 0.25 Hz; right = 230 ± 0.25 Hz; no energy > −40 dB at harmonics |
| T2 | Binaural ramp 8 → 14 Hz over 10 s, sampled at t=0,5,10 | right − left = 8, 11, 14 ± 0.3 Hz |
| T3 | Isochronic 10 Hz | Envelope (rectify + low-pass) has dominant modulation at 10 ± 0.3 Hz; L == R sample-identical |
| T4 | Monaural 220/230 | Both channels identical; spectrum has 220 and 230 peaks; envelope beats at 10 Hz |
| T5 | Click test: start, stop, layer swap, beat change | Max |sample[n] − sample[n−1]| across each event < 0.02 |
| T6 | Fade-in | RMS over first 100 ms < −60 dBFS; reaches target within fade time + 0.5 s |
| T7 | Ceiling | With every layer at its maximum for 10 s: peak |sample| ≤ 0.5 (−6 dBFS); limiter never reports > 0 dBFS |
| T8 | Noise spectra | Slopes (log-log, 100 Hz–8 kHz): white 0 ± 1, pink −3 ± 1, brown −6 ± 1 dB/oct; RMS of the three within ±1 dB |
| T9 | Loop seam (noise) | Spectral flux at loop boundary within 3σ of mid-loop |
| T10 | Determinism (bed) | Same seed + params → bit-identical render; render [0,60] equals render [30,60] after offset 30 |
| T11 | Clamping | Out-of-range carrier/beat/level are clamped and surfaced via a returned warning, never throw in the audio thread |

Manual (human) checks, recorded in the task report: listen for clicks on start/stop/switch; headphone L/R test; carrier-vs-bed roughness (task 04); iOS device.
