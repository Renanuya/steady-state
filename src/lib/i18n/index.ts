import { en } from './en';

export const LOCALES = ['en', 'tr'] as const;
export type Locale = (typeof LOCALES)[number];
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

// This module also runs in Node (tests, build scripts), so it holds no runes.
// locale.svelte.ts swaps in a reactive source in the browser.
let messages: () => Messages = () => en;

export function useMessages(source: () => Messages) {
  messages = source;
}

/** Read inside markup or a $derived so a language change re-renders it. */
export function t(key: MessageKey, values?: Record<string, string>): string {
  const text = messages()[key];
  return values ? text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match) : text;
}
