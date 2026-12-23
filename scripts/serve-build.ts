import { once } from 'node:events';
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Serves ./build the way Vercel does, with the headers from vercel.json. For tests and local checks:
 * node --experimental-strip-types scripts/serve-build.ts 4173
 */

interface Rule {
  source: string;
  headers: { key: string; value: string }[];
}

const TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml'
};

const root = fileURLToPath(new URL('../build', import.meta.url));

/** Text and (regex) groups in a Vercel pattern mean the same in a RegExp. Named segments do not. */
function headersFor(pathname: string, rules: Rule[]) {
  const headers: Record<string, string> = {};
  for (const { source, headers: values } of rules) {
    if (source.includes('/:')) throw new Error(`serve-build.ts cannot match ${source}`);
    if (!new RegExp(`^${source}$`).test(pathname)) continue;
    for (const { key, value } of values) {
      // Vercel does not document which rule wins, so vercel.json must not rely on it.
      if (key in headers) throw new Error(`vercel.json sets ${key} twice for ${pathname}`);
      headers[key] = value;
    }
  }
  return headers;
}

export async function serveBuild(port = 0) {
  const config = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
  const rules: Rule[] = JSON.parse(config).headers;

  const server = createServer((request, response) => {
    // URL parsing also resolves any ".." so a request cannot leave the build directory.
    const { pathname, search } = new URL(request.url!, 'http://localhost');
    // "trailingSlash": true redirects every path without a file extension.
    if (/\/[^/.]+$/.test(pathname)) {
      response.writeHead(308, { Location: `${pathname}/${search}` }).end();
      return;
    }
    const wanted = join(root, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
    const found = statSync(wanted, { throwIfNoEntry: false })?.isFile();
    const file = found ? wanted : join(root, '404.html');
    response.writeHead(found ? 200 : 404, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      ...headersFor(pathname, rules)
    });
    createReadStream(file).pipe(response);
  });
  server.listen(port, 'localhost');
  await once(server, 'listening');
  return server;
}

if (process.argv[1] === import.meta.filename) {
  const port = Number(process.argv[2] ?? 4173);
  void serveBuild(port).then(() => process.stdout.write(`http://localhost:${port}\n`));
}
