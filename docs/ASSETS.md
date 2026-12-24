# Assets

## IBM Plex Mono

- Source: [IBM Plex Mono on Fontsource](https://fontsource.org/fonts/ibm-plex-mono), installed from `@fontsource/ibm-plex-mono`.
- Copyright 2017 IBM Corp. Licensed under the SIL Open Font License 1.1 (OFL-1.1). The build includes the package license at `/ibm-plex-mono-LICENSE.txt`.
- The site serves Latin and Latin Extended subsets locally in regular (400), light (300), medium (500), and italic (400).

## Translations

- Turkish strings are machine-assisted, pending native review.

## App icons and link preview

- Original work for this project, under the project's MIT license. No external images.
- `scripts/make-icons.ts` draws all of them. It renders with the Chromium that Playwright installs and takes the colours from `src/styles/tokens.css`, the text from `src/lib/i18n/en.ts` and the numbers from the first session. Do not edit the files by hand. After changing one of these sources, run:

  ```
  node --experimental-strip-types --disable-warning=ExperimentalWarning scripts/make-icons.ts
  ```

- The mark is the text `ss` in IBM Plex Mono Medium, accent on the dark background. An SVG icon cannot load a font, so the script holds the outline of the letter as a path, taken from `ibm-plex-mono-latin-500-normal.woff` in the package above. The OFL allows artwork made with the font.

| File in `static/`       | Size                | Used by                               |
| ----------------------- | ------------------- | ------------------------------------- |
| `icon.svg`              | any                 | browser tab                           |
| `favicon.ico`           | 32 × 32             | browser tab, where SVG is unsupported |
| `icon-192.png`          | 192 × 192           | manifest                              |
| `icon-512.png`          | 512 × 512           | manifest                              |
| `icon-maskable-512.png` | 512 × 512, wide rim | manifest, for launchers that crop     |
| `apple-touch-icon.png`  | 180 × 180, wide rim | iOS home screen                       |
| `og.png`                | 1200 × 630          | link previews (Open Graph)            |

`src/service-worker.ts` saves only the two browser tab icons for offline use. The rest is loaded while online.
