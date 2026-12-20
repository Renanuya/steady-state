import { expect, test } from 'vitest';
import { beatAt, dbToGain } from './index';
import { clampParams } from './protocol';
import { peak, spectrum } from './testing/fft';
import { sweep, tone } from './testing/fixtures';
import { maximum, render, slice } from './testing/render';
import type { Readout } from './types';

test('T11 · clamps carrier, beat and layer levels and returns warnings', async ({ annotate }) => {
  const high = { ...tone('binaural', 60), carrierHz: 900, levelDb: 0 };
  let updated: string[] = [];
  const { left, right, warnings, initial } = await render(
    5,
    {
      tone: high,
      noise: { type: 'white', levelDb: 0 }
    },
    {
      masterDb: 0,
      events: {
        3: (engine) => {
          updated = engine.update({
            tone: { ...tone('binaural', -10), carrierHz: 0, levelDb: 1 },
            noise: { type: 'white', levelDb: 1 }
          }).warnings;
        }
      }
    }
  );
  for (const paths of [warnings, updated]) {
    expect(paths.sort()).toEqual([
      'noise.levelDb',
      'tone.carrierHz',
      'tone.levelDb',
      'tone.timeline[0].beatHz'
    ]);
  }
  expect(initial).toEqual({ tSec: 0, leftHz: 500, rightHz: 530, beatHz: 30 });
  const reference = await render(
    5,
    {
      tone: { ...tone('binaural', 30), carrierHz: 500, levelDb: -12 },
      noise: { type: 'white', levelDb: -18 }
    },
    { masterDb: -6 }
  );
  expect(slice(left, 0, 2.9).every((sample, i) => sample === reference.left[i])).toBe(true);
  const lo = peak(spectrum(slice(left, 3.2))).hz;
  const hi = peak(spectrum(slice(right, 3.2))).hz;
  await annotate(`Clamped to 500/530 Hz, then ${lo.toFixed(3)}/${hi.toFixed(3)} Hz`);
  expect(Math.abs(lo - 100)).toBeLessThanOrEqual(0.25);
  expect(Math.abs(hi - 100.5)).toBeLessThanOrEqual(0.25);
  expect(maximum(right)).toBeLessThanOrEqual(0.5);
});

test('clamps malformed timeline points without modifying input or inventing an empty protocol', () => {
  const input = {
    ...tone('isochronic'),
    timeline: [
      { atSec: 0, beatHz: 99 },
      { atSec: 0, beatHz: -1 }
    ]
  };
  const result = clampParams({ tone: input });
  expect(result.params.tone?.timeline).toEqual([
    { atSec: 0, beatHz: 45 },
    { atSec: 0.05, beatHz: 0.5 }
  ]);
  expect(result.warnings).toHaveLength(3);
  expect(input.timeline[1].atSec).toBe(0);
  expect(clampParams({ tone: { ...input, timeline: [] } })).toEqual({
    params: {},
    warnings: ['tone.timeline']
  });
});

test('interpolation holds the ends and dB conversion preserves silence', () => {
  expect(beatAt(sweep.timeline, -1)).toBe(8);
  expect(beatAt(sweep.timeline, 5)).toBe(11);
  expect(beatAt(sweep.timeline, 21)).toBe(14);
  expect(dbToGain(-Infinity)).toBe(0);
  expect(dbToGain(-20)).toBeCloseTo(0.1);
});

test('offset, missed refill and live parameter ramp follow the scheduled frequencies', async () => {
  const readings: Readout[] = [];
  const { initial, right } = await render(
    5,
    { tone: sweep },
    {
      offsetSec: 5,
      events: {
        2.5: (engine) => {
          // The player intentionally missed its refill. Read the held endpoint before catching up.
          readings.push(engine.now);
          engine.update({});
        },
        2.7: (engine) => readings.push(engine.now),
        3: (engine) => {
          engine.update({ tone: { ...tone(), carrierHz: 320 } });
          readings.push(engine.now);
        },
        3.025: (engine) => readings.push(engine.now),
        3.1: (engine) => readings.push(engine.now)
      }
    }
  );
  expect(initial).toEqual({ tSec: 5, leftHz: 220, rightHz: 231, beatHz: 11 });
  expect(readings[0].beatHz).toBeCloseTo(12.2);
  expect(readings[1].beatHz).toBeCloseTo(8 + readings[1].tSec * 0.6);
  expect(readings[2].leftHz).toBe(220);
  expect(readings[3].leftHz).toBeCloseTo(
    220 + (100 * (readings[3].tSec - readings[2].tSec)) / 0.05
  );
  expect(readings[4].rightHz).toBe(330);
  expect(peak(spectrum(slice(right, 3.2))).hz).toBeCloseTo(330, 1);
});
