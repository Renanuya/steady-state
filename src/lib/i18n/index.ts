import type { en } from './en';
import { core } from './en/core';

export const LOCALES = ['en', 'tr'] as const;
export type Locale = (typeof LOCALES)[number];
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

// This module also runs in Node (tests, build scripts), so it holds no runes.
// locale.svelte.ts swaps in a reactive source in the browser.
const english: Partial<Messages> = { ...core };
let messages: () => Partial<Messages> = () => english;

/** Routes add their own long texts in a module script. */
export function addMessages(part: Partial<Messages>) {
  Object.assign(english, part);
}

/** A source may return undefined to fall back to English. */
export function useMessages(source: () => Messages | undefined) {
  messages = () => source() ?? english;
}

/** Read inside markup or a $derived so a language change re-renders it. */
export function t(key: MessageKey, values?: Record<string, string>): string {
  const text = messages()[key];
  if (text === undefined) throw new Error(`Text not loaded: ${key}`);
  return values ? text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match) : text;
}
