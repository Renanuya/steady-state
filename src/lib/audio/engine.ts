import { CROSSFADE, FADE_IN, FADE_OUT } from './levels';
import { connectLayer } from './layers/fader';
import { noise, noiseBuffer } from './layers/noise';
import { toneLayer } from './layers/tone';
import { clampParams } from './protocol';
import { safetyChain } from './safety';
import type { Engine, EngineParams, Noise } from './types';

type Layer = ReturnType<typeof connectLayer>;

export function createEngine(ctx: BaseAudioContext): Engine {
  const chain = safetyChain(ctx);
  const buffers = new Map<Noise['type'], AudioBuffer>();
  const layers = new Set<Layer>();
  let tone: { mode: string; signal: ReturnType<typeof toneLayer>; layer: Layer } | undefined;
  let background: { type: string; layer: Layer } | undefined;
  let origin = 0;
  let playing = false;
  let stopping: { finished: Promise<void>; finish: () => void } | undefined;
  let disposed = false;

  function track(layer: Layer) {
    layers.add(layer);
    layer.done.then(() => layers.delete(layer));
    return layer;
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

    if (start || ('tone' in input && params.tone?.mode !== tone?.mode)) {
      tone?.layer.retire(at);
      tone = undefined;
      if (params.tone) {
        const signal = toneLayer(ctx, params.tone, origin, at);
        const layer = track(connectLayer(chain.mix, signal, params.tone.levelDb, at, fadeSec));
        tone = { mode: params.tone.mode, signal, layer };
      }
    } else if (tone) {
      tone.signal.schedule(at, params.tone);
      if (params.tone) tone.layer.setLevel(params.tone.levelDb, at);
    }

    if (start || ('noise' in input && type !== background?.type)) {
      background?.layer.retire(at);
      background = undefined;
      if (params.noise) {
        const { type, levelDb } = params.noise;
        const signal = noise(ctx, buffers.get(type)!);
        const layer = track(connectLayer(chain.mix, signal, levelDb, at, fadeSec));
        background = { type, layer };
      }
    } else if (params.noise) {
      background?.layer.setLevel(params.noise.levelDb, at);
    }
    return { warnings };
  }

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
      void Promise.all(Array.from(layers, (layer) => layer.done)).then(async () => {
        if (stopping !== current) return;
        playing = false;
        tone = undefined;
        background = undefined;
        // A context closed in the meantime rejects. There is nothing left to suspend then.
        if (ctx instanceof AudioContext && ctx.state === 'running')
          await ctx.suspend().catch(() => {});
        if (stopping === current) stopping = undefined;
        finish();
      });
      return finished;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      playing = false;
      tone = undefined;
      background = undefined;
      for (const layer of layers) layer.stop(ctx.currentTime);
      buffers.clear();
      chain.disconnect();
    }
  };
}
