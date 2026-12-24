import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { chromium } from '@playwright/test';
import lighthouse, { type RunnerResult } from 'lighthouse';
import { judge } from './lighthouse-budget.ts';
import { serve } from './lighthouse-host.ts';

const PAGES = ['/', '/s/alpha-10/'];
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const RUNS = 5;
const REPORTS = '.artifacts/lighthouse';

if (!existsSync('build/index.html')) {
  process.stderr.write('✕ No build directory. Run npm run build first.\n');
  process.exit(1);
}

const seconds = (ms: number) => (ms / 1000).toFixed(2);
const host = await serve('build', JSON.parse(readFileSync('vercel.json', 'utf8')));
const port = await freePort();
const browser = await chromium.launch({
  args: [`--remote-debugging-port=${port}`, '--ignore-certificate-errors']
});
mkdirSync(REPORTS, { recursive: true });

try {
  for (const path of PAGES) {
    const results: RunnerResult[] = [];
    while (results.length < RUNS) results.push(await measure(host.origin + path));

    const { scores, lcp, misses } = judge(results.map(({ lhr }) => lhr));
    const { lighthouseVersion, environment } = results[0].lhr;
    if (path === PAGES[0]) {
      process.stdout.write(
        `Lighthouse ${lighthouseVersion}, Chromium ${browser.version()}, mobile, simulated 4G, ` +
          `median of ${RUNS} runs. Machine benchmark ${Math.round(environment.benchmarkIndex)}.\n`
      );
    }
    const points = CATEGORIES.map((id) => `${id} ${scores[id]}`).join(' · ');
    const range = `${seconds(lcp.min)}–${seconds(lcp.max)}`;
    process.stdout.write(`${path}  ${points} · LCP ${seconds(lcp.median)} s (${range})\n`);
    for (const miss of misses) {
      process.stderr.write(`✕ ${path} ${miss}\n`);
      process.exitCode = 1;
    }

    const middle = results.find(
      ({ lhr }) => lhr.audits['largest-contentful-paint'].numericValue === lcp.median
    )!;
    const name = path.replaceAll('/', ' ').trim().replaceAll(' ', '-') || 'home';
    writeFileSync(`${REPORTS}/${name}.html`, middle.report as string);
  }
  process.stdout.write(`Full reports: ${REPORTS}\n`);
} finally {
  await browser.close();
  host.close();
}

async function measure(url: string) {
  const result = await lighthouse(url, {
    port,
    output: 'html',
    logLevel: 'error',
    onlyCategories: CATEGORIES
  });
  const problem = result ? result.lhr.runtimeError?.message : 'no result';
  if (!result || problem) throw new Error(`Lighthouse could not measure ${url}: ${problem}`);
  return result;
}

async function freePort() {
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, '127.0.0.1', resolve));
  const { port: free } = probe.address() as AddressInfo;
  await new Promise((resolve) => probe.close(resolve));
  return free;
}
