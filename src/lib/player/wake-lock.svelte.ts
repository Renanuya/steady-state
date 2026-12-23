/** Off by default and never saved: it costs battery, so each visit asks again. */
class ScreenWakeLock {
  supported = $state(false);
  wanted = $state(false);
  #lock?: WakeLockSentinel;

  /** Browser only. */
  init() {
    this.supported = 'wakeLock' in navigator;
  }

  toggle() {
    this.wanted = !this.wanted;
  }

  async sync(active: boolean) {
    const needed = active && this.wanted && document.visibilityState === 'visible';
    try {
      if (needed && (!this.#lock || this.#lock.released)) {
        this.#lock = await navigator.wakeLock.request('screen');
      } else if (!needed) {
        await this.#lock?.release();
      }
    } catch {
      // Low battery or a policy can refuse. The screen then sleeps as usual.
      this.wanted = false;
    }
  }
}

export const wakeLock = new ScreenWakeLock();
