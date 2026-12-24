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
2026-12-20 · lead · Name stays "Steady State" (owner decision) · steadystate.com/.org/.app/.io/.dev are taken; steady-state.app/.dev are free; production starts on the Vercel default domain.
2026-12-20 · lead · Generative music dropped (task 04 cancelled) · owner wants every sound traceable to published evidence; our own composition would deviate from it. v1 ships tones and noise only.
2026-12-20 · lead · Protocol provenance rule, CONTENT §2b · no session without a verified source; the research task (03) now precedes the player (04).
2026-12-20 · lead · Hosting is Vercel (owner decision), supersedes the Cloudflare recommendation · owner account, CLI deploy of static `build/`; commits carry the owner noreply identity (Vercel Hobby author check).
2026-12-20 · lead · Public GitHub repo Renanuya/steady-state · open source; owner asked for the repo to be opened.
2026-12-20 · lead · adapter-static gets explicit `pages/assets: 'build'` · on Vercel it otherwise switches to zero-config Build Output mode (`.vercel/output`), which breaks `scripts/static-files.js` and bypasses `vercel.json` headers/CSP.
2026-12-20 · lead · `.vercelignore` excludes `.artifacts`, tests, build caches · CLI deploy had uploaded 1.2 GB (agent browser cache).
2026-12-20 · task-02 · Return parameter paths in start/update warnings and treat an explicitly undefined layer as removal · T11 needs observable clamps and a partial update must distinguish removing a layer from leaving it alone.
2026-12-20 · task-02 · The player refills the two-second look-ahead with update({}) · keeps timers out of the engine and uses the same API at offline suspension points.
2026-12-20 · task-02 · Use the AUDIO §6 T1 test signal and §3 levels in /dev/engine only · these are diagnostic inputs, not a session or new protocol.
2026-12-20 · task-02 · For monaural mode the two frequency fields report the two partials on both channels · the harness labels them as frequencies rather than separate ears.
2026-12-21 · task-03 · Mark open-ended versions of finite stimuli as ship-adapted and store adaptedFrom as an English message key · CONTENT §5 leaves the timer to listeners and §8 requires localized deviation text.
2026-12-21 · task-03 · Use the existing AUDIO §3 NOISE_DEFAULT for mixer gain only · the studies identify noise types, but sound pressure and software gain cannot be equated.
2026-12-23 · task-04 · Tests observe the real AudioContext through an init script instead of `window.__ss` · the shipped page exposes no test hook.
2026-12-23 · task-04 · Removed `/dev/ui` · it previewed the playing state with a prop; the real player covers it.
2026-12-23 · task-04 · The transport bar also shows on wide screens when the page has no stage · otherwise `/about` has no pause control while sound plays.
2026-12-23 · task-04 · ↑/↓ change volume only where a stage is shown · hijacking them on text pages would break keyboard scrolling.
2026-12-23 · task-04 · Shortcuts can be switched off in their dialog · WCAG 2.1.4 requires it for single-key shortcuts.
2026-12-23 · task-04 · The noise slider on tone sessions adds brown noise, off by default and labelled as not part of the study · CONTENT §2b treats added noise as a stated deviation.
2026-12-23 · task-04 · The keep-screen-on control is not persisted and shows below 64rem only · it costs battery and solves a phone problem.
2026-12-23 · task-06 · Added `lighthouse` as a devDependency · the budget needs its simulated mobile profile; only `scripts/lighthouse.ts` imports it, so none of it reaches the build.
2026-12-23 · task-06 · Lighthouse measures a local copy of the live host: HTTP/2, TLS, Brotli quality 3, `vercel.json` headers · uncompressed files alone added 300 ms to LCP.
2026-12-23 · task-06 · Lighthouse numbers are the median of 5 runs · with a busy CPU one run in ten lost 23 performance points on an unchanged build.
2026-12-23 · task-06 · The JavaScript budget is 60,000 bytes, each script gzipped on its own, and counts the error page · SvelteKit fetches that page's scripts at every start, though no tag in the HTML mentions them.
2026-12-24 · turkish · `--control-column` is `calc(7 * (1ch + var(--tracking)))` · plain 7ch ignores letter spacing, so a seven-letter label such as “gürültü” broke onto a second line
2026-12-24 · owner · Noise loops have an RMS of 1/2 instead of 1/8 (+12 dB), and brown noise is flat below 20 Hz instead of 5 Hz · at the defaults noise was about 21 dB below the tones and close to inaudible, while the cited studies played tones at 60–65 dB and mostly played white noise at 65–85 dB. They give no level for a browser, so the amount is our choice. The AUDIO §3 levels and ceilings are unchanged.
2026-12-24 · owner · The stage is laid out as a radio receiver and the research moved into a closed section below it (issue #2) · visitors come to listen; the evidence line and the warnings stay visible
2026-12-24 · owner · The interface says “station” where code and docs say session · it is a radio; laboratory sessions keep their name
2026-12-24 · owner · `--c-dim` has more contrast, `--fs-display` is smaller and the title has weight 400 · thin and grey text was hard to read
2026-12-24 · owner · Added `--fs-meter` · the wave has four rows and must still fill the display on tall screens
2026-12-24 · owner · The shortcut list loads on request, evidence-only references left the station bundle, and modules that every page needs share one file · keeps station pages under 60 KB with the dial
2026-12-24 · owner · Two lines above the player invite people to work, study or read, and each station says when to pick it (`--fs-promise`) · visitors could not tell what the site was for; no line claims an effect on focus
2026-12-24 · owner · The two lines above the player are written per station (`pitch.*`, `when.*`) · one shared slogan on every station told visitors nothing about the one they had open
2026-12-24 · owner · Two offline audio tests may run up to three times in WebKit, limits unchanged · the noise is seeded and measures 2.537σ in every run but one, where Linux WebKit gave 3.130σ
