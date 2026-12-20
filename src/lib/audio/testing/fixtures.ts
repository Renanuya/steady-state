import type { Tone } from '../types';

// AUDIO §6 verification signals only. No sessions are defined here.
export function tone(mode: Tone['mode'] = 'binaural', beatHz = 10): Tone {
  return { mode, carrierHz: 220, timeline: [{ atSec: 0, beatHz }], levelDb: -24 };
}

export const sweep = {
  ...tone(),
  timeline: [
    { atSec: 0, beatHz: 8 },
    { atSec: 10, beatHz: 14 }
  ]
};
