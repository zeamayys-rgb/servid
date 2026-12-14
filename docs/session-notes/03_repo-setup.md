# Servid: session notes 03 (repository setup and prototype split)

14 December 2026. This session did Part 1 and Part 2 of `docs/prompts/02_repo-setup-prompt.md`. No backend was built.

## 1. Result in short

- The project is a git repository in a folder that nothing syncs. The first commit is on GitHub.
- The prototype is split into one HTML file, one CSS file and four JavaScript files. It has no framework and no build step.
- The prototype uses the Servid Design System classes (`sv-`).
- Behaviour did not change. An automatic walk compared 96 checkpoints before and after: all 96 are the same.
- The look changed in a few small places, because the design system differs from the old prototype styles. Part 6 lists them.
- One bug was found and fixed in the design system. Part 7 explains it.

## 2. The new folder

`~/Servid/servid/` (on the owner's Mac: under the home folder, not under `~/SIG`, `~/Library/CloudStorage`, iCloud Drive or OneDrive).

Remote: `git@github.com:zeamayys-rgb/servid.git`, branch `main`. The repository is public.

The old folder in `~/SIG` is unchanged. Nothing was deleted or moved from it. It now also holds `.claude/launch.json`, a small file that starts a local web server for the browser checks.

## 3. The tree

```
servid/
├── .gitignore
├── CLAUDE.md
├── README.md
├── design-system/               37 files: README, tokens, api/, components/
├── docs/
│   ├── servir-video-workflow-plan.md
│   ├── servir-video-design-direction.md
│   ├── servid-saved-project-state.md
│   ├── servid-terms-check.md
│   ├── prompts/                 00_, 01_, 02_
│   ├── session-notes/           03_repo-setup.md (this file)
│   └── tests/                   01_engines.md, 02_drive.md
├── prototype/
│   ├── index.html               the page: markup only
│   ├── prototype.css            styles that the design system does not have
│   ├── js/state.js              routing and state, shared helpers
│   ├── js/guided.js             the guided steps and the Ask Claude drawer
│   ├── js/approvals.js          approvals and dialogs
│   ├── js/editor.js             the review editor
│   └── walk.js                  the walk: a behaviour check (not loaded by the page)
├── reference/SERVIR video workflow.html
└── tests/01_engines/video/      the HyperFrames test project, source only
```

## 4. What was left out, and why

| Left out | Why |
|---|---|
| `zz trash/` | Old versions. The owner's prompt says not to copy it. |
| `.DS_Store` files | System files. |
| `tests/01_engines/video/.hyperframes/` | State and cache of the engine. |
| 3 MP3 files (voice, rain, music), twice | Made on a free ElevenLabs plan. They stay internal (see the terms check). |
| 4 MP4 renders and 4 PNG stills | Output of the test, not source. |
| 3 render logs, `tests/01_engines/package.json` and `package-lock.json` | Not part of the test project source in `video/`. |
| `Servid Design System.zip` | Its content is in `design-system/`. |

`.gitignore` keeps these out for good. It also names `stills/` and `projects/`, which the prompt did not list.

Side effect: `tests/01_engines/video/index-audio.html` points to the three MP3 files, so it plays without sound in the repository.

## 5. Things that should not be public: the list and the decisions

The search covered every file before the first commit. It found no email address, no key and no token.

| # | What | Where | Decision of the owner |
|---|---|---|---|
| 1 | Link to the shared Drive folder | Plan, `prompts/01`, prototype (2 places), reference page (3 places) | Replaced. A placeholder in the two documents; the prototype's own `sample-folder` link in the two pages. |
| 2 | Local user name and a Claude session path | `docs/tests/02_drive.md`, 3 lines | Replaced with `~/SIG` and `<project>/<session>`. |
| 3 | Link to a flow in the owner's ElevenLabs account | `docs/tests/01_engines.md` | Removed. The sentence stays. |
| 4 | Four claude.ai artifact links, 10 places | Plan, design direction, prototype, reference page | Kept. |
| 5 | Organization details: SIG, SIG-NAL, the sig-gis.com Drive owner, the open question of who owns the repository | Plan, terms check | Kept. |
| 6 | GitHub account name | `prompts/02` | Kept. It is in the repository address. |

Two more things are public by the owner's choice at the push: the commits carry the owner's name and personal email address.

The copy of the plan in this repository differs from the owner's original by one line (the Drive link). Nothing else in the plan was edited.

## 6. The walk, before and after

### What the walk is

`prototype/walk.js` clicks through the prototype and records, at 96 checkpoints, what a person can see and do: the visible words, every control and its state (disabled, pressed, checked, selected, current step), the state colours (blue, mint, amber), the open dialogs, the focus, the hidden parts and the positions of the clips on the timeline. It reads no class names. The file starts with how to run it.

### The route

1. **Connect:** not connected; open and close the route dialog; open the saved-files dialog with no video yet; Check again; connect Drive; Continue.
2. **Home**, then New video.
3. **Folder:** copy with no link (hint and focus); type a name; use the sample; copy and wait; open the Ask Claude drawer, ask, close.
4. **Check:** it waits for the screens; Check again; it passes.
5. **Gaps:** change a found answer; four questions with a choice, a typed rule, an open answer, Back, and Other; Finish; Change my answers.
6. **Look:** all four options, with the note for an own reference video.
7. **Brief, approval 1:** switch on; the edit dialog with its locked fields; save a change (the approval turns off); cancel an edit; switch on; Continue.
8. **Idea:** confirm one box; ask for a change in another and send it.
9. **Mood:** A, B, mix with its text box, A again, B.
10. **Outline, approval 2:** ask for a change; switch on.
11. **Voice:** own voice; AI voice; connect ElevenLabs; play a sample; choose voice 2.
12. **Storyline, approval 3:** flag a row; switch on.
13. **Approvals in order:** go back to the brief by the step track; switch off shows the warning about the later approvals, once; Keep it on; Turn it off; the storyline approval is cancelled; Back; switch all three on again.
14. **Build:** wait; Run it again; **Checks**; Back (no new run); Open the first cut.
15. **Editor:** select a voice clip, move it later and back; select a scene clip (it cannot move); move the playhead; add a comment; send a comment to Claude (version 2); history; the storyline tab; a picture change in the chat (version 3); a narration change, which waits for "Approve storyline change", then version 4; Play and Pause; the saved-files dialog and the route dialog, closed by a click outside; **approval 4:** Approve final video.
16. **Delivered**, back to Home, open the second video, and an unknown address.

### Result

| Run | Result |
|---|---|
| Original one-file prototype, run 1 | 96 checkpoints, saved as the baseline |
| Original, run 2 | 96 of 96 the same (the walk is repeatable) |
| Original with one sentence changed on purpose | 95 of 96 the same, and the changed sentence named (the walk can fail) |
| After the CSS file split | 96 of 96 the same |
| After the JavaScript split | 96 of 96 the same |
| After the move to the `sv-` classes | 96 of 96 the same |

All runs: the browser pane of the Claude desktop app (Chromium), window 1024 by 768, from a local web server. No error in the console.

Other checks:

- **From a local file:** headless Chrome opened `prototype/index.html` as a file. The styles, the design system and all four scripts loaded. The walk itself was not run this way.
- **Narrow window (375 wide):** the look options show in one column, the header wraps, the editor stacks, and the page does not scroll sideways.

### Differences in the look

A second check compared the text styles of every screen with the original (24 screens and dialogs: size, weight, colour, capitals, fill, spacing, height of controls). The differences all come from the design system:

| Difference | Where |
|---|---|
| Field labels are small capitals in grey, not bold 13px ink | Folder screen: "Video name", "Google Drive folder link" |
| A waiting list shows the time on the same line as the task, not under it. The task name is weight 600, not 700. | Folder, Check, Build |
| Text sizes move by less than 1px (for example 11.2 to 11, 23.8 to 24, 15.4 to 15) | Everywhere |
| Dialog headings are 15px, not 16px | The three dialogs |
| The kicker of an option card is 11px, not 10.4px | Look, Mood |
| Inline code is always 12px | Everywhere |
| A button moves down 1px while it is pressed | Every button |

Nothing else differs in the screens I compared by eye (Connect, Folder, Look, Brief with its dialog, Gaps, Delivered, Editor).

### Not checked

- Firefox and Safari.
- Use by keyboard only, and a screen reader.
- The exact time of Play (the walk checks the button only).
- A reload on a step address, apart from an unknown address.

## 7. A bug in the design system, fixed here

In `design-system/components/bundle.css` this base rule was stronger than every component rule with one class:

```css
.sv button,.sv input,.sv select,.sv textarea{font:inherit;color:inherit}
```

So a `<button class="sv-btn sv-btn--primary">` showed at weight 400 and body colour, not weight 700 and ink. Small buttons, link buttons and choices lost their styles the same way. The rule is now:

```css
.sv :where(button,input,select,textarea){font:inherit;color:inherit}
```

It is one commit. **The Servid Design System artifact needs the same one-line change.**

The rule `.sv h1,.sv h2,.sv h3,.sv p{margin:0}` has the same weakness for margins. I did not change it. The examples in the design system work around it with inline styles.

## 8. Candidates for the design system

Everything in `prototype/prototype.css` is a candidate. The file has six parts.

**Small rules that every page needs**
- `[hidden]{display:none!important}`: without it, `sv-btn` and other components show even with the `hidden` attribute.
- A class for text that only a screen reader reads (`.sr`).
- Inline code inside a heading should take the size of the heading (`.sv code` is fixed at 12px).

**Page layout**
- The page area and the one-column screen (`.work`, `.view`), and the card grid (`.cols`).
- The space between the eyebrow, the heading and the lead of a screen.

**Additions to components**
- Header: wrapping in a narrow window, and a long video name that is cut short.
- Card: space above an action row, above a waiting list and above a second heading; the amber card for a step that waits (`.waitbox`).
- Field: the space between two fields; a small select.
- Rows: a row with the label first and a Change link (`.found`).
- Option cards: one column in a narrow window; the layout inside the wide option; a row of colour swatches (`.sw`).
- Approval: the warning takes the full width.
- Dialog: a wide dialog (the route).

**Parts that the design system does not have**
- Numbered list of things to do (Connect).
- List of videos (Home).
- Box to confirm or to ask for a change (Idea, Outline, Storyline).
- Outline: the time bar and the list of parts.
- Radio list (Voice).
- Storyline table.
- List of passed checks with the check mark. The README of the design system names the check mark, but there is no class for it.
- Route diagram.
- Ask Claude drawer.

**Video frames** (SERVIR look, inside `sv-frame`): headline, screen with map and list, caption, photo tiles, big number, and the two variants (light, and blue for a number).

**Review editor:** side panel with tabs; chat messages from Claude and from the requester; the storyline-change card; the list for comments, history and storyline rows; preview bar, stage and play controls; timeline with tracks, clips by kind (scene, caption, voice, music, sound), the selected clip, the playhead and the comment mark.

**Names in `tokens.css`:** it defines plain classes such as `.tag`, `.fine`, `.eyebrow`, `.body`, `.code` and `.title`. They can clash with the classes of a page. The prototype no longer uses these names.

## 9. What this session proves wrong in the plan and the other documents

I did not edit the plan. These are the changes for the owner to make.

**`servir-video-workflow-plan.md`**
1. "Prototype status" says "One HTML page" and "The prototype uses its own class names, not yet the `sv-` classes". Both are no longer true. Plan step 3 is done.
2. "Next build steps", step 1 says "Move the project out of `~/SIG` first ... and make it a git repository". This is done. The choice of the link between the app and Claude Code is still open.
3. "Where things are" lists the claude.ai artifact as the prototype. The prototype in this repository is now newer than the artifact.
4. File paths: the plan says `claude/servir-video-design-direction.md`, `claude/servid-saved-project-state.md` and `tests/01_engines/REPORT.md`. In the repository they are `docs/...` and `docs/tests/01_engines.md`.
5. "Prototype status" says that "Open the folder" links to the shared Drive folder. In the repository it links to a sample address.

**The prototype against the plan** (I did not change these, because behaviour and words had to stay the same)
6. Storyline row 1.2 says "The number 53,000 counts up". The plan's rules for the Build step say: do not animate a number as a count-up.
7. The Connect screen says that Google Drive "reads your video folder and saves each version there". The plan (owner decision, 14 December 2026) says that Servid does not upload: the requester uploads the final MP4 by hand.

**`servir-video-design-direction.md`**
8. "The prototype still uses its own class names (`.btn`, `.tag`), not the `sv-` classes" is no longer true.

**Design system README**
9. "The values here are the ones in the approved Servid prototype" is close but not exact: see "Differences in the look".

## 10. Commits

1. Add Servid docs, prototype, design system and test source
2. Add the walk: a behaviour check for the prototype
3. Move the prototype styles into one CSS file
4. Split the prototype script into four files
5. Fix a design system rule that overrode its own button styles
6. Move the prototype to the Servid Design System
7. Add the session notes, and say how to open and check the prototype

## 11. Open points for the owner

- The repository has no licence file. The plan's question of who owns the code (SIG or SIG-NAL) is open.
- The design system artifact needs the fix from part 7.
- The next task is plan step 1: choose the link between the local app and Claude Code.
