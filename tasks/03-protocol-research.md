# Task 03 — Protocol research & provenance

**Why this task exists:** the owner's requirement is that nothing on the site is invented — every sound must trace to published research (`docs/CONTENT.md` §2b). This task builds that backbone *before* any player UI, so the catalog is decided by evidence, not by us. The honest outcome may be **fewer sessions than the six candidates**. That is fine. Fewer, traceable sessions beat many, vague ones.

You have network access in this task. Use it to read primary sources (publisher pages, PubMed, PMC, DOI landing pages, Semantic Scholar/OpenAlex/Crossref APIs). Read the abstract and, where open access, the methods section.

## Deliverables
1. **`docs/PROTOCOLS.md`** — one section per *candidate* session (the six in `CONTENT.md` §5, plus any extra candidate you find that is better supported, such as a brown/pink/white-noise protocol from a noise-and-attention study). For each:
   - **Source(s):** full reference + DOI + the URL you actually read.
   - **What the study did:** mode (binaural / isochronic / monaural / noise), carrier frequency, beat frequency (or timeline), noise or music in the background, session length, sample (n, population), outcome measure, result (effect direction + size if reported, significance, and any null results).
   - **What our session does:** the numbers we would ship.
   - **Deviation:** every difference, in plain words (e.g. "study used 400 Hz carrier; ours 220 Hz").
   - **Verdict:** `ship` / `ship-adapted` / `drop`, with a one-line reason, and the **evidence grade** you assign under the caps in `CONTENT.md` §1 (take the lower grade when sources disagree).
   - Add a final section **"Rejected candidates"** (including anything you looked at and dropped) and **"What this site cannot claim"** (a short, honest list).
2. **`src/content/references.ts`** — only references you fetched and matched (title, authors, year, venue, DOI, URL). Typed. Aim for the best 8–15 sources, prefer systematic reviews/meta-analyses, include null and negative findings, not only favourable ones.
3. **`src/content/schema.ts`** — types per `docs/ARCHITECTURE.md` §5, including required `provenance: { refs: string[]; adaptedFrom?: string }`, `evidence: { grade, summaryKey, refs }`, `needs: { headphones }`, `durationSec: number | null`, `tone`/`noise` per AUDIO limits.
4. **`src/content/sessions.ts`** — the final catalog: **only sessions with verdict `ship` or `ship-adapted`**, numbered contiguously from 001. Numbers (carrier, beat, noise) copied from PROTOCOLS.md. Replace the temporary stub from task 01 and fix anything that imported it (rail, `/s/[slug]` entries, e2e route lists).
5. **`validate:content`** for real (zod, runs first in `npm run build`): ids unique, numbers contiguous, carrier/beat within `docs/AUDIO.md` §2 limits, grade ≤ cap for its mode, **`provenance.refs` non-empty and every id exists in `references.ts`**, every `ship-adapted` session has non-empty `adaptedFrom`. Unit-test it with good and bad fixtures.
6. **`npm run verify:refs`** (network; not in CI): fetches every DOI (follow redirects), reports non-resolving ones and any whose resolved title does not fuzzy-match the stored title. Run it and paste the result in your final message.
7. i18n keys for session titles/summaries in `src/lib/i18n/en.ts` for the final catalog (short, hedged, no banned phrases; long-form copy comes in task 05).

## Rules specific to this task
- **A source enters the repo only if you read its page this session.** If you cannot reach it, it is not a source.
- Do not stretch a study. If it tested 10 Hz binaural beats on an attention task for 15 minutes in 30 students, that is the claim, nothing broader. Null or contradictory results go in the "what the study did / result" lines too.
- Do not choose parameters because they "sound right" or are popular online. Popular numbers without a study are exactly what this site refuses to ship.
- If **no** binaural/isochronic protocol survives honestly, ship the noise session(s) that do and say so in the report. Tell the lead; do not pad the catalog.
- Never write "proven". Grade caps in `CONTENT.md` §1 apply; you may lower grades, never raise.

## Acceptance
DoD in `AGENTS.md` (e2e route lists updated to the final catalog). `npm run verify:refs` clean or each failure explained. In the final message include a **table: session → verdict → source(s) → grade → key deviation**, plus the rejected candidates and why.

## Out of scope
Any audio code, player UI, long-form pages, translation.

**Commit:** `feat(content): protocol provenance, verified references, evidence-backed session catalog`
