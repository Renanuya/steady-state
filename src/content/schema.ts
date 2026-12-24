import { z } from 'zod';
import { NOISE_MAX } from '../lib/audio/levels.ts';
import { en } from '../lib/i18n/en.ts';
import type { MessageKey } from '$lib/i18n';

function keys<P extends string>(prefix: P) {
  return z.enum(
    Object.keys(en).filter(
      (key): key is Extract<MessageKey, `${P}.${string}`> =>
        key.startsWith(`${prefix}.`) && en[key as MessageKey].trim().length > 0
    )
  );
}

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const refs = z
  .array(id)
  .min(1)
  .refine((ids) => new Set(ids).size === ids.length, 'Duplicate citation');
const grade = z.enum(['A', 'B', 'C', 'D']);
const reference = z.strictObject({
  id,
  authors: text,
  year: z.int().positive(),
  title: text,
  venue: text,
  doi: z.string().regex(/^10\.\d{4,9}\/\S+$/),
  url: z.url({ protocol: /^https?$/ })
});

const tone = z.strictObject({
  mode: z.enum(['binaural', 'isochronic', 'monaural']),
  carrierHz: z.number().min(100).max(500),
  timeline: z
    .array(
      z.strictObject({
        atSec: z.number().nonnegative(),
        beatHz: z.number().min(0.5).max(45)
      })
    )
    .min(1)
});

const noise = z.strictObject({
  type: z.enum(['white', 'pink', 'brown']),
  levelDb: z.number().max(NOISE_MAX)
});

const session = z
  .strictObject({
    number: z.int().positive(),
    slug: id,
    band: z.enum(['theta', 'alpha', 'beta', 'gamma', 'noise']),
    titleKey: keys('title'),
    /** The invitation above the player: a moment to pick this station, never a promised effect. */
    pitchKey: keys('pitch'),
    whenKey: keys('when'),
    /** One plain sentence about how it sounds. */
    soundKey: keys('sound'),
    modeKey: keys('mode'),
    tone: tone.optional(),
    noise: noise.optional(),
    durationSec: z.number().positive().nullable(),
    verdict: z.enum(['ship', 'ship-adapted']),
    provenance: z.strictObject({ refs, adaptedFrom: keys('adaptation').optional() }),
    evidence: z.strictObject({
      grade: grade.extract(['B', 'C']),
      summaryKey: keys('summary'),
      refs
    }),
    needs: z.strictObject({ headphones: z.boolean() })
  })
  .superRefine((item, ctx) => {
    function issue(path: (string | number)[], message: string) {
      ctx.addIssue({ code: 'custom', path, message });
    }

    if (item.verdict === 'ship-adapted' && !item.provenance.adaptedFrom) {
      issue(['provenance', 'adaptedFrom'], 'An adapted session needs an explanation');
    }
    if (!item.tone && !item.noise) issue(['tone'], 'At least one sound layer is required');
    if ((item.band === 'noise') !== !item.tone)
      issue(['band'], 'Only noise-only sessions use the noise band');
    const mode = item.tone?.mode ?? 'none';
    const expectedKey = mode === 'none' ? 'mode.masking' : `mode.${mode}`;
    if (
      item.modeKey !== expectedKey &&
      !(mode === 'isochronic' && item.modeKey === 'mode.speakers')
    ) {
      issue(['modeKey'], 'Mode label does not match the sound');
    }
    if (item.needs.headphones !== (mode === 'binaural')) {
      issue(['needs', 'headphones'], 'Only binaural sessions require headphones');
    }
    // CONTENT §1. The reviewed trials cover white and pink noise only.
    if (
      item.evidence.grade === 'B' &&
      (item.tone || item.noise?.type === 'brown' || !item.evidence.refs.includes('nigg-2024'))
    ) {
      issue(
        ['evidence', 'grade'],
        'B needs white or pink noise alone and the attention meta-analysis'
      );
    }

    const timeline = item.tone?.timeline ?? [];
    timeline.forEach(({ atSec, beatHz }, i) => {
      if (mode === 'binaural' && beatHz > 30) {
        issue(['tone', 'timeline', i, 'beatHz'], 'Binaural beats cannot exceed 30 Hz');
      }
      if (i === 0 ? atSec !== 0 : atSec <= timeline[i - 1].atSec) {
        issue(['tone', 'timeline', i, 'atSec'], 'Start at zero and use increasing times');
      }
      if (item.durationSec !== null && atSec > item.durationSec) {
        issue(['tone', 'timeline', i, 'atSec'], 'Point lies beyond the session');
      }
    });
  });

export type Reference = z.infer<typeof reference>;
export type Session = z.infer<typeof session>;
export type Band = Session['band'];
export type Mode = z.infer<typeof tone>['mode'] | 'none';
export type EvidenceGrade = z.infer<typeof grade>;

export const catalogSchema = z
  .strictObject({
    references: z.array(reference).min(1),
    sessions: z.array(session).min(1)
  })
  .superRefine(({ references, sessions }, ctx) => {
    const ids = new Set<string>();
    const dois = new Set<string>();
    const slugs = new Set<string>();
    references.forEach(({ id, doi }, i) => {
      if (ids.has(id))
        ctx.addIssue({
          code: 'custom',
          path: ['references', i, 'id'],
          message: `Duplicate id: ${id}`
        });
      if (dois.has(doi.toLowerCase()))
        ctx.addIssue({
          code: 'custom',
          path: ['references', i, 'doi'],
          message: `Duplicate DOI: ${doi}`
        });
      ids.add(id);
      dois.add(doi.toLowerCase());
    });
    sessions.forEach((item, i) => {
      if (slugs.has(item.slug))
        ctx.addIssue({
          code: 'custom',
          path: ['sessions', i, 'slug'],
          message: `Duplicate slug: ${item.slug}`
        });
      slugs.add(item.slug);
      if (item.number !== i + 1)
        ctx.addIssue({
          code: 'custom',
          path: ['sessions', i, 'number'],
          message: `Expected session ${i + 1}`
        });
      for (const field of ['provenance', 'evidence'] as const) {
        item[field].refs.forEach((ref, j) => {
          if (!ids.has(ref))
            ctx.addIssue({
              code: 'custom',
              path: ['sessions', i, field, 'refs', j],
              message: `Unknown reference: ${ref}`
            });
        });
      }
    });
  });
