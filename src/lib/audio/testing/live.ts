import { userEvent } from 'vitest/browser';

export function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/** A real-time context with a moving clock, or undefined where the machine has no audio output. */
export async function live() {
  // The autoplay policy wants a trusted gesture before any context may run.
  await userEvent.keyboard('{Enter}');
  const ctx = new AudioContext();
  await Promise.race([ctx.resume(), wait(2000)]);
  const start = ctx.currentTime;
  await wait(100);
  if (ctx.currentTime > start) return ctx;
  await ctx.close();
}
