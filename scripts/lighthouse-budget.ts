import type { Result } from 'lighthouse';

/** The bar from docs/ARCHITECTURE.md §8. Fix the page, never these numbers. */
export const MIN_SCORE = 95;
export const MAX_LCP = 1500;

export type Run = Pick<Result, 'categories' | 'audits'>;

export interface Verdict {
  /** Category id → median score, 0 to 100. */
  scores: Record<string, number>;
  /** Milliseconds: median, fastest and slowest run. */
  lcp: { median: number; min: number; max: number };
  /** One line per missed target, naming the audits behind it. */
  misses: string[];
}

/** Single runs vary with the load on the machine, so every number is a median. */
export function judge(runs: readonly Run[]): Verdict {
  const paint = runs.map(({ audits }) => audits['largest-contentful-paint'].numericValue!);
  const lcp = { median: median(paint), min: Math.min(...paint), max: Math.max(...paint) };
  const middle = runs[paint.indexOf(lcp.median)];
  const scores: Record<string, number> = {};
  const misses: string[] = [];

  for (const id of Object.keys(middle.categories)) {
    scores[id] = median(runs.map((run) => Math.round((run.categories[id].score ?? 0) * 100)));
    if (scores[id] >= MIN_SCORE) continue;
    const run = runs.find(({ categories }) => (categories[id].score ?? 0) * 100 < MIN_SCORE)!;
    const lost = run.categories[id].auditRefs
      .filter((ref) => ref.weight > 0 && (run.audits[ref.id].score ?? 1) < 0.9)
      .map((ref) => explain(run, ref.id));
    misses.push(`${id} ${scores[id]}, needs ${MIN_SCORE}: ${lost.join(', ')}`);
  }
  if (lcp.median >= MAX_LCP) {
    const savings = Object.keys(middle.audits)
      .filter((id) => (middle.audits[id].metricSavings?.LCP ?? 0) > 0)
      .map((id) => explain(middle, id));
    misses.push(
      `LCP ${Math.round(lcp.median)} ms, needs under ${MAX_LCP} ms: ${savings.join(', ')}`
    );
  }
  return { scores, lcp, misses };
}

function explain({ audits }: Run, id: string) {
  return [id, audits[id].displayValue].filter(Boolean).join(' ');
}

/** The middle value. Always one that was measured, never an average of two. */
export function median(values: readonly number[]) {
  return values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
}
