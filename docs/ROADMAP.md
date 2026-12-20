# Roadmap

Each milestone = one `tasks/NN-*.md` work order = one reviewable commit. The lead reviews the diff, runs the gates, and checks the result in a real browser before the next task starts.

| # | Task | Ships | Gate (lead verifies) |
|---|---|---|---|
| 01 ✅ | Scaffold & shell | Tooling, CI, tokens wired, layout shell, theme, i18n skeleton, fonts | gates green; screenshots match `DESIGN.md` |
| 02 | Audio engine | `src/lib/audio` + tests T1–T9, T11 + hidden `/dev/engine` harness | tests green; **lead listens**: no clicks, correct L/R |
| 03 | Protocol research & provenance | `docs/PROTOCOLS.md`, verified `references.ts`, schema, **evidence-backed session catalog**, `validate:content`, `verify:refs` | **lead reads every source mapping**; sessions without a verified source are dropped |
| 04 | Player UI | Persistent player, session switching, timer, shortcuts, notices, Media Session, iOS bridge, persistence | e2e: Begin → `AudioContext.state === 'running'`; navigation keeps playing |
| 05 | Content & pages | Long-form session text, `/science`, `/myths`, `/safety`, `/about`, `/contribute`, SEO meta, copy lint | banned-phrase lint; lead reads all copy |
| 06 | Polish → v1.0 | TR translation, PWA/offline, Vercel config + CSP, size & Lighthouse budgets, 404, a11y pass | budgets in CI; offline e2e |

Dropped: ~~04 Generative bed~~ — the owner wants every sound traceable to published research; our own composition would deviate from it (`DECISIONS.md`, 2026-12-20).

**v1.0 = tasks 01–06**: tones and noise only, no music. Then deploy to Vercel (lead, with owner approval already given).

## After v1.0 (not scheduled)
- **Recorded music layer (Phase 2):** manifest + license CI (`CONTENT.md` §7), curator submissions by PR, files hosted outside git (object storage/CDN), always labelled *not part of the cited protocol*; the tone layer is mixed live *over* the recording so any CC track can pair with any protocol.
- `/lab`: custom builder (pick band, carrier, noise, timer) with shareable URL state — labelled "not a studied protocol".
- Baked renders + RSS for podcast apps (same engine, offline render to opus).
- Headphone L/R check wizard; local-only session history; more locales.
- Custom domain (`steadystate.*` is mostly taken; `steady-state.app` / `.dev` were free on 2026-12-20).

## Owner decisions on record
Name: **Steady State** · Repo: **public, `Renanuya/steady-state`** · Hosting: **Vercel** · Languages at v1.0: **EN + TR** · Analytics: **none** · Music: **none in v1; recorded only, later**.
