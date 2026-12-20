import { expect } from '@playwright/test';
import { t } from '../../src/lib/i18n';
import { checkAccessibility, test } from './fixtures';

const sizes = [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 }
];

for (const colorScheme of ['dark', 'light'] as const) {
  for (const viewport of sizes) {
    const name = `${viewport.width}x${viewport.height}-${colorScheme}`;

    test(`shell at ${name}`, async ({ page, browserName }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const main = await page.getByRole('main').boundingBox();
      const index = await page.getByRole('navigation', { name: t('nav.sessions') }).boundingBox();
      if (viewport.width >= 1024) {
        expect(index!.x + index!.width).toBeLessThanOrEqual(main!.x);
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
          viewport.height
        );
        await expect(page.getByText(t('notice.headphones'))).toBeInViewport({ ratio: 1 });
      }
      if (viewport.width === 1440) {
        const bodySize = await page
          .locator('body')
          .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        const begin = page.getByRole('button', { name: t('control.begin') });
        const beginSize = await begin.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(bodySize).toBeGreaterThanOrEqual(16);
        expect(beginSize).toBeGreaterThanOrEqual(24);
      }
      if (viewport.width < 1024) {
        expect(main!.y + main!.height).toBeLessThanOrEqual(index!.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      await expect(page.locator('[data-transport]')).toHaveCount(0);
      await checkAccessibility(page);
      if (browserName === 'chromium') {
        await page.screenshot({
          path: `.artifacts/screenshots/${name}.png`,
          animations: 'disabled'
        });
      }
    });
  }
}

test('320px reflow and touch targets', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const controls = page.locator('header a, button:visible, input:visible, nav a');
  for (const control of await controls.all()) {
    const box = await control.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('rows and shortcuts reflow at double text size', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
    return document.fonts.ready;
  });
  const rows = page.getByRole('navigation', { name: t('nav.sessions') }).getByRole('link');
  for (const row of await rows.all()) {
    const lines = await row.evaluate(
      (element) =>
        element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight)
    );
    expect(lines).toBeLessThanOrEqual(4);
  }
  await page.getByRole('button', { name: t('shortcuts.title') }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const colorScheme of ['dark', 'light'] as const) {
  test(`mobile playing preview stays reachable in ${colorScheme}`, async ({
    page,
    browserName
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme });
    await page.goto('/dev/ui/');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('a[href^="/dev/ui"]')).toHaveCount(0);

    const bar = page.locator('[data-transport]');
    await expect(bar).toBeInViewport({ ratio: 1 });
    await expect(bar).toContainText(t('title.alpha10'));
    await expect(bar.getByRole('button', { name: t('control.pause') })).toBeVisible();
    const initial = await bar.boundingBox();
    expect(initial!.y + initial!.height).toBeCloseTo(844, 0);
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.getByRole('contentinfo')).toBeInViewport({ ratio: 1 });
    expect(await bar.boundingBox()).toEqual(initial);
    await checkAccessibility(page);
    if (browserName === 'chromium') {
      await page.screenshot({
        path: `.artifacts/screenshots/playing-390x844-${colorScheme}.png`,
        animations: 'disabled'
      });
    }

    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(bar).toBeHidden();
  });
}
