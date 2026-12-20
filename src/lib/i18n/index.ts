import { en } from './en';

export type MessageKey = keyof typeof en;

export function t<K extends MessageKey>(key: K): (typeof en)[K] {
  return en[key];
}
