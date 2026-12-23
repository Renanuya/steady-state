import { generateKeyPairSync, sign } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { createSecureServer } from 'node:http2';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

/** The part of vercel.json that shapes a response. */
export interface HostConfig {
  headers?: { source: string; headers: { key: string; value: string }[] }[];
}

const DAY = 86_400_000;

const TEXT: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};
const BINARY: Record<string, string> = {
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

/**
 * Serves a build the way the production host does, because all of it changes the simulated
 * numbers: HTTP/2 over TLS, Brotli at quality 3 for text, fonts as they are, the headers from
 * vercel.json. Read from the live site on 2026-12-23.
 */
export async function serve(root: string, config: HostConfig) {
  const assets = new Map(
    readdirSync(root, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const file = join(entry.parentPath, entry.name);
        const path = `/${file.slice(join(root, '/').length).replaceAll('\\', '/')}`;
        const url = path.replace(/\/index\.html$/, '/');
        return [url, respond(readFileSync(file), url, extname(file), config)];
      })
  );
  const missing = assets.get('/404.html')!;

  const server = createSecureServer({ ...selfSigned(), allowHTTP1: true }, (request, response) => {
    const asset = assets.get(new URL(request.url, 'https://localhost').pathname);
    const { headers, body } = asset ?? missing;
    response.writeHead(asset ? 200 : 404, headers);
    response.end(body);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return { origin: `https://localhost:${port}`, close: () => server.close() };
}

function respond(source: Buffer, url: string, extension: string, config: HostConfig) {
  const text = TEXT[extension];
  const quality = { [constants.BROTLI_PARAM_QUALITY]: 3 };
  const body = text ? brotliCompressSync(source, { params: quality }) : source;
  const headers = {
    'cache-control': 'public, max-age=0, must-revalidate',
    'content-length': String(body.length),
    'content-type': text ?? BINARY[extension] ?? 'application/octet-stream',
    ...(text && { 'content-encoding': 'br' }),
    ...headersFor(url, config)
  };
  return { body, headers };
}

/** The configured headers for a path. When rules overlap, the last one wins. */
export function headersFor(path: string, { headers = [] }: HostConfig): Record<string, string> {
  return Object.fromEntries(
    headers
      .filter(({ source }) => matcher(source).test(path))
      .flatMap((rule) => rule.headers.map(({ key, value }) => [key.toLowerCase(), value]))
  );
}

/** Vercel sources mix path parameters with regular expressions: "/:path*", "/_app/(.*)". */
function matcher(source: string) {
  const pattern = source
    .replace(/(?<!\?):\w+(?=\()/g, '')
    .replace(/\/:\w+\*/g, '(?:/.*)?')
    .replace(/(?<!\?):\w+/g, '[^/]+');
  return new RegExp(`^${pattern}$`);
}

/**
 * Browsers speak HTTP/2 only over TLS and Node cannot issue certificates, so this writes a
 * minimal X.509 one by hand. It lives in memory for one run, in a browser told to accept it.
 */
function selfSigned() {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const time = (ms: number) =>
    der(0x17, Buffer.from(new Date(ms).toISOString().replace(/^\d\d|[-:T]|\.\d+/g, '')));

  const ecdsaWithSha256 = der(0x30, hex('06082a8648ce3d040302'));
  const commonName = der(0x30, hex('0603550403'), der(0x0c, Buffer.from('localhost')));
  const name = der(0x30, der(0x31, commonName));
  const validity = der(0x30, time(Date.now() - DAY), time(Date.now() + DAY));
  const spki = publicKey.export({ type: 'spki', format: 'der' });
  const body = der(0x30, hex('020101'), ecdsaWithSha256, name, validity, name, spki);
  const signature = der(0x03, hex('00'), sign('sha256', body, privateKey));
  const certificate = der(0x30, body, ecdsaWithSha256, signature).toString('base64');

  return {
    key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    cert: `-----BEGIN CERTIFICATE-----\n${certificate}\n-----END CERTIFICATE-----\n`
  };
}

const hex = (digits: string) => Buffer.from(digits, 'hex');

/** One ASN.1 value: tag, length, content. */
function der(tag: number, ...parts: Buffer[]) {
  const { length } = Buffer.concat(parts);
  const size =
    length < 128 ? [length] : length < 256 ? [0x81, length] : [0x82, length >> 8, length];
  return Buffer.concat([Buffer.from([tag, ...size]), ...parts]);
}
