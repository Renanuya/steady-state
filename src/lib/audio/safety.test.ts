import { expect, test } from 'vitest';
import { tone } from './testing/fixtures';
import { db, maximum, render, rms, slice } from './testing/render';
import type { Engine, Noise, Tone } from './types';

const full = (mode: Tone['mode'] = 'binaural', beatHz = 10) => ({
  ...tone(mode, beatHz),
  levelDb: -12
});

test('T5 · start, beat change, layer swaps and stop stay click-free', async ({ annotate }) => {
  let stopped: Promise<void> | undefined;
  const { left, right } = await render(
    7,
    {
      tone: full(),
      noise: { type: 'pink', levelDb: -30 }
    },
    {
      masterDb: -6,
      events: {
        2.2: (engine) => engine.update({ tone: full('binaural', 14) }),
        2.7: (engine) =>
          engine.update({ tone: full('isochronic'), noise: { type: 'brown', levelDb: -30 } }),
        4.6: (engine) => {
          stopped = engine.stop({ fadeOutSec: 0 });
        }
      }
    }
  );
  await stopped;
  for (const samples of [left, right]) {
    const step = maximum(samples, true);
    await annotate(`Maximum adjacent step ${step.toFixed(6)}`);
    expect(step).toBeLessThan(0.02);
    expect(rms(slice(samples, 2.1, 2.2))).toBeGreaterThan(0.05);
    expect(rms(slice(samples, 4.3, 4.6))).toBeGreaterThan(0.02);
    expect(rms(slice(samples, 5.9, 6))).toBeGreaterThan(0);
    expect(maximum(slice(samples, 6.2))).toBe(0);
  }
});

test('T6 · starts from silence and reaches target after the two-second fade', async ({
  annotate
}) => {
  const { left, right } = await render(3.5, { tone: full() }, { masterDb: -6, fadeInSec: 0 });
  for (const samples of [left, right]) {
    const first = db(rms(slice(samples, 0, 0.1)));
    const target = db(rms(slice(samples, 3, 3.5)));
    const reached = db(rms(slice(samples, 2.4, 2.5)));
    await annotate(`First 100 ms ${first.toFixed(2)} dBFS, settled ${reached.toFixed(2)} dBFS`);
    expect(first).toBeLessThan(-60);
    expect(db(rms(slice(samples, 1.8, 1.9)))).toBeLessThan(target - 1);
    expect(target).toBeGreaterThanOrEqual(-18 + db(Math.SQRT1_2) - 0.1);
    expect(Math.abs(reached - target)).toBeLessThan(0.1);
  }
});

test('T7 · all layers at their ceilings for ten seconds', async ({ annotate }) => {
  const types: Noise['type'][] = ['white', 'pink', 'brown'];
  for (const type of types) {
    const reductions: number[] = [];
    function inspect(engine: Engine) {
      expect(engine.output).toBeInstanceOf(DynamicsCompressorNode);
      const limiter = engine.output as DynamicsCompressorNode;
      expect(limiter.threshold.value).toBe(-3);
      expect(limiter.knee.value).toBe(0);
      expect(limiter.ratio.value).toBe(20);
      expect(limiter.attack.value).toBeCloseTo(0.003, 5);
      expect(limiter.release.value).toBeCloseTo(0.1, 5);
      reductions.push(limiter.reduction);
    }
    const { left, right } = await render(
      12,
      {
        tone: full(),
        noise: { type, levelDb: -18 }
      },
      { masterDb: -6, events: { 2.5: inspect, 6: inspect, 11.5: inspect } }
    );
    const peak = Math.max(maximum(left), maximum(right));
    await annotate(
      `${type}: peak ${peak.toFixed(6)} (${db(peak).toFixed(2)} dBFS), max reduction reading ${Math.max(...reductions)} dB`
    );
    expect(peak).toBeGreaterThan(0.1);
    expect(peak).toBeLessThanOrEqual(0.5);
    expect(Math.max(...reductions)).toBeLessThanOrEqual(0);
  }
});

test('interrupting a fade or swapping repeatedly in one audio quantum preserves headroom', async ({
  annotate
}) => {
  const { left, right } = await render(
    6,
    { tone: full() },
    {
      masterDb: -6,
      events: {
        2.2: (engine) => {
          for (let i = 0; i < 8; i++) {
            engine.update({ tone: full(i % 2 ? 'binaural' : 'monaural') });
          }
        },
        2.5: (engine) => engine.update({ tone: full('isochronic') }),
        2.8: (engine) => engine.update({ tone: full('monaural') }),
        3.2: (engine) => engine.setMasterDb(-48),
        3.22: (engine) => engine.setMasterDb(-6)
      }
    }
  );
  const peak = Math.max(maximum(left), maximum(right));
  const step = Math.max(maximum(left, true), maximum(right, true));
  await annotate(`Rapid edits: peak ${peak.toFixed(6)}, maximum step ${step.toFixed(6)}`);
  expect(peak).toBeLessThanOrEqual(0.5);
  expect(step).toBeLessThan(0.02);
});

test('removing a layer takes 1.5 s and leaves an omitted layer unchanged', async () => {
  const { left, right } = await render(
    4.5,
    { tone: full() },
    {
      masterDb: -6,
      events: {
        2.1: (engine) => engine.update({ noise: undefined }),
        2.4: (engine) => engine.update({ tone: undefined })
      }
    }
  );
  for (const samples of [left, right]) {
    const playing = rms(slice(samples, 2.2, 2.3));
    expect(playing).toBeGreaterThan(0.05);
    expect(rms(slice(samples, 3.1, 3.2)) / playing).toBeCloseTo(0.5, 1);
    expect(rms(slice(samples, 3.8, 3.9))).toBeGreaterThan(0);
    expect(maximum(slice(samples, 4))).toBe(0);
  }
});

test('an early stop holds the fade-in gain and a timer stop spans the full 20 seconds', async () => {
  for (const [at, duration] of [
    [1, 1.5],
    [3, 20]
  ]) {
    const { left } = await render(
      at + duration + 0.5,
      { tone: full() },
      {
        masterDb: -6,
        events: {
          [at]: (engine) => {
            const done = engine.stop({ fadeOutSec: duration });
            expect(engine.stop()).toBe(done);
          }
        }
      }
    );
    expect(maximum(left, true)).toBeLessThan(0.02);
    expect(maximum(slice(left, at + 0.1))).toBeLessThanOrEqual(maximum(slice(left, 0, at + 0.1)));
    expect(rms(slice(left, at + duration - 0.2, at + duration))).toBeGreaterThan(0);
    expect(maximum(slice(left, at + duration + 0.1))).toBe(0);
  }
});
