export function clock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const pad = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  const rest = `${pad(Math.floor(total / 60) % 60)}:${pad(total % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

/** Counts wall time while running, so throttled tabs cannot make it drift. */
export class Countdown {
  #left: number | null = null;
  #since: number | null = null;

  set(seconds: number | null, now: number, running: boolean) {
    this.#left = seconds;
    this.#since = running && seconds !== null ? now : null;
  }

  left(now: number): number | null {
    if (this.#left === null) return null;
    const spent = this.#since === null ? 0 : Math.max(0, now - this.#since) / 1000;
    return Math.max(0, this.#left - spent);
  }

  run(now: number) {
    if (this.#left !== null) this.#since ??= now;
  }

  hold(now: number) {
    this.#left = this.left(now);
    this.#since = null;
  }
}
