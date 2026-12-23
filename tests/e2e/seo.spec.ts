import { readdirSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { sessions } from '../../src/content/sessions';
import { SITE } from '../../src/lib/config';
import { test } from './fixtures';

// Without scripts the browser shows what a crawler gets: the prerendered HTML.
test.use({ javaScriptEnabled: false });

async function sitemap(page: Page) {
  const response = await page.request.get('/sitemap.xml', { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('xml');
  return page.evaluate(
    (xml) => {
      const { documentElement: root } = new DOMParser().parseFromString(xml, 'application/xml');
      if (root.localName !== 'urlset') throw new Error(root.textContent ?? 'Not a sitemap');
      return Array.from(root.children, (url) => url.firstElementChild!.textContent!);
    },
    await response.text()
  );
}

test('the sitemap lists every public page and session once', async ({ page }) => {
  const urls = await sitemap(page);
  expect(urls.filter((url) => !url.startsWith(`${SITE.url}/`))).toEqual([]);
  const paths = urls.map((url) => url.slice(SITE.url.length));
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toEqual(
    expect.arrayContaining([
      '/',
      '/science/',
      '/science/myths/',
      '/safety/',
      '/about/',
      '/contribute/',
      ...sessions.map(({ slug }) => `/s/${slug}/`)
    ])
  );
  expect(paths.filter((path) => /^\/(dev|404)\b/.test(path))).toEqual([]);
});

test('every sitemap URL loads without a redirect and is its own canonical', async ({ page }) => {
  for (const url of await sitemap(page)) {
    const path = url.slice(SITE.url.length);
    const response = await page.goto(path);
    expect.soft(response?.status(), path).toBe(200);
    expect.soft(response?.request().redirectedFrom(), path).toBeNull();
    await expect.soft(page.locator('link[rel="canonical"]'), path).toHaveAttribute('href', url);
    await expect.soft(page.locator('meta[name="robots"][content*="noindex"]'), path).toHaveCount(0);
  }
});

test('every sitemap URL has its own title and description', async ({ page }) => {
  const seen = new Map<string, string>();
  for (const url of await sitemap(page)) {
    const path = url.slice(SITE.url.length);
    await page.goto(path);
    const title = await page.locator('head > title').textContent();
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    for (const text of [title, description]) {
      expect(text, path).toBeTruthy();
      expect.soft(seen.get(text!), `${path} repeats "${text}"`).toBeUndefined();
      seen.set(text!, path);
    }
  }
});

for (const name of readdirSync('src/routes/dev')) {
  test(`/dev/${name}/ asks not to be indexed`, async ({ page }) => {
    const response = await page.goto(`/dev/${name}/`);
    expect(response?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
}

test('robots.txt points to the sitemap and blocks nothing', async ({ request }) => {
  const response = await request.get('/robots.txt', { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const lines = (await response.text()).split('\n');
  expect(lines).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
  expect(lines.filter((line) => /^disallow:\s*\S/i.test(line))).toEqual([]);
});
