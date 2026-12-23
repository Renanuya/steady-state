import { FADE_IN } from '$lib/audio/levels';

/** How long the media element may take to start once it is fed, before we go around it. */
const PATIENCE_MS = 1500;

/**
 * iOS silences plain Web Audio with the ring switch and suspends it on lock. Routing
 * the output through a media element puts it in the playback category instead.
 * Not verified on a real device (AUDIO §5).
 */
export function isWebKit(agent = navigator.userAgent) {
  return /AppleWebKit/.test(agent) && !/Chrome|Chromium|Android/.test(agent);
}

export interface Bridge {
  /** Call inside the user gesture. Never wait for it: the element may need the engine's sound first. */
  open(): void;
  close(): void;
  connect(output: AudioNode): void;
}

export function createBridge(ctx: AudioContext, onpause: () => void): Bridge {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = 'playback';

  if (!isWebKit() || typeof ctx.createMediaStreamDestination !== 'function') {
    return {
      open: () => {},
      close: () => {},
      connect: (output) => void output.connect(ctx.destination)
    };
  }

  const stream = ctx.createMediaStreamDestination();
  const element = document.createElement('audio');
  element.setAttribute('playsinline', '');
  element.hidden = true;
  element.srcObject = stream.stream;
  document.body.append(element);

  let output: AudioNode | undefined;
  let direct = false;
  let open = false;
  let started = false;
  let timeout: number | undefined;
  // The lock screen or another app can pause the element without asking us.
  element.addEventListener('pause', () => {
    // The event comes late, so a new play() may already have replaced our own pause().
    if (open && !direct && element.paused) onpause();
  });

  /** Some WebKit builds refuse or never start a stream source. Sound still works in the foreground. */
  function bypass() {
    window.clearTimeout(timeout);
    if (direct) return;
    direct = true;
    element.pause();
    if (!output) return;
    // The engine's own fade is already under way, so rise from silence again.
    const gate = ctx.createGain();
    gate.gain.setValueAtTime(0, ctx.currentTime);
    gate.gain.linearRampToValueAtTime(1, ctx.currentTime + FADE_IN);
    output.disconnect();
    output.connect(gate).connect(ctx.destination);
  }

  function watch() {
    window.clearTimeout(timeout);
    if (open && output && !started && !direct) timeout = window.setTimeout(bypass, PATIENCE_MS);
  }

  return {
    open() {
      open = true;
      if (direct) return;
      started = false;
      element.play().then(
        () => {
          started = true;
          window.clearTimeout(timeout);
        },
        // close() aborts a pending play. That says nothing about the element.
        (error: unknown) => {
          if ((error as Error).name !== 'AbortError') bypass();
        }
      );
      watch();
    },
    close() {
      open = false;
      window.clearTimeout(timeout);
      element.pause();
    },
    connect(node) {
      output = node;
      output.connect(direct ? ctx.destination : stream);
      watch();
    }
  };
}
