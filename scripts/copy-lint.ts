import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lintCopy } from './copy-lint-rules.ts';

const files = ['src/content', 'src/lib/i18n']
  .flatMap((root) => readdirSync(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && !entry.name.endsWith('.test.ts'))
  .map((entry) => join(entry.parentPath, entry.name).replaceAll('\\', '/'))
  .sort();
const hits = files.flatMap((file) => lintCopy(file, readFileSync(file, 'utf8')));

for (const { file, line, key, phrase } of hits) {
  process.stderr.write(`${file}:${line} · "${phrase}"${key && ` in ${key}`}\n`);
}
if (hits.length) {
  process.stderr.write(`Banned phrases: ${hits.length}. See docs/CONTENT.md §3.\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`No banned phrases in ${files.length} files.\n`);
}
