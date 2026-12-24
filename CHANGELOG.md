# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- The player looks and works like a radio: a dial to click or drag, an on-air lamp, previous and
  next, and one sentence about how each station sounds.
- The page opens by saying what it is for, and each station says when to pick it.
- Research, deviations and sources moved into a section that opens on request. The evidence grade
  and the warnings stay in view.
- Secondary text has more contrast, and titles are smaller and heavier.
- Layer levels moved under “fine tuning”. Sessions are now called stations.

## [1.0.0-rc.1] - 2026-12-23

### Added

- Player: Begin generates the sound in the browser, and it keeps playing while you move between
  pages. Switching sessions crossfades.
- Volume and layer levels, mute, and a timer of 25, 50 or 90 minutes that ends in a 20-second
  fade-out. Settings stay on the device.
- Optional brown noise under a tone session, off by default and labelled as not part of the study.
- Keyboard shortcuts, with a dialog that lists them and can switch them off.
- Lock screen and media key controls, and a control that keeps small screens awake.
- Sound output through an audio element on iOS. Not yet verified on a real iPhone.
- Clear messages with a retry when the browser blocks the sound or the audio engine cannot load.
- Session pages explain the sound, what the research found, null results included, and how our
  version differs from the study, with sources.
- Science, myths, safety, about and contribute pages, and a helpful page for unknown addresses.
- Turkish interface, switched in the header. Machine-assisted, awaiting review by a native speaker.
- Offline use after the first visit, and installation as an app.
- Content security policy, security headers and long-lived caching of hashed files.
- Page titles, descriptions, `sitemap.xml` and `robots.txt`.
- `npm run size` holds every page to 60 KB of gzipped JavaScript before the audio engine.
- `npm run lighthouse` requires 95 or more in all four categories and LCP under 1.5 s on simulated
  4G.
- `npm run lint:copy` rejects medical and overstated claims in both languages.
- Browser tests for 320 px reflow, double text size, tab order, increased contrast and forced
  colours.

### Changed

- Noise is 12 dB louder at the same setting, and brown noise spends less of its level on inaudible
  bass.
- CI runs static checks, unit and audio tests, each browser and the budgets as parallel jobs.

### Fixed

- Begin pressed while the sound is still fading out resumes it instead of being refused.
- Begin no longer hangs in WebKit builds whose audio element waits for sound before it starts.

### Removed

- The hidden `/dev/ui` preview, replaced by the real player.

## [0.1.0] - 2026-12-21

First public preview. It shows the interface and plays sound only in a hidden test page.

### Added

- Static site with a responsive, keyboard-operable layout in dark and light themes, set in IBM Plex
  Mono and served without requests to other origins.
- Audio engine for binaural, monaural and isochronic tones and for white, pink and brown noise, with
  a fade-in, level ceilings and a limiter, tested by offline rendering in Chromium and WebKit.
- Five sessions: Alpha 10 Hz, Theta 6 Hz, Beta 14 Hz, brown noise and white noise. Each one traces
  its numbers to published studies and shows an evidence grade.
- `docs/PROTOCOLS.md` with the study behind every number and how our version differs.
- `npm run validate:content` and `npm run verify:refs` to check the catalog and its references.

[1.0.0-rc.1]: https://github.com/Renanuya/steady-state/compare/v0.1.0...v1.0.0-rc.1
[0.1.0]: https://github.com/Renanuya/steady-state/releases/tag/v0.1.0
