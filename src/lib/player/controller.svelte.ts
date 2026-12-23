import { sessions, type Session } from '$content/sessions';
import type { Engine, Readout } from '$lib/audio';
import {
  DEFAULT_VOLUME,
  NOISE_DEFAULT,
  NOISE_MAX,
  TIMER_FADE_OUT,
  TONE_DEFAULT,
  TONE_MAX,
  volumeDb
} from '$lib/audio/levels';
import { createBridge, type Bridge } from './bridge';
import { MIX_OFF, sessionParams, type Levels } from './params';
import { read, readNumber, write } from './storage';
import { Countdown } from './time';

export const TIMERS = [25, 50, 90, null] as const;
export type Timer = (typeof TIMERS)[number];
export type Layer = keyof Levels;
export type PlayerError = 'unsupported' | 'blocked' | 'engine';

const TICK = 250;
const REFILL = 1000;
const RESUME_TIMEOUT = 5000;
const LIMITS = {
  tone: [MIX_OFF, TONE_MAX],
  noise: [MIX_OFF, NOISE_MAX],
  mix: [MIX_OFF, NOISE_MAX]
} as const;

class SessionController {
  status = $state<'idle' | 'starting' | 'playing' | 'fading-out'>('idle');
  session = $state.raw<Session>(sessions[0]);
  volume = $state(DEFAULT_VOLUME);
  muted = $state(false);
  levels = $state<Levels>({ tone: TONE_DEFAULT, noise: NOISE_DEFAULT, mix: MIX_OFF });
  timer = $state<Timer>(null);
  /** Seconds left, or null without a timer. */
  remaining = $state<number | null>(null);
  elapsed = $state(0);
  /** True from the first Begin of this visit, so controls stay reachable after a pause. */
  used = $state(false);
  headphonesAcknowledged = $state(false);
  error = $state<PlayerError | null>(null);
  reading = $state.raw<Readout>();

  active = $derived(this.status === 'starting' || this.status === 'playing');

  #ctx?: AudioContext;
  #engine?: Engine;
  #bridge?: Bridge;
  #countdown = new Countdown();
  #interval?: number;
  #refilled = 0;
  /** Bumped by every begin and pause. Async work from an older intent gives up. */
  #intent = 0;
  /** The system suspended a context we still consider started. */
  #interrupted = false;

  /** Browser only, once, after hydration so the prerendered markup still matches. */
  restore(linked?: Session) {
    this.volume = readNumber('volume', 0, 100, DEFAULT_VOLUME);
    for (const layer of ['tone', 'noise', 'mix'] as const) {
      const [min, max] = LIMITS[layer];
      this.levels[layer] = readNumber(layer, min, max, this.levels[layer]);
    }
    const minutes = Number(read('timer'));
    this.setTimer(TIMERS.find((timer) => timer === minutes) ?? null);
    this.headphonesAcknowledged = read('headphonesAcknowledged') === '1';
    const slug = read('session');
    this.session = linked ?? sessions.find((session) => session.slug === slug) ?? this.session;
  }

  /** Call directly from a click or key press: browsers only allow sound from a gesture. */
  async begin() {
    if (this.active) return;
    if (typeof AudioContext === 'undefined') {
      this.error = 'unsupported';
      return;
    }
    const intent = ++this.#intent;
    this.error = null;
    this.status = 'starting';
    let stage: PlayerError = 'blocked';
    try {
      const ctx = (this.#ctx ??= this.#createContext());
      const opened = Promise.all([ctx.resume(), this.#bridge!.open()]);
      const loaded = this.#engine ? undefined : import('$lib/audio');
      loaded?.catch(() => {});
      await within(opened, RESUME_TIMEOUT);
      stage = 'engine';
      const module = await loaded;
      if (intent !== this.#intent) return;
      if (module && !this.#engine) {
        this.#engine = module.createEngine(ctx);
        this.#bridge!.connect(this.#engine.output);
      }
      const engine = this.#engine!;
      this.#applyVolume();
      engine.start(sessionParams(this.session, this.levels), { offsetSec: this.elapsed });
      // A fade that ended a moment ago may have queued a suspend. Resume wins.
      void ctx.resume();
      this.#interrupted = false;
      this.used = true;
      this.status = 'playing';
      this.#countdown.run(Date.now());
      this.#startTicking();
      write('session', this.session.slug);
    } catch {
      if (intent !== this.#intent) return;
      this.#intent++;
      this.error = stage;
      this.#settle();
      this.#bridge?.close();
      void this.#ctx?.suspend().catch(() => {});
    }
  }

  async pause(fadeOutSec?: number) {
    if (!this.active) return;
    const starting = this.status === 'starting';
    const intent = ++this.#intent;
    this.#countdown.hold(Date.now());
    if (starting) {
      // An earlier fade may still be running underneath, so stop the engine as well.
      this.#settle();
      await this.#engine?.stop().catch(() => {});
    } else {
      this.status = 'fading-out';
      await this.#engine?.stop({ fadeOutSec }).catch(() => {});
    }
    // Begin was pressed during the fade: the engine has already taken over.
    if (intent !== this.#intent) return;
    this.#bridge?.close();
    if (this.#ctx?.state === 'running') await this.#ctx.suspend().catch(() => {});
    if (intent === this.#intent) this.#settle();
  }

  toggle() {
    return this.active ? this.pause() : this.begin();
  }

  /** Crossfades while playing. Never starts sound by itself. */
  select(slug: string) {
    const next = sessions.find((session) => session.slug === slug);
    if (!next || next === this.session) return;
    this.session = next;
    this.elapsed = 0;
    this.reading = undefined;
    write('session', slug);
    if (this.status === 'playing' && this.#engine) {
      this.#engine.start(sessionParams(next, this.levels));
      this.reading = this.#engine.now;
    }
  }

  /** The neighbour in catalog order, wrapping at both ends. */
  neighbour(step: 1 | -1): Session {
    const index = sessions.indexOf(this.session);
    return sessions[(index + step + sessions.length) % sessions.length];
  }

  setVolume(percent: number) {
    this.volume = Math.round(Math.min(100, Math.max(0, percent)));
    this.muted = false;
    this.#applyVolume();
    write('volume', this.volume);
  }

  toggleMute() {
    this.muted = !this.muted;
    this.#applyVolume();
  }

  setLayerLevel(layer: Layer, db: number) {
    const [min, max] = LIMITS[layer];
    this.levels[layer] = Math.min(max, Math.max(min, db));
    write(layer, this.levels[layer]);
    if (this.status === 'playing') {
      const { tone, noise } = sessionParams(this.session, this.levels);
      this.#engine?.update({ tone, noise });
    }
  }

  setTimer(minutes: Timer) {
    this.timer = minutes;
    this.#countdown.set(this.#timerSeconds, Date.now(), this.status === 'playing');
    this.remaining = this.#countdown.left(Date.now());
    write('timer', minutes);
  }

  acknowledgeHeadphones() {
    this.headphonesAcknowledged = true;
    write('headphonesAcknowledged', 1);
  }

  get #timerSeconds() {
    return this.timer === null ? null : this.timer * 60;
  }

  #createContext() {
    const ctx = new AudioContext();
    this.#bridge = createBridge(ctx, () => void this.pause());
    ctx.addEventListener('statechange', () => this.#contextChanged());
    document.addEventListener('visibilitychange', () => {
      if (this.status === 'playing') this.#tick();
    });
    return ctx;
  }

  /** A phone call, a removed device or the OS can suspend us. Show the truth. */
  #contextChanged() {
    const running = this.#ctx?.state === 'running';
    if (this.status === 'playing' && !running) {
      this.#interrupted = true;
      this.#countdown.hold(Date.now());
      this.#settle();
    } else if (this.status === 'idle' && running && this.#interrupted) {
      this.#interrupted = false;
      this.status = 'playing';
      this.#countdown.run(Date.now());
      this.#startTicking();
    }
  }

  #applyVolume() {
    const silent = this.muted || this.volume === 0;
    this.#engine?.setMasterDb(silent ? -Infinity : volumeDb(this.volume));
  }

  #startTicking() {
    window.clearInterval(this.#interval);
    this.#interval = window.setInterval(() => this.#tick(), TICK);
    this.#tick();
  }

  #tick() {
    const now = Date.now();
    this.reading = this.#engine?.now;
    if (this.status !== 'playing') return;
    if (now - this.#refilled >= REFILL) {
      this.#engine?.update({});
      this.#refilled = now;
    }
    this.elapsed = this.reading?.tSec ?? this.elapsed;
    this.remaining = this.#countdown.left(now);
    if (this.remaining === 0) {
      void this.pause(TIMER_FADE_OUT);
      this.elapsed = 0;
      this.#countdown.set(this.#timerSeconds, now, false);
    }
  }

  #settle() {
    window.clearInterval(this.#interval);
    this.status = 'idle';
    this.reading = undefined;
    this.remaining = this.#countdown.left(Date.now());
  }
}

function within<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(resolve, reject).finally(() => window.clearTimeout(timeout));
  });
}

export const player = new SessionController();
