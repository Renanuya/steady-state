import { describe, expect, it } from 'vitest';
import { catalogSchema } from './schema';
import { references } from './references';
import { sessions } from './sessions';

const alpha = sessions[0];
const tone = alpha.tone!;
const point = tone.timeline[0];

function accepts(...items: unknown[]) {
  return catalogSchema.safeParse({ sessions: items, references }).success;
}

describe('catalog', () => {
  it('validates all shipped sessions against the verified bibliography', () => {
    expect(catalogSchema.parse({ sessions, references })).toEqual({ sessions, references });
  });

  it('accepts a direct protocol without an adaptation note', () => {
    expect(
      accepts({ ...alpha, verdict: 'ship', provenance: { refs: alpha.provenance.refs } })
    ).toBe(true);
  });

  it('rejects duplicate ids, DOI aliases, slugs, gaps and missing data', () => {
    const first = references[0];
    for (const duplicate of [
      { ...first, doi: first.doi + 'x' },
      { ...first, id: first.id + 'x', doi: first.doi.toUpperCase() }
    ]) {
      expect(
        catalogSchema.safeParse({ sessions: [alpha], references: [...references, duplicate] })
          .success
      ).toBe(false);
    }
    expect(accepts(alpha, { ...alpha, number: 2 })).toBe(false);
    expect(accepts(alpha, { ...alpha, number: 3, slug: 'gap' })).toBe(false);
    expect(accepts()).toBe(false);
  });

  it('keeps grade B specific to the reviewed noise types and evidence', () => {
    const white = sessions.find((s) => s.noise?.type === 'white')!;
    const item = { ...white, number: 1 };
    expect(accepts(item)).toBe(true);
    expect(accepts({ ...item, noise: { ...item.noise, type: 'brown' } })).toBe(false);
    expect(accepts({ ...item, evidence: { ...item.evidence, refs: item.provenance.refs } })).toBe(
      false
    );
    for (const grade of ['A', 'D']) {
      expect(accepts({ ...item, evidence: { ...item.evidence, grade } })).toBe(false);
    }
  });

  it('checks timeline boundaries against both the mode and the finite duration', () => {
    const timeline = [
      { atSec: 0, beatHz: 0.5 },
      { atSec: 2, beatHz: 30 }
    ];
    const item = { ...alpha, tone: { ...tone, timeline, carrierHz: 100 }, durationSec: 2 };
    expect(accepts(item)).toBe(true);
    expect(accepts({ ...item, durationSec: 1 })).toBe(false);
    expect(accepts({ ...item, tone: { ...item.tone, carrierHz: 500 } })).toBe(true);
  });

  it.each([
    { verdict: 'drop' },
    { number: 2 },
    { titleKey: 'title.missing' },
    { modeKey: 'mode.masking' },
    { band: 'noise' },
    { durationSec: 0 },
    { needs: { headphones: false } },
    { tone: undefined },
    { noise: { type: 'white', levelDb: -17 } },
    { provenance: undefined },
    { provenance: { ...alpha.provenance, refs: [] } },
    {
      provenance: {
        ...alpha.provenance,
        refs: [...alpha.provenance.refs, ...alpha.provenance.refs]
      }
    },
    { provenance: { ...alpha.provenance, refs: ['no-such-id'] } },
    { provenance: { refs: alpha.provenance.refs } },
    { provenance: { ...alpha.provenance, adaptedFrom: ' ' } },
    { evidence: { ...alpha.evidence, refs: [] } },
    { evidence: { ...alpha.evidence, refs: ['no-such-id'] } },
    { evidence: { ...alpha.evidence, summaryKey: 'summary.unknown' } },
    ...['A', 'B', 'D'].map((grade) => ({ evidence: { ...alpha.evidence, grade } }))
  ])('rejects invalid session data %o', (changes) => {
    expect(accepts({ ...alpha, ...changes })).toBe(false);
  });

  it.each([
    { carrierHz: 99 },
    { carrierHz: 501 },
    { timeline: [] },
    { timeline: [{ ...point, atSec: 1 }] },
    { timeline: [point, point] },
    { timeline: [point, { ...point, atSec: 2 }, { ...point, atSec: 1 }] },
    { timeline: [{ ...point, beatHz: 0.49 }] },
    { timeline: [point, { atSec: 1, beatHz: 30.01 }] }
  ])('checks carrier and every timeline point %o', (changes) => {
    expect(accepts({ ...alpha, tone: { ...tone, ...changes } })).toBe(false);
  });

  it.each(['isochronic', 'monaural'] as const)('allows up to 45 Hz in %s mode', (mode) => {
    const example = (beatHz: number) => ({
      ...alpha,
      tone: { ...tone, mode, timeline: [{ atSec: 0, beatHz }] },
      modeKey: `mode.${mode}`,
      needs: { headphones: false }
    });
    expect(accepts(example(45))).toBe(true);
    expect(accepts(example(45.01))).toBe(false);
    expect(accepts({ ...example(45), evidence: { ...alpha.evidence, grade: 'B' } })).toBe(false);
  });
});
