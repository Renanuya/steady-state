# Content rules

## 1. Evidence grades (shown on every session, `/science`)

| Grade | Meaning | Allowed for |
|---|---|---|
| **A** | Replicated, consistent effect in several controlled studies / meta-analyses | *Nothing currently.* Reserved. |
| **B** | Some controlled evidence of benefit; effects small or condition-specific | Noise-for-attention **only if** the cited meta-analysis supports it |
| **C** | Mixed or preliminary: small studies, inconsistent results, or plausible mechanism without good outcome data | Binaural / isochronic / monaural at alpha, theta, beta; 40 Hz gamma |
| **D** | No credible evidence, or contradicted | Only on `/science/myths` (432 Hz, "solfeggio" 528 Hz etc.). **Never offered as a session.** |

**Caps (lead decision — implementers may lower, never raise):** binaural/isochronic/monaural ≤ **C**. Noise ≤ **B**. Gamma 40 Hz for focus ≤ **C**, copy labelled *experimental*. When the verified sources disagree, take the lower grade.

## 2. Citations
- Every non-trivial factual claim links to a reference in `src/content/references.ts`: `{ id, authors, year, title, venue, doi, url }`.
- **A reference is added only after you fetched its DOI/landing page and confirmed title, authors and year.** Never from memory. `npm run verify:refs` (network, not part of CI) re-checks that all DOIs resolve.
- Starting points to *verify and use if they check out* (do not trust this list blindly):
  - Garcia-Argibay, Santed & Reales (2019), meta-analysis of binaural beats on cognition/anxiety/pain, *Psychological Research*.
  - Ingendoh et al. (2023), systematic review of binaural beats and brain oscillations, *PLOS ONE*.
  - Oster (1973), "Auditory beats in the brain", *Scientific American* (origin of the modern interest; historical).
  - A systematic review/meta-analysis on **noise and attention/ADHD** (e.g. Lamont/Pickens-era or more recent) — find the best current one.
  - A source on **40 Hz auditory/visual stimulation** that is honest about it being research on other outcomes (e.g. MIT work on gamma sensory stimulation) — and say so.
- Prefer review articles over single studies; link, don't quote at length.

## 2b. Protocol provenance (no free-form sound)
- Every number a listener hears — mode, carrier, beat frequency (and any ramp), noise type, typical session length — must come from a **published protocol**. Each session carries `provenance: { refs, adaptedFrom? }`.
- `docs/PROTOCOLS.md` records, per session: the source(s); what the study actually did (mode, carrier, beat, duration, noise/music background, sample, outcome measure, result); and every difference between the study and our session, stated plainly.
- We do not invent frequencies, ramps or combinations. "Adapted from" is allowed only for small, stated deviations, and the grade is lowered if the deviation matters.
- Mixing a tone with noise or music that the study did not use is a deviation and is labelled on the session page.
- **No generative or AI-composed music.** Music, when it arrives (Phase 2), is recorded, license-verified and labelled *not part of the cited protocol*.
- Test: a reader can go from any number on screen to the sentence in the paper it came from. If they cannot, the session does not ship.
- We never say "proven". The honest claim is *traceable*: here is what was done in the study, here is what it found, here is how our session differs.

## 3. Copy rules
**Say:** what the sound physically is; what research found, with hedges that match the grade; what we don't know.
**Banned phrases (CI greps for these in `src/lib/i18n/**` and `src/content/**`):** `proven`, `clinically`, `scientifically proven`, `cure`, `heal`, `treat`, `therapy`, `therapeutic`, `diagnos`, `detox`, `supercharge`, `unlock`, `biohack`, `hack your brain`, `boost IQ`, `brainwave synchron` *(use "may influence")*, `guaranteed`, `ADHD treatment`, `anxiety treatment`, `432`/`528` *(allowed only inside `/science/myths`)*.
**Required framing:** "may", "some studies", "results are mixed", "individual responses vary". Never imply a diagnosis or treatment. Never promise an effect.
**Inviting without promising:** say when people might pick a sound (work, study, reading) and what it physically does (noise can cover nearby voices). Never say it improves focus, mood or memory. Each station has its own invitation, and no two share a line. It opens the station page; the evidence line closes it.
**Tone:** plain, calm, specific, a little dry. Numbers over adjectives. Short sentences. See `DESIGN.md` §10.

## 4. Safety copy (verbatim intent; wording may be polished by the lead)
- **Before first play (Notice):** "Set your device volume low before you press begin. The sound fades in over a few seconds."
- **Binaural sessions only:** "Binaural beats need stereo headphones or earbuds. On speakers there is no effect."
- **`/safety` page:** not medical advice; not a treatment for any condition; **people with epilepsy or a history of seizures, hearing conditions, or implanted medical devices should talk to a doctor before using rhythmic sound**; stop if you feel uncomfortable, dizzy or anxious; don't use while driving or operating machinery; keep volume moderate; the site never flashes, but rhythmic audio can still affect some people.

## 5. Session catalog v1 (6 sessions; titles/summary text final in `en.ts`)

| # | slug | band | mode | carrier | beat | noise | headphones | grade cap |
|---|---|---|---|---|---|---|---|---|
| 001 | `alpha-10` | alpha | binaural | 220 | 10 | pink −34 dB (optional) | yes | C |
| 002 | `alpha-10-speakers` | alpha | isochronic | 220 | 10 | — | no | C |
| 003 | `theta-6` | theta | binaural | 200 | 6 | brown | yes | C (note drowsiness) |
| 004 | `beta-14` | beta | binaural | 240 | 14 | — | yes | C |
| 005 | `gamma-40` | gamma | isochronic | 250 | 40 | — | no | C · experimental |
| 006 | `brown-noise` | noise | none | — | — | brown | no | B only if verified, else C |

**These six are *candidates*.** A session ships only if task 03 can trace its parameters to a verified source (§2b). The others are dropped and the reason is recorded in `docs/PROTOCOLS.md`.
`durationSec: null` (endless) for all; the timer handles length.

## 6. Myths page (`/science/myths`)
Short, calm entries, each with the grade **D**, a one-paragraph explanation and sources: *432 Hz is "healing"*, *"Solfeggio" 528 Hz repairs DNA*, *binaural beats work through speakers*, *more volume = stronger effect*, *you can train IQ with beats*, *delta/theta "download" learning while asleep*. Verify before writing; omit any claim you cannot source.

## 7. Audio-file policy (for Phase 2, recorded beds)
Accepted licenses only: **CC0, CC BY 4.0, CC BY-SA 4.0, public domain**. Rejected: any NC/ND, "royalty-free" proprietary licenses, Content-ID-registered tracks, unclear AI-generated music. Every file needs a manifest entry: `{ file, title, artist, license, sourceUrl, verifiedAt, verifiedBy }`; CI fails if a file has no entry. No audio file is committed before the manifest + policy tooling exist.

## 8. i18n
Source language EN, then TR. Strings keyed in `src/lib/i18n/{en,tr}.ts`; types ensure `tr` has every `en` key. Frequencies/units never translated. Banned-phrase list applies per language (TR list added with the translation task).
