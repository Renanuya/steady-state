import { CROSSFADE, FADE_IN, FADE_OUT } from './levels';
import { connectLayer } from './layers/fader';
import { noise, noiseBuffer } from './layers/noise';
import { toneLayer } from './layers/tone';
import { clampParams } from './protocol';
import { safetyChain } from './safety';
import type { Engine, EngineParams, Noise, Tone } from './types';

type Layer = ReturnType<typeof connectLayer>;
type ToneLayer = { signal: ReturnType<typeof toneLayer>; layer: Layer };
type NoiseLayer = { type: Noise['type']; layer: Layer };

export function createEngine(ctx: BaseAudioContext): Engine {
  const live = ctx instanceof AudioContext ? ctx : undefined;
  const chain = safetyChain(ctx);
  const buffers = new Map<Noise['type'], AudioBuffer>();
  // Everything that still sounds, including layers on their way out.
  const tones = new Set<ToneLayer>();
  const noises = new Set<NoiseLayer>();
  let tone: ToneLayer | undefined;
  let background: NoiseLayer | undefined;
  let origin = 0;
  let playing = false;
  let stopping: { finished: Promise<void>; finish: () => void } | undefined;
  let disposed = false;

  function track<T extends { layer: Layer }>(sounding: Set<T>, item: T) {
    sounding.add(item);
    item.layer.done.then(() => sounding.delete(item));
    return item;
  }

  // Two copies of one tone cancel each other out whenever their phases disagree. So a layer
  // that still sounds is brought back, and only a new one gets its own nodes.
  function bringInTone(next: Tone, at: number, fadeSec: number) {
    for (const item of tones) {
      if (item.signal.matches(next) && item.layer.revive(at, fadeSec)) {
        item.signal.schedule(at, next, origin, CROSSFADE);
        item.layer.setLevel(next.levelDb, at);
        return item;
      }
    }
    const signal = toneLayer(ctx, next, origin, at);
    const layer = connectLayer(chain.mix, signal, next.levelDb, at, fadeSec);
    return track(tones, { signal, layer });
  }

  function bringInNoise({ type, levelDb }: Noise, at: number, fadeSec: number) {
    for (const item of noises) {
      if (item.type === type && item.layer.revive(at, fadeSec)) {
        item.layer.setLevel(levelDb, at);
        return item;
      }
    }
    const signal = noise(ctx, buffers.get(type)!);
    return track(noises, { type, layer: connectLayer(chain.mix, signal, levelDb, at, fadeSec) });
  }

  function apply(input: EngineParams, start?: { fadeInSec?: number; offsetSec?: number }) {
    const { params, warnings } = clampParams(input);
    if (disposed || (!playing && !start)) {
      return { warnings: [...warnings, 'state'] };
    }
    if (stopping && !start) {
      tone?.signal.schedule(ctx.currentTime);
      return { warnings };
    }

    // Prepare buffers before sampling the clock so all nodes share one start time.
    const type = params.noise?.type;
    if (type && !buffers.has(type)) buffers.set(type, noiseBuffer(ctx, type));

    const at = ctx.currentTime;
    let fadeSec = CROSSFADE;
    if (start) {
      const { offsetSec = 0, fadeInSec = FADE_IN } = start;
      const offset = Number.isFinite(offsetSec) ? Math.max(0, offsetSec) : 0;
      const fade = Number.isFinite(fadeInSec) ? Math.max(FADE_IN, fadeInSec) : FADE_IN;
      if (offset !== offsetSec) warnings.push('offsetSec');
      if (fade !== fadeInSec) warnings.push('fadeInSec');
      origin = at - offset;
      if (!playing) {
        chain.fadeIn(at, fade);
        fadeSec = 0;
      } else {
        if (stopping) chain.revive(at, fade);
        fadeSec = fade;
      }
      // This start replaces a stop() in flight, which then must not suspend the context.
      stopping?.finish();
      stopping = undefined;
      playing = true;
    }

    if (start || ('tone' in input && params.tone?.mode !== tone?.signal.mode)) {
      const next = params.tone && bringInTone(params.tone, at, fadeSec);
      if (tone !== next) tone?.layer.retire(at);
      tone = next;
    } else if (tone) {
      tone.signal.schedule(at, params.tone);
      if (params.tone) tone.layer.setLevel(params.tone.levelDb, at);
    }

    if (start || ('noise' in input && type !== background?.type)) {
      const next = params.noise && bringInNoise(params.noise, at, fadeSec);
      if (background !== next) background?.layer.retire(at);
      background = next;
    } else if (params.noise) {
      background?.layer.setLevel(params.noise.levelDb, at);
    }
    return { warnings };
  }

  function forget() {
    playing = false;
    tone = undefined;
    background = undefined;
  }

  // A phone call, a lost device or a closed context freezes the audio clock without asking.
  function clockChanged() {
    if (!live || live.state === 'running' || !playing) return;
    const at = live.currentTime;
    if (!stopping) {
      // Whenever the clock returns, sound must rise from silence again.
      chain.fadeIn(at, FADE_IN);
      return;
    }
    // Nothing is audible any more and no ended event will come, so the stop is complete.
    for (const { layer } of [...tones, ...noises]) layer.stop(at);
    forget();
    // Asking for a suspension keeps the system from waking an interrupted context up later.
    if (live.state !== 'closed') void live.suspend().catch(() => {});
    stopping.finish();
    stopping = undefined;
  }
  live?.addEventListener('statechange', clockChanged);

  return {
    output: chain.output,
    start(params, opts = {}) {
      return apply(params, opts);
    },
    update(params) {
      return apply(params);
    },
    setMasterDb: chain.setMasterDb,
    get now() {
      const at = ctx.currentTime;
      const tSec = playing ? at - origin : 0;
      const frequencies = tone?.signal.read(at) ?? { leftHz: null, rightHz: null, beatHz: null };
      return { tSec, ...frequencies };
    },
    stop({ fadeOutSec = FADE_OUT } = {}) {
      if (stopping) return stopping.finished;
      if (!playing) return Promise.resolve();
      const at = ctx.currentTime;
      const fade = Number.isFinite(fadeOutSec) ? Math.max(FADE_OUT, fadeOutSec) : FADE_OUT;
      chain.fadeOut(at, fade);
      tone?.layer.stop(at + fade);
      background?.layer.stop(at + fade);
      let finish = () => {};
      const finished = new Promise<void>((resolve) => (finish = resolve));
      const current = (stopping = { finished, finish });
      // Source ended events follow the audio clock even in throttled tabs and offline renders.
      const ended = [...tones, ...noises].map(({ layer }) => layer.done);
      void Promise.all(ended).then(async () => {
        if (stopping !== current) return;
        forget();
        // A context closed in the meantime rejects. There is nothing left to suspend then.
        if (live?.state === 'running') await live.suspend().catch(() => {});
        if (stopping === current) stopping = undefined;
        finish();
      });
      clockChanged();
      return finished;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      forget();
      live?.removeEventListener('statechange', clockChanged);
      for (const { layer } of [...tones, ...noises]) layer.stop(ctx.currentTime);
      buffers.clear();
      chain.disconnect();
    }
  };
}
