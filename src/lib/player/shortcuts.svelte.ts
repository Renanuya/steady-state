import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { page } from '$app/state';
import type { Session } from '$content/sessions';
import { player, TIMERS } from './controller.svelte';
import { read, write } from './storage';
import { cycleTheme } from './theme';

/** One table for the handler and the dialog. */
export const SHORTCUTS = [
  { keys: [' '], label: 'key.space', action: 'action.play', run: () => void player.toggle() },
  {
    keys: ['ArrowUp', 'ArrowDown'],
    label: 'key.volume',
    action: 'action.volume',
    repeat: true,
    run: (key: string) => player.setVolume(player.volume + (key === 'ArrowUp' ? 5 : -5))
  },
  {
    keys: ['j', 'k'],
    label: 'key.session',
    action: 'action.session',
    run: (key: string) => step(key === 'j' ? 1 : -1)
  },
  { keys: ['m'], label: 'key.mute', action: 'action.mute', run: () => player.toggleMute() },
  { keys: ['t'], label: 'key.theme', action: 'action.theme', run: () => cycleTheme() },
  {
    keys: ['1', '2', '3', '4'],
    label: 'key.timer',
    action: 'action.timer',
    run: (key: string) => player.setTimer(TIMERS[Number(key) - 1])
  },
  { keys: ['?'], label: 'key.help', action: 'action.help', run: () => shortcuts.openHelp() }
] as const satisfies readonly {
  keys: readonly string[];
  label: string;
  action: string;
  repeat?: boolean;
  run: (key: string) => void;
}[];

export function onStage() {
  return page.route.id === '/' || page.route.id === '/s/[slug]';
}

export function step(by: 1 | -1) {
  tune(player.neighbour(by));
}

/** Moves the sound, and the address too when a session page is showing. */
export function tune(next: Session) {
  player.select(next.slug);
  if (page.route.id === '/s/[slug]') {
    void goto(resolve('/s/[slug]', { slug: next.slug }), {
      replaceState: true,
      keepFocus: true,
      noScroll: true
    });
  }
}

class Shortcuts {
  /** Single-key shortcuts must be possible to turn off (WCAG 2.1.4). */
  enabled = $state(true);
  openHelp = () => {};

  restore() {
    this.enabled = read('shortcuts') !== 'off';
  }

  toggle() {
    this.enabled = !this.enabled;
    write('shortcuts', this.enabled ? null : 'off');
  }

  handle = (event: KeyboardEvent) => {
    if (!this.enabled || event.defaultPrevented || event.isComposing) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input, textarea, select, [contenteditable], dialog')) return;
    if (event.key === ' ' && target?.closest('button, a, summary')) return;
    // Long pages without a stage keep their normal arrow-key scrolling.
    if (event.key.startsWith('Arrow') && !onStage()) return;

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const shortcut = SHORTCUTS.find(({ keys }) => (keys as readonly string[]).includes(key));
    if (!shortcut) return;
    event.preventDefault();
    if (!event.repeat || 'repeat' in shortcut) shortcut.run(key);
  };
}

export const shortcuts = new Shortcuts();
