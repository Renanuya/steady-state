import type { MessageKey } from '$lib/i18n';

export interface Session {
  number: number;
  slug: string;
  band: 'alpha' | 'theta' | 'beta' | 'gamma' | 'noise';
  titleKey: Extract<MessageKey, `title.${string}`>;
  modeKey: Extract<MessageKey, `mode.${string}`>;
}

export const sessions = [
  {
    number: 1,
    slug: 'alpha-10',
    band: 'alpha',
    titleKey: 'title.alpha10',
    modeKey: 'mode.binaural'
  },
  {
    number: 2,
    slug: 'alpha-10-speakers',
    band: 'alpha',
    titleKey: 'title.alpha10',
    modeKey: 'mode.speakers'
  },
  { number: 3, slug: 'theta-6', band: 'theta', titleKey: 'title.theta6', modeKey: 'mode.binaural' },
  { number: 4, slug: 'beta-14', band: 'beta', titleKey: 'title.beta14', modeKey: 'mode.binaural' },
  {
    number: 5,
    slug: 'gamma-40',
    band: 'gamma',
    titleKey: 'title.gamma40',
    modeKey: 'mode.isochronic'
  },
  {
    number: 6,
    slug: 'brown-noise',
    band: 'noise',
    titleKey: 'title.brownNoise',
    modeKey: 'mode.masking'
  }
] as const satisfies readonly Session[];
