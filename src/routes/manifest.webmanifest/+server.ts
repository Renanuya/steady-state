import { SITE } from '$lib/config';
import tokens from '../../styles/tokens.css?raw';
import type { RequestHandler } from './$types';

export const prerender = true;

// A manifest needs literal colours and has no light variant. The first background is the dark default.
const background = tokens.match(/--c-bg:\s*([^;]+);/)?.[1];
if (!background) throw new Error('Missing theme background in tokens.css');

const manifest = {
  id: '/',
  name: SITE.title,
  short_name: SITE.title,
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: background,
  theme_color: background,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
};

export const GET: RequestHandler = () =>
  new Response(JSON.stringify(manifest), {
    headers: { 'content-type': 'application/manifest+json' }
  });
