import { LOOK_AHEAD, RAMP } from '../levels';
import { beatAt, samePitch } from '../protocol';
import type { Tone } from '../types';
import { binaural } from './binaural';
import { isochronic } from './isochronic';
import { monaural } from './monaural';

const oscillators = { binaural, isochronic, monaural };

interface Pitch {
  carrierHz: number;
  beatHz: number;
}

export function toneLayer(ctx: BaseAudioContext, initial: Tone, origin: number, start: number) {
  const signal = oscillators[initial.mode](ctx);
  const carrier = signal.carrier.frequency;
  const secondary = signal.secondary.frequency;
  const gated = initial.mode === 'isochronic';
  let tone = initial;
  let through = start;
  let transition: { from: Pitch; start: number } | undefined;

  function target(at: number): Pitch {
    return { carrierHz: tone.carrierHz, beatHz: beatAt(tone.timeline, at - origin) };
  }

  function scheduled(at: number): Pitch {
    // If a background tab missed a refill, the oscillators hold the last endpoint.
    const time = Math.min(at, through);
    if (!transition || time >= transition.start + RAMP) return target(time);
    const { from, start } = transition;
    const to = target(start + RAMP);
    const fraction = (time - start) / RAMP;
    return {
      carrierHz: from.carrierHz + fraction * (to.carrierHz - from.carrierHz),
      beatHz: from.beatHz + fraction * (to.beatHz - from.beatHz)
    };
  }

  function write(at: number, { carrierHz, beatHz }: Pitch, anchor = false) {
    const other = gated ? beatHz : carrierHz + beatHz;
    if (anchor) {
      carrier.cancelScheduledValues(at).setValueAtTime(carrierHz, at);
      secondary.cancelScheduledValues(at).setValueAtTime(other, at);
    } else {
      carrier.linearRampToValueAtTime(carrierHz, at);
      secondary.linearRampToValueAtTime(other, at);
    }
  }

  function schedule(at: number, next = tone) {
    const last = origin + tone.timeline[tone.timeline.length - 1].atSec;
    if ((at > through && through < last) || (next !== tone && !samePitch(tone, next))) {
      const from = scheduled(at);
      write(at, from, true);
      tone = next;
      transition = { from, start: at };
      through = at + RAMP;
      write(through, target(through));
    }

    const end = at + LOOK_AHEAD;
    for (const point of tone.timeline) {
      const time = origin + point.atSec;
      if (time > end) break;
      if (time > through) write(time, target(time));
    }
    if (end > through && end < origin + tone.timeline[tone.timeline.length - 1].atSec) {
      write(end, target(end));
    }
    through = end;
  }

  function read(at: number) {
    const { carrierHz, beatHz } = scheduled(at);
    return { leftHz: carrierHz, rightHz: gated ? carrierHz : carrierHz + beatHz, beatHz };
  }

  write(start, target(start), true);
  schedule(start);
  return { ...signal, schedule, read };
}
