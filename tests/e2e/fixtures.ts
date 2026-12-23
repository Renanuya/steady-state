import { AxeBuilder } from '@axe-core/playwright';
import { addMessages } from '../../src/lib/i18n';
import { en } from '../../src/lib/i18n/en';
import { expect, test as base, type Page } from '@playwright/test';

// Specs may ask for any page's text.
addMessages(en);

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));

    await page.context().route('**/*', (route) => {
      const url = route.request().url();
      if (new URL(url).origin === origin) return route.continue();
      external.push(url);
      return route.abort();
    });

    await use(page);
    expect(external, 'cross-origin requests').toEqual([]);
    expect(errors, 'uncaught browser errors').toEqual([]);
  }
});

export async function checkAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const blocking = violations.filter(({ impact }) => impact === 'serious' || impact === 'critical');
  expect(blocking).toEqual([]);
}
