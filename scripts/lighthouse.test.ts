import { describe, expect, it } from 'vitest';
import { judge, median, type Run } from './lighthouse-budget.ts';
import { headersFor } from './lighthouse-host.ts';

function run({ performance = 1, lcp = 900, blocking = 1 } = {}) {
  return {
    categories: {
      performance: {
        score: performance,
        auditRefs: [
          { id: 'largest-contentful-paint', weight: 25 },
          { id: 'total-blocking-time', weight: 30 },
          { id: 'unweighted', weight: 0 }
        ]
      },
      seo: { score: 1, auditRefs: [] }
    },
    audits: {
      'largest-contentful-paint': { score: 1, numericValue: lcp },
      'total-blocking-time': { score: blocking, displayValue: '1,120 ms' },
      'render-blocking-insight': {
        score: 0,
        displayValue: 'Est savings of 450 ms',
        metricSavings: { LCP: 450 }
      },
      unweighted: { score: 0 }
    }
  } as unknown as Run;
}

describe('judge', () => {
  it('takes the median of each number, so one slow run does not fail the page', () => {
    const slow = run({ performance: 0.77, lcp: 1900, blocking: 0.2 });
    expect(judge([run({ lcp: 910 }), slow, run({ lcp: 890 })])).toEqual({
      scores: { performance: 100, seo: 100 },
      lcp: { median: 910, min: 890, max: 1900 },
      misses: []
    });
  });

  it('fails below 95 and names the audits that cost the points', () => {
    const { scores, misses } = judge([run({ performance: 0.94, blocking: 0.2 })]);
    expect(scores.performance).toBe(94);
    expect(misses).toEqual(['performance 94, needs 95: total-blocking-time 1,120 ms']);
    expect(judge([run({ performance: 0.95 })]).misses).toEqual([]);
  });

  it('fails when LCP reaches 1.5 s and names what would shorten it', () => {
    expect(judge([run({ lcp: 1499 })]).misses).toEqual([]);
    expect(judge([run({ lcp: 1500 })]).misses).toEqual([
      'LCP 1500 ms, needs under 1500 ms: render-blocking-insight Est savings of 450 ms'
    ]);
  });
});

it('median returns a measured value', () => {
  expect(median([3, 1, 2])).toBe(2);
  expect(median([9])).toBe(9);
});

describe('headersFor', () => {
  const rule = (source: string, key: string, value: string) => ({
    source,
    headers: [{ key, value }]
  });
  const config = {
    headers: [
      rule('/(.*)', 'Cache-Control', 'no-cache'),
      rule('/_app/immutable/:path*', 'Cache-Control', 'immutable'),
      rule('/s/:slug/', 'X-Session', 'yes'),
      rule('/:file(robots|humans).txt', 'X-Text', 'yes')
    ]
  };

  it('matches the source patterns of vercel.json, the last rule winning', () => {
    expect(headersFor('/', config)).toEqual({ 'cache-control': 'no-cache' });
    expect(headersFor('/_app/immutable/entry/app.js', config)).toEqual({
      'cache-control': 'immutable'
    });
    expect(headersFor('/s/alpha-10/', config)).toHaveProperty('x-session', 'yes');
    expect(headersFor('/s/alpha-10/x/', config)).not.toHaveProperty('x-session');
    expect(headersFor('/robots.txt', config)).toHaveProperty('x-text', 'yes');
    expect(headersFor('/', {})).toEqual({});
  });
});
