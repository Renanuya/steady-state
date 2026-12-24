import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { references } from '../../src/content/references';
import { sessions } from '../../src/content/sessions';
import { t } from '../../src/lib/i18n';
import { myths } from '../../src/routes/science/myths/myths';
import { checkAccessibility, test } from './fixtures';

const pages = [
  ['science', '/science/', 'page.science', 'meta.science'],
  ['myths', '/science/myths/', 'page.myths', 'meta.myths']
] as const;

const section = (page: Page, title: string) =>
  page
    .getByRole('main')
    .locator('section')
    .filter({
      has: page.getByRole('heading', { name: title, exact: true, level: 2 })
    });

const dois = (ids: readonly string[]) =>
  ids.map((id) => `https://doi.org/${references.find((ref) => ref.id === id)!.doi}`).sort();

const links = (scope: ReturnType<Page['locator']>) =>
  scope
    .locator('a[href^="https://doi.org/"]')
    .evaluateAll((all) => all.map((a) => a.getAttribute('href')!).sort());

for (const colorScheme of ['dark', 'light'] as const) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const [name, path, title, description] of pages) {
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [1440, 900]
      ] as const) {
        test(`${path} ${width}x${height}`, async ({ page }) => {
          await page.setViewportSize({ width, height });
          await page.goto(path);

          await expect(page.locator('h1')).toHaveCount(1);
          await expect(page.getByRole('main').locator('h1')).toHaveText(t(title));
          await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            'content',
            t(description)
          );
          await checkAccessibility(page);

          const overflow = await page.evaluate(() => {
            const root = document.documentElement;
            const main = document.querySelector('main')!;
            return {
              sideways: Math.max(
                root.scrollWidth - root.clientWidth,
                main.scrollWidth - main.clientWidth
              ),
              page: root.scrollHeight - root.clientHeight
            };
          });
          expect(overflow.sideways).toBeLessThanOrEqual(0);
          // On wide screens only the columns scroll, never the page.
          if (width === 1440) expect(overflow.page).toBeLessThanOrEqual(0);

          await page.evaluate(() => document.fonts.ready);
          await page.screenshot({
            path: `.artifacts/screenshots/${name}-${width}x${height}-${colorScheme}.png`,
            animations: 'disabled'
          });
        });
      }
    }
  });
}

test('every session shows its grade, evidence and sources', async ({ page }) => {
  await page.goto('/science/');
  const entries = section(page, t('science.sessions.title')).getByRole('article');
  await expect(entries).toHaveCount(sessions.length);

  for (const [i, { slug, titleKey, evidence }] of sessions.entries()) {
    const entry = entries.nth(i);
    await expect(entry.getByRole('link', { name: t(titleKey) })).toHaveAttribute(
      'href',
      `/s/${slug}/`
    );
    await expect(entry).toContainText(t('session.evidence', { grade: evidence.grade }));
    for (const fact of await entry.locator('dd').all()) await expect(fact).toHaveText(/\w{3}/);
    expect(await links(entry)).toEqual(dois(evidence.refs));
  }
});

test('the list of limits matches docs/PROTOCOLS.md word for word', async ({ page }) => {
  const protocols = readFileSync('docs/PROTOCOLS.md', 'utf8');
  const [, limits] = protocols.split('## What this site cannot claim');
  const expected = limits
    .split('\n## ')[0]
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2));

  expect(expected).toHaveLength(5);
  await page.goto('/science/');
  const items = section(page, t('science.limits.title')).getByRole('listitem');
  await expect(items).toHaveText(expected);
});

test('every citation on both pages is in the reference list', async ({ page }) => {
  for (const [, path] of pages) {
    await page.goto(path);
    const listed = await links(section(page, t('science.references.title')));
    const all = await links(page.getByRole('main'));
    expect([...new Set(all)]).toEqual(listed);
    // A new tab keeps the sound playing here.
    await expect(
      page.getByRole('main').locator('a[href^="http"]:not([target="_blank"][rel~="noreferrer"])')
    ).toHaveCount(0);
    expect(listed.every((href) => references.some(({ doi }) => href.endsWith(doi)))).toBe(true);
  }
});

test('dropped sessions are explained and link to their sources', async ({ page }) => {
  await page.goto('/science/');
  const entries = section(page, t('science.dropped.title')).getByRole('article');
  await expect(entries).toHaveCount(2);
  expect(await links(entries.nth(0))).toEqual(dois(['kanzler-2023']));
  expect(await links(entries.nth(1))).toEqual(dois(['han-2023', 'lahijanian-2024']));
});

test('every myth has grade D and at least one source', async ({ page }) => {
  await page.goto('/science/myths/');
  const entries = page.getByRole('main').getByRole('article');
  await expect(entries).toHaveCount(myths.length);

  for (const [i, { id, refs }] of myths.entries()) {
    const entry = entries.nth(i);
    await expect(entry.getByRole('heading', { level: 2 })).toHaveText(t(`myths.${id}.claim`));
    await expect(entry).toContainText(t('session.evidence', { grade: 'D' }));
    expect(refs.length).toBeGreaterThan(0);
    expect(await links(entry)).toEqual(dois(refs));
  }
});

test('the two pages link to each other, and only myths mentions 432 and 528 Hz', async ({
  page
}) => {
  await page.goto('/science/');
  await expect(page.getByRole('main')).not.toContainText(/432|528/);
  await section(page, t('science.myths.title'))
    .getByRole('link', { name: t('science.myths.link') })
    .click();
  await expect(page).toHaveURL('/science/myths/');
  await expect(page.locator('h1')).toHaveText(t('page.myths'));

  await page.getByRole('link', { name: t('myths.grades') }).click();
  await expect(page).toHaveURL('/science/#grades');
  await expect(page.getByRole('heading', { name: t('science.grades.title') })).toBeInViewport();
});
