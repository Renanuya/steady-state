import type { Session } from '$content/sessions';
import type { EngineParams } from '$lib/audio';

/** Added noise at or below this level is off. */
export const MIX_OFF = -48;

export interface Levels {
  tone: number;
  noise: number;
  mix: number;
}

/** Numbers come from the catalog. Listeners only change levels and optional added noise. */
export function sessionParams({ tone, noise }: Session, levels: Levels): EngineParams {
  const params: EngineParams = {};
  if (tone) params.tone = { ...tone, levelDb: levels.tone };
  if (noise) params.noise = { type: noise.type, levelDb: levels.noise };
  else if (levels.mix > MIX_OFF) params.noise = { type: 'brown', levelDb: levels.mix };
  return params;
}
