import { expect, type Page } from '@playwright/test';
import { en } from '../../src/lib/i18n/en';
import { tr } from '../../src/lib/i18n/tr';
import { checkAccessibility, test } from './fixtures';

const routes = [
  '/',
  '/s/alpha-10',
  '/s/theta-6',
  '/s/beta-14',
  '/s/brown-noise',
  '/s/white-noise',
  '/science',
  '/science/myths',
  '/safety',
  '/about',
  '/contribute',
  '/dev/engine',
  '/no-such-page'
];
type Key = keyof typeof en;

// Values that are the same in both languages: names, licenses, units, symbols and loanwords.
const identical = new Set<string>([
  ...(['site.name', 'site.title', 'nav.site', 'locale.enName', 'locale.trName'] as Key[]),
  ...(['band.beta', 'title.beta14', 'mode.binaural', 'mode.monaural', 'refs.doi'] as Key[]),
  ...(['about.codeLicense', 'about.textLicense', 'about.presetsLicense'] as Key[]),
  ...(['about.fontLicense', 'control.level', 'readout.hz', 'engine.hz'] as Key[]),
  ...(['locale.en', 'locale.tr', 'key.session', 'key.mute', 'key.theme'] as Key[]),
  ...(['engine.first', 'engine.second', 'engine.difference'] as Key[])
]);
const hasWords = (text: string) => /\p{L}/u.test(text.replace(/\{\w+\}/g, ''));
const english = (Object.keys(en) as Key[])
  .filter((key) => hasWords(en[key]) && !identical.has(key))
  .map((key) => ({ key, pattern: asPattern(en[key]) }));

/** Matches a whole message, whatever its placeholders hold. */
function asPattern(text: string) {
  const parts = text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\{\w+\}/);
  const source = parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.{1,40}?');
  return new RegExp(`^${source}$`, 'i');
}

/** Text blocks, single text nodes, accessible names and page metadata. Paper titles stay English. */
function readTexts(page: Page) {
  return page.evaluate(() => {
    const texts = new Set<string>([document.title]);
    const add = (text?: string | null) => text && texts.add(text.replace(/\s+/g, ' ').trim());
    add(document.querySelector('meta[name="description"]')?.getAttribute('content'));
    for (const element of document.body.querySelectorAll<HTMLElement>('*')) {
      if (element.closest('script, style, cite, a[href*="doi.org"]')) continue;
      if (!element.checkVisibility()) continue;
      for (const name of ['aria-label', 'aria-valuetext', 'title', 'alt', 'placeholder'])
        add(element.getAttribute(name));
      add(element.textContent);
      for (const node of element.childNodes)
        if (node.nodeType === Node.TEXT_NODE) add(node.textContent);
    }
    return [...texts].filter(Boolean);
  });
}

async function open(page: Page, route: string) {
  // Leaving mid-load cancels SvelteKit's background imports, which WebKit reports as errors.
  await page.goto(route, { waitUntil: 'networkidle' });
  if ((await page.locator('html').getAttribute('lang')) !== 'tr')
    await page.getByRole('button', { name: en['locale.trName'] }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.locator('html')).not.toHaveAttribute('data-locale-pending');
  await page.evaluate(() => document.fonts.ready);
}

test('only the listed values are the same in both languages', () => {
  const same = (Object.keys(en) as Key[]).filter((key) => hasWords(en[key]) && en[key] === tr[key]);
  expect(same.filter((key) => !identical.has(key))).toEqual([]);
});

test('placeholders survive and never carry a suffix', () => {
  const names = (text: string) => [...new Set(text.match(/\{\w+\}/g))].sort();
  for (const key of Object.keys(en) as Key[]) {
    expect(names(tr[key]), key).toEqual(names(en[key]));
    expect(tr[key], key).not.toMatch(/\}['’\p{L}]/u);
  }
});

for (const route of routes) {
  test(`${route} is Turkish`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await open(page, route);
    const texts = await readTexts(page);
    const left = english.filter(({ pattern }) => texts.some((text) => pattern.test(text)));
    expect(left.map(({ key }) => key)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await checkAccessibility(page);
  });
}

test('the choice survives a reload', async ({ page }) => {
  await open(page, '/');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.getByRole('button', { name: tr['control.begin'] })).toBeVisible();
});

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 900 }
]) {
  test(`control labels stay on one line at ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const route of ['/', '/s/brown-noise']) {
      await open(page, route);
      const labels = page.locator('main label > span:first-child, main .timer > span');
      await expect(labels).toHaveCount(route === '/' ? 4 : 3);
      for (const label of await labels.all()) {
        const { lines, text, column } = await label.evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const tops = [...range.getClientRects()].map(({ top }) => Math.round(top));
          const row = element.getBoundingClientRect();
          return {
            lines: new Set(tops).size,
            text: range.getBoundingClientRect().width,
            column: row.width
          };
        });
        const name = await label.textContent();
        expect(lines, name!).toBe(1);
        expect(text, name!).toBeLessThanOrEqual(column + 0.5);
      }
    }
    for (const [route, name] of [
      ['/', 'home'],
      ['/science', 'science']
    ]) {
      await open(page, route);
      await page.screenshot({
        path: `.artifacts/screenshots/tr-${name}-${viewport.width}.png`,
        animations: 'disabled'
      });
    }
  });
}

test('the headphone notice is fully visible at 1280x720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page, '/');
  await expect(page.getByText(tr['notice.headphones'])).toBeInViewport({ ratio: 1 });
});

test('a returning reader gets correctly labelled English if Turkish does not load', async ({
  page
}) => {
  await page.addInitScript(() => localStorage.setItem('ss:locale', 'tr'));
  await page.goto('/safety/');
  await expect(page.locator('button[lang="tr"]')).toHaveAttribute('aria-pressed', 'true');
  const chunk = await page.evaluate(async () => {
    const urls = performance.getEntriesByType('resource').map(({ name }) => name);
    for (const url of urls.filter((name) => name.endsWith('.js'))) {
      if ((await (await fetch(url)).text()).includes('Ekranda çakan ışık yok')) return url;
    }
  });
  expect(chunk).toBeDefined();
  await page.route(chunk!, (route) => route.abort());
  await page.reload();
  await expect(page.locator('html')).not.toHaveAttribute('data-locale-pending');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Safety');
});
