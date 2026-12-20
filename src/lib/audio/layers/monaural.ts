import { sinePair } from './binaural';

export function monaural(ctx: BaseAudioContext) {
  const pair = sinePair(ctx);
  // The stereo bus duplicates this mono sum. Keep coincident peaks at unity.
  const output = ctx.createGain();
  output.gain.value = 0.5;
  pair.carrier.connect(output);
  pair.secondary.connect(output);
  return { ...pair, output };
}
