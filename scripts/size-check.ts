import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUDGET, measure } from './size-check-measure.ts';

const root = process.argv[2] ?? 'build';
if (!existsSync(root)) {
  process.stderr.write(`✕ No ${root} directory. Run npm run build first.\n`);
  process.exit(1);
}

const files = Object.fromEntries(
  readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(?:html|js)$/.test(file))
    .map((file) => [`/${file.replaceAll('\\', '/')}`, readFileSync(join(root, file), 'utf8')])
);
const { pages, lazy } = measure(files);

const kb = (bytes: number) => `${(bytes / 1000).toFixed(2)} KB`;
const line = (bytes: number, text: string) => `${kb(bytes).padStart(10)}  ${text}\n`;

process.stdout.write(`JavaScript each page loads up front, gzip, budget ${kb(BUDGET)}:\n`);
for (const { path, bytes } of pages) process.stdout.write(line(bytes, path));
process.stdout.write('Loaded on demand, not in the budget:\n');
for (const { label, file, bytes } of lazy) process.stdout.write(line(bytes, `${label} · ${file}`));

for (const { path, bytes } of pages.filter(({ over }) => over)) {
  process.stderr.write(`✕ ${path} is ${kb(bytes - BUDGET)} over the budget.\n`);
  process.exitCode = 1;
}
