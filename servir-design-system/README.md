# SERVIR Design System: files for the video engine

The SERVIR Design System is the look of the videos. Its home is a design system artifact that the owner keeps (the link is in `docs/servir-video-workflow-plan.md`). The artifact is private, so a requester's laptop cannot read from it. This folder holds a copy of the files that the video engine needs on the laptop.

**The artifact is the source.** Change a file there first, then copy it here.

Do not mix this up with `plugin/app/design-system/`, which is the Servid Design System: the look of the app.

## What is here (15 December 2026)

Only the fonts. The tokens, logos, icons and imagery are not copied yet.

| File in `fonts/` | Family | Weight | Used for |
|---|---|---|---|
| `roboto-condensed-latin-400-normal.woff2` | Roboto Condensed | 400 | Slide text in the deck styles |
| `roboto-condensed-latin-700-normal.woff2` | Roboto Condensed | 700 | Headlines in capitals |
| `roboto-latin-400-normal.woff2` | Roboto | 400 | Body text, captions |
| `roboto-latin-500-normal.woff2` | Roboto | 500 | Medium text |
| `roboto-latin-600-normal.woff2` | Roboto | 600 | Semibold text |
| `roboto-latin-700-normal.woff2` | Roboto | 700 | Bold text |

- `fonts/fonts.css` declares the six files. A video project loads it, or copies its rules, with the files beside it.
- `fonts/specimen.html` shows the six weights and says whether each file loaded. Open it in a browser to check the folder.

These are the weights that the design system's tokens use. The brand book also names Roboto Condensed Light and Medium; they are not in the tokens and not here.

## Characters

The files hold Latin characters only: English, and the accents of French, Spanish and Portuguese. A character outside this set shows in a fallback font. Names in Vietnamese, Nepali, Thai or Khmer need more files.

## Source and licence

- From the npm packages `@fontsource/roboto-condensed` 5.3.1 and `@fontsource/roboto` 5.3.1, unchanged.
- Licence: SIL Open Font License 1.1 for both. The licence texts are `fonts/OFL-Roboto-Condensed.txt` and `fonts/OFL-Roboto.txt`. Keep them with the font files.
- The Bold file of Roboto Condensed is the same file, byte for byte, that the engine test rendered with on 14 December 2026.

## Check

On 15 December 2026, `fonts/specimen.html` opened in Chrome with the network blocked: all six files loaded. A render with HyperFrames from this folder is not tested yet.
