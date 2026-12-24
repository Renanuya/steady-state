import { expect, test } from 'vitest';
import { server } from 'vitest/browser';
import { noiseSamples, TARGET_RMS } from './layers/noise';
import { slope, seamDeviation } from './testing/noise';
import { RATE, db, render, rms, slice, unsteady } from './testing/render';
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

test(
  'T9 · spectral flux at each 20-second loop seam stays within 3σ',
  unsteady,
  async ({ annotate }) => {
    for (const type of types) {
      const { left } = await noiseOnly(type, 24);
      // Measure the chain's actual latency rather than assuming a specific limiter delay.
      const delay = Math.max(0, left.findIndex((sample) => sample !== 0) - 1);
      const deviation = seamDeviation(left, 20 * RATE + delay);
      await annotate(`${type}: seam ${deviation.toFixed(3)}σ`);
      expect(Math.abs(deviation)).toBeLessThanOrEqual(3);
      const repeated = slice(left, 23, 24);
      expect(repeated.every((sample, i) => Math.abs(sample - left[3 * RATE + i]) < 1e-6)).toBe(
        true
      );
    }
  }
);

// V8 allocates a number per sample when a closure holds the generator's state.
test.skipIf(server.browser !== 'chromium')(
  'loops are synthesised without a long task on the main thread',
  async ({ annotate }) => {
    const length = 20 * 48_000;
    // As many random numbers in the plainest loop there is, four times over.
    function reference() {
      const samples = new Float32Array(length);
      for (let i = 0, seed = 1; i < 4 * length; i++) {
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        samples[i % length] = seed;
      }
    }
    function fastest(run: () => void) {
      const times = Array.from({ length: 5 }, () => {
        const start = performance.now();
        run();
        return performance.now() - start;
      });
      return Math.min(...times);
    }
    const limit = 8 * fastest(reference);
    const time = fastest(() => types.forEach((type) => noiseSamples(type, 48_000)));
    await annotate(`All three loops in ${time.toFixed(1)} ms, limit ${limit.toFixed(1)} ms`);
    expect(time).toBeLessThan(limit);
  }
);

test('loops have whole lengths and one level at every sample rate', () => {
  for (const rate of [8000, 22_050.33, 48_000, 96_000]) {
    for (const type of types) {
      const samples = noiseSamples(type, rate);
      expect(samples).toHaveLength(Math.floor(20 * rate));
      expect(rms(samples)).toBeCloseTo(TARGET_RMS, 4);
    }
  }
});
