import { expect } from '@playwright/test';
import { t } from '../../src/lib/i18n';
import { test } from './fixtures';

const sizes = [
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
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
      } else {
        expect(main!.y + main!.height).toBeLessThanOrEqual(index!.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      if (browserName === 'chromium') {
        await page.screenshot({ path: `.artifacts/screenshots/${name}.png` });
      }
    });
  }
}

test('320px reflow and touch targets', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const controls = page.locator('header a, button:visible, nav a');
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
