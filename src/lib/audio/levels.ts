// AUDIO §3. Times are seconds and levels are dB relative to the next bus.
export const FADE_IN = 2;
export const FADE_OUT = 1.5;
export const TIMER_FADE_OUT = 20;
export const CROSSFADE = 1.5;
export const RAMP = 0.05;
export const MIN_EDGE = 0.005;
export const LOOK_AHEAD = 2;

export const MASTER_MIN = -48;
export const MASTER_MAX = -6;
export const DEFAULT_VOLUME = 35;
export const TONE_DEFAULT = -24;
export const TONE_MAX = -12;
export const NOISE_DEFAULT = -30;
export const NOISE_MAX = -18;

export const LIMITER = {
  threshold: -3,
  knee: 0,
  ratio: 20,
  attack: 0.003,
  release: 0.1
} as const;

export function dbToGain(db: number): number {
  return 10 ** (db / 20);
}

export function volumeDb(percent: number): number {
  return MASTER_MIN + (MASTER_MAX - MASTER_MIN) * (Math.min(100, Math.max(0, percent)) / 100);
}
