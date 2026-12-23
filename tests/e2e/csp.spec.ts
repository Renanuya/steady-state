import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { expect } from '@playwright/test';
import { serveBuild } from '../../scripts/serve-build.ts';
import { t } from '../../src/lib/i18n';
import { tr } from '../../src/lib/i18n/tr';
import { test as base } from './fixtures';

// The exact policy of every page, without the script hashes. Loosening it has to happen here too.
const POLICY =
  "default-src 'none'; worker-src 'self'; connect-src 'self'; font-src 'self'; " +
  "img-src 'self' data:; manifest-src 'self'; media-src 'self' blob:; script-src 'self'; " +
  "style-src 'self'; base-uri 'none'; form-action 'none'";

// The hidden harness prerenders its volume fill as a style attribute, which the policy blocks.
// This fails as soon as that is fixed: empty the list then.
const KNOWN = ['/dev/engine/ style-src-attr inline'];

const PERMISSIONS = [
  'autoplay=(self)',
  'screen-wake-lock=(self)',
  'camera=()',
  'microphone=()',
  'geolocation=()'
];

const CLEAN = { events: [], console: [] };
const SAFARI =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15';

type Reporting = Window & { reportViolation(violation: string): void };
type Violations = { events: string[]; console: string[] };

const test = base.extend<{ violations: () => Promise<Violations> }, { site: string }>({
  // `vite preview` ignores vercel.json, so these tests bring their own server.
  // CSP_URL runs the same checks against a deployment (docs/DEPLOY.md).
  site: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      if (process.env.CSP_URL) return use(process.env.CSP_URL);
      const server = await serveBuild();
      await use(`http://localhost:${(server.address() as AddressInfo).port}`);
      server.close();
    },
    { scope: 'worker' }
  ],
  baseURL: ({ site }, use) => use(site),
  violations: async ({ page }, use) => {
    const found: Violations = { events: [], console: [] };
    page.on('console', (message) => {
      if (/security policy|permissions.policy/i.test(message.text()))
        found.console.push(message.text());
    });
    await page.exposeFunction('reportViolation', (violation: string) => {
      found.events.push(violation);
    });
    await page.addInitScript(() => {
      addEventListener('securitypolicyviolation', ({ effectiveDirective, blockedURI }) =>
        (window as unknown as Reporting).reportViolation(
          [location.pathname, effectiveDirective, blockedURI].join(' ')
        )
      );
    });
    await use(async () => {
      // Browsers queue the events. Without this turn of the event loop the last ones go unnoticed.
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve)));
      return found;
    });
  }
});

test('every page carries the policy and hydrates within it', async ({ page, violations }) => {
  const routes = readdirSync('build', { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('index.html'))
    .map((file) => `/${file.replaceAll('\\', '/').slice(0, -'index.html'.length)}`);
  expect(routes).toContain('/dev/engine/');
  for (const route of [...routes, '/missing-page/']) {
    await test.step(route, async () => {
      await page.goto(route);
      const policy = await page
        .locator('meta[http-equiv="content-security-policy"]')
        .getAttribute('content');
      expect(policy!.replace(/ 'sha256-[^']+'/g, '')).toBe(POLICY);
      // A meta policy does not cover what precedes it, so the browser would not miss the hash of
      // the pre-paint script. Dev and any server-rendered page send a header, which does.
      for (const code of await page.locator('script:not([src])').allTextContents()) {
        expect(policy).toContain(createHash('sha256').update(code).digest('base64'));
      }
      // The dialog opens only after hydration.
      await expect(async () => {
        await page.getByRole('button', { name: t('shortcuts.title') }).click();
        await expect(page.getByRole('dialog')).toBeVisible({ timeout: 500 });
      }).toPass();
    });
  }
  const { events, console } = await violations();
  expect(events).toEqual(KNOWN);
  expect(console).toHaveLength(KNOWN.length);
});

test('navigation, themes and languages stay within the policy', async ({ page, violations }) => {
  await page.goto('/');
  const links = page.locator('nav a[href^="/"]');
  for (const link of await links.all()) {
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
  // SvelteKit's route announcer still hides after losing its style attribute (svelte.config.js).
  await expect(page.locator('#svelte-announcer')).toHaveCSS('clip-path', 'inset(50%)');
  for (const theme of ['dark', 'light', 'auto'] as const) {
    await page.getByRole('button', { name: /theme:/ }).click();
    await expect(page.getByRole('button', { name: t(`theme.${theme}`) })).toBeVisible();
  }
  await page.getByRole('button', { name: t('locale.trName') }).click();
  await expect(page.getByRole('heading', { name: tr['nav.sessions'] })).toBeVisible();
  expect(await violations()).toEqual(CLEAN);
});

for (const [output, userAgent] of [
  ['the speakers', undefined],
  // Chromium takes the media stream bridge when it looks like Safari.
  ['the iOS media element', SAFARI]
] as const) {
  test.describe(output, () => {
    test.use({ userAgent });

    test(`Begin plays through ${output} within the policy`, async ({
      page,
      browserName,
      violations
    }) => {
      test.skip(!!userAgent && browserName === 'webkit', 'WebKit takes this path undisguised');
      await page.goto('/');
      test.skip(
        !(await page.evaluate(() => 'AudioContext' in window)),
        'This browser build has no Web Audio (Playwright WebKit on Windows)'
      );
      await page.getByRole('button', { name: t('control.begin'), exact: true }).click();
      // Elapsed time follows the audio clock, so this needs a running context.
      await expect(page.getByText('00:02 / ∞')).toBeVisible();
      if (userAgent) {
        const played = page.locator('audio').evaluate((element: HTMLAudioElement) => {
          return !element.paused && element.currentTime > 0;
        });
        expect(await played).toBe(true);
      }
      await page.getByRole('link', { name: t('nav.about'), exact: true }).click();
      await expect(page.locator('h1')).toHaveText(t('page.about'));
      await page.getByRole('button', { name: t('control.pauseName') }).click();
      expect(await violations()).toEqual(CLEAN);
    });
  });
}

test('the pre-paint script works before the app arrives', async ({ page, violations }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ss:theme', 'light');
    localStorage.setItem('ss:locale', 'tr');
  });
  let arrive = () => {};
  const arrival = new Promise<void>((resolve) => (arrive = resolve));
  await page.route('**/_app/immutable/entry/**', async (route) => {
    await arrival;
    await route.fallback();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForFunction(
    () => document.body && getComputedStyle(document.body).visibility === 'hidden',
    undefined,
    // WebKit holds back animation frames, the default, while nothing is visible.
    { polling: 50 }
  );
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  // After two seconds its timer shows the page as it is.
  await expect(page.getByRole('heading', { name: t('nav.sessions') })).toBeVisible();
  arrive();
  await expect(page.getByRole('heading', { name: tr['nav.sessions'] })).toBeVisible();
  expect(await violations()).toEqual(CLEAN);
});

test('returning Turkish readers do not wait for that timer', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ss:locale', 'tr');
    // Without the timer, only the app can show the page.
    const { setTimeout } = window;
    window.setTimeout = ((handler: () => void, delay?: number) =>
      delay === 2000 ? 0 : setTimeout(handler, delay)) as typeof window.setTimeout;
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: tr['nav.sessions'] })).toBeVisible();
});

test('injected code neither runs nor calls out', async ({ page, violations }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.head.append(script);
    document.body.insertAdjacentHTML('beforeend', '<b onclick="window.injected = true"></b>');
    (document.body.lastElementChild as HTMLElement).click();
    const sent = await fetch('https://example.com/').then(
      () => true,
      () => false
    );
    return { injected: 'injected' in window, sent };
  });
  expect(result).toEqual({ injected: false, sent: false });
  expect((await violations()).events).toEqual([
    '/ script-src-elem inline',
    '/ script-src-attr inline',
    '/ connect-src https://example.com/'
  ]);
});

test('responses carry the security and cache headers', async ({ page, request }) => {
  await page.goto('/');
  const asset = await page.locator('link[rel="stylesheet"]').first().getAttribute('href');
  for (const [path, cache] of [
    ['/', 'no-cache'],
    ['/about/', 'no-cache'],
    ['/missing-page/', 'no-cache'],
    ['/service-worker.js', 'no-cache'],
    [asset!, 'public, max-age=31536000, immutable']
  ]) {
    const headers = (await request.get(path)).headers();
    expect(headers, path).toMatchObject({
      'cache-control': cache,
      'content-security-policy': "frame-ancestors 'none'",
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer'
    });
    const permissions = headers['permissions-policy'].split(', ');
    expect(permissions).toEqual(expect.arrayContaining(PERMISSIONS));
  }
});
