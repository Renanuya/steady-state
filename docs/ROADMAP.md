# Roadmap

Each milestone = one `tasks/NN-*.md` work order = one reviewable commit. The lead reviews the diff, runs the gates, and checks the result in a real browser before the next task starts.

| # | Task | Ships | Gate (lead verifies) |
|---|---|---|---|
| 01 | Scaffold & shell | Repo tooling, CI, tokens wired, layout shell, theme, i18n skeleton, fonts | all gates green; screenshots match `DESIGN.md` wireframes |
| 02 | Audio engine | `src/lib/audio` + tests T1–T11 + hidden `/dev/engine` harness | tests green; **lead listens**: no clicks, correct L/R |
| 03 | Player UI | Persistent player, session switching, timer, shortcuts, notices, Media Session, iOS bridge, persistence | e2e: Begin → `AudioContext.state === 'running'`; nav keeps playing |
| 04 | Generative bed | Seeded ambient bed engine + presets, determinism tests | **human listening review** (taste gate) |
| 05 | Content & pages | Session catalog, references (verified DOIs), `/s/[slug]`, `/science`, `/myths`, `/safety`, `/about`, `/contribute` | banned-phrase check; lead reads all copy |
| 06 | Polish | TR translation, PWA/offline, size + Lighthouse budgets, 404, a11y pass, OG/meta | budgets in CI; offline e2e |

**v0.1 = tasks 01–05** (shippable, public). 06 → v1.0.

## After v1.0 (not scheduled)
- `/lab`: custom builder (pick band, carrier, noise, timer) + shareable URL state.
- **Recorded beds (Phase 2):** manifest + license CI (`CONTENT.md` §7), Cloudflare R2 hosting, curator submissions by PR, `kind: 'recorded'` sessions with the tone layer mixed live *over* the recording (so any CC track can be paired with any protocol).
- **Baked renders + RSS:** offline-render sessions with the same engine to opus for podcast apps (Node `node-web-audio-api` or headless Chromium `OfflineAudioContext`).
- Headphone L/R check wizard; session history (local only); more locales.

## Open questions for the owner (defaults in bold)
1. Name: **Steady State** (placeholder). Domain/trademark not checked.
2. Public GitHub repo + hosting: **not created until the owner approves.**
3. Languages at v1.0: **EN + TR.**
4. Analytics: **none.**
