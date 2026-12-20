# AGENTS.md — rules for every coding agent in this repo

You are an **implementer**. Architecture, design system and content rules are already decided in `docs/`.
Read, in this order: `docs/ARCHITECTURE.md` → `docs/DESIGN.md` → `docs/AUDIO.md` → `docs/CONTENT.md` → the task file you were given in `tasks/`.

- If a task file conflicts with `docs/`, **docs win**.
- If docs are ambiguous, pick the simplest option, append one line to `docs/DECISIONS.md` (`YYYY-MM-DD · task-N · decision · why`) and keep going. Do not stop to ask questions; you will not get an answer mid-run.
- Do only what the task file lists. No bonus features, no refactors of unrelated code.

## Hard rules (non-negotiable)

1. **Stay inside this repository directory.** Never read or write outside it. Never touch `~/.ssh`, `.env*` files, other projects, or global git/npm/shell config.
2. **No outward actions.** Never `git push`, add a remote, deploy, publish to npm, send email/messages, or call a paid API. Local commits are expected: **one Conventional Commit at the end of each task** (`feat(audio): …`). Never rewrite history.
3. **Dependencies.** Allowed without discussion: the SvelteKit/Vite/TypeScript toolchain, ESLint, Prettier, Vitest, Playwright, `@axe-core/playwright`, `@fontsource/ibm-plex-mono`, `zod` (dev/build-time only). Anything else needs one justification line in `docs/DECISIONS.md` first. **No audio libraries (Tone.js etc.), no UI kits, no CSS frameworks, no state libraries.**
4. **No tracking and no third-party requests at runtime.** No analytics, cookies, CDNs, remote fonts, remote images. The built site makes zero requests to other origins.
5. **No assets from the internet** (audio, images, fonts other than the allowed package) unless the task says so and you record source + license in `docs/ASSETS.md`.
6. **Never invent a citation.** A reference enters the repo only if you fetched its DOI/landing page in this session and the title/authors/year match. If you cannot verify it, leave it out and say so in your final report.
7. **No medical claims.** Follow the copy rules in `docs/CONTENT.md` exactly (banned phrases list). When in doubt, soften.
8. **Safety limits in `docs/AUDIO.md` are hard limits.** Do not raise a ceiling to make a test pass.
9. **All user-facing strings live in `src/lib/i18n/en.ts`** and are read through `t()`. No hardcoded UI text in components.
10. **Design tokens only.** Colors, spacing, type sizes come from `src/styles/tokens.css`. No hex values or magic pixel numbers in components. `src/styles/tokens.css` is owned by the lead: do not edit it; if you need a token that does not exist, add it to `src/styles/tokens.local.css` and note it in `docs/DECISIONS.md`.

11. **Never invent protocol parameters.** Carrier, beat, timeline, noise type and durations come from `docs/PROTOCOLS.md` (task 03) and nowhere else. If a number is not in a verified source, it does not go in a session.

## Code conventions

- TypeScript `strict`, no `any` without a `// why:` comment. Svelte 5 runes (`$state`, `$derived`, `$props`). No stores API unless required.
- Module boundary: `src/lib/audio/**` is framework-free (no `svelte`, `$app/*`, `$lib/player`, `$lib/ui`, no `document`/`window`). Enforced by an ESLint `no-restricted-imports` + `no-restricted-globals` rule you must add in task 01.
- Files < 300 lines where practical. Pure functions for anything that can be pure (protocol math, level math, event generation).
- Tests live next to code (`*.test.ts`) for unit, `tests/e2e/` for Playwright. Audio tests run in a **real browser engine** (Chromium via Playwright / Vitest browser mode) — do not mock Web Audio.
- No `console.log` left in committed code. No TODOs without an issue-style line in `docs/DECISIONS.md`.

## Definition of done (every task)

All of these pass from a clean checkout (`npm ci` first):

```
npm run check      # svelte-check, strict
npm run lint       # eslint + prettier --check
npm test           # unit + audio-engine tests
npm run build      # static build in ./build, no warnings
npm run test:e2e   # Playwright (chromium + webkit), includes axe: 0 serious/critical
```

For any visual change also capture Playwright screenshots at **390×844, 820×1180, 1440×900**, **dark + light**, into `.artifacts/screenshots/` (git-ignored) and list the paths in your final message.

## Final message format (the lead reads only this)

1. What you built (≤ 10 lines). 2. Commands run + results. 3. **Deviations from the task/docs and why.** 4. Open problems / things you could not verify (be honest: say "not verified on a real iPhone" rather than implying it works). 5. Screenshot paths.
