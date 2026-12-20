import { expect, test } from 'vitest';
import { slope, seamDeviation } from './testing/noise';
import { RATE, db, render, rms, slice } from './testing/render';
import type { Noise } from './types';

const types = ['white', 'pink', 'brown'] as const;
const slopes = { white: 0, pink: -3, brown: -6 };

function noiseOnly(type: Noise['type'], seconds: number) {
  return render(seconds, { noise: { type, levelDb: -18 } }, { masterDb: -6 });
}

test('T8 · noise slopes from 100 Hz to 8 kHz and matched RMS', async ({ annotate }) => {
  const levels: number[] = [];
  for (const type of types) {
    const { left } = await noiseOnly(type, 10);
    const steady = slice(left, 2.1);
    const rate = slope(steady);
    const level = db(rms(steady));
    await annotate(`${type}: ${rate.toFixed(3)} dB/oct, ${level.toFixed(3)} dBFS`);
    expect(Math.abs(rate - slopes[type])).toBeLessThanOrEqual(1);
    levels.push(level);
  }
  expect(Math.max(...levels) - Math.min(...levels)).toBeLessThanOrEqual(1);
});

test('T9 · spectral flux at each 20-second loop seam stays within 3σ', async ({ annotate }) => {
  for (const type of types) {
    const { left } = await noiseOnly(type, 24);
    // Measure the chain's actual latency rather than assuming a specific limiter delay.
    const delay = Math.max(0, left.findIndex((sample) => sample !== 0) - 1);
    const deviation = seamDeviation(left, 20 * RATE + delay);
    await annotate(`${type}: seam ${deviation.toFixed(3)}σ`);
    expect(Math.abs(deviation)).toBeLessThanOrEqual(3);
    const repeated = slice(left, 23, 24);
    expect(repeated.every((sample, i) => Math.abs(sample - left[3 * RATE + i]) < 1e-6)).toBe(true);
  }
});
