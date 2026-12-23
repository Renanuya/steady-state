/**
 * iOS silences plain Web Audio with the ring switch and suspends it on lock. Routing
 * the output through a media element puts it in the playback category instead.
 * Not verified on a real device (AUDIO §5).
 */
export function isWebKit(agent = navigator.userAgent) {
  return /AppleWebKit/.test(agent) && !/Chrome|Chromium|Android/.test(agent);
}

export interface Bridge {
  /** Call inside the user gesture. */
  open(): Promise<void>;
  close(): void;
  connect(output: AudioNode): void;
}

export function createBridge(ctx: AudioContext, onpause: () => void): Bridge {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = 'playback';

  if (!isWebKit() || typeof ctx.createMediaStreamDestination !== 'function') {
    return {
      open: async () => {},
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
  // The lock screen or another app can pause the element without asking us.
  element.addEventListener('pause', () => {
    if (open) onpause();
  });

  function route() {
    if (!output) return;
    output.disconnect();
    output.connect(direct ? ctx.destination : stream);
  }

  return {
    async open() {
      open = true;
      try {
        await element.play();
      } catch {
        // Some WebKit builds refuse a stream source. Sound still works in the foreground.
        direct = true;
        route();
      }
    },
    close() {
      open = false;
      element.pause();
    },
    connect(node) {
      output = node;
      route();
    }
  };
}
