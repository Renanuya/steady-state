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
  start(params: EngineParams, opts?: { fadeInSec?: number; offsetSec?: number }): Result;
  /** Omit a layer to keep it, pass undefined to fade it out. An empty update refills the look-ahead. */
  update(params: Partial<EngineParams>): Result;
  setMasterDb(db: number): void;
  stop(opts?: { fadeOutSec?: number }): Promise<void>;
  dispose(): void;
}
