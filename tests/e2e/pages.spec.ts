import { existsSync, readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { sessions } from '../../src/content/sessions';
import { SITE } from '../../src/lib/config';
import { t } from '../../src/lib/i18n';
import { checkAccessibility, test } from './fixtures';

const pages = [
  ['/safety/', 'safety'],
  ['/about/', 'about'],
  ['/contribute/', 'contribute'],
  ['/404/', 'notFound']
] as const;

const sizes = [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 }
];

for (const [path, name] of pages) {
  for (const colorScheme of ['dark', 'light'] as const) {
    test(`${path} in ${colorScheme}`, async ({ page, browserName }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      const title = t(`page.${name}`);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveText(title);
      await expect(page).toHaveTitle([title, t('site.title')].join(t('separator')));
      await expect(page.locator('meta[name=description]')).toHaveAttribute(
        'content',
        t(`meta.${name}`)
      );
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', SITE.url + path);
      // A name in braces that no link or command filled in.
      await expect(page.getByRole('main')).not.toHaveText(/[{}]|undefined/);

      for (const viewport of sizes) {
        await page.setViewportSize(viewport);
        await checkAccessibility(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
          viewport.width
        );
        if (browserName === 'chromium') {
          await page.screenshot({
            path: `.artifacts/screenshots/${name}-${viewport.width}x${viewport.height}-${colorScheme}.png`,
            animations: 'disabled'
          });
        }
      }
    });
  }
}

test('links on their own line are touch targets, and 320px does not scroll sideways', async ({
  page
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const [path] of pages) {
    // Leaving mid-load cancels SvelteKit's background imports, which WebKit reports as errors.
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const heights = await page
      .getByRole('main')
      .getByRole('link')
      .evaluateAll((links) =>
        links
          .filter((link) => link.parentElement?.textContent?.trim() === link.textContent?.trim())
          .map((link) => link.getBoundingClientRect().height)
      );
    expect(heights.length, path).toBeGreaterThan(0);
    expect(Math.min(...heights), path).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
  }
});

test('/safety makes every point in CONTENT §4', async ({ page }) => {
  await page.goto('/safety/');
  for (const point of [
    'Nothing on this site is medical advice',
    'No station is a remedy for any condition, or meant to manage one',
    'Talk to a doctor before using rhythmic sound',
    'epilepsy or a history of seizures',
    'a hearing condition',
    'an implanted medical device',
    'Stop if you feel uncomfortable, dizzy or anxious',
    'Do not listen while driving or operating machinery',
    'Keep the volume moderate',
    'The site never flashes',
    'Rhythmic sound can still affect some people'
  ]) {
    await expect(page.getByRole('main')).toContainText(point);
  }
});

test('the example on /about matches the catalog', async ({ page }) => {
  const { carrierHz, timeline } = sessions[0].tone!;
  const [{ beatHz }] = timeline;
  await page.goto('/about/');
  await expect(page.getByRole('main')).toContainText(
    `${carrierHz} Hz in one ear and ${carrierHz + beatHz} Hz in the other make a ${beatHz} Hz beat.`
  );
});

test('every repository file and command named on the pages exists', async ({ page }) => {
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
  const root = `${SITE.repoUrl}/blob/main/`;
  for (const path of ['/about/', '/contribute/']) {
    await page.goto(path);
    const files = await page
      .locator(`main a[href^="${root}"]`)
      .evaluateAll((links, { length }) => links.map((a) => a.getAttribute('href')!.slice(length)), {
        length: root.length
      });
    expect(files.length, path).toBeGreaterThan(0);
    for (const file of files) expect(existsSync(file), file).toBe(true);
  }
  const commands = await page.locator('main code').allTextContents();
  expect(commands).toHaveLength(3);
  for (const command of commands) {
    expect(Object.keys(scripts)).toContain(command.replace('npm run ', ''));
  }
});

test('an unknown address matches the static 404 page and leads back', async ({ page }) => {
  const main = page.getByRole('main');
  await page.goto('/404/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  const hosted = await main.ariaSnapshot();
  const response = await page.goto('/missing-page/');
  expect(response?.status()).toBe(404);
  expect(await main.ariaSnapshot()).toBe(hosted);
  await main.getByRole('link', { name: t('notFound.home') }).click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('h1')).toHaveText(t(sessions[0].titleKey));
});

test.describe('a connection that drops', () => {
  // A cached copy would load the page and hide the failure.
  test.use({ serviceWorkers: 'block' });

  test('leaves a page that can be reloaded', async ({ page, context }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await context.setOffline(true);
    await page
      .getByRole('contentinfo')
      .getByRole('link', { name: t('nav.about') })
      .click();
    await expect(page.locator('h1')).toHaveText(t('page.error'));
    await expect(page.getByRole('main')).toContainText(t('loadError.text'));
    await checkAccessibility(page);
    await context.setOffline(false);
    await page.getByRole('button', { name: t('loadError.reload') }).click();
    await expect(page.locator('h1')).toHaveText(t('page.about'));
  });
});
