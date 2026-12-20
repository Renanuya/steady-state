# Task 05 — Content & pages

**Goal:** real, honest content. This is where the project can lose trust, so follow `docs/CONTENT.md` to the letter.

## Content integrity rules for this task
- Long-form text may restate **only** what `docs/PROTOCOLS.md` says. Do not add effects, numbers or claims from memory.
- **Report null and negative findings up front**, not buried: `beta-14` (the source found no significant gain at 14 Hz), the White-noise group-specific caveat (benefit in some groups, worse performance in others; B applies to those groups only), brown noise (a control condition; attention effect uncertain), and the fact that alpha and theta evidence is about **EEG and mood, not demonstrated focus**.
- Surface the **deviations** (our carrier/duration/volume vs. the study's) on each session page in plain words, plus the two dropped candidates (alpha speakers, gamma 40 Hz) and why, on `/science`.
- The `/science` page must include the "What this site cannot claim" list from PROTOCOLS.md.

## Deliverables
1. **References already exist** (task 03, `docs/PROTOCOLS.md`). Add only what the pages themselves need (e.g. sources for the myths), under the same rule: fetch the DOI/landing page this session, match title/authors/year, otherwise omit the claim. `npm run verify:refs` exists from task 03; run it.
2. Final session catalog copy in `en.ts` (title, one-line summary, "what this is", "what the research says" 2–4 sentences with hedges matching the grade, "how to use"), with `evidence.grade` obeying the caps (CONTENT §1) and `refs` linking real ids. Each session's stage shows the evidence line `EVIDENCE C · mixed results · sources →`.
3. Pages (all prerendered, prose within `--measure`, headings per DESIGN §3, one `h1`): `/science` (grade scale, how to read it, the honest summary, reference list rendered from `references.ts`, with DOI links), `/science/myths` (CONTENT §6; grade **D** badges), `/safety` (CONTENT §4), `/about` (what/why, how it works in 5 lines, "no tracking, no accounts, open source", licenses), `/contribute` (how to add a session / reference / translation, links to repo docs; the repo URL is `https://github.com/Renanuya/steady-state`: put it in `config.ts` as `SITE.repoUrl`, and point the rail's `source` link (currently `/contribute/`) and the footer at it).
4. `/s/[slug]` shows the long-form session text below the stage (what it is, research, how to use, sources).
5. Meta: unique `<title>` and meta description per page, canonical, OpenGraph/Twitter text tags (no image yet), `robots.txt`, `sitemap.xml` generated at build (exclude `/dev/*`), `manifest` deferred to task 06.
6. **Copy lint:** `scripts/copy-lint.ts` + `npm run lint:copy` (included in `npm run lint`): greps `src/lib/i18n/**` and `src/content/**` for the banned phrases in CONTENT §3 (with the 432/528 exception only inside the myths strings) and fails with file:line. Unit-test the linter.
7. Tests: e2e per page (axe, one h1, meta present), reference links render, evidence grade on every session ≤ cap (reuse `validate:content`), copy-lint passes and a deliberately bad fixture fails.

## Acceptance
DoD in `AGENTS.md` + `npm run lint:copy`. In the final message list **every reference you added with its DOI and the one-line reason you trust it**, and every claim you deliberately left out for lack of a verifiable source.

## Out of scope
TR translation, PWA, new sessions, any medical claim, any unverified citation.

**Commit:** `feat(content): verified references, session copy, science/safety/about pages, copy lint`
