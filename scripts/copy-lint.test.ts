import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lintCopy } from './copy-lint-rules';

function english(text: string, key = 'summary.test', file = 'src/lib/i18n/en/pages.ts') {
  const source = `export const copy = { ${JSON.stringify(key)}: ${JSON.stringify(text)} };`;
  return lintCopy(file, source).map(({ phrase }) => phrase);
}

function turkish(text: string, key?: string) {
  return english(text, key, 'src/lib/i18n/tr/pages.ts');
}

it('fails on a bad tree and names every file and line', () => {
  const { status, stderr } = spawnSync(
    process.execPath,
    [
      '--experimental-strip-types',
      '--disable-warning=ExperimentalWarning',
      resolve('scripts/copy-lint.ts')
    ],
    { cwd: 'scripts/copy-lint-fixture', encoding: 'utf8' }
  );
  expect(stderr.trim().split('\n')).toEqual([
    'src/content/references.ts:4 · "432" in id',
    'src/content/references.ts:9 · "cures" in note',
    'src/lib/i18n/en.ts:4 · "Clinically" in summary.bad',
    'src/lib/i18n/en.ts:4 · "proven" in summary.bad',
    'src/lib/i18n/en.ts:7 · "cure" in myths.stress',
    'src/lib/i18n/tr.ts:3 · "klinik olarak" in summary.bad',
    'src/lib/i18n/tr.ts:3 · "kanıtlanmış" in summary.bad',
    'Banned phrases: 7. See docs/CONTENT.md §3.'
  ]);
  expect(status).toBe(1);
});

describe('English', () => {
  const [, list] = readFileSync('docs/CONTENT.md', 'utf8').match(
    /^\*\*Banned phrases.*?:\*\* (.*)$/m
  )!;
  const documented = [...list.matchAll(/`([^`/]+)`/g)].map(([, phrase]) => phrase);

  it('reads the list in CONTENT §3', () => {
    expect(documented).toEqual(expect.arrayContaining(['proven', 'ADHD treatment', '528']));
  });

  it.each(documented)('catches the documented phrase "%s"', (phrase) => {
    expect(english(`It is ${phrase}.`)).toHaveLength(1);
    expect(english(`It is ${phrase.toUpperCase()}.`)).toHaveLength(1);
  });

  it.each([
    'cures',
    'cured',
    'curing',
    'heals',
    'healed',
    'healing',
    'healers',
    'treats',
    'treated',
    'treating',
    'treatments',
    'therapies',
    'psychotherapy',
    'therapeutically',
    'diagnosis',
    'undiagnosed',
    'detoxify',
    'supercharged',
    'super-charge',
    'unlocks',
    'bio-hacking',
    'hacking your brain',
    'boosts your IQ',
    'brain-wave synchronisation',
    'brainwaves\nsynchronize',
    'guarantees',
    'repairs'
  ])('catches the form %j', (phrase) => {
    expect(english(`Sound that ${phrase} you`)).toEqual([phrase]);
  });

  it.each([
    'health, healthy and healthcare',
    'a retreat, a treaty, a treatise, an entreaty',
    'secure, obscure, curious, curve, procure',
    'provenance, unproven, improve',
    'a clinical study',
    'a locked screen, a block, sunlocked'
  ])('leaves ordinary words alone: %s', (text) => {
    expect(english(text)).toEqual([]);
  });

  it('reads 432 and 528 as frequencies, not as parts of longer numbers', () => {
    expect(english('432Hz, A432, 528.0 Hz and 440/432')).toEqual(['432', '432', '528', '432']);
    expect(english('1432, 4320, 1,432 people, 528,000 hours, 0.528')).toEqual([]);
    expect(lintCopy('src/content/sessions.ts', 'const tone = { carrierHz: 432 };')).toMatchObject([
      { line: 1, key: 'carrierHz', phrase: '432' }
    ]);
  });

  it('lets myths.* name the false claim and nothing more', () => {
    const claim = '432 Hz heals, healing 528 Hz repairs DNA';
    expect(english(claim, 'myths.tuning.title')).toEqual([]);
    expect(english(claim, 'meta.myths')).toHaveLength(5);
    expect(english('A proven cure and treatment', 'myths.tuning')).toHaveLength(3);
    expect(lintCopy('en.ts', "const en = { myths: { tuning: ['432 Hz'] } };")).toEqual([]);
    expect(lintCopy('src/content/myths.ts', "const a = [{ titleKey: 'myths.432' }];")).toEqual([]);
  });

  it('exempts quoted bibliographic fields in references.ts only', () => {
    for (const field of ['title', 'venue', 'authors', 'url']) {
      expect(english('Healing at 432 Hz', field, 'src/content/references.ts')).toEqual([]);
      expect(english('Healing at 432 Hz', field)).toHaveLength(2);
    }
    expect(english('Healing at 432 Hz', 'summary', 'src/content/references.ts')).toHaveLength(2);
  });
});

describe('Turkish', () => {
  it.each([
    'kanıtlanmış',
    'kanıtlanmıştır',
    'kanıtlandı',
    'kanıtlı',
    'ispatlanmış',
    'klinik olarak',
    'klinik açıdan',
    'çaresi',
    'devası',
    'tedavi',
    'tedavisi',
    'şifa',
    'şifalı',
    'iyileştirir',
    'iyileştirici',
    'onarır',
    'onarabilir',
    'tamir',
    'terapi',
    'psikoterapi',
    'terapötik',
    'sağaltım',
    'teşhisi',
    'tanı',
    'tanısı',
    'detoks',
    'süper şarj',
    'kilidini açın',
    'biyohack',
    'beynini hackle',
    'ıq’nuzu artırın',
    'zekâyı yükseltir',
    'beyin dalgalarını 10 hz ile senkronize',
    'garantili',
    '432'
  ])('catches "%s" in either case', (phrase) => {
    const text = `Bu ses ${phrase} der`;
    expect(turkish(text)).toEqual([phrase]);
    expect(turkish(text.toLocaleUpperCase('tr'))).toEqual([phrase]);
  });

  it.each([
    'Kanıtlar sınırlı. Kanıt düzeyi C, etki kanıtlanmamış.',
    'Devam et. Devamlı ses, devasa etki yok, çaresiz değil.',
    'Tanım, tanıtım, tanıdık ve tanınmış sözcükler.',
    'Onar dakika dinleyin, onarlı gruplar.',
    'Klinik bir çalışma. Sağ alt köşedeki kilit açıklaması yok.',
    'IQ artık ölçülmüyor. Beyin dalgaları değişebilir.'
  ])('leaves ordinary words alone: %s', (text) => {
    expect(turkish(text)).toEqual([]);
  });

  it('applies to tr files on top of the English list, with the same myth exception', () => {
    expect(turkish('Tedavi ve healing')).toEqual(['tedavi', 'healing']);
    expect(english('tedavi, garanti')).toEqual([]);
    expect(english('TEDAVİ', 'a', 'src/lib/i18n/tr.ts')).toEqual(['tedavi']);
    expect(turkish('432 Hz şifa verir, iyileştirir, DNA’yı onarır', 'myths.tuning')).toEqual([]);
    expect(turkish('432 Hz tedavi eder', 'myths.tuning')).toEqual(['tedavi']);
  });
});

it('reports the line of the phrase, whatever holds it', () => {
  const source = [
    '// heal',
    'export const copy = {',
    "  heal: 'First\\nheals',",
    '  b: `One',
    '    ${1} two',
    '    heals`,',
    "  c: ['fine', 'x' + 'cures']",
    '};'
  ].join('\n');
  expect(lintCopy('src/content/x.ts', source)).toEqual([
    { file: 'src/content/x.ts', line: 3, key: 'heal', phrase: 'heals' },
    { file: 'src/content/x.ts', line: 6, key: 'b', phrase: 'heals' },
    { file: 'src/content/x.ts', line: 7, key: 'c', phrase: 'cures' }
  ]);
  expect(lintCopy('src/content/x.md', 'One\n\nIt heals.')).toMatchObject([{ line: 3 }]);
  expect(lintCopy('src/content/x.json', '{\n"a": "heals" }')).toMatchObject([
    { line: 2, key: 'a' }
  ]);
});
