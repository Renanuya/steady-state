import type { Handle } from '@sveltejs/kit';
import tokens from './styles/tokens.css?raw';

// Browser chrome needs literal colours. Read the two backgrounds at prerender time.
const [dark, light] = [...tokens.matchAll(/--c-bg:\s*([^;]+);/g)].map((match) => match[1]);
if (!dark || !light) throw new Error('Missing theme backgrounds in tokens.css');

export const handle: Handle = ({ event, resolve }) =>
  resolve(event, {
    transformPageChunk: ({ html }) =>
      html.replace('%theme-dark%', dark).replace('%theme-light%', light)
  });
