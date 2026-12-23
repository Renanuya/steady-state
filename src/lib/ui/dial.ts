import type { Session } from '$content/sessions';

/** Hz at both ends of the printed scale. */
export const SCALE = [4, 16] as const;
/** Where the scale starts and ends, in percent of the dial. Noise has no frequency, so it sits beside it. */
export const SCALE_AT = [4, 62] as const;
export const NOISE_AT = { white: 91, pink: 83, brown: 75 } as const;

export function scalePosition(hz: number) {
  const [low, high] = SCALE;
  const [start, end] = SCALE_AT;
  return start + ((hz - low) / (high - low)) * (end - start);
}

/** Position on the dial in percent. */
export function position({ tone, noise }: Session) {
  return tone ? scalePosition(tone.timeline[0].beatHz) : NOISE_AT[noise!.type];
}

export function nearest(sessions: readonly Session[], percent: number) {
  const distance = (session: Session) => Math.abs(position(session) - percent);
  return sessions.reduce((best, session) => (distance(session) < distance(best) ? session : best));
}
