/// <reference no-default-lib="true" />
/// <reference lib="esnext" />
/// <reference lib="webworker" />
/// <reference types="@sveltejs/kit" />

import { base, build, prerendered, version } from '$service-worker';

/*
 * Keeps an offline copy of the whole site. A host only serves the files of its latest build, so after
 * a deploy this is the one place where an open tab still finds its own lazy chunks (the audio engine,
 * Turkish). Four rules keep a deploy from cutting the sound or mixing two builds:
 *
 * 1. Every build gets its own cache. It is filled completely or the install fails, and it never
 *    changes afterwards.
 * 2. The name of a hashed file identifies its content, so the cache of any build may answer for it.
 * 3. Everything else comes from the network first, so a reload always gets the current build. The
 *    fallback is this worker's own copy, and the hashed files it needs are in the same cache.
 * 4. A new worker waits until all tabs of the old one are closed: no skipWaiting, no forced reload.
 *    It then deletes old caches, except the one before its own.
 */

const worker = self as unknown as ServiceWorkerGlobalScope;

const PREFIX = 'ss:';
const CACHE = PREFIX + version;
const HASHED = `${base}/_app/immutable/`;
// How long a silent network may delay a page that is already saved.
const PATIENCE_MS = 3000;

// Every browser with service workers reads woff2.
const hashed = build.filter((path) => !path.endsWith('.woff'));
// Pages load only the tab icons from static/. App icons and the link preview are never needed offline.
const unhashed = [...prerendered, `${base}/favicon.ico`, `${base}/icon.svg`];
const saved = new Set(unhashed);

worker.addEventListener('install', (event) => {
  event.waitUntil(
    install().catch(async (error) => {
      // Leave nothing behind. The browser tries again on the next visit.
      await caches.delete(CACHE);
      throw error;
    })
  );
});
worker.addEventListener('activate', (event) => event.waitUntil(activate()));

worker.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== worker.location.origin) return;
  if (url.pathname.startsWith(HASHED)) event.respondWith(cacheFirst(request));
  else if (request.mode === 'navigate' || saved.has(url.pathname)) {
    event.respondWith(networkFirst(event, url));
  }
});

async function install() {
  const cache = await caches.open(CACHE);
  // The HTTP cache may still hold pages of an earlier build.
  const fresh = unhashed.map((path) => new Request(path, { cache: 'reload' }));
  await cache.addAll([...hashed, ...fresh]);
  if (build.length === 0) return; // vite dev

  // A deploy during the download would leave pages here whose files are missing. Checked last, so a
  // match covers everything above.
  const response = await fetch(`${base}/_app/version.json`, { cache: 'no-store' });
  const { version: deployed } = await response.json();
  if (deployed !== version) throw new Error(`Build ${deployed} replaced ${version} during install`);
}

async function activate() {
  await worker.registration.navigationPreload?.enable();
  // A tab runs without a worker after a hard reload, so it could not hold this one back. It may still
  // need the previous build, whose cache is the last of the others: keys() lists them by age.
  const others = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE);
  await Promise.all(others.slice(0, -1).map((name) => caches.delete(name)));
  // Serve such tabs from now on, and the tab of a first visit, which is older than this worker.
  await worker.clients.claim();
}

async function cacheFirst(request: Request): Promise<Response> {
  const hit = await caches.match(request.url).catch(() => undefined);
  return hit ?? fetch(request);
}

async function networkFirst(event: FetchEvent, url: URL): Promise<Response> {
  const network = load(event).catch(() => undefined);
  const timeout = new Promise<undefined>((resolve) => setTimeout(resolve, PATIENCE_MS));
  const response = await Promise.race([network, timeout]);
  if (response && response.status < 500) return response;
  const copy = await findCopy(url).catch(() => undefined);
  return copy ?? (await network) ?? notFound();
}

async function load(event: FetchEvent): Promise<Response> {
  // With navigation preload the browser requests the page while this worker is still starting.
  return (await event.preloadResponse) ?? fetch(event.request);
}

/** Looks up the path alone: static pages do not depend on the query string. */
async function findCopy(url: URL): Promise<Response | undefined> {
  const path = `${url.pathname}/`;
  // The host redirects /about to /about/, so do the same offline.
  if (saved.has(path)) return Response.redirect(path + url.search, 307);
  return (await caches.open(CACHE)).match(url.pathname);
}

/** Offline, an address outside this build gets what the host would send: the 404 page. */
async function notFound(): Promise<Response> {
  const page = await (await caches.open(CACHE)).match(`${base}/404/`);
  return page ? new Response(page.body, { status: 404, headers: page.headers }) : Response.error();
}
