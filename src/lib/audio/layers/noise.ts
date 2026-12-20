import { RAMP } from '../levels';
import type { Noise } from '../types';

export const LOOP_SEC = 20;
const TARGET_RMS = 1 / 8;

function generator(type: Noise['type'], sampleRate: number) {
  let seed = 0x9e3779b9;
  function white() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed / 0x80000000;
  }

  if (type === 'white') return white;
  if (type === 'brown') {
    const leak = Math.exp((-2 * Math.PI * 5) / sampleRate);
    let last = 0;
    return () => (last = leak * last + white());
  }

  // Voss–McCartney: update one octave per sample, plus a full-rate white component.
  const rows = new Float64Array(16);
  let index = 0;
  let sum = 0;
  return () => {
    index = (index + 1) & 0xffff;
    if (index) {
      const row = 31 - Math.clz32(index & -index);
      sum -= rows[row];
      rows[row] = white();
      sum += rows[row];
    }
    return sum + white();
  };
}

export function noiseSamples(type: Noise['type'], sampleRate: number) {
  const samples = new Float32Array(LOOP_SEC * sampleRate);
  const next = generator(type, sampleRate);
  for (let i = 0; i < samples.length; i++) samples[i] = next();

  // Continue past the end and blend that continuation into the head. The first
  // sample of the loop is then the natural successor of the last sample.
  const overlap = Math.round(sampleRate * RAMP);
  for (let i = 0; i < overlap; i++) {
    const angle = (Math.PI / 2) * (i / (overlap - 1));
    samples[i] = Math.cos(angle) * next() + Math.sin(angle) * samples[i];
  }

  let sum = 0;
  let power = 0;
  for (const sample of samples) {
    sum += sample;
    power += sample * sample;
  }
  const mean = sum / samples.length;
  const scale = TARGET_RMS / Math.sqrt(power / samples.length - mean ** 2);
  for (let i = 0; i < samples.length; i++) samples[i] = (samples[i] - mean) * scale;
  return samples;
}

export function noiseBuffer(ctx: BaseAudioContext, type: Noise['type']) {
  const buffer = ctx.createBuffer(1, LOOP_SEC * ctx.sampleRate, ctx.sampleRate);
  buffer.copyToChannel(noiseSamples(type, ctx.sampleRate), 0);
  return buffer;
}

export function noise(ctx: BaseAudioContext, buffer: AudioBuffer) {
  const output = ctx.createBufferSource();
  output.buffer = buffer;
  output.loop = true;
  return { output, sources: [output] };
}
