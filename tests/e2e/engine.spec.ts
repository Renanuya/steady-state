import { expect, type Page } from '@playwright/test';
import { t } from '../../src/lib/i18n';
import { installAnalyser, type ProbedPage } from './analyser';
import { checkAccessibility, test } from './fixtures';

const path = '/dev/engine/';

function state(page: Page) {
  return page.evaluate(() => (window as ProbedPage).audioProbe?.ctx.state);
}

function measurement(page: Page) {
  return page.evaluate(() => (window as ProbedPage).audioProbe?.measurement);
}

test('the hidden harness starts only on demand, fades in and suspends after stop', async ({
  page
}) => {
  await page.addInitScript(installAnalyser);
  await page.goto(path);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('nav a[href*="/dev/engine"]')).toHaveCount(0);
  await expect(page.getByText(t('notice.volume'), { exact: false })).toBeVisible();
  await expect(page.getByText(t('notice.headphones'), { exact: false })).toBeVisible();
  const begin = page.getByRole('button', { name: t('control.begin') });
  const stop = page.getByRole('button', { name: t('control.stop') });
  await expect(stop).toBeDisabled();
  expect(await state(page)).toBeUndefined();
  await begin.click();
  await expect.poll(() => state(page)).toBe('running');
  await expect(page.getByText('L 220.00 Hz')).toBeVisible();
  await expect(page.getByText('R 230.00 Hz')).toBeVisible();
  await expect.poll(async () => (await measurement(page))?.elapsed).toBeGreaterThan(2.5);
  const stats = (await measurement(page))!;
  await test
    .info()
    .attach('analyser', { body: JSON.stringify(stats), contentType: 'application/json' });
  expect(stats.gap).toBe(false);
  expect(stats.firstRms).not.toBeNull();
  expect(stats.firstRms).toBeLessThan(0.001);
  expect(stats.peak).toBeGreaterThan(0.001);
  expect(stats.peak).toBeLessThanOrEqual(0.5);
  await checkAccessibility(page);
  await stop.click();
  await expect.poll(() => state(page)).toBe('suspended');
  await expect(begin).toBeEnabled();
  await expect(page.getByText(t('engine.idle')).first()).toBeVisible();
  await begin.click();
  await expect.poll(() => state(page)).toBe('running');
  await page.getByRole('link', { name: t('site.name') }).click();
  await expect.poll(() => state(page)).toBe('suspended');
});

test('the harness updates real frequencies and switches tone and noise layers', async ({
  page
}) => {
  await page.goto(path);
  const mode = page.getByRole('combobox', { name: t('engine.mode') });
  const noise = page.getByRole('combobox', { name: t('engine.noise') });
  const volume = page.getByRole('slider', { name: t('engine.volume') });
  await expect(volume).toHaveValue('35');
  await volume.press('ArrowRight');
  await expect(volume).toHaveValue('36');
  await page.getByRole('button', { name: t('control.begin') }).click();
  await expect(page.getByText('Δ 10.00 Hz')).toBeVisible();
  await page.getByLabel(t('engine.carrier')).fill('240');
  await page.getByLabel(t('engine.beat')).fill('14');
  await expect(page.getByText('R 254.00 Hz')).toBeVisible();
  await mode.selectOption('isochronic');
  await expect(page.getByText('R 240.00 Hz')).toBeVisible();
  await expect(page.getByText(t('notice.headphones'), { exact: false })).toHaveCount(0);
  await page.getByLabel(t('engine.beat')).fill('45');
  await expect(page.getByText('Beat 45.00 Hz')).toBeVisible();
  await mode.selectOption('binaural');
  await expect(page.getByText(t('engine.clamped'), { exact: false })).toBeVisible();
  await expect(page.getByText('R 270.00 Hz')).toBeVisible();
  await page.getByLabel(t('engine.beat')).fill('14');
  await expect(page.getByText(t('engine.clamped'), { exact: false })).toHaveCount(0);
  await mode.selectOption('monaural');
  await expect(page.getByText('f₂ 254.00 Hz')).toBeVisible();
  await noise.selectOption('pink');
  await mode.selectOption('off');
  await expect(page.getByText(t('engine.noiseOnly')).first()).toBeVisible();
  await page.getByRole('button', { name: t('control.stop') }).click();
  await expect(page.getByRole('button', { name: t('control.begin') })).toBeEnabled();
});

for (const colorScheme of ['dark', 'light'] as const) {
  test(`engine controls reflow and pass axe in ${colorScheme}`, async ({ page, browserName }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of [
      [390, 844],
      [820, 1180],
      [1440, 900],
      [320, 844]
    ]) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (browserName === 'chromium' && width !== 320) {
        await page.screenshot({
          path: `.artifacts/screenshots/engine-${width}x${height}-${colorScheme}.png`
        });
      }
    }
    await checkAccessibility(page);
    for (const control of await page.locator('main :is(input, button, select)').all()) {
      const bounds = await control.boundingBox();
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      expect(bounds!.width).toBeGreaterThanOrEqual(44);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
