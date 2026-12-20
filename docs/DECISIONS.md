# Decisions (append-only)

Format: `YYYY-MM-DD · who · decision · why`

2026-12-20 · lead · Audio is generated in the browser, not hosted · no licensing, no bandwidth cost, static hosting, offline.
2026-12-20 · lead · SvelteKit 2 + Svelte 5 + adapter-static · persistent root layout keeps audio alive across navigation; tiny bundles.
2026-12-20 · lead · Plain CSS with tokens (`ch`/`lh` grid), no CSS framework · the aesthetic is the unit system.
2026-12-20 · lead · No Tone.js / audio library · exact frequency control, bundle size, testability.
2026-12-20 · lead · Evidence caps: binaural/isochronic/monaural ≤ C, noise ≤ B · the evidence is mixed; site must not overclaim.
2026-12-20 · lead · No analytics, accounts, backend · privacy, cost, scope.
2026-12-20 · lead · Hosting recommendation Cloudflare Pages; build stays host-agnostic · unmetered static bandwidth; nothing is deployed without owner approval.
2026-12-20 · lead · Working name "Steady State" · from auditory steady-state response; placeholder, single point of change `src/lib/config.ts`.
2026-12-20 · task-01 · Added --target-size in tokens.local.css · the shared palette has no 44px touch target token.
2026-12-20 · task-01 · Use 64rem for the rail media query · CSS custom properties cannot be used in media conditions.
2026-12-20 · task-01 · Link “source” to /contribute/ for now · the local repository has no published source URL.
