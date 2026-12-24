import { userEvent } from 'vitest/browser';

export function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/** A real-time context with a moving clock, or undefined where the machine has no audio output. */
export async function live() {
  // The autoplay policy wants a trusted gesture before any context may run.
  await userEvent.keyboard('{Enter}');
  const ctx = new AudioContext();
  void ctx.resume();
  for (let i = 0; i < 100; i++) {
    await wait(50);
    if (ctx.currentTime > 0) return ctx;
  }
  void ctx.close();
}
