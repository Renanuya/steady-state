import ts from 'typescript';

export interface Hit {
  file: string;
  line: number;
  /** Property path of the string, such as `myths.tuning`. */
  key: string;
  phrase: string;
}

// The banned phrases of docs/CONTENT.md §3 beside their Turkish equivalents. Each matches whole
// words, so "heal" covers "healing" but not "healthy". "…" stands for any further letters.
// inMyths marks the words a myths.* entry needs to name the claim it rejects.
const rules = [
  { en: 'proven', tr: '(?:kanıt|ispat)(?:lan(?:mış|dı|an)…|lı(?:dır)?)' },
  { en: 'clinically', tr: 'klinik (?:olarak|açıdan)' },
  { en: 'cur(?:es?|ed|ing|able|ative)', tr: 'çare(?!siz)…|deva(?:sı…|dır)?' },
  { en: 'heal(?:s|ed|ing|ers?)?', tr: '(?:şifa|iyileştir)…', inMyths: true },
  // Without a suffix "onar" also means "ten each".
  { en: 'repair(?:s|ed|ing)?', tr: '(?:onar[ıamd]|tamir)…', inMyths: true },
  { en: 'treat(?:s|ed|ing|ments?|able)?', tr: 'tedavi…' },
  { en: '…therap…', tr: '(?:…terap|sağalt)…' },
  { en: '…diagnos…', tr: 'teşhis…|tanı(?:sı…|sal…|lar…|lı|ya|yı|nın)?' },
  { en: 'detox…', tr: 'detoks…' },
  { en: 'super-?charg…', tr: 'süper(?: )?şarj…' },
  { en: 'unlock…', tr: 'kili[dt]… aç(?!ıkla)…' },
  { en: 'bio-?hack…', tr: 'biyo-?hack…' },
  { en: 'hack(?:s|ed|ing)? your brain', tr: 'beyi?n… hack…' },
  {
    en: 'boost(?:s|ed|ing)?(?: your)? iq',
    tr: '(?:[ıi]q|zek[aâ])\\S* (?:\\S+ ){0,2}(?:artt?ır|yükselt)…'
  },
  {
    en: 'brain(?:-| )?waves? synchron…',
    tr: 'beyin dalga… (?:\\S+ ){0,3}(?:senkron|eş(?: )?zaman)…'
  },
  { en: 'guarantee(?:s|d|ing)?', tr: 'garanti…' }
].map(({ en, tr, inMyths = false }) => ({ en: wholeWords(en), tr: wholeWords(tr), inMyths }));

// Part of a longer number, as in "1,432 people", is not a tuning.
const tunings = /(?<![\d.,])(?:432|528)(?!\d|[.,]\d{3})/g;

// Published titles are quotations. The other fields of a reference are ours.
const quotedFields = ['title', 'venue', 'authors', 'url'];

// Either the key of a string or, in content data, the string itself: titleKey: 'myths.tuning'.
const mythKey = /^myths\.\S+$/;

function wholeWords(pattern: string) {
  const source = pattern.replaceAll('…', '\\p{L}*').replaceAll(' ', '\\s+');
  // \b only knows ASCII letters and would miss "şifa".
  return new RegExp(`(?<!\\p{L})(?:${source})(?!\\p{L})`, 'giu');
}

/** Finds banned phrases in the strings and numbers of a file. Comments and keys are not copy. */
export function lintCopy(file: string, source: string): Hit[] {
  const turkish = /\/i18n\/tr\b/.test(file);
  const quotes = /src\/content\/references(?:\.ts$|\/)/.test(file);
  const hits: Hit[] = [];

  function check(text: string, key: string, line: number, multiline: boolean) {
    if (quotes && quotedFields.includes(key)) return;
    const allowed = mythKey.test(key) || mythKey.test(text);
    const matches = allowed ? [] : [...text.matchAll(tunings)];
    for (const { en, tr, inMyths } of rules) {
      if (allowed && inMyths) continue;
      matches.push(...text.matchAll(en));
      // Turkish pairs İ with i and I with ı, which the regex i flag does not know.
      if (turkish) matches.push(...text.toLocaleLowerCase('tr').matchAll(tr));
    }
    for (const { 0: phrase, index, input } of matches.sort((a, b) => a.index - b.index)) {
      const above = multiline ? input.slice(0, index).split('\n').length - 1 : 0;
      hits.push({ file, line: line + above, key, phrase });
    }
  }

  if (!/\.(?:[jt]s|json)$/.test(file)) {
    check(source, '', 1, true);
    return hits;
  }

  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  function visit(node: ts.Node, key: string) {
    if (ts.isPropertyAssignment(node)) {
      const name = ts.isComputedPropertyName(node.name) ? '' : node.name.text;
      visit(node.initializer, key ? `${key}.${name}` : name);
      return;
    }
    if (
      ts.isStringLiteralLike(node) ||
      ts.isNumericLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddleOrTemplateTail(node)
    ) {
      const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree));
      // Only templates span lines. In a quoted string a newline is an escape.
      check(node.text, key, line + 1, !ts.isStringLiteral(node));
    }
    ts.forEachChild(node, (child) => visit(child, key));
  }
  visit(tree, '');
  return hits;
}
