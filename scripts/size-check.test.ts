import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterAll, describe, expect, it } from 'vitest';
import { BUDGET, measure, type Files } from './size-check-measure.ts';

const gzip = (...sources: string[]) =>
  sources.reduce((total, source) => total + gzipSync(source).length, 0);

/** Random text does not compress to nothing, so its gzip size is predictable enough. */
const script = (bytes: number) => `export const a = '${randomBytes(bytes).toString('base64')}';`;

const start = `import{a}from"../chunks/a.js";a('import("./fake.js")')/* import "./fake.js" */;`;
const app =
  'const nodes=[()=>import("../nodes/0.x.js"),()=>import("../nodes/1.x.js"),()=>import("../nodes/9.x.js")];export{nodes};';
const error = 'import"../chunks/b.js";export const error=1;';
const a = 'import"./b.js";export const a=()=>import("./engine.js");';
const b = 'export const b=1;';
const node = 'import{b}from"../chunks/b.js";export const go=()=>import("../chunks/tr.js");';
const engine =
  'import{b}from"./b.js";import{only}from"./only.js";export{b as beatAt,only as createEngine};';
const only = 'export const only=2;';
const tr = 'const t={};export{t as tr};';

const files: Files = {
  '/index.html': `<link href="/_app/entry/app.js" rel="modulepreload">
    <link rel="modulepreload" href="/_app/nodes/0.x.js">
    <link rel="stylesheet" href="/_app/style.css">
    <script>document.documentElement.dataset.theme = 'dark';</script>
    <script type="application/json">{"import":"("}</script>
    <script>{ Promise.all([import("/_app/entry/start.js"), import("/_app/entry/app.js")]); }</script>`,
  '/about/index.html': '<script type="module" src="/_app/entry/start.js"></script>',
  '/_app/entry/start.js': start,
  '/_app/entry/app.js': app,
  '/_app/chunks/a.js': a,
  '/_app/chunks/b.js': b,
  '/_app/chunks/engine.js': engine,
  '/_app/chunks/only.js': only,
  '/_app/chunks/tr.js': tr,
  '/_app/nodes/0.x.js': node,
  '/_app/nodes/1.x.js': error,
  '/_app/nodes/9.x.js': 'export const other=1;'
};

describe('measure', () => {
  it('adds up preloads, script tags, inline and static imports and the error page, each once', () => {
    expect(measure(files).pages).toEqual([
      { path: '/', bytes: gzip(start, app, a, b, node, error), over: false },
      { path: '/about/', bytes: gzip(start, a, b), over: false }
    ]);
  });

  it('reports lazy chunks with only the bytes they add, and leaves other routes out', () => {
    expect(measure(files).lazy).toEqual([
      { label: 'audio engine', file: '/_app/chunks/engine.js', bytes: gzip(engine, only) },
      { label: 'locale tr', file: '/_app/chunks/tr.js', bytes: gzip(tr) }
    ]);
  });

  it('flags only the pages above the budget', () => {
    const heavy = script(BUDGET);
    const light = script(BUDGET / 2);
    const { pages } = measure({
      '/index.html': '<script src="/light.js"></script>',
      '/s/index.html': '<script src="/heavy.js"></script>',
      '/light.js': light,
      '/heavy.js': heavy
    });
    expect(pages).toEqual([
      { path: '/s/', bytes: gzip(heavy), over: true },
      { path: '/', bytes: gzip(light), over: false }
    ]);
  });

  it('refuses to guess when a script is missing or no page loads one', () => {
    expect(() => measure({ '/index.html': '<script src="/gone.js"></script>' })).toThrow(
      '/gone.js is linked but not in the build'
    );
    expect(() => measure({ '/index.html': '<p>Hello</p>' })).toThrow('nothing to measure');
  });
});

describe('npm run size', () => {
  mkdirSync('.artifacts', { recursive: true });
  const root = mkdtempSync('.artifacts/size-check-');
  afterAll(() => rmSync(root, { recursive: true }));

  function run(source: string) {
    writeFileSync(join(root, 'index.html'), '<script src="/app.js"></script>');
    writeFileSync(join(root, 'app.js'), source);
    return spawnSync(
      process.execPath,
      ['--experimental-strip-types', join('scripts', 'size-check.ts'), root],
      { encoding: 'utf8' }
    );
  }

  it('exits with an error above the budget and passes below it', () => {
    const over = run(script(BUDGET));
    expect(over.stderr).toContain('✕ / is ');
    expect(over.status).toBe(1);
    const under = run(script(BUDGET / 2));
    expect(under.stdout).toContain('budget 60.00 KB');
    expect(under.status).toBe(0);
  });
});
