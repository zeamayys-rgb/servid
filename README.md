# Servid

Servid is the SERVIR Video Generator. It takes a person from an idea to a finished video in four phases (brief, write, make, review), the way they would work with a freelance video editor. Claude Code does the work on the person's own computer, HyperFrames makes the video, and ElevenLabs makes the voice, sound effects and music.

## Status

A first real slice exists: the Servid plugin for Claude Code, with the folder check and the gap questions of Phase 1 (see `plugin/README.md`). Everything else is still prototype and tests. No video engine is built yet.

- A scripted prototype of the app exists. It uses sample data and saves nothing.
- Two tests are done: a render test (HyperFrames and ElevenLabs on one Mac) and a Google Drive folder test.
- A terms check is done. It is a reading of public pages, not legal advice.

## Folders

| Folder | What is in it |
|---|---|
| `docs/` | The workflow plan, the design direction, the saved project state and the terms check |
| `docs/tests/` | The reports of the two tests |
| `docs/prompts/` | The prompts that started each work session |
| `docs/session-notes/` | What each work session did and found |
| `plugin/` | The Servid plugin for Claude Code: the local server, the skill and the sample files |
| `prototype/` | The app. Opened as a file it is the scripted prototype; served by the plugin, its first steps are real (`js/live.js`) |
| `reference/` | The workflow page that explains the plan step by step |
| `design-system/` | The Servid Design System: tokens and component classes for the app |
| `servir-design-system/` | Files of the SERVIR Design System (the look of the videos) that the video engine needs. For now: the fonts |
| `tests/01_engines/video/` | The source of the HyperFrames test project, without audio or renders |

## Open the prototype

Open `prototype/index.html` in a browser. It needs no install and no build step. It loads its look from `design-system/`, so keep the two folders side by side. With a static server, serve this whole folder and open `/prototype/`.

After a change to the prototype, run the walk in `prototype/walk.js`. It clicks through every step and lists what changed for a person who uses the app. The file starts with how to run it.

## The plan wins

`docs/servir-video-workflow-plan.md` is the source of truth. If the prototype, the reference page or this file disagrees with the plan, the plan wins.

## Not in this repository

Rendered videos, stills and audio are left out on purpose. The test audio was made on a free ElevenLabs plan and stays internal.
