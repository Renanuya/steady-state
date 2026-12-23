import { sessions } from '$content/sessions';
import { SITE } from '$lib/config';
import type { RequestHandler } from './$types';

export const prerender = true;

// Only the file names are used, so a new page is listed without an edit here.
const paths = Object.keys(import.meta.glob('/src/routes/**/+page.svelte'))
  .map((file) => file.slice('/src/routes'.length, -'+page.svelte'.length))
  .filter((path) => !/^\/(?:dev|404)\//.test(path))
  .flatMap((path) =>
    path === '/s/[slug]/' ? sessions.map(({ slug }) => path.replace('[slug]', slug)) : path
  );

export const GET: RequestHandler = () =>
  new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...paths.map((path) => `  <url><loc>${SITE.url}${path}</loc></url>`),
      '</urlset>',
      ''
    ].join('\n'),
    { headers: { 'content-type': 'application/xml' } }
  );
