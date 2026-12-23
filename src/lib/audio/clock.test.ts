import { expect, test } from 'vitest';
import { createEngine } from './index';
import { tone } from './testing/fixtures';
import { live, wait } from './testing/live';
import { db, rms } from './testing/render';
import type { EngineParams } from './types';

const params: EngineParams = { tone: { ...tone(), levelDb: -12 } };

function settles(promise: Promise<void>) {
  return Promise.race([promise.then(() => true), wait(1000).then(() => false)]);
}

function connect(ctx: AudioContext) {
  const engine = createEngine(ctx);
  engine.output.connect(ctx.destination);
  engine.setMasterDb(-6);
  // One ear only. An analyser mixes both to mono, where the two tones would beat.
  const splitter = ctx.createChannelSplitter(2);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  engine.output.connect(splitter).connect(analyser, 0);
  const frame = new Float32Array(analyser.fftSize);
  return {
    engine,
    /** The left channel over the last 46 ms or so, in dBFS. */
    level() {
      analyser.getFloatTimeDomainData(frame);
      return db(rms(frame));
    }
  };
}

test('stop settles in a context that is not running, and start works again', async () => {
  const ctx = new AudioContext();
  void ctx.suspend().catch(() => {});
  await wait(50);
  expect(ctx.state).not.toBe('running');
  const { engine } = connect(ctx);
  for (let i = 0; i < 2; i++) {
    expect(engine.start(params).warnings).toEqual([]);
    expect(await settles(engine.stop({ fadeOutSec: 20 }))).toBe(true);
    expect(engine.now).toEqual({ tSec: 0, leftHz: null, rightHz: null, beatHz: null });
  }
  engine.dispose();
  void ctx.close();
});

test('a suspension or a closed context completes the stop it interrupts', async ({ skip }) => {
  const ctx = await live();
  if (!ctx) return skip('no running audio clock');
  const { engine, level } = connect(ctx);
  engine.start(params);
  await wait(300);
  const interrupted = engine.stop();
  await wait(200);
  await ctx.suspend();
  expect(await settles(interrupted)).toBe(true);
  expect(ctx.state).toBe('suspended');

  await ctx.resume();
  expect(engine.start(params).warnings).toEqual([]);
  await wait(2500);
  expect(level()).toBeGreaterThan(-25);

  const closed = engine.stop();
  await ctx.close();
  expect(await settles(closed)).toBe(true);
});

test('sound rises from silence after the system suspended and resumed it', async ({
  annotate,
  skip
}) => {
  const ctx = await live();
  if (!ctx) return skip('no running audio clock');
  const { engine, level } = connect(ctx);
  engine.start(params);
  await wait(2500);
  const steady = level();
  await ctx.suspend();
  await wait(100);
  await ctx.resume();
  await wait(150);
  const back = level();
  await wait(2500);
  await annotate(
    `${steady.toFixed(1)} dBFS, ${back.toFixed(1)} just after, ${level().toFixed(1)} later`
  );
  expect(back).toBeLessThan(steady - 30);
  expect(level()).toBeCloseTo(steady, 0);
  await engine.stop();
  engine.dispose();
  await ctx.close();
});
