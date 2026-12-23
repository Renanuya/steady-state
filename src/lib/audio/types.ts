export interface BeatPoint {
  atSec: number;
  beatHz: number;
}

export interface Tone {
  mode: 'binaural' | 'isochronic' | 'monaural';
  carrierHz: number;
  timeline: BeatPoint[];
  levelDb: number;
}

export interface Noise {
  type: 'white' | 'pink' | 'brown';
  levelDb: number;
}

export interface EngineParams {
  tone?: Tone;
  noise?: Noise;
}

export interface Readout {
  tSec: number;
  leftHz: number | null;
  rightHz: number | null;
  beatHz: number | null;
}

export interface Result {
  /** Parameter paths for the caller to translate, never display copy. */
  warnings: string[];
}

export interface Engine {
  readonly output: AudioNode;
  readonly now: Readout;
  /**
   * While playing, crossfades to the new layers and restarts the clock at offsetSec. A layer that
   * both have in common keeps sounding: a tone on the same carrier glides to its new beat instead.
   * During a stop() it also turns the fade-out around: that stop() resolves at once and no longer
   * suspends the context.
   */
  start(params: EngineParams, opts?: { fadeInSec?: number; offsetSec?: number }): Result;
  /** Omit a layer to keep it, pass undefined to fade it out. An empty update refills the look-ahead. */
  update(params: Partial<EngineParams>): Result;
  setMasterDb(db: number): void;
  /** Also settles when the context is suspended, interrupted or closed before the fade ends. */
  stop(opts?: { fadeOutSec?: number }): Promise<void>;
  dispose(): void;
}
