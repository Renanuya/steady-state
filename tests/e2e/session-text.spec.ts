import { expect } from '@playwright/test';
import { references } from '../../src/content/references';
import { sessions } from '../../src/content/sessions';
import { t } from '../../src/lib/i18n';
import { checkAccessibility, test } from './fixtures';

const parts = ['use', 'what', 'research', 'differs', 'sources'] as const;

for (const { slug, tone, noise, evidence, provenance } of sessions) {
  const cited = evidence.refs.map((id) => references.find((ref) => ref.id === id)!);

  test(`${slug} explains its sound and lists its sources`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/s/${slug}/`);
    const main = page.getByRole('main');
    const headings = main.getByRole('heading', { level: 2 });
    // The studies stay closed until someone asks for them.
    await expect(headings).toHaveCount(2);
    await page.getByText(t('text.more')).click();
    await expect(headings).toHaveCount(parts.length);
    for (const [i, part] of parts.entries()) {
      await expect(headings.nth(i)).toHaveAccessibleName(t(`text.${part}`));
    }
    await expect(main).not.toContainText(/[{}]|undefined|NaN/);

    const what = main.locator('h2 + p').nth(parts.indexOf('what'));
    if (tone) {
      const { beatHz } = tone.timeline[0];
      for (const hz of [tone.carrierHz, tone.carrierHz + beatHz, beatHz]) {
        await expect(what).toContainText(`${hz} Hz`);
      }
    }
    if (noise) await expect(what).toContainText(`${-noise.levelDb} dB`);

    const research = main.locator('h2 + p').nth(parts.indexOf('research'));
    const links = main.getByRole('listitem').getByRole('link');
    await expect(links).toHaveText(cited.map(({ title }) => title));
    for (const [i, { authors, year, doi }] of cited.entries()) {
      await expect(links.nth(i)).toHaveAttribute('href', `https://doi.org/${doi}`);
      // The text names every source, so a reader can follow a claim to its paper.
      const surname = authors.split(',')[0].replace(/ \S+$/, '');
      await expect(research).toContainText(new RegExp(`${surname}[^()]*, ${year}`));
    }
    expect(evidence.refs).toEqual(expect.arrayContaining(provenance.refs));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  for (const colorScheme of ['dark', 'light'] as const) {
    test(`${slug} keeps its text below a full stage in ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.emulateMedia({ colorScheme });
      await page.goto(`/s/${slug}/`);
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { level: 2 }).first()).not.toBeInViewport();
      await page.getByRole('link', { name: t('session.sources') }).click();
      await expect(main.locator('details#sources[open]')).toBeInViewport();
      // The stage column scrolls, the page does not.
      const scroll = await page.evaluate(() => [document.documentElement.scrollHeight, scrollY]);
      expect(scroll).toEqual([900, 0]);
      await checkAccessibility(page);
    });
  }
}
