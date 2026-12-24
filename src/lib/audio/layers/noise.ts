import { RAMP } from '../levels';
import type { Noise } from '../types';

export const LOOP_SEC = 20;
// Loud enough to hear at the default levels. T7 measures the peak with every layer at its ceiling.
export const TARGET_RMS = 1 / 2;
// Brown noise is flat below this. Power under 20 Hz is inaudible and only uses up headroom.
const BROWN_CORNER_HZ = 20;

/**
 * One flat loop, because this runs on the main thread when a session starts. State captured by a
 * closure would cost an allocation per sample and take about ten times as long.
 */
function synthesise(type: Noise['type'], sampleRate: number, length: number) {
  const samples = new Float32Array(length);
  const leak = Math.exp((-2 * Math.PI * BROWN_CORNER_HZ) / sampleRate);
  const rows = new Float64Array(16);
  let seed = 0x9e3779b9 | 0;
  let sum = 0;
  for (let i = 0; i < length; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    let value = seed / 0x80000000;
    if (type === 'brown') {
      sum = leak * sum + value;
      value = sum;
    } else if (type === 'pink') {
      // Voss–McCartney: update one octave per sample, plus a full-rate white component.
      const index = (i + 1) & 0xffff;
      if (index) {
        const row = 31 - Math.clz32(index & -index);
        sum -= rows[row];
        rows[row] = value;
        sum += value;
        seed ^= seed << 13;
        seed ^= seed >>> 17;
        seed ^= seed << 5;
        value = seed / 0x80000000;
      }
      value += sum;
    }
    samples[i] = value;
  }
  return samples;
}

export function noiseSamples(type: Noise['type'], sampleRate: number) {
  const length = Math.floor(LOOP_SEC * sampleRate);
  const overlap = Math.round(sampleRate * RAMP);
  const stream = synthesise(type, sampleRate, length + overlap);
  const samples = stream.subarray(0, length);

  // Continue past the end and blend that continuation into the head. The first
  // sample of the loop is then the natural successor of the last sample.
  for (let i = 0; i < overlap; i++) {
    const angle = (Math.PI / 2) * (i / (overlap - 1));
    samples[i] = Math.cos(angle) * stream[length + i] + Math.sin(angle) * samples[i];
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
  const samples = noiseSamples(type, ctx.sampleRate);
  const buffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
  buffer.copyToChannel(samples, 0);
  return buffer;
}

export function noise(ctx: BaseAudioContext, buffer: AudioBuffer) {
  const output = ctx.createBufferSource();
  output.buffer = buffer;
  output.loop = true;
  return { output, sources: [output] };
}
