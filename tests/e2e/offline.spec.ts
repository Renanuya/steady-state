import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, type Page } from '@playwright/test';
import { sessions } from '../../src/content/sessions';
import { SITE } from '../../src/lib/config';
import { t } from '../../src/lib/i18n';
import { test as base } from './fixtures';

const HASHED = '_app/immutable/';

type Host = Awaited<ReturnType<typeof startHost>>;
type Probed = Window & { tap?: AnalyserNode };

function inlineHashes(html: string) {
  return [...html.matchAll(/<script>(.*?)<\/script>/gs)].map(([, code]) =>
    createHash('sha256').update(code).digest('base64')
  );
}

// A host in front of the preview server. Stopping it cuts off the page and the worker alike. A deploy
// does what static hosts do: the old hashed files are gone and every page names new ones.
async function startHost(origin: string) {
  const { version } = (await (await fetch(`${origin}/_app/version.json`)).json()) as {
    version: string;
  };
  const next = `${version}0`;
  let deployed = false;
  let silent = false;

  async function answer(path: string) {
    if (deployed && path.startsWith(`/${HASHED}`)) {
      if (!path.startsWith(`/${HASHED}next/`)) return new Response(null, { status: 404 });
      path = path.replace('next/', '');
    }
    const response = await fetch(origin + path, { redirect: 'manual' });
    if (!deployed || !/text|script|json/.test(response.headers.get('content-type') ?? '')) {
      return response;
    }
    const old = await response.text();
    let text = old.replaceAll(HASHED, `${HASHED}next/`).replaceAll(version, next);
    // A real build lists the hashes of its own inline scripts in the policy of each page.
    const before = inlineHashes(old);
    inlineHashes(text).forEach((hash, i) => (text = text.replace(before[i], hash)));
    return new Response(text, {
      status: response.status,
      headers: { 'content-type': response.headers.get('content-type')! }
    });
  }

  const server = createServer((request, response) => {
    if (silent) return;
    answer(request.url!)
      .then(async (result) => {
        for (const name of ['content-type', 'cache-control', 'location']) {
          const value = result.headers.get(name);
          if (value) response.setHeader(name, value);
        }
        response.writeHead(result.status).end(Buffer.from(await result.arrayBuffer()));
      })
      .catch(() => response.destroy());
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));

  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}`,
    version,
    next,
    deploy: () => void (deployed = true),
    silence: () => void (silent = true),
    stop() {
      server.close();
      server.closeAllConnections();
    }
  };
}

const test = base.extend<{ host: Host }>({
  // eslint-disable-next-line no-empty-pattern
  host: async ({}, use, { project }) => {
    const host = await startHost(project.use.baseURL!);
    await use(host);
    host.stop();
  },
  baseURL: ({ host }, use) => use(host.url)
});
test.use({ serviceWorkers: 'allow' });

const title = (page: Page) => page.locator('h1');
const index = (page: Page) =>
  page.getByRole('navigation', { name: t('nav.sessions') }).getByRole('link');

/** One visit. A worker controls the tab only after it has saved everything. */
async function visit(page: Page) {
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() => 'serviceWorker' in navigator)),
    'This browser engine has no service workers'
  );
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), {
      timeout: 15_000
    })
    .toBe(true);
}

async function goOffline(page: Page, host: Host) {
  host.stop();
  await page.context().setOffline(true);
  // The worker asks the network for files it does not know, so this proves that both are cut off.
  const request = page.evaluate(
    (path) =>
      fetch(path).then(
        () => 'online',
        () => 'offline'
      ),
    `/${HASHED}unknown.js`
  );
  expect(await request).toBe('offline');
}

/** Deploys, and waits until the new worker is installed next to the one that serves this tab. */
async function deploy(page: Page, host: Host) {
  host.deploy();
  await page.evaluate(async () => {
    Reflect.set(window, 'sameTab', true);
    await (await navigator.serviceWorker.ready).update();
  });
  await expect
    .poll(() => page.evaluate(async () => Boolean((await navigator.serviceWorker.ready).waiting)), {
      timeout: 15_000
    })
    .toBe(true);
}

const sameTab = (page: Page) => page.evaluate(() => Reflect.get(window, 'sameTab') === true);

/** Turkish is a lazy chunk. `lang` changes only after it has loaded. */
async function switchLanguage(page: Page) {
  await page.getByRole('button', { name: t('locale.trName') }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await page.getByRole('button', { name: t('locale.enName') }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
}

test('one visit is enough to browse every page offline, in both languages', async ({
  page,
  host
}) => {
  await visit(page);
  await goOffline(page, host);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(title(page)).toHaveText(t(sessions[0].titleKey));
  await index(page).nth(1).click();
  await expect(page).toHaveURL(`/s/${sessions[1].slug}/`);
  await expect(title(page)).toHaveText(t(sessions[1].titleKey));
  await switchLanguage(page);
  const paths = [
    ...sessions.map(({ slug }) => `/s/${slug}/`),
    ...['/', '/science/', '/science/myths/', '/safety/', '/about/', '/contribute/']
  ];
  const answers = await page.evaluate(
    (all) => Promise.all(all.map(async (path) => (await fetch(path)).status)),
    paths
  );
  expect(answers).toEqual(paths.map(() => 200));
});

test('offline addresses behave as they do on the host', async ({ page, host }) => {
  await visit(page);
  await goOffline(page, host);
  expect((await page.goto('/about?from=home'))?.status()).toBe(200);
  await expect(page).toHaveURL('/about/?from=home');
  await expect(title(page)).toHaveText(t('page.about'));
  expect((await page.goto('/missing/page?x=1'))?.status()).toBe(404);
  await expect(title(page)).toHaveText(t('page.notFound'));
  await index(page).first().click();
  await expect(title(page)).toHaveText(t(sessions[0].titleKey));
});

test('a network that never answers gives way to the saved page', async ({ page, host }) => {
  await visit(page);
  host.silence();
  await page.goto('/safety/');
  await expect(title(page)).toHaveText(t('page.safety'));
});

test('a deploy leaves an open tab alone, and a reload gets the new build', async ({
  page,
  host
}) => {
  await visit(page);
  await deploy(page, host);
  // These files were never requested before, and the host no longer has them.
  await switchLanguage(page);
  await page.getByRole('link', { name: t('nav.science'), exact: true }).click();
  await expect(title(page)).toHaveText(t('page.science'));
  expect(await sameTab(page)).toBe(true);

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator(`link[href^="/${HASHED}next/"]`).first()).toBeAttached();
  // The old worker still serves this tab, but finds the lazy files in the cache of the new one.
  await page.context().setOffline(true);
  await switchLanguage(page);
});

test('the new build takes over once the last tab has left the site', async ({
  page,
  host,
  browserName
}) => {
  test.skip(
    browserName === 'webkit',
    'Playwright WebKit on Windows sometimes keeps the oldest cache here, for a reason not yet known'
  );
  await page.goto('/_app/version.json');
  await page.evaluate(() => Promise.all(['ss:0', 'other'].map((name) => caches.open(name))));
  await visit(page);
  await deploy(page, host);
  // The old worker may outlive a short absence. The new one keeps the previous build, and other caches.
  await expect(async () => {
    await page.goto('about:blank');
    await page.goto('/');
    const names = await page.evaluate(() => caches.keys());
    expect(names).toEqual(['other', `ss:${host.version}`, `ss:${host.next}`]);
  }).toPass();
  await goOffline(page, host);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator(`link[href^="/${HASHED}next/"]`).first()).toBeAttached();
  await switchLanguage(page);
});

test('the manifest describes an installable app', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await page.evaluate(async (path) => (await fetch(path)).json(), href!);
  const background = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--c-bg').trim()
  );
  expect(manifest).toMatchObject({
    name: SITE.title,
    short_name: SITE.title,
    start_url: '/',
    display: 'standalone',
    background_color: background,
    theme_color: background
  });
  for (const { src, sizes } of manifest.icons) {
    const size = await page.evaluate(async (path) => {
      const image = new Image();
      image.src = path;
      await image.decode();
      return `${image.naturalWidth}x${image.naturalHeight}`;
    }, src);
    expect(size, src).toBe(sizes);
  }
});

test.describe('sound', () => {
  // Listen in on whatever reaches the speakers, or the media stream that WebKit plays.
  function probe() {
    if (typeof AudioNode === 'undefined') return;
    const { connect } = AudioNode.prototype;
    AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
      const [node] = args;
      if (node instanceof AudioDestinationNode || node instanceof MediaStreamAudioDestinationNode) {
        const tap = new AnalyserNode(this.context);
        Reflect.apply(connect, this, [tap]);
        (window as Probed).tap = tap;
      }
      return Reflect.apply(connect, this, args);
    } as typeof connect;
  }

  /** The state of the real AudioContext, once its output carries a signal. */
  const output = (page: Page) =>
    page.evaluate(() => {
      const { tap } = window as Probed;
      if (!tap) return 'no engine';
      const frame = new Float32Array(tap.fftSize);
      tap.getFloatTimeDomainData(frame);
      return frame.some((sample) => Math.abs(sample) > 0.0005) ? tap.context.state : 'silent';
    });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(probe);
    await visit(page);
    test.skip(
      !(await page.evaluate(() => 'AudioContext' in window)),
      'This browser engine has no Web Audio (Playwright WebKit on Windows)'
    );
  });

  test('begin plays offline after one visit', async ({ page, host }) => {
    await goOffline(page, host);
    await page.reload({ waitUntil: 'networkidle' });
    await index(page).nth(2).click();
    await expect(title(page)).toHaveText(t(sessions[2].titleKey));
    expect(await output(page)).toBe('no engine');
    await page.getByRole('button', { name: t('control.begin'), exact: true }).click();
    await expect.poll(() => output(page)).toBe('running');
  });

  test('begin still works after a deploy, and an update does not stop the sound', async ({
    page,
    host
  }) => {
    await deploy(page, host);
    expect(await output(page)).toBe('no engine');
    await page.getByRole('button', { name: t('control.begin'), exact: true }).click();
    await expect.poll(() => output(page)).toBe('running');
    await deploy(page, host);
    await page.getByRole('link', { name: t('nav.about'), exact: true }).click();
    await expect(title(page)).toHaveText(t('page.about'));
    expect(await sameTab(page)).toBe(true);
    await expect.poll(() => output(page)).toBe('running');
  });
});
