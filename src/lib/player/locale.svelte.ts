import { LOCALES, useMessages, type Locale, type Messages } from '$lib/i18n';
import { read, write } from './storage';

class LocaleState {
  current = $state<Locale>('en');
  #messages = $state.raw<Messages>();

  constructor() {
    useMessages(() => this.#messages);
  }

  async restore() {
    const saved = LOCALES.find((locale) => locale === read('locale'));
    if (saved && saved !== this.current) await this.set(saved);
    // app.html announces Turkish and hides the English markup before this runs. If the text did not
    // load, the page stays English and has to say so.
    document.documentElement.lang = this.current;
    delete document.documentElement.dataset.localePending;
  }

  async set(next: Locale) {
    try {
      // Turkish loads on demand so English visitors never pay for it.
      this.#messages = next === 'tr' ? (await import('$lib/i18n/tr')).tr : undefined;
    } catch {
      return;
    }
    this.current = next;
    document.documentElement.lang = next;
    write('locale', next);
  }
}

export const locale = new LocaleState();
