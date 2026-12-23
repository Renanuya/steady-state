import { expect, type Locator, type Page } from '@playwright/test';
import { sessions } from '../../src/content/sessions';
import { LOCALES, t, type Locale } from '../../src/lib/i18n';
import { checkAccessibility, test } from './fixtures';

const routes = [
  '/',
  ...sessions.map(({ slug }) => `/s/${slug}/`),
  '/science/',
  '/science/myths/',
  '/safety/',
  '/about/',
  '/contribute/',
  '/404/'
];

/** A saved language is applied on mount, so waiting for it also waits for the mounted controls.
    `lang` alone is no proof: app.html sets it before the first paint. */
async function visit(page: Page, path: string, locale: Locale) {
  await page.addInitScript((value) => localStorage.setItem('ss:locale', value), locale);
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
  await expect(page.locator(`button[lang="${locale}"]`)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).not.toHaveAttribute('data-locale-pending');
  await page.evaluate(() => document.fonts.ready);
}

/** Content that needs sideways scrolling or is cut off: the page itself or any box inside it. */
function clipped() {
  const root = document.documentElement;
  const found: string[] = [];
  if (root.scrollWidth > root.clientWidth) found.push(`page is ${root.scrollWidth}px wide`);
  for (const box of document.body.querySelectorAll<HTMLElement>('*')) {
    const { overflowX, overflowY, clipPath } = getComputedStyle(box);
    const visuallyHidden = clipPath !== 'none';
    if (overflowX === 'visible' || visuallyHidden || !box.checkVisibility()) continue;
    if (box.closest('[aria-hidden="true"]')) continue;
    const wide = box.scrollWidth > box.clientWidth + 1;
    const cut = overflowY === 'hidden' && box.scrollHeight > box.clientHeight + 1;
    if (wide || cut) found.push(`${box.tagName}.${box.className} "${box.innerText.slice(0, 40)}"`);
  }
  return found;
}

for (const path of routes) {
  for (const locale of LOCALES) {
    test(`${path} reflows at 320px and at double text size in ${locale}`, async ({ page }) => {
      await visit(page, path, locale);
      for (const [width, height, text] of [
        [320, 844, '100%'],
        [320, 844, '200%'],
        [1280, 720, '200%']
      ] as const) {
        await page.setViewportSize({ width, height });
        await page.evaluate((size) => {
          document.documentElement.style.fontSize = size;
        }, text);
        expect(await page.evaluate(clipped), `${width}px wide, text at ${text}`).toEqual([]);
      }
    });
  }

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 720 }
  ]) {
    test(`${path} tabs through every control in reading order, ${viewport.width}px`, async ({
      page
    }) => {
      await page.setViewportSize(viewport);
      await visit(page, path, 'tr');
      const controls = await page.evaluateHandle(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            'a[href], button, input, select, textarea, summary, [tabindex]'
          )
        ].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.checkVisibility())
      );
      const stops = await controls.evaluate((elements) =>
        elements.map((element) => {
          const lines = element.getClientRects();
          const region = element.closest(
            'header, main, footer, nav:not(main nav, footer nav), [data-transport]'
          );
          return {
            name: element.getAttribute('aria-label') ?? element.innerText.trim(),
            region: region?.tagName ?? 'SKIP LINK',
            first: lines[0].toJSON() as DOMRect,
            last: lines[lines.length - 1].toJSON() as DOMRect
          };
        })
      );

      const regions = stops
        .map(({ region }) => region)
        .filter((region, i, all) => region !== all[i - 1]);
      expect(regions).toEqual(
        ['SKIP LINK', 'HEADER', 'MAIN', 'NAV', 'FOOTER'].filter(
          (region) => region !== 'MAIN' || regions.includes('MAIN')
        )
      );
      for (const [i, { name, region, first }] of stops.entries()) {
        const previous = stops[i - 1];
        if (previous?.region !== region) continue;
        const { last } = previous;
        const after =
          first.top >= last.bottom - 1 ||
          (first.bottom > last.top && first.left >= last.left) ||
          // The next card in a row of columns can start above the end of the last one.
          first.left >= last.right;
        expect(after, `"${name}" follows "${previous.name}" on screen`).toBe(true);
      }

      for (const [i, { name }] of stops.entries()) {
        await page.keyboard.press('Tab');
        const focus = () =>
          controls.evaluate((elements) => {
            const active = document.activeElement as HTMLElement;
            const [{ left, top, width, height }] = active.getClientRects();
            const hit = document.elementFromPoint(left + width / 2, top + height / 2);
            const { outlineStyle, outlineWidth } = getComputedStyle(active);
            return {
              index: elements.indexOf(active),
              uncovered: active.contains(hit),
              ring: outlineStyle === 'solid' && parseFloat(outlineWidth) >= 2
            };
          });
        // WebKit scrolls to the focused control a moment later.
        await expect.poll(focus, `Tab ${i + 1} reaches "${name}"`).toEqual({
          index: i,
          uncovered: true,
          ring: true
        });
      }
    });
  }
}

test.describe('prefers-contrast: more', () => {
  for (const theme of ['auto', 'dark', 'light'] as const) {
    for (const colorScheme of ['dark', 'light'] as const) {
      test(`secondary text turns to body text, theme ${theme} on ${colorScheme}`, async ({
        page
      }) => {
        await page.addInitScript((value) => localStorage.setItem('ss:theme', value), theme);
        await page.emulateMedia({ colorScheme, contrast: 'no-preference' });
        await page.goto('/');
        const secondary = page.locator('main p').first();
        const colour = (locator: Locator) =>
          locator.evaluate((element) => getComputedStyle(element).color);
        const body = await colour(page.locator('body'));
        expect(await colour(secondary)).not.toBe(body);
        await page.emulateMedia({ colorScheme, contrast: 'more' });
        await page.reload();
        await expect(secondary).toHaveCSS('color', body);
        await checkAccessibility(page);
      });
    }
  }
});

// Without axe: it reads -webkit-text-fill-color, which still reports the colour we wrote.
test.describe('forced colours', () => {
  test.skip(({ browserName }) => browserName === 'webkit', 'WebKit cannot emulate forced colours');

  for (const colorScheme of ['dark', 'light'] as const) {
    test(`state and focus do not depend on our palette in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, forcedColors: 'active' });
      await page.goto('/');
      const index = page.getByRole('navigation', { name: t('nav.sessions') });
      const marker = (row: Locator) => row.getByText(t('index.current'), { exact: true });
      const current = index.locator('[aria-current]');
      await expect(marker(current)).toBeVisible();
      expect(await colours(page, current)).toBeGreaterThan(1);
      await expect(marker(index.locator('a:not([aria-current])').first())).toBeHidden();

      const timer = page.getByRole('group', { name: t('control.timer') });
      const line = 'text-decoration-line';
      await expect(timer.locator('[aria-pressed="true"]')).toHaveCSS(line, 'underline');
      await expect(timer.locator('[aria-pressed="false"]').first()).toHaveCSS(line, 'none');

      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const brand = page.getByRole('link', { name: t('site.name') });
      await expect(brand).toBeFocused();
      const ring = await brand.evaluate((element) => {
        const { outlineColor, outlineStyle } = getComputedStyle(element);
        return {
          outlineStyle,
          visible: outlineColor !== getComputedStyle(document.body).backgroundColor
        };
      });
      expect(ring).toEqual({ outlineStyle: 'solid', visible: true });
    });
  }

  test('sliders stay visible', async ({ page }) => {
    await page.goto('/');
    const slider = page.getByRole('slider', { name: t('control.volume') });
    await page.emulateMedia({ forcedColors: 'active' });
    expect(await colours(page, slider)).toBeGreaterThan(1);
  });

  test('the slider check can tell a visible slider from a blank one', async ({ page }) => {
    await page.goto('/');
    const slider = page.getByRole('slider', { name: t('control.volume') });
    expect(await colours(page, slider)).toBeGreaterThan(1);
  });
});

/** How many different pixel colours an element shows. One means there is nothing to see. */
async function colours(page: Page, locator: Locator) {
  const png = (await locator.screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes]));
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data.buffer;
    return new Set(new Uint32Array(pixels)).size;
  }, png);
}
