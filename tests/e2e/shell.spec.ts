import { expect } from '@playwright/test';
import { t } from '../../src/lib/i18n';
import { sessions } from '../../src/content/sessions';
import { checkAccessibility, test } from './fixtures';

test('the skip link receives the first Tab and takes focus to the stage', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: t('nav.skip') });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await expect(skip).toHaveCSS('outline-style', 'solid');
  const width = await skip.evaluate((link) => parseFloat(getComputedStyle(link).outlineWidth));
  expect(width).toBeGreaterThanOrEqual(2);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: t('control.previousName') })).toBeFocused();
  await page.keyboard.press('Tab');
  const begin = page.getByRole('button', { name: t('control.begin') });
  await expect(begin).toBeFocused();
  await expect(begin).toHaveCSS('outline-style', 'solid');
  const active = page.getByRole('link', { name: /001/ });
  await expect(begin).toHaveCSS(
    'background-color',
    await active.evaluate((el) => getComputedStyle(el).backgroundColor)
  );
});

test('the shortcuts dialog closes with Escape and returns focus', async ({ page }) => {
  await page.goto('/');
  const open = page.getByRole('button', { name: t('shortcuts.title') });
  for (const target of [
    page.getByRole('link', { name: t('nav.skip') }),
    page.getByRole('link', { name: t('site.name') }),
    page.getByRole('button', { name: t('locale.enName') }),
    page.getByRole('button', { name: t('locale.trName') }),
    page.getByRole('button', { name: t('theme.auto') }),
    open
  ]) {
    await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
  }
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: t('shortcuts.title') });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('kbd')).toHaveCount(7);
  const close = dialog.getByRole('button', { name: t('shortcuts.close') });
  await expect(dialog.getByRole('button', { name: t('shortcuts.on') })).toBeFocused();
  await checkAccessibility(page);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(open).toBeFocused();
  await open.click();
  await close.click();
  await expect(open).toBeFocused();
});

test('the saved theme is applied before the body is parsed, even against the OS', async ({
  page
}) => {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (!document.body) return;
      observer.disconnect();
      const root = document.documentElement;
      root.dataset.themeAtBody = root.dataset.theme ?? 'auto';
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const root = page.locator('html');
  const toggle = page.getByRole('button', { name: /theme:/ });
  await expect(toggle).toHaveAccessibleName(t('theme.auto'));
  await expect(root).not.toHaveAttribute('data-theme');
  for (const theme of ['dark', 'light', 'auto'] as const) {
    await toggle.click();
    await expect(toggle).toHaveAccessibleName(t(`theme.${theme}`));
    expect(await page.evaluate(() => localStorage.getItem('ss:theme'))).toBe(theme);
    await page.reload();
    await expect(root).toHaveAttribute('data-theme-at-body', theme);
    await expect(toggle).toHaveAccessibleName(t(`theme.${theme}`));
    if (theme === 'auto') await expect(root).not.toHaveAttribute('data-theme');
    else await expect(root).toHaveAttribute('data-theme', theme);
    await expect(root).toHaveCSS('color-scheme', theme === 'auto' ? 'dark' : theme);
    if (theme === 'dark') await page.emulateMedia({ colorScheme: 'dark' });
  }
});

test('blocked storage still permits theme changes for this visit', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Unavailable', 'SecurityError');
      }
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: t('theme.auto') }).click();
  await expect(page.getByRole('button', { name: t('theme.dark') })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('an idle page stays silent and the session index navigates', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('audio, [data-transport]')).toHaveCount(0);
  for (const key of ['readout.left', 'readout.right', 'readout.beat'] as const) {
    await expect(page.getByText(t(key), { exact: true })).toBeVisible();
  }
  await expect(page.getByText(t('notice.volume'))).toBeVisible();
  await expect(page.locator('figcaption')).toContainText(/Beat 10\.00 Hz.*1 s window/s);
  await expect(page.getByText(t('air.off'))).toBeVisible();
  await expect(page.getByRole('slider')).toHaveCount(1);
  await page.getByText(t('control.tuning')).click();
  await expect(page.getByRole('slider')).toHaveCount(3);
  const index = page.getByRole('navigation', { name: t('nav.sessions') });
  for (const session of sessions) {
    const row = index.getByRole('link').nth(session.number - 1);
    await row.click();
    await expect(page).toHaveURL(`/s/${session.slug}/`);
    await expect(page.locator('h1')).toHaveText(t(session.titleKey));
    await expect(row).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText(t(session.pitchKey))).toBeInViewport();
    await expect(page.getByText(t(session.whenKey))).toBeVisible();
    await expect(page.getByText(t(session.soundKey))).toBeVisible();
    await expect(page.locator('.evidence')).toContainText(t(session.evidence.summaryKey));
    await expect(
      page.getByText(t('session.evidence').replace('{grade}', session.evidence.grade))
    ).toBeVisible();
    await expect(page.getByText(t('notice.headphones'))).toHaveCount(
      session.needs.headphones ? 1 : 0
    );
    if (session.tone) {
      const { carrierHz, timeline, mode } = session.tone;
      const beat = timeline[0].beatHz;
      await expect(page.locator('figcaption')).toContainText(`${beat.toFixed(2)} Hz`);
      const readout = page
        .locator('[aria-live="polite"]')
        .filter({ hasText: t('readout.preview') });
      await expect(readout).toContainText(`${t('readout.left')} ${carrierHz.toFixed(2)} Hz`);
      if (mode === 'binaural') {
        await expect(readout).toContainText(
          `${t('readout.right')} ${(carrierHz + beat).toFixed(2)} Hz`
        );
      }
    } else {
      await expect(page.locator('figcaption')).toContainText(t('meter.sample'));
      await expect(page.locator('.readout')).toHaveCount(0);
    }
  }
  await page.getByRole('link', { name: t('site.name') }).click();
  await expect(page.locator('h1')).toHaveText(t(sessions.at(-1)!.titleKey));
});

test('only the cursor moves, and reduced motion stops it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const cursor = page.getByText(t('site.cursor'), { exact: true });
  await expect(cursor).toHaveCSS('animation-duration', '1s');
  await expect(cursor).toHaveCSS('animation-timing-function', /steps\(1|step-end/);
  await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(cursor).toHaveCSS('animation-name', 'none');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});
