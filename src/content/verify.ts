import type { Reference } from './schema';

function words(title: string) {
  return (
    title
      .normalize('NFKD')
      .toLowerCase()
      .replace(/<[^>]*>|\p{M}/gu, '')
      .replace(/&(?:amp;)?/g, ' and ')
      .match(/[\p{L}\d]+/gu) ?? []
  );
}

// Dice overlap tolerates minor wording and punctuation changes, but a different
// frequency or sample size should never pass just because the title is long.
export function titlesMatch(expected: string, actual: string): boolean {
  const a = words(expected);
  const b = words(actual);
  if (!a.length || !b.length) return false;
  const digits = (tokens: string[]) => tokens.join(' ').match(/\d+/g)?.join(' ');
  if (digits(a) !== digits(b)) return false;
  if (a.join('') === b.join('')) return true;
  const remaining = [...b];
  let matches = 0;
  for (const token of a) {
    const position = remaining.indexOf(token);
    if (position !== -1) {
      matches++;
      remaining.splice(position, 1);
    }
  }
  return (2 * matches) / (a.length + b.length) >= 0.9;
}

export async function verifyReference({ doi, title }: Reference): Promise<void> {
  // DOI content negotiation follows the registry redirect to structured citation
  // metadata. It doesn't need the publisher's paywalled HTML or a browser.
  const response = await fetch(`https://doi.org/${doi}`, {
    headers: { Accept: 'application/vnd.citationstyles.csl+json' },
    redirect: 'follow',
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} at ${response.url}`);
  const metadata: unknown = await response.json();
  if (
    !metadata ||
    typeof metadata !== 'object' ||
    !('title' in metadata) ||
    typeof metadata.title !== 'string'
  ) {
    throw new Error('DOI resolved without a title');
  }
  if ('DOI' in metadata && String(metadata.DOI).toLowerCase() !== doi.toLowerCase()) {
    throw new Error(`Resolved to a different DOI: ${metadata.DOI}`);
  }
  if (!titlesMatch(title, metadata.title)) {
    throw new Error(`Title mismatch: expected "${title}", received "${metadata.title}"`);
  }
}
