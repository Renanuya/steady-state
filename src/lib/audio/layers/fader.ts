import { CROSSFADE, dbToGain } from '../levels';
import { ramp } from '../safety';

/**
 * A source's stop time can be moved but not cancelled. Three months on the audio clock is late
 * enough, and close to the latest time Firefox accepts: it throws from 2 ** 23 seconds on.
 */
export const NEVER = 8e6;
/** The audio thread runs ahead of the clock we read, so it may already have rendered this much. */
const TOO_LATE = 0.25;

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

  let ends = NEVER;
  function stop(at: number) {
    ends = at;
    for (const source of signal.sources) source.stop(at);
  }

  return {
    done,
    stop,
    retire(at: number) {
      ramp(fader.gain, 0, at, CROSSFADE);
      stop(at + CROSSFADE);
    },
    /** Brings a layer back from wherever its fade is. Returns false when it is about to end. */
    revive(at: number, fadeSec: number) {
      if (ends - at < TOO_LATE) return false;
      if (ends < NEVER) stop(NEVER);
      ramp(fader.gain, 1, at, fadeSec);
      return true;
    },
    setLevel(db: number, at: number) {
      if (levelDb !== db) ramp(level.gain, dbToGain(db), at);
      levelDb = db;
    }
  };
}
