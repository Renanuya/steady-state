import { expect, test } from 'vitest';
import { peak, spectrum } from './testing/fft';
import { sweep, tone } from './testing/fixtures';
import { RATE, db, envelope, render, slice } from './testing/render';
import type { Engine } from './types';

test('T1 · binaural channel isolation and sine purity', async ({ annotate }) => {
  const { left, right } = await render(4, { tone: tone() });
  for (const [samples, expected] of [
    [left, 220],
    [right, 230]
  ] as const) {
    const fft = spectrum(slice(samples, 2.1));
    const fundamental = peak(fft);
    expect(Math.abs(fundamental.hz - expected)).toBeLessThanOrEqual(0.25);
    let harmonic = 0;
    for (let hz = expected * 2; hz < RATE / 2; hz += expected) {
      const { magnitude, binHz } = fft;
      for (let i = Math.floor((hz - 1) / binHz); i <= Math.ceil((hz + 1) / binHz); i++) {
        harmonic = Math.max(harmonic, magnitude[i]);
      }
    }
    const rejection = db(harmonic / fundamental.amplitude);
    await annotate(
      `${fundamental.hz.toFixed(3)} Hz, strongest harmonic ${rejection.toFixed(1)} dBc`
    );
    expect(rejection).toBeLessThanOrEqual(-40);
  }
});

test('T2 · 8 → 14 Hz linear sweep over ten seconds', async ({ annotate }) => {
  const events: Record<number, (engine: Engine) => void> = {};
  for (let i = 1; i <= 10; i++) {
    events[i] = (engine) => {
      const { tSec, beatHz } = engine.now;
      expect(beatHz).toBeCloseTo(8 + 0.6 * Math.min(tSec, 10), 5);
      engine.update({});
    };
  }
  const { left, right } = await render(11, { tone: sweep }, { events });
  for (const time of [0, 5, 10]) {
    // At the silent start only a forward window exists. Elsewhere centre it on t.
    const from = Math.max(0, time - 0.25);
    const frequency = (s: Float32Array) => peak(spectrum(slice(s, from, from + 0.5), RATE)).hz;
    const beat = frequency(right) - frequency(left);
    await annotate(`t=${time}s, Δ ${beat.toFixed(3)} Hz`);
    expect(Math.abs(beat - (8 + 0.6 * time))).toBeLessThanOrEqual(0.3);
  }
});

for (const [id, mode] of [
  ['T3', 'isochronic'],
  ['T4', 'monaural']
] as const) {
  test(`${id} · ${mode} stereo identity and 10 Hz envelope`, async ({ annotate }) => {
    const { left, right } = await render(4, { tone: tone(mode) });
    expect(left.every((sample, i) => sample === right[i])).toBe(true);
    const steady = slice(left, 2.1);
    const modulation = peak(spectrum(envelope(steady))).hz;
    await annotate(`Envelope ${modulation.toFixed(3)} Hz`);
    expect(Math.abs(modulation - 10)).toBeLessThanOrEqual(0.3);

    if (mode === 'monaural') {
      const fft = spectrum(steady);
      const a = peak(fft, 200, 225);
      const b = peak(fft, 225, 250);
      await annotate(`Partials ${a.hz.toFixed(3)} / ${b.hz.toFixed(3)} Hz`);
      expect(Math.abs(a.hz - 220)).toBeLessThanOrEqual(0.25);
      expect(Math.abs(b.hz - 230)).toBeLessThanOrEqual(0.25);
      expect(Math.abs(db(a.amplitude / b.amplitude))).toBeLessThan(1);
    }
  });
}
