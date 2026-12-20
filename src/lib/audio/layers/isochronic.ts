import { MIN_EDGE } from '../levels';
import { BEAT_MAX } from '../protocol';
import { sinePair } from './binaural';

function pulse(ctx: BaseAudioContext) {
  // Convolve a half-duty square with a half-cosine kernel. Its integral is
  // a raised-cosine edge, at least 5 ms wide even at the fastest allowed beat.
  const width = MIN_EDGE * BEAT_MAX.isochronic;
  const sine = new Float32Array(64);
  for (let k = 1; k < sine.length; k += 2) {
    const kernel = Math.cos(Math.PI * k * width) / (1 - (2 * k * width) ** 2);
    sine[k] = (2 / (Math.PI * k)) * kernel;
  }
  return ctx.createPeriodicWave(new Float32Array(sine.length), sine, {
    disableNormalization: true
  });
}

export function isochronic(ctx: BaseAudioContext) {
  const pair = sinePair(ctx);
  const output = ctx.createGain();
  output.gain.value = 0.5; // DC component of the 0…1 gate
  pair.secondary.setPeriodicWave(pulse(ctx));
  pair.secondary.connect(output.gain);
  pair.carrier.connect(output);
  return { ...pair, output };
}
