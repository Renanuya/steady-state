# Task 03b — UI v2 (composition & polish)

**Why:** the owner looked at the first shell and said the interface is bad. Fair: it is sparse, small, and looks dead (the Begin control looks disabled, the lower half of the screen is empty). Fix the *look and composition* now, before the player logic lands. Follow **`docs/DESIGN.md` §4b** exactly, plus the rest of DESIGN.md.

## Scope (presentation only)
You may change: `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/routes/s/**` page shells, `src/lib/ui/**` (add `BeatMeter`, `Readout`, `Slider`-look, `Header`, `Rail` as needed), `src/styles/base.css`, `src/styles/tokens.local.css`, e2e tests that depend on changed DOM.
You must **not** change: `src/styles/tokens.css` (lead-owned; the new tokens `--fs-display/--fs-readout/--fs-rail/--fs-begin` already exist), `src/content/**` (read-only; parallel work changes it), anything under `src/lib/audio/**`, `docs/**` except appending to `docs/DECISIONS.md`.

## Deliverables
1. Implement DESIGN §4b: app-shell on desktop, scaled typography, inverted-block rail rows with `▸`, dotted leaders, stage order, wordmark with 1 Hz stepped cursor, three-column labelled readout, **BeatMeter band**, control grid (volume / tones / noise / timer buttons) laid out in its **final** position and styling.
2. **BeatMeter v1:** pure function `src/lib/ui/wave.ts` → `renderWave(beatHz, cols, rows)` returns the text lines of a block-character plot of a sine at `beatHz` over a **1-second window** (so a 10 Hz beat shows 10 cycles). Unit-test it (deterministic, correct number of cycles for 4, 10, 14 Hz, width/height respected). Caption it `1 s window · 10.00 Hz`. Static in this task (no animation).
3. **Begin control looks live** (large bracketed text, accent inverted on hover/focus, focus ring). Handler is a documented no-op for now (the player arrives in task 04); expose `onbegin` prop so task 04 only wires it. Do not render a dead-looking disabled state. Control-grid widgets are visually final but may be inert until task 04 (give them `data-wired="false"`).
4. Mobile layout per §4b + sticky bottom bar *placeholder* (visible only when a `playing` prop is true, default false; add a story-like dev route `/dev/ui` (noindex, unlinked) that renders the playing state so it can be screenshotted).
5. **Self-critique loop (required):** take screenshots at 1440×900, 1280×720, 820×1180, 390×844 in dark and light. Review them as a picky designer against DESIGN.md §1, §4b, §8: Is the lower half used? Is hierarchy obvious in 2 seconds? Is anything tiny, dim, or looks disabled? Fix and re-shoot. **Do at least three iterations** and list what you changed in each in your final message. For *reference only*, open `https://musicforprogramming.net/latest/` in Playwright at 1440×900 and compare presence/fill (copy nothing: no CSS, fonts, text or colours).
6. Update e2e so everything still passes; add checks: at 1440×900 and 1280×720 the document has **no vertical page scroll** on `/`; minimum rendered body font ≥ 16 px at 1440; Begin control computed font-size ≥ 24 px at 1440; axe 0 serious/critical in dark and light.

## Acceptance
DoD in `AGENTS.md` (use `E2E_PORT` as told in your prompt). Final message includes the iteration log and screenshot paths.

## Out of scope
Audio, player state, new copy pages, content changes, TR.

**Commit:** `feat(ui): composition v2 — app shell, display type, beat meter, live begin control`
