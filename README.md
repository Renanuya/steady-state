# Steady State

Free, open-source focus sessions. Binaural tones and noise are **generated live in your browser**, using frequencies and noise types taken from published studies. No accounts, no tracking, no audio files. Works offline after a first visit.

> **Honest by design.** Research on rhythmic sound and focus is *mixed*. Every session shows its evidence grade and sources, and none has earned an A. We make no medical claims. See [`docs/CONTENT.md`](docs/CONTENT.md) for the rules and [`docs/PROTOCOLS.md`](docs/PROTOCOLS.md) for the studies.

Status: **v1.0.0-rc.1**, live at **<https://steady-state-topaz.vercel.app>**. Five sessions: alpha 10 Hz, theta 6 Hz, beta 14 Hz, brown noise and white noise. There is no music, recorded or generated.

Design reference: the spirit of musicforprogramming.net (text-first, monospace, a player that never leaves), implemented independently.

## Support
<a href="https://buymeatokens.com/renanuya?ref=wall">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://buymeatokens.com/api/wall/renanuya?theme=dark">
    <img alt="Supporters on buymeatokens" src="https://buymeatokens.com/api/wall/renanuya">
  </picture>
</a>

## Develop
Node 22.13 or later in the 22 line, or Node 24 and up.

```bash
npm ci
npx playwright install chromium webkit   # once: npm test and test:e2e run in real browsers
npm run dev                              # http://localhost:5173
```

Before you open a pull request:

```bash
npm run check      # svelte-check, strict
npm run lint       # ESLint, Prettier and the banned phrases
npm test           # unit tests, plus the audio engine in Chromium and WebKit
npm run build      # validates the content, then writes the static site to ./build
npm run test:e2e   # Playwright and axe in Chromium and WebKit
```

`npm run preview` serves the last build at http://localhost:4173. `npm run verify:refs` looks up every DOI; it needs a network and is not part of CI.

## Screenshots
`npm run test:e2e` writes current ones to `.artifacts/screenshots/` (git-ignored), in dark and light, from 390×844 to 1440×900.

## Read first
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/DESIGN.md`](docs/DESIGN.md) · [`docs/AUDIO.md`](docs/AUDIO.md) · [`docs/CONTENT.md`](docs/CONTENT.md) · [`docs/PROTOCOLS.md`](docs/PROTOCOLS.md) · [`docs/ROADMAP.md`](docs/ROADMAP.md)

To add a session, a reference or a translation, start with [`CONTRIBUTING.md`](CONTRIBUTING.md).

## License
Code: MIT. Original text: CC BY-SA 4.0. Session presets: CC0. Font: IBM Plex Mono, SIL OFL 1.1.
