import { NOISE_DEFAULT } from '../lib/audio/levels.ts';
import type { Session } from './schema';

export type { Session } from './schema';

// See docs/PROTOCOLS.md for the methods and deviations behind each entry.
export const sessions: readonly Session[] = [
  {
    number: 1,
    slug: 'alpha-10',
    band: 'alpha',
    titleKey: 'title.alpha10',
    pitchKey: 'pitch.alpha10',
    whenKey: 'when.alpha10',
    soundKey: 'sound.alpha10',
    modeKey: 'mode.binaural',
    tone: { mode: 'binaural', carrierHz: 250, timeline: [{ atSec: 0, beatHz: 10 }] },
    durationSec: null,
    verdict: 'ship-adapted',
    provenance: { refs: ['kim-2023'], adaptedFrom: 'adaptation.alpha10' },
    evidence: {
      grade: 'C',
      summaryKey: 'summary.alpha10',
      refs: ['kim-2023', 'garcia-argibay-2019', 'ingendoh-2023']
    },
    needs: { headphones: true }
  },
  {
    number: 2,
    slug: 'theta-6',
    band: 'theta',
    titleKey: 'title.theta6',
    pitchKey: 'pitch.theta6',
    whenKey: 'when.theta6',
    soundKey: 'sound.theta6',
    modeKey: 'mode.binaural',
    tone: { mode: 'binaural', carrierHz: 250, timeline: [{ atSec: 0, beatHz: 6 }] },
    durationSec: null,
    verdict: 'ship-adapted',
    provenance: { refs: ['jirakittayakorn-2017'], adaptedFrom: 'adaptation.theta6' },
    evidence: {
      grade: 'C',
      summaryKey: 'summary.theta6',
      refs: ['jirakittayakorn-2017', 'garcia-argibay-2019', 'ingendoh-2023']
    },
    needs: { headphones: true }
  },
  {
    number: 3,
    slug: 'beta-14',
    band: 'beta',
    titleKey: 'title.beta14',
    pitchKey: 'pitch.beta14',
    whenKey: 'when.beta14',
    soundKey: 'sound.beta14',
    modeKey: 'mode.binaural',
    tone: { mode: 'binaural', carrierHz: 400, timeline: [{ atSec: 0, beatHz: 14 }] },
    durationSec: null,
    verdict: 'ship-adapted',
    provenance: { refs: ['mujib-2021'], adaptedFrom: 'adaptation.beta14' },
    evidence: {
      grade: 'C',
      summaryKey: 'summary.beta14',
      refs: ['mujib-2021', 'garcia-argibay-2019', 'ingendoh-2023']
    },
    needs: { headphones: true }
  },
  {
    number: 4,
    slug: 'brown-noise',
    band: 'noise',
    titleKey: 'title.brownNoise',
    pitchKey: 'pitch.brownNoise',
    whenKey: 'when.brownNoise',
    soundKey: 'sound.brownNoise',
    modeKey: 'mode.masking',
    noise: { type: 'brown', levelDb: NOISE_DEFAULT },
    durationSec: null,
    verdict: 'ship-adapted',
    provenance: { refs: ['de-francesco-2025'], adaptedFrom: 'adaptation.brownNoise' },
    evidence: {
      grade: 'C',
      summaryKey: 'summary.brownNoise',
      refs: ['de-francesco-2025', 'nigg-2024']
    },
    needs: { headphones: false }
  },
  {
    number: 5,
    slug: 'white-noise',
    band: 'noise',
    titleKey: 'title.whiteNoise',
    pitchKey: 'pitch.whiteNoise',
    whenKey: 'when.whiteNoise',
    soundKey: 'sound.whiteNoise',
    modeKey: 'mode.masking',
    noise: { type: 'white', levelDb: NOISE_DEFAULT },
    durationSec: null,
    verdict: 'ship-adapted',
    provenance: { refs: ['egeland-2023', 'helps-2014'], adaptedFrom: 'adaptation.whiteNoise' },
    evidence: {
      grade: 'B',
      summaryKey: 'summary.whiteNoise',
      refs: ['egeland-2023', 'helps-2014', 'nigg-2024']
    },
    needs: { headphones: false }
  }
];
