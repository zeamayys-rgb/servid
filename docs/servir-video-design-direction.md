# Servid: design direction for the app and its pages

Chosen by the project owner on 13 December 2026. Since 14 December 2026 the full system lives in the **Servid Design System** artifact: https://claude.ai/artifact/RnbLpKcWvdz2WQFDQ8FnPJ (brand book, tokens, ten components as CSS classes with examples). That artifact is the source of truth; this note is the short version. Change both when the look changes.

- **Light only.** The app always shows a light background, also when the viewer's system is in dark mode. Do not add a dark theme unless the owner asks.
- **Paper and ink**, taken from the style of well-kept-secrets.vercel.app with a neutral background: a light neutral paper ground, slightly lighter cards, thin warm-grey lines.
- **One monospace face** (JetBrains Mono) for all text; bold, tight headings in sentence case; small uppercase labels.
- **Ink outlines** with a small hard drop shadow on the one thing to press and on the thing that is selected.
- **Pastel fills carry meaning:** blue is the requester and the next action, mint is Claude and done, amber is an approval by a person.
- **Video frames are separate.** Frames shown inside the app follow the SERVIR Design System (navy, Roboto Condensed capitals), because they stand for the video output.

## Two design systems
- **Servid Design System:** the look of the app. Token names match the CSS variables in the prototype (`--page`, `--ink`, `--blue`, `--mint`, `--amber`), plus `--shadow-pop`, `--radius-*`, `--space-*`. Component classes start with `sv-` and are in `components/bundle.css`.
- **SERVIR Design System** (https://claude.ai/artifact/SUHdSg1koCU4bCV8p6ut2X): the look of the videos. It keeps the SERVIR brand look.

## Not yet in the Servid Design System
No logo (the mark is the word "Servid"), no icon set, no React components, and no components for the review editor (chat, comments, history, timeline tracks). The prototype still uses its own class names (`.btn`, `.tag`), not the `sv-` classes.
