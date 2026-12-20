import { NOISE_DEFAULT, NOISE_MAX, RAMP, TONE_DEFAULT, TONE_MAX } from './levels';
import type { BeatPoint, EngineParams, Result, Tone } from './types';

export const CARRIER_MIN = 100;
export const CARRIER_MAX = 500;
export const CARRIER_DEFAULT = 220;
export const BEAT_MIN = 0.5;
export const BEAT_MAX = { binaural: 30, monaural: 45, isochronic: 45 } as const;

export function beatAt(timeline: BeatPoint[], tSec: number): number {
  if (!timeline.length) return 0;
  const next = timeline.findIndex((point) => point.atSec > tSec);
  if (next === -1) return timeline[timeline.length - 1].beatHz;
  if (next === 0) return timeline[0].beatHz;
  const a = timeline[next - 1];
  const b = timeline[next];
  return a.beatHz + (b.beatHz - a.beatHz) * ((tSec - a.atSec) / (b.atSec - a.atSec));
}

export function clampParams(input: EngineParams): Result & { params: EngineParams } {
  const warnings: string[] = [];
  const params: EngineParams = {};

  function limit(path: string, value: number, min: number, max: number, fallback: number) {
    const safe =
      value == null || Number.isNaN(value) ? fallback : Math.min(max, Math.max(min, value));
    if (safe !== value) warnings.push(path);
    return safe;
  }

  const { tone, noise } = input;
  if (tone) {
    const timeline = tone.timeline.map(({ atSec, beatHz }, i) => ({
      atSec: limit(`tone.timeline[${i}].atSec`, atSec, 0, Number.MAX_SAFE_INTEGER, 0),
      beatHz: limit(`tone.timeline[${i}].beatHz`, beatHz, BEAT_MIN, BEAT_MAX[tone.mode], BEAT_MIN)
    }));
    // Keep the caller's protocol immutable. Give even a zero-length change a full ramp.
    if (timeline.some((point, i) => i > 0 && point.atSec < timeline[i - 1].atSec)) {
      timeline.sort((a, b) => a.atSec - b.atSec);
      warnings.push('tone.timeline');
    }
    for (let i = 1; i < timeline.length; i++) {
      const earliest = timeline[i - 1].atSec + RAMP;
      if (timeline[i].atSec < earliest) {
        timeline[i].atSec = earliest;
        warnings.push(`tone.timeline[${i}].atSec`);
      }
    }

    if (timeline.length) {
      params.tone = {
        mode: tone.mode,
        timeline,
        carrierHz: limit(
          'tone.carrierHz',
          tone.carrierHz,
          CARRIER_MIN,
          CARRIER_MAX,
          CARRIER_DEFAULT
        ),
        levelDb: limit('tone.levelDb', tone.levelDb, -Infinity, TONE_MAX, TONE_DEFAULT)
      };
    } else {
      warnings.push('tone.timeline');
    }
  }

  if (noise) {
    params.noise = {
      type: noise.type,
      levelDb: limit('noise.levelDb', noise.levelDb, -Infinity, NOISE_MAX, NOISE_DEFAULT)
    };
  }
  return { params, warnings };
}

export function samePitch(a: Tone, b: Tone) {
  return (
    a.carrierHz === b.carrierHz &&
    a.timeline.length === b.timeline.length &&
    a.timeline.every(
      ({ atSec, beatHz }, i) => atSec === b.timeline[i].atSec && beatHz === b.timeline[i].beatHz
    )
  );
}
