// Draws the app icons and the link preview image into static/ (see docs/ASSETS.md).
// Run it after changing the colour tokens, the site name or the first session:
//   node --experimental-strip-types --disable-warning=ExperimentalWarning scripts/make-icons.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { sessions } from '../src/content/sessions.ts';
import { en } from '../src/lib/i18n/en.ts';

// The letter s of IBM Plex Mono Medium as a path, because an SVG icon cannot load a font.
// In font units: the letter is 600 wide with ink from (59, -528) to (528, 12).
const LETTER =
  'M301 12Q217 12 156.5 -15Q96 -42 59 -87L126 -147Q160 -110 202.5 -90.5Q245 -71 303 -71' +
  'Q356 -71 388.5 -89Q421 -107 421 -145Q421 -161 415 -172Q409 -183 398 -190Q387 -197 372.5 -201' +
  'Q358 -205 342 -207L260 -220Q230 -224 199 -233Q168 -242 143.5 -258.5Q119 -275 103.5 -301' +
  'Q88 -327 88 -367Q88 -446 148.5 -487Q209 -528 308 -528Q380 -528 432.5 -506.5Q485 -485 520 -447' +
  'L459 -383Q439 -406 402 -425.5Q365 -445 304 -445Q195 -445 195 -376Q195 -343 218.5 -330.5' +
  'Q242 -318 274 -314L356 -301Q387 -296 417.5 -288Q448 -280 472.5 -263.5Q497 -247 512.5 -221' +
  'Q528 -195 528 -155Q528 -77 467.5 -32.5Q407 12 301 12Z';
const CENTRE = { x: (59 + 600 + 528) / 2, y: (12 - 528) / 2 };

// Neither colour fringes nor hinting, so the images do not depend on the operating system.
const browser = await chromium.launch({
  args: ['--disable-lcd-text', '--font-render-hinting=none']
});
const page = await browser.newPage({ colorScheme: 'dark' });
await page.setContent(`<style>${readFileSync('src/styles/tokens.css', 'utf8')}</style>`);
const [background, accent] = await page.evaluate(() => {
  const style = getComputedStyle(document.documentElement);
  return ['--c-bg', '--c-accent'].map((token) => style.getPropertyValue(token));
});

/** The mark centred in a square. `size` is in font units: a larger square leaves a wider margin. */
function mark(size: number) {
  const [x, y] = [CENTRE.x - size / 2, CENTRE.y - size / 2];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size} ${size}">
  <rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${background}"/>
  <g fill="${accent}">
    <path id="s" d="${LETTER}"/>
    <use href="#s" x="600"/>
  </g>
</svg>
`;
}

async function render(html: string, width: number, height = width) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<style>body { margin: 0 } svg { display: block }</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot();
}

const icon = mark(1300);
// Android may crop a maskable icon to a circle 80 % as wide as the image. iOS rounds the corners.
const cropped = mark(1700);

writeFileSync('static/icon.svg', icon);
writeFileSync('static/icon-192.png', await render(icon, 192));
writeFileSync('static/icon-512.png', await render(icon, 512));
writeFileSync('static/icon-maskable-512.png', await render(cropped, 512));
writeFileSync('static/apple-touch-icon.png', await render(cropped, 180));

// An .ico file can hold a PNG behind a 22-byte header: one image, 32 × 32, 32 bits per pixel.
const small = await render(icon, 32);
const header = Buffer.from([0, 0, 1, 0, 1, 0, 32, 32, 0, 0, 1, 0, 32, 0, 0, 0, 0, 0, 22, 0, 0, 0]);
header.writeUInt32LE(small.length, 14);
writeFileSync('static/favicon.ico', Buffer.concat([header, small]));

const fonts = [300, 400, 500].map((weight) => {
  const file = `node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-${weight}-normal.woff2`;
  const data = readFileSync(file).toString('base64');
  return `@font-face { font-family: 'IBM Plex Mono'; font-weight: ${weight}; src: url(data:font/woff2;base64,${data}) }`;
});
const [session] = sessions;
const { carrierHz, timeline } = session.tone!;
const { beatHz } = timeline[0];
const readings = [
  [en['readout.left'], carrierHz],
  [en['readout.right'], carrierHz + beatHz],
  [en['readout.beat'], beatHz]
] as const;

const preview = `<style>
  ${fonts.join('\n')}
  ${readFileSync('src/styles/tokens.css', 'utf8')}
  body {
    box-sizing: border-box; height: 100vh; padding: 60px 72px;
    display: flex; flex-direction: column; justify-content: space-between;
    background: var(--c-bg); color: var(--c-fg); font: 400 32px/1.3 var(--font-mono);
  }
  h1, p, dl, dd { margin: 0 }
  .brand { font-size: 44px; font-weight: 500 }
  .brand span { display: inline-block; width: 0.55em; height: 0.9em; margin-left: 0.15em; background: var(--c-accent); vertical-align: -0.12em }
  h1 { font-size: 160px; font-weight: 300; line-height: 1.2; white-space: nowrap; border-bottom: 4px solid var(--c-accent) }
  dl { display: flex; justify-content: space-between }
  dt { color: var(--c-dim); text-transform: uppercase }
  dd { color: var(--c-accent); font-size: 60px }
</style>
<p class="brand">${en['site.name']}<span></span></p>
<h1>${en[session.titleKey as keyof typeof en]}</h1>
<dl>${readings
  .map(([label, hz]) => `<div><dt>${label}</dt><dd>${hz.toFixed(2)} ${en['readout.hz']}</dd></div>`)
  .join('')}</dl>`;
writeFileSync('static/og.png', await render(preview, 1200, 630));

await browser.close();
