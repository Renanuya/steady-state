import type { Engine, EngineParams, Readout } from '$lib/audio';
import { LOOK_AHEAD, volumeDb } from '$lib/audio/levels';

// Only the hidden listening harness owns this context. No session or persistence.
export class EngineHarness {
  status = $state<'idle' | 'starting' | 'playing' | 'stopping' | 'error'>('idle');
  reading = $state.raw<Readout>();
  clamped = $state(false);

  #ctx?: AudioContext;
  #engine?: Engine;
  #timer?: number;
  #disposed = false;

  #refill = () => {
    this.#engine?.update({});
  };

  async begin(params: EngineParams, volume: number) {
    if (this.#disposed || (this.status !== 'idle' && this.status !== 'error')) return;
    this.status = 'starting';
    try {
      // Both construction and resume run synchronously in the Begin gesture.
      const ctx = (this.#ctx ??= new AudioContext());
      const [, { createEngine }] = await Promise.all([ctx.resume(), import('$lib/audio')]);
      if (this.#disposed) {
        await ctx.suspend();
        return;
      }
      if (!this.#engine) {
        this.#engine = createEngine(ctx);
        this.#engine.output.connect(ctx.destination);
      }
      this.#engine.setMasterDb(volumeDb(volume));
      this.clamped = this.#engine.start(params).warnings.length > 0;
      this.status = 'playing';
      this.reading = this.#engine.now;

      let next = ctx.currentTime + LOOK_AHEAD / 2;
      this.#timer = window.setInterval(() => {
        if (ctx.currentTime >= next) {
          this.#refill();
          next = ctx.currentTime + LOOK_AHEAD / 2;
        }
        this.reading = this.#engine?.now;
      }, 100);
      document.addEventListener('visibilitychange', this.#refill);
    } catch {
      this.status = 'error';
      await this.#ctx?.suspend();
    }
  }

  update(params: EngineParams) {
    if (this.status === 'playing' && this.#engine) {
      this.clamped = this.#engine.update(params).warnings.length > 0;
    }
  }

  setVolume(volume: number) {
    this.#engine?.setMasterDb(volumeDb(volume));
  }

  async stop() {
    this.status = 'stopping';
    try {
      await this.#engine?.stop();
      this.status = 'idle';
    } catch {
      this.status = 'error';
    } finally {
      window.clearInterval(this.#timer);
      document.removeEventListener('visibilitychange', this.#refill);
      this.reading = undefined;
      this.clamped = false;
    }
  }

  dispose() {
    this.#disposed = true;
    if (this.#engine) void this.stop().then(() => this.#engine?.dispose());
  }
}
