import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint();

async function lint(source: string, filePath = 'src/lib/audio/fixture.ts') {
  const [result] = await eslint.lintText(source, { filePath });
  return result.messages.map(({ ruleId }) => ruleId);
}

describe('audio module boundary', () => {
  it.each([
    'svelte',
    'svelte/store',
    '@sveltejs/kit',
    '$app/state',
    '$lib/player',
    '$lib/player/theme',
    '$lib/ui',
    '$lib/ui/Button.svelte',
    '../player',
    '../ui/Notice.svelte'
  ])('rejects imports from %s', async (name) => {
    expect(await lint(`import '${name}';`)).toContain('no-restricted-imports');
  });

  it('rejects dynamic UI imports in nested modules', async () => {
    expect(
      await lint("import('../../ui/Button.svelte');", 'src/lib/audio/tones/fixture.ts')
    ).toContain('no-restricted-syntax');
  });

  it.each(['window', 'document', 'localStorage', 'navigator', 'globalThis.document'])(
    'rejects use of %s',
    async (name) => {
      expect(await lint(`export const value = ${name};`)).toContain('no-restricted-globals');
    }
  );

  it('allows local imports and scopes the restrictions to audio', async () => {
    expect(await lint("import './math';")).toEqual([]);
    expect(
      await lint("import 'svelte'; export const value = window;", 'src/lib/player/fixture.ts')
    ).toEqual([]);
  });
});
