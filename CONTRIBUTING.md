# Contributing

Welcome. Three kinds of contribution are most useful: **sessions** (a preset in `src/content/sessions.ts`), **verified references**, and **translations**.

1. Read `docs/CONTENT.md` — especially the evidence grades, citation rule (never cite from memory: open the DOI) and banned phrases.
2. Run the gates before opening a PR: `npm run check && npm run lint && npm test && npm run build && npm run test:e2e`.
3. UI changes: follow `docs/DESIGN.md`; attach screenshots (mobile + desktop, dark + light).
4. Audio changes: the safety limits in `docs/AUDIO.md` §3 are hard limits; tests T1–T11 must pass.
5. Be kind. See `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1).

By contributing you agree your code is MIT-licensed and your text CC BY-SA 4.0.
