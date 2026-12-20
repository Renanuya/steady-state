export function sinePair(ctx: BaseAudioContext) {
  const carrier = ctx.createOscillator();
  const secondary = ctx.createOscillator();
  return { carrier, secondary, sources: [carrier, secondary] };
}

export function binaural(ctx: BaseAudioContext) {
  const pair = sinePair(ctx);
  const output = ctx.createChannelMerger(2);
  pair.carrier.connect(output, 0, 0);
  pair.secondary.connect(output, 0, 1);
  return { ...pair, output };
}
