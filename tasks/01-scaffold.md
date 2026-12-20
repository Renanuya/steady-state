# Task 01 — Scaffold & shell

**Goal:** a green, empty-but-real SvelteKit static site with all tooling, CI, the design tokens wired in, and the layout shell from `docs/DESIGN.md` §4. No audio yet.

## Deliverables
1. **Project init in this directory** (do not create a subfolder; keep existing `docs/`, `tasks/`, `AGENTS.md`, `LICENSE`, `README.md`, `CONTRIBUTING.md`, `src/styles/tokens.css`). SvelteKit 2, Svelte 5, TypeScript strict, `adapter-static` (prerender all; `trailingSlash: 'always'`), npm scripts exactly: `dev`, `build`, `preview`, `check`, `lint`, `format`, `test`, `test:e2e`, `validate:content` (stub that exits 0 for now; `build` runs it first).
2. **Tooling:** ESLint (flat config) + `eslint-plugin-svelte` + Prettier (+ svelte plugin); Vitest; Playwright with projects **chromium + webkit**, `webServer` = `npm run build && npm run preview`; `@axe-core/playwright`.
3. **Boundary lint:** `no-restricted-imports` / `no-restricted-globals` so `src/lib/audio/**` cannot import `svelte`, `$app/*`, `$lib/player`, `$lib/ui`, nor use `window`/`document`/`localStorage`/`navigator`. Add a tiny `src/lib/audio/index.ts` placeholder (`export {}`) and a unit test proving the rule fires (lint a fixture string with ESLint's Node API).
4. **Fonts:** `@fontsource/ibm-plex-mono` weights 300/400/500 + 400 italic, **latin and latin-ext only**, imported so Vite self-hosts them; `font-display: swap`; preload the 400 latin file.
5. **Styles:** import `src/styles/tokens.css`; write `src/styles/base.css` (reset, body = `--font-mono`/`--fs-base`/`--lh`, `:focus-visible` rule from DESIGN §6, selection, skip-link, `.sr-only`, `kbd`, links underlined with accent on hover, `prefers-contrast: more` rule from DESIGN §9). No hex values in any file other than `tokens.css`.
6. **`app.html`:** `lang`, viewport, `theme-color` meta for both schemes, inline pre-paint script that reads `localStorage['ss:theme']` (`auto|dark|light`) and sets `data-theme` (omit attribute for `auto`). No third-party anything.
7. **i18n skeleton:** `src/lib/i18n/en.ts` (const object), `src/lib/i18n/index.ts` exporting a typed `t(key)` (keys autocomplete; missing key = type error). `src/lib/config.ts` exports `SITE = { name: 'steady-state', title: 'Steady State', … }`.
8. **Layout shell** (`src/routes/+layout.svelte` + `src/lib/ui/`): skip link, header (site name + `[ theme: auto ]` toggle cycling auto→dark→light, persisted; `[ ? ]` button that opens the native `<dialog>` listing keyboard shortcuts — dialog content only, shortcuts not wired yet), **desktop two-column rail + stage** and **mobile single column** exactly as DESIGN §4. Rail shows the 6 placeholder session rows (from a temporary `src/content/sessions.ts` with only `number, slug, band, titleKey, modeKey`), nav links (science · safety · about · source), footer. Stage on `/` shows session 001 title, band eyebrow line, a disabled `[ ▶ begin ]`, and static placeholder readout `L 220.00 Hz   R 230.00 Hz   Δ 10.00 Hz`. Build primitives: `Button`, `Notice`, `Rule`, `Kbd`, `IndexRow`.
9. Routes as empty-but-valid prerendered pages with correct landmarks and one `h1` each: `/`, `/s/[slug]` (with `entries()` from the placeholder list), `/science`, `/science/myths`, `/safety`, `/about`, `/contribute`, and `+error.svelte` (404).
10. **Tests:** e2e smoke on every route (200, one `h1`, axe 0 serious/critical, dark and light), theme toggle persists across reload without flash, **no non-same-origin requests** on any route, keyboard: Tab order starts at the skip link, focus ring visible (computed outline-width ≥ 2px).
11. **CI:** `.github/workflows/ci.yml` running `npm ci`, check, lint, test, build, `npx playwright install --with-deps`, test:e2e. (Do not push.)
12. `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1; for the enforcement contact write "report via a private maintainer contact listed in the repository settings" — do **not** put any email address). `docs/ASSETS.md` (fonts: IBM Plex Mono, SIL OFL 1.1, source URL).
13. Screenshots per AGENTS.md DoD.

## Acceptance
- Definition of done in `AGENTS.md` passes.
- Screenshots visibly match the wireframes in `docs/DESIGN.md` §4 (rail+stage on desktop; stacked on mobile).
- `build/` contains prerendered HTML for every route; `grep -R "https\?://" build --include=*.html --include=*.css --include=*.js` shows no runtime third-party URL (documentation links in page text are fine, `fonts.googleapis`-style are not).

## Out of scope
Any audio code, real copy beyond placeholders, service worker, TR strings.

**Commit:** `feat(scaffold): sveltekit static shell, tokens, tooling, ci`
