import { CROSSFADE, dbToGain } from '../levels';
import { ramp } from '../safety';

interface Signal {
  sources: AudioScheduledSourceNode[];
  output: AudioNode;
}

export function connectLayer(
  mix: GainNode,
  signal: Signal,
  levelDb: number,
  start: number,
  fadeSec: number
) {
  // A level edit must never cancel the fade of a layer being brought in.
  const level = mix.context.createGain();
  const fader = mix.context.createGain();
  signal.output.connect(level).connect(fader).connect(mix);
  level.gain.value = dbToGain(levelDb);
  if (fadeSec) {
    // An immediate second swap can read .value before the first render quantum.
    // The intrinsic gain must already be silent when that happens.
    fader.gain.value = 0;
    fader.gain.setValueAtTime(0, start);
    fader.gain.linearRampToValueAtTime(1, start + fadeSec);
  }

  const done = new Promise<void>((resolve) => {
    signal.sources[0].onended = () => {
      for (const source of signal.sources) source.disconnect();
      signal.output.disconnect();
      level.disconnect();
      fader.disconnect();
      resolve();
    };
  });
  for (const source of signal.sources) source.start(start);

  function stop(at: number) {
    for (const source of signal.sources) source.stop(at);
  }

  return {
    done,
    stop,
    retire(at: number) {
      ramp(fader.gain, 0, at, CROSSFADE);
      stop(at + CROSSFADE);
    },
    setLevel(db: number, at: number) {
      if (levelDb !== db) ramp(level.gain, dbToGain(db), at);
      levelDb = db;
    }
  };
}
