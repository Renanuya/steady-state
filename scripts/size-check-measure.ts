import { gzipSync } from 'node:zlib';
import { parseAst } from 'vite';

/** Gzipped bytes of JavaScript a page may load up front (docs/ARCHITECTURE.md §8). */
export const BUDGET = 60_000;

/**
 * SvelteKit imports its root layout and error page on every page as soon as the app starts, so that
 * a lost connection can still show an error. No tag in the page mentions the second one.
 */
const STARTUP = /\/nodes\/[01]\.[^/]+$/;

/** Every page and script of a build: site path ("/about/index.html") → text. */
export type Files = Readonly<Record<string, string>>;

export interface Report {
  /** Heaviest first. */
  pages: { path: string; bytes: number; over: boolean }[];
  /** Chunks behind an import(), with only the bytes they add to a loaded page. */
  lazy: { label: string; file: string; bytes: number }[];
}

interface Module {
  imports: string[];
  dynamic: string[];
  exports: string[];
}

interface Node {
  type: string;
  source?: { value?: unknown } | null;
  exported?: { name: string };
}

export function measure(files: Files): Report {
  const modules = new Map<string, Module>();
  const sizes = new Map<string, number>();

  function load(path: string): Module {
    // Skipping an unknown file would report a page as lighter than it is.
    if (!(path in files)) throw new Error(`${path} is linked but not in the build`);
    if (!modules.has(path)) modules.set(path, parse(files[path], path));
    return modules.get(path)!;
  }

  /** The scripts themselves and everything that loads with them. */
  function closure(scripts: Iterable<string>) {
    const all = new Set(scripts);
    for (const path of all) {
      const { imports, dynamic } = load(path);
      for (const next of imports) all.add(next);
      for (const next of dynamic) if (STARTUP.test(next)) all.add(next);
    }
    return all;
  }

  function weigh(scripts: Iterable<string>) {
    let total = 0;
    for (const path of scripts) {
      if (!sizes.has(path)) sizes.set(path, gzipSync(files[path]).length);
      total += sizes.get(path)!;
    }
    return total;
  }

  const upFront = Object.keys(files)
    .filter((path) => path.endsWith('.html'))
    .map((path) => ({ path, scripts: closure(entries(files[path], path)) }));
  if (!upFront.some(({ scripts }) => scripts.size)) {
    throw new Error('No page loads a script, so there is nothing to measure');
  }

  const everywhere = upFront.map(({ scripts }) => scripts).reduce((a, b) => a.intersection(b));
  const lazy = new Set<string>();
  const reached = new Set(upFront.flatMap(({ scripts }) => [...scripts]));
  for (const path of reached) {
    for (const target of load(path).dynamic) {
      // Route modules arrive with a navigation and are up front on their own page.
      if (target.includes('/nodes/') || everywhere.has(target)) continue;
      lazy.add(target);
      for (const dependency of closure([target])) reached.add(dependency);
    }
  }

  return {
    pages: upFront
      .map(({ path, scripts }) => {
        const bytes = weigh(scripts);
        return { path: path.replace(/index\.html$/, ''), bytes, over: bytes > BUDGET };
      })
      .sort((a, b) => b.bytes - a.bytes),
    lazy: [...lazy]
      .map((file) => ({
        label: describe(load(file).exports),
        file,
        bytes: weigh(closure([file]).difference(everywhere))
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  };
}

/** Build output has hashed names, but a chunk behind import() keeps its export names. */
function describe(exports: string[]) {
  if (exports.includes('createEngine')) return 'audio engine';
  if (exports.length === 1 && /^[a-z]{2}$/.test(exports[0])) return `locale ${exports[0]}`;
  return 'other';
}

/** The scripts a page asks for by itself: preloads, script tags and inline imports. */
function entries(html: string, page: string): string[] {
  const urls: string[] = [];
  for (const [tag] of html.matchAll(/<link\s[^>]*>/g)) {
    if (attribute(tag, 'rel') === 'modulepreload') urls.push(attribute(tag, 'href')!);
  }
  for (const [, tag, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const src = attribute(tag, 'src');
    if (src) urls.push(src);
    else if ([undefined, 'module', 'text/javascript'].includes(attribute(tag, 'type'))) {
      // SvelteKit starts the app with import() from an inline script.
      const { imports, dynamic } = parse(code, page);
      urls.push(...imports, ...dynamic);
    }
  }
  return urls.map((url) => resolve(url, page));
}

function attribute(tag: string, name: string) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

function resolve(url: string, from: string) {
  return new URL(url, `file://${from}`).pathname;
}

/** Reads the syntax tree: minified strings and comments can look like imports. */
function parse(source: string, path: string): Module {
  const found: Module = { imports: [], dynamic: [], exports: [] };
  walk(parseAst(source), (node) => {
    if (node.type === 'ExportSpecifier') found.exports.push(node.exported!.name);
    const url = node.source?.value;
    if (typeof url !== 'string') return;
    const links = node.type === 'ImportExpression' ? found.dynamic : found.imports;
    links.push(resolve(url, path));
  });
  return found;
}

function walk(value: unknown, visit: (node: Node) => void) {
  if (!value || typeof value !== 'object') return;
  if ('type' in value) visit(value as Node);
  for (const child of Object.values(value)) walk(child, visit);
}
