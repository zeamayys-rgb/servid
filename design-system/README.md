# Servid

Servid is the SERVIR Video Generator: an app that takes a person from an idea to a finished video in four phases, the way they would work with a freelance video editor. This is the design system of the app itself. It is not the look of the videos; a video follows the SERVIR Design System.

Status (14 December 2026): first version, taken from the approved Servid prototype. Light theme only. No logo, no icon set and no React components yet; the components here are CSS classes with HTML examples.

## The idea: paper and ink

The app looks like a printed worksheet that somebody is filling in with a pen and three highlighters.

- **Paper.** A warm neutral ground (`page`), slightly lighter cards (`card`), thin warm-grey lines (`line`). No pure white and no grey.
- **Ink.** One near-black (`ink`) for headings, outlines and the hard drop shadow. Running text is a step softer (`body`).
- **One typeface.** JetBrains Mono for everything, from the heading to the smallest tag.
- **Three highlighters.** Each pastel means one thing, everywhere:

| Colour | Token | Means | Where |
|---|---|---|---|
| Blue | `blue` | You: the next action | Primary button, current step, selected choice |
| Mint | `mint` | Claude, and done | Finished steps, Done and Saved tags, Claude's messages |
| Amber | `amber` | Approval by a person | The approval switch, the diamond, the Approve button |

Never use a pastel for decoration. If a blue thing is not the next action, or an amber thing is not an approval, the screen is wrong.

## Rules

1. **Light only.** There is no dark theme. The app stays light when the system is dark.
2. **The hard shadow is a pointer.** `shadow-pop` with the 1.5px ink outline (`border-ink`) marks the one thing to press or the thing that is selected. A screen has few of them. Resting controls use the 1px `edge` outline and `shadow-rest`.
3. **One soft shadow.** Only cards use `shadow-lift`. No glows, no blurs, no gradients.
4. **One task per screen.** A guided screen is one column, at most `measure` wide: eyebrow, heading, lead, one or two cards, an action row.
5. **One blue button per screen,** last in the action row, after Back.
6. **Amber belongs to people.** Claude never turns an approval on.
7. **State is never colour alone.** A tag has a word, a selected option adds "selected", a switch has an On or Off tag.
8. **Focus is always visible:** a 3px ring in `focus`, 2px away from the element.

## Typography

JetBrains Mono, weights 400 to 800, loaded from Google Fonts. The fallback is the system monospace.

- **Headings** are bold (800), tight (letter-spacing -0.03em) and in sentence case: "Choose the look", not "Choose The Look".
- **Labels** (the eyebrow, field labels, phase names) are 11px, bold, uppercase, with 0.05em letter-spacing. This is the only uppercase text.
- **Body** is 13px with a 1.6 line height. Leads and hints are `muted`.
- **Code style** (`code`) is for file names, folder names and commands only.

The class for each text style has the name of the style in `tokens.json` (`display`, `title`, `body`, `fine`, `eyebrow`). The component stylesheet also gives `sv-h1`, `sv-h2`, `sv-lead`, `sv-fine` and `sv-eyebrow`.

## Words

The app writes the way it asks people to write: plain English, short sentences, active voice, one idea per sentence, one word for one thing.

- Speak to the requester as "you". Claude is "Claude", never "I" or "the AI".
- Buttons start with a verb: "Check again", "Open the folder", "Approve the brief".
- Say what happens next and how long it takes: "about 5 seconds", "about 4 minutes".
- Use the same word each time: video (not film or clip), folder, brief, outline, storyline, approval, step, phase.
- No exclamation marks, no emoji, no jokes in the interface.
- Choices before typing. Every list of choices ends with "Other".

## Shape and space

- Corners: `radius-md` (8px) on controls, `radius-lg` (12px) on cards, `radius-xl` (14px) on dialogs, pills for tags and the switch.
- Outlines: 1px hairlines; 1.5px ink on selected and primary things.
- Space: the scale in `tokens.json` (`space-1` to `space-8`). Cards have `space-5` padding and sit `space-4` or `space-5` apart.
- Controls are `control` (36px) high; small ones in the header are `control-sm` (28px).

## Marks and icons

Servid has no logo. The mark is the word "Servid" in the `wordmark` style, followed by "SERVIR Video Generator" in fine text. Do not draw a logo for it.

There is no icon set. The interface uses words, and two drawn marks:

- **The diamond** (`sv-diamond`): a 9px amber square turned 45 degrees with an ink outline. It marks a step where a person approves.
- **The check mark:** two ink or `ok` strokes, for a passed check.

Do not add emoji or an icon font. If a later version needs icons, add one outline set at 1.5px stroke to match `border-ink`.

## Video frames

A picture of the video inside the app (a style card, the preview in the editor) is a window onto the output. It follows the SERVIR Design System: deep navy `#0b1c28`, Roboto Condensed capitals, Roboto. Use `sv-frame` for it and keep SERVIR colours inside that frame only.

## How to use this system

- `tokens.json` holds every value. `tokens.css` gives each as a CSS variable with the same name (`--page`, `--ink`, `--shadow-pop`, `--font-mono`).
- `components/bundle.css` holds the component classes. Put the class `sv` on `<body>`, then use the `sv-` classes. Each component has a README and a live example.
- Components: Button, Tag, Card, Field, Choice, OptionCard, Approval, StepTrack, Dialog, WaitingList.
- Not yet covered: the review editor (chat panel, comments, history, timeline tracks). Its look is in the prototype and will be added when the real editor is built.

## Where it comes from

The look was chosen by the project owner on 13 December 2026, with well-kept-secrets.vercel.app as the style reference (paper ground, monospace text, ink outlines with a hard drop shadow, pastel fills), moved to a neutral light background. The values here are the ones in the approved Servid prototype.
