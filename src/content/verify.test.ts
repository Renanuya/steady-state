import { afterEach, expect, it, vi } from 'vitest';
import { references } from './references';
import { titlesMatch, verifyReference } from './verify';

const ref = references[0];
afterEach(() => vi.unstubAllGlobals());

it('allows punctuation and small editorial differences without ignoring different frequencies', () => {
  const title = ref.title;
  expect(titlesMatch(title, title.toUpperCase().replace('10-HZ', '10 HZ') + '.')).toBe(true);
  expect(titlesMatch(title, title.replace('a 10-Hz', '10 Hz'))).toBe(true);
  expect(titlesMatch(title, title.replace('10-Hz', '6-Hz'))).toBe(false);
  expect(titlesMatch(title, references[1].title)).toBe(false);
  expect(titlesMatch('', '')).toBe(false);
});

it('requests DOI metadata with redirects and checks the resolved title', async () => {
  const fetchMetadata = vi
    .fn()
    .mockResolvedValue(Response.json({ DOI: ref.doi, title: ref.title }));
  vi.stubGlobal('fetch', fetchMetadata);
  await verifyReference(ref);
  expect(fetchMetadata).toHaveBeenCalledWith(
    `https://doi.org/${ref.doi}`,
    expect.objectContaining({ redirect: 'follow' })
  );
});

it.each([
  [new Response(null, { status: 404 }), 'HTTP 404'],
  [Response.json({}), 'without a title'],
  [Response.json({ title: references[1].title }), 'Title mismatch'],
  [Response.json({ title: ref.title, DOI: references[1].doi }), 'different DOI']
] as const)('reports a resolution or metadata error %#', async (response, message) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
  await expect(verifyReference(ref)).rejects.toThrow(message);
});
