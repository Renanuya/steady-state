# Task 06 — Polish → v1.0

## Deliverables
1. **Turkish:** `src/lib/i18n/tr.ts` complete (type-checked against `en.ts` keys); locale switch `[ en | tr ]` in the header, persisted, `lang` attribute updated, URL stays the same (no locale routes in v1). Turkish chars render in Plex Mono (latin-ext). Add TR banned-phrase list to the copy linter (`kanıtlanmış`, `tedavi`, `şifa`, `iyileştir`, `terapi`, `klinik olarak`, …) and have the translation mirror the hedging of the English (`olabilir`, `bazı çalışmalar`, `sonuçlar karışık`). Mark TR strings as machine-assisted in `docs/ASSETS.md`, pending native-speaker review.
2. **PWA/offline:** SvelteKit `service-worker.ts` precaching the app shell, fonts and the lazy engine chunk; `manifest.webmanifest` (name, `display: standalone`, theme/background colours from tokens, icons generated from a **text-only** SVG mark `ss` in Plex Mono — no external assets). e2e: after one load, go offline (`context.setOffline(true)`), reload, Begin, `AudioContext.state === 'running'`.
3. **Budgets in CI:** `scripts/size-check.ts` — shell JS ≤ 60 KB gzip (excluding the lazy audio chunk), audio chunk reported; fails above budget. Lighthouse CI (or `lighthouse` via Playwright) on `/` and `/s/alpha-10`, mobile profile: ≥ 95 performance / accessibility / best-practices / SEO; LCP < 1.5 s on simulated 4G. Report actual numbers.
4. **A11y pass:** 200 % zoom and 320 px reflow tests (no horizontal scroll), `prefers-contrast: more`, `forced-colors` sanity, screen-reader naming review of every control (list the accessible name of each in the report), tab order tests.
5. **Resilience:** engine load failure → inline `✕` error with retry (no blank UI); `AudioContext` blocked → helpful message; unsupported Web Audio → graceful text.
6. **404 & error pages** in the same voice; `README` update (real commands, status, screenshots section placeholder path); `docs/ARCHITECTURE.md` untouched unless facts changed.
7. Release hygiene: `CHANGELOG.md` (Keep a Changelog, `0.1.0` and `1.0.0-rc.1` sections), `package.json` version `1.0.0-rc.1`, `npm audit --omit=dev` clean (report any advisories rather than silencing them).

8. **Vercel-ready static output** (the lead deploys; you only prepare): `vercel.json` with `"framework": null`, `"buildCommand": "npm run build"`, `"outputDirectory": "build"`, `"trailingSlash": true`, `"cleanUrls": false`; headers: `Cache-Control: public, max-age=31536000, immutable` for hashed `/_app/immutable/*`, `no-cache` for `service-worker.js` and HTML, plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` (everything off except what is needed; no camera/mic/geolocation), and a strict **CSP** generated with SvelteKit's `kit.csp` in hash mode (`default-src 'none'; script-src 'self'` + hashes; `style-src 'self'` + hashes as needed; `font-src 'self'`; `img-src 'self' data:`; `media-src 'self' blob:`; `worker-src 'self'`; `connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`). Verify with Playwright that the built site (served with these headers via a tiny test server or `vercel dev`-free check) raises **zero CSP violations** on every route, including the inline pre-paint theme script, the service worker, Begin and audio playback. Document in `docs/DEPLOY.md` (how the lead deploys, no secrets).

## Acceptance
DoD in `AGENTS.md`; budgets/Lighthouse numbers in the final message; offline e2e green; TR e2e: toggle → all visible strings change, no missing-key fallbacks, axe green in TR.

## Out of scope
Deploying, creating the GitHub repo, analytics, new features from the post-1.0 list.

**Commit:** `feat: turkish locale, offline pwa, performance budgets, a11y pass`
