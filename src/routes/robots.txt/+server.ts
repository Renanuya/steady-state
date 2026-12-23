import { SITE } from '$lib/config';
import type { RequestHandler } from './$types';

export const prerender = true;

// No Disallow for /dev/: a crawler that cannot fetch those pages never sees their noindex.
export const GET: RequestHandler = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`, {
    headers: { 'content-type': 'text/plain' }
  });
