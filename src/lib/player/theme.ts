import { write } from './storage';

const nextTheme = { auto: 'dark', dark: 'light', light: 'auto' } as const;

export function cycleTheme() {
  const root = document.documentElement;
  const current = root.dataset.theme;
  const theme = nextTheme[current === 'dark' || current === 'light' ? current : 'auto'];
  if (theme === 'auto') delete root.dataset.theme;
  else root.dataset.theme = theme;

  write('theme', theme);
}
