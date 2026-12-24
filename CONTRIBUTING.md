# Contributing

Welcome. Three kinds of contribution help most: **sessions**, **references** and **translations**. Corrections count too: if a number is wrong or we misread a study, [open an issue](https://github.com/Renanuya/steady-state/issues).

Read [`docs/CONTENT.md`](docs/CONTENT.md) first. It has the evidence grades, the citation rule and the banned phrases.

## Add a session
Every number a listener hears comes from a published study. If it is not in a study, it does not go in a session.

1. Describe the study in [`docs/PROTOCOLS.md`](docs/PROTOCOLS.md): what was played, for how long, to whom, what was measured, what was found (null results included), and every way the session differs.
2. Add its reference (below).
3. Add the session to `src/content/sessions.ts`, and its title, summary and adaptation note to `src/lib/i18n/en.ts`.
4. Grade it by the scale in `docs/CONTENT.md` §1. Tones are capped at C and noise at B.
5. Run `npm run validate:content`. It rejects a session with no source, an unknown reference, or a grade above its cap.

## Add a reference
1. Open the DOI page and check the title, the authors and the year. Never cite from memory.
2. Add the entry to `src/content/references/sessions.ts` (or `science.ts` or `myths.ts` if only the science pages cite it).
3. Run `npm run verify:refs`. It looks up every DOI and compares the titles. The authors and the year are yours to check.

## Add a translation
1. English lives in `src/lib/i18n/en.ts` and the files it imports from `src/lib/i18n/en/`. Put your language beside it, typed as `Messages`, and add its code to `LOCALES` in `src/lib/i18n/index.ts`.
2. Translate the values. Leave the keys, the numbers, the units and the names in braces, like `{grade}`, as they are.
3. Keep the hedges. Where the English says "may", the translation says "may". The banned phrases apply in every language, so add yours to `scripts/copy-lint-rules.ts`. `npm run lint` checks them.
4. Run `npm run check`. It fails if a key is missing.

## Before you open a pull request
- Run the gates: `npm run check && npm run lint && npm test && npm run build && npm run test:e2e`. `npm test` and `npm run test:e2e` need `npx playwright install chromium webkit` once.
- Interface changes follow [`docs/DESIGN.md`](docs/DESIGN.md). Attach screenshots: phone and desktop, dark and light.
- Audio changes stay inside the limits in [`docs/AUDIO.md`](docs/AUDIO.md) §3. They are hard limits, and the tests in §6 must pass.
- Be kind. See [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) (Contributor Covenant 2.1).

By contributing you agree that your code is released under MIT, your text under CC BY-SA 4.0 and your session presets under CC0.
