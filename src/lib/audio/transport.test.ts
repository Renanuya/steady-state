import { expect, test } from 'vitest';
import { createEngine } from './index';
import { NEVER } from './layers/fader';
import { peak, spectrum } from './testing/fft';
import { sweep, tone } from './testing/fixtures';
import { live, wait } from './testing/live';
import { RATE, db, maximum, render, rms, slice, unsteady, type Samples } from './testing/render';
import type { Engine, EngineParams, Result } from './types';

const loud = { ...tone(), levelDb: -12 };
const first: EngineParams = { tone: loud, noise: { type: 'brown', levelDb: -30 } };
const second: EngineParams = { tone: { ...loud, carrierHz: 400 } };

/** Level of one partial in dB re full scale. */
function partial(samples: Samples, hz: number) {
  return db(peak(spectrum(samples), hz - 5, hz + 5).amplitude);
}

test('start during a stop turns the fade around without a click or a restart from silence', async ({
  annotate
}) => {
  // The timer's 20 s fade at half gain, a pause at half gain, and a pause that is almost over.
  for (const [fadeOutSec, startAt] of [
    [20, 12.5],
    [1.5, 3.25],
    [1.5, 3.99]
  ]) {
    let cancelled: Promise<void> | undefined;
    let result: Result | undefined;
    const { left, right } = await render(startAt + 12, first, {
      masterDb: -6,
      events: {
        2.5: (engine) => {
          cancelled = engine.stop({ fadeOutSec });
        },
        [startAt]: (engine) => {
          result = engine.start(second);
          expect(engine.now).toEqual({ tSec: 0, leftHz: 400, rightHz: 410, beatHz: 10 });
        }
      }
    });
    await cancelled;
    expect(result?.warnings).toEqual([]);

    const step = Math.max(maximum(left, true), maximum(right, true));
    const after = db(rms(slice(left, startAt + 0.01, startAt + 0.02)));
    const steady = db(rms(slice(left, startAt + 2.1, startAt + 2.6)));
    const held = steady + db(1 - (startAt - 2.5) / fadeOutSec);
    await annotate(
      `${fadeOutSec} s fade, start at ${startAt} s: step ${step.toFixed(4)}, held ${held.toFixed(1)}, measured ${after.toFixed(1)}, then ${steady.toFixed(1)} dBFS`
    );
    expect(step).toBeLessThan(0.02);
    expect(Math.max(maximum(left), maximum(right))).toBeLessThanOrEqual(0.5);
    // It rises from the held gain: no drop to silence, no jump to full level.
    expect(Math.abs(after - held)).toBeLessThan(1.5);
    for (let at = startAt + 0.1; at < startAt + 2; at += 0.1) {
      expect(db(rms(slice(left, at, at + 0.1)))).toBeGreaterThan(held - 3);
    }
    // The old layers are gone after the crossfade and the cancelled stop never bites,
    // not even at the time it had been scheduled for.
    const settled = slice(left, startAt + 2.1, startAt + 4.1);
    expect(partial(settled, 220)).toBeLessThan(partial(settled, 400) - 60);
    for (const at of [startAt + 4, 2.5 + fadeOutSec, startAt + 11.5]) {
      if (at > startAt + 2) {
        expect(db(rms(slice(left, at, at + 0.4)))).toBeCloseTo(steady, 0);
      }
    }
  }
});

test('the revived fade still takes two seconds and a second stop works as usual', async () => {
  const stops: Promise<void>[] = [];
  const { left } = await render(
    9,
    { tone: loud },
    {
      masterDb: -6,
      events: {
        2.5: (engine) => void stops.push(engine.stop()),
        3.25: (engine) => {
          expect(engine.start(second, { fadeInSec: 0 }).warnings).toEqual(['fadeInSec']);
        },
        6: (engine) => void stops.push(engine.stop())
      }
    }
  );
  await Promise.all(stops);
  expect(stops[1]).not.toBe(stops[0]);
  const steady = db(rms(slice(left, 5.5, 6)));
  expect(db(rms(slice(left, 4.75, 4.85)))).toBeLessThan(steady - 1);
  expect(db(rms(slice(left, 5.3, 5.4)))).toBeCloseTo(steady, 1);
  expect(rms(slice(left, 7.3, 7.4))).toBeGreaterThan(0);
  expect(maximum(slice(left, 7.6))).toBe(0);
  expect(maximum(left, true)).toBeLessThan(0.02);
});

test('start while playing crossfades every layer and restarts the clock', async ({ annotate }) => {
  const { left, right } = await render(6, first, {
    masterDb: -6,
    events: {
      2.5: (engine) => {
        expect(engine.now.tSec).toBeCloseTo(2.5, 2);
        engine.start({ tone: { ...sweep, levelDb: -12, carrierHz: 400 } }, { offsetSec: 5 });
        expect(engine.now).toEqual({ tSec: 5, leftHz: 400, rightHz: 411, beatHz: 11 });
      },
      3.5: (engine) => {
        expect(engine.now.tSec).toBeCloseTo(6, 2);
        engine.update({});
      }
    }
  });
  const levels = [2.2, 3.15, 4.3].map((at) => {
    const window = slice(left, at, at + 0.2);
    return [partial(window, 220), partial(window, 400)];
  });
  await annotate(levels.map(([a, b]) => `${a.toFixed(1)}/${b.toFixed(1)}`).join(' → ') + ' dBFS');
  // Only the old tone, then both at about half gain, then only the new one.
  expect(levels[0][1]).toBeLessThan(levels[0][0] - 50);
  expect(levels[1][0]).toBeCloseTo(levels[0][0] - 6, -1);
  expect(levels[1][1]).toBeGreaterThan(levels[0][0] - 12);
  expect(levels[2][0]).toBeLessThan(levels[2][1] - 50);
  expect(Math.max(maximum(left, true), maximum(right, true))).toBeLessThan(0.02);
});

test('a cancelled stop time stays within the range Firefox accepts', () => {
  // Chromium takes any time, so only this catches a value that would throw in Firefox.
  expect(NEVER).toBeLessThan(2 ** 23);
});

test('tones on one carrier switch without a dropout in either ear, whatever their phase', async ({
  annotate
}) => {
  const slower: EngineParams = { tone: { ...loud, timeline: [{ atSec: 0, beatHz: 6 }] } };
  const cases: Record<string, (at: number) => Record<number, (engine: Engine) => void>> = {
    'another beat': (at) => ({ [at]: (engine) => void engine.start(slower) }),
    'there and back': (at) => ({
      [at]: (engine) => void engine.start(second),
      [at + 0.2]: (engine) => void engine.start({ tone: loud })
    }),
    'pause and begin': (at) => ({
      [at]: (engine) => void engine.stop(),
      [at + 0.3]: (engine) => void engine.start({ tone: loud })
    })
  };
  for (const [name, events] of Object.entries(cases)) {
    let lowest = 0;
    // One render quantum moves a 220 Hz tone by 0.64 cycles, so eight cover every phase.
    for (let quantum = 0; quantum < 8; quantum++) {
      const at = 2.5 + (quantum * 128) / RATE;
      const { left, right } = await render(
        5.5,
        { tone: loud },
        { masterDb: -6, events: events(at) }
      );
      for (const samples of [left, right]) {
        const steady = rms(slice(samples, 2.2, 2.4));
        for (let t = at; t < at + 2.5; t += 0.025) {
          lowest = Math.min(lowest, db(rms(slice(samples, t, t + 0.025)) / steady));
        }
        expect(maximum(samples, true)).toBeLessThan(0.02);
        expect(maximum(samples)).toBeLessThanOrEqual(0.5);
      }
    }
    await annotate(`${name}: never below ${lowest.toFixed(1)} dB`);
    // The fades themselves take up to 2 dB. Two copies out of phase took more than 10.
    expect(lowest).toBeGreaterThan(-3);
  }
});

test('a shared carrier glides to the new beat and the readout follows the sound', async () => {
  const beats: number[] = [];
  const read = (engine: Engine) => void beats.push(engine.now.beatHz!);
  const { left, right } = await render(
    6,
    { tone: loud },
    {
      events: {
        2.5: (engine) => {
          engine.start({ tone: { ...loud, timeline: [{ atSec: 0, beatHz: 6 }] } });
          expect(engine.now.tSec).toBe(0);
        },
        3.25: read,
        4.1: read
      }
    }
  );
  const hz = (s: Samples, from: number) => peak(spectrum(slice(s, from, from + 0.2), RATE)).hz;
  expect(beats[0]).toBeCloseTo(8, 1);
  expect(beats[1]).toBe(6);
  expect(hz(right, 3.15) - hz(left, 3.15)).toBeCloseTo(beats[0], 0);
  expect(hz(right, 4.2) - hz(left, 4.2)).toBeCloseTo(6, 1);
});

test('muting reaches digital silence and unmuting returns to the same level', async ({
  annotate
}) => {
  const { left, right } = await render(5, first, {
    masterDb: -6,
    events: {
      2.5: (engine) => engine.setMasterDb(-Infinity),
      // Switching while muted must stay silent as well.
      3: (engine) => void engine.start(first),
      3.2: (engine) => engine.setMasterDb(-6),
      3.22: (engine) => engine.setMasterDb(-Infinity),
      3.24: (engine) => engine.setMasterDb(-6)
    }
  });
  for (const samples of [left, right]) {
    const step = maximum(samples, true);
    await annotate(`Maximum adjacent step ${step.toFixed(4)}`);
    expect(step).toBeLessThan(0.02);
    expect(maximum(slice(samples, 2.6, 3.2))).toBe(0);
    expect(rms(slice(samples, 4.9, 5))).toBeGreaterThan(0.05);
  }
});

test(
  'refilling every second changes nothing across switches, fades and a revived stop',
  unsteady,
  async () => {
    const actions: Record<number, (engine: Engine) => void> = {
      2.5: (engine) => void engine.start(second),
      4.5: (engine) => void engine.stop({ fadeOutSec: 20 }),
      7.5: (engine) => void engine.start(first),
      10.5: (engine) => void engine.stop()
    };
    const refills = Object.fromEntries(
      Array.from({ length: 11 }, (_, i) => [
        i + 1,
        (engine: Engine) => expect(engine.update({}).warnings).toEqual([])
      ])
    );
    const plain = await render(13, first, { events: actions });
    const refilled = await render(13, first, { events: { ...actions, ...refills } });
    for (const channel of ['left', 'right'] as const) {
      // The mixer adds its inputs in no fixed order, which alone moves samples by about 1e-9.
      const same = refilled[channel].every((x, i) => Math.abs(x - plain[channel][i]) < 1e-7);
      expect(same).toBe(true);
    }
  }
);

test('a stop cancelled in a live context never suspends it', async ({ skip }) => {
  const ctx = await live();
  if (!ctx) return skip('no running audio clock');
  let suspensions = 0;
  ctx.addEventListener('statechange', () => {
    if (ctx.state !== 'running') suspensions++;
  });
  const engine = createEngine(ctx);
  engine.output.connect(ctx.destination);
  engine.start(first);
  await wait(200);
  const cancelled = engine.stop();
  await wait(300);
  expect(engine.start(second).warnings).toEqual([]);
  // Resolves right away, while the old layers are still fading.
  const at = ctx.currentTime;
  await cancelled;
  expect(ctx.currentTime - at).toBeLessThan(0.2);
  await wait(2000);
  expect(ctx.state).toBe('running');
  expect(suspensions).toBe(0);
  expect(engine.now.tSec).toBeGreaterThan(1.5);
  // The next stop is a real one.
  await engine.stop();
  expect(ctx.state).toBe('suspended');
  expect(engine.now).toEqual({ tSec: 0, leftHz: null, rightHz: null, beatHz: null });
  engine.dispose();
  await ctx.close();
});
