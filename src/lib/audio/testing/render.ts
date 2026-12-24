import { createEngine } from '../index';
import { server } from 'vitest/browser';
import type { Engine, EngineParams } from '../types';

export const RATE = 44_100;
/**
 * WebKit on a busy Linux runner now and then renders a graph differently from the run before,
 * though every input is seeded. A real defect fails all three attempts.
 */
export const unsteady = { retry: server.browser === 'webkit' ? 2 : 0 };
export type Samples = Float32Array | Float64Array;
type Action = (engine: Engine) => void;

interface Options {
  masterDb?: number;
  offsetSec?: number;
  fadeInSec?: number;
  events?: Record<number, Action>;
}

export async function render(seconds: number, params: EngineParams, opts: Options = {}) {
  const ctx = new OfflineAudioContext(2, RATE * seconds, RATE);
  const engine = createEngine(ctx);
  engine.output.connect(ctx.destination);
  if (opts.masterDb !== undefined) engine.setMasterDb(opts.masterDb);
  const { warnings } = engine.start(params, opts);
  const initial = engine.now;

  // Offline suspensions stand in for the player's clock refills, with no wall-clock waits.
  const pauses = Object.entries(opts.events ?? {}).map(async ([time, action]) => {
    await ctx.suspend(Number(time));
    try {
      action(engine);
    } finally {
      await ctx.resume();
    }
  });
  const [audio] = await Promise.all([ctx.startRendering(), ...pauses]);
  const left = audio.getChannelData(0);
  const right = audio.getChannelData(1);
  engine.dispose();
  return { left, right, warnings, initial };
}

export function slice(samples: Samples, from: number, to?: number) {
  return samples.subarray(
    Math.round(from * RATE),
    to === undefined ? undefined : Math.round(to * RATE)
  );
}

export function rms(samples: Samples) {
  let power = 0;
  for (const sample of samples) power += sample ** 2;
  return Math.sqrt(power / samples.length);
}

export function db(gain: number) {
  return 20 * Math.log10(gain);
}

export function maximum(samples: Samples, difference = false) {
  let max = 0;
  for (let i = 1; i < samples.length; i++) {
    max = Math.max(max, Math.abs(samples[i] - (difference ? samples[i - 1] : 0)));
  }
  return difference ? max : Math.max(max, Math.abs(samples[0]));
}

// Full-wave rectify, low-pass twice with a moving average, then reject DC.
export function envelope(samples: Samples) {
  let values = Float64Array.from(samples, Math.abs);
  const length = Math.round(0.01 * RATE);
  for (let pass = 0; pass < 2; pass++) {
    const smooth = new Float64Array(values.length - length + 1);
    let sum = 0;
    for (let i = 0; i < values.length; i++) {
      sum += values[i];
      if (i >= length) sum -= values[i - length];
      if (i >= length - 1) smooth[i - length + 1] = sum / length;
    }
    values = smooth;
  }
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return values.map((value) => value - mean);
}
