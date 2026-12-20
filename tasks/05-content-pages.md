# Task 05 — Content & pages

**Goal:** real, honest content. This is where the project can lose trust, so follow `docs/CONTENT.md` to the letter.

## Deliverables
1. `src/content/references.ts` with **only DOI-verified** entries (see CONTENT §2). For each entry you add, you must have fetched the DOI/landing page in this session and matched title/authors/year. Aim for ~8–12 high-quality refs covering: binaural-beat meta-analysis, systematic review of EEG entrainment, isochronic/monaural evidence (if a decent review exists — otherwise say evidence is limited), noise & attention, 40 Hz sensory stimulation (honest framing), and sources behind each myth. **If you cannot verify a source, omit the claim.** Add `npm run verify:refs` (HTTP HEAD/GET each DOI, report failures; not in CI).
2. Final session catalog copy in `en.ts` (title, one-line summary, "what this is", "what the research says" 2–4 sentences with hedges matching the grade, "how to use"), with `evidence.grade` obeying the caps (CONTENT §1) and `refs` linking real ids. Each session's stage shows the evidence line `EVIDENCE C · mixed results · sources →`.
3. Pages (all prerendered, prose within `--measure`, headings per DESIGN §3, one `h1`): `/science` (grade scale, how to read it, the honest summary, reference list rendered from `references.ts`, with DOI links), `/science/myths` (CONTENT §6; grade **D** badges), `/safety` (CONTENT §4), `/about` (what/why, how it works in 5 lines, "no tracking, no accounts, open source", licenses), `/contribute` (how to add a session / reference / translation, links to repo docs; repo URL comes from `config.ts`, leave it as a clearly marked placeholder constant — **do not invent a GitHub URL**).
4. `/s/[slug]` shows the long-form session text below the stage (what it is, research, how to use, sources).
5. Meta: unique `<title>` and meta description per page, canonical, OpenGraph/Twitter text tags (no image yet), `robots.txt`, `sitemap.xml` generated at build (exclude `/dev/*`), `manifest` deferred to task 06.
6. **Copy lint:** `scripts/copy-lint.ts` + `npm run lint:copy` (included in `npm run lint`): greps `src/lib/i18n/**` and `src/content/**` for the banned phrases in CONTENT §3 (with the 432/528 exception only inside the myths strings) and fails with file:line. Unit-test the linter.
7. Tests: e2e per page (axe, one h1, meta present), reference links render, evidence grade on every session ≤ cap (reuse `validate:content`), copy-lint passes and a deliberately bad fixture fails.

## Acceptance
DoD in `AGENTS.md` + `npm run lint:copy`. In the final message list **every reference you added with its DOI and the one-line reason you trust it**, and every claim you deliberately left out for lack of a verifiable source.

## Out of scope
TR translation, PWA, new sessions, any medical claim, any unverified citation.

**Commit:** `feat(content): verified references, session copy, science/safety/about pages, copy lint`
