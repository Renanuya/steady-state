import { expect } from '@playwright/test';
import { sessions } from '../../src/content/sessions';
import { t } from '../../src/lib/i18n';
import { test, checkAccessibility } from './fixtures';

const routes = [
  ['/', sessions[0].titleKey],
  ...sessions.map((session) => [`/s/${session.slug}/`, session.titleKey] as const),
  ['/science/', 'page.science'],
  ['/science/myths/', 'page.myths'],
  ['/safety/', 'page.safety'],
  ['/about/', 'page.about'],
  ['/contribute/', 'page.contribute'],
  ['/404/', 'page.notFound'],
  ['/missing-page/', 'page.notFound', 404],
  ['/s/unknown-session/', 'page.notFound', 404]
] as const;

for (const colorScheme of ['dark', 'light'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const [path, title, status = 200] of routes) {
      test(`${status} ${path}`, async ({ page }) => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(status);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(page.locator('html')).toHaveCSS('color-scheme', colorScheme);
        await expect(page.getByRole('banner')).toBeVisible();
        await expect(page.getByRole('main')).toBeVisible();
        await expect(page.getByRole('contentinfo')).toBeVisible();
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.getByRole('main').locator('h1')).toHaveText(t(title));
        const index = page.getByRole('navigation', { name: t('nav.sessions') });
        await expect(index.getByRole('link')).toHaveCount(sessions.length);
        if (path === '/' || (path.startsWith('/s/') && status === 200)) {
          const href = path === '/' ? `/s/${sessions[0].slug}/` : path;
          await expect(index.locator('[aria-current="page"]')).toHaveAttribute('href', href);
        }
        await checkAccessibility(page);
      });
    }
  });
}
