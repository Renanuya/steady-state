import { DEFAULT_VOLUME, LIMITER, MASTER_MAX, RAMP, dbToGain, volumeDb } from './levels';

/** Drops everything scheduled from `at` on and stays at the value reached there. */
function hold(param: AudioParam, at: number) {
  // Read the current value before cancelling the endpoint of an in-flight ramp.
  const held = param.value;
  // Holding preserves the part of the ramp up to this exact sample.
  if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(at);
  else param.cancelScheduledValues(at);
  param.setValueAtTime(held, at);
  return held;
}

export function ramp(param: AudioParam, to: number, at: number, duration = RAMP) {
  hold(param, at);
  param.linearRampToValueAtTime(to, at + duration);
}

export function safetyChain(ctx: BaseAudioContext) {
  const mix = ctx.createGain();
  mix.channelCountMode = 'explicit';
  mix.channelCount = 2;
  mix.gain.value = 0;

  const master = ctx.createGain();
  master.gain.value = dbToGain(volumeDb(DEFAULT_VOLUME));

  const output = ctx.createDynamicsCompressor();
  output.threshold.value = LIMITER.threshold;
  output.knee.value = LIMITER.knee;
  output.ratio.value = LIMITER.ratio;
  output.attack.value = LIMITER.attack;
  output.release.value = LIMITER.release;
  mix.connect(master).connect(output);

  function rise(from: number, at: number, duration: number) {
    // Exponential ramps cannot start at zero, so first rise to a quiet anchor.
    mix.gain.linearRampToValueAtTime(Math.max(from, dbToGain(-60)), at + RAMP);
    mix.gain.exponentialRampToValueAtTime(1, at + duration);
  }

  return {
    mix,
    output,
    fadeIn(at: number, duration: number) {
      mix.gain.cancelScheduledValues(at);
      mix.gain.setValueAtTime(0, at);
      rise(0, at, duration);
    },
    /** Turns a fade-out around at the gain it has reached. */
    revive(at: number, duration: number) {
      rise(hold(mix.gain, at), at, duration);
    },
    fadeOut(at: number, duration: number) {
      ramp(mix.gain, 0, at, duration);
    },
    setMasterDb(db: number) {
      const safe = Number.isNaN(db) ? volumeDb(DEFAULT_VOLUME) : Math.min(db, MASTER_MAX);
      ramp(master.gain, dbToGain(safe), ctx.currentTime);
    },
    disconnect() {
      mix.disconnect();
      master.disconnect();
      output.disconnect();
    }
  };
}
