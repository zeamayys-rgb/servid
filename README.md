# Servid

Servid is the SERVIR Video Generator. It takes a person from an idea to a finished video in four phases (brief, write, make, review), the way they would work with a freelance video editor. Claude Code does the work on the person's own computer, HyperFrames makes the video, and ElevenLabs makes the voice, sound effects and music.

## Status

Version 0.1 of the Servid plugin for Claude Code exists (see `plugin/README.md`). It has two doors to the same video projects: the whole workflow by chat, and the app, where the folder check and the gap questions are real so far. A first 3-minute video was built in a Servid project by chat on 16 December 2026; its final approval is still open.

- A scripted prototype of the app exists. It uses sample data and saves nothing.
- Three tests are done: a render test (HyperFrames and ElevenLabs on one Mac), a Google Drive folder test, and a test of the link between the app and Claude Code.
- A terms check is done. It is a reading of public pages, not legal advice.

## Folders

| Folder | What is in it |
|---|---|
| `docs/` | The workflow plan, the design direction, the saved project state and the terms check |
| `docs/tests/` | The reports of the render test and the Drive test. The report of the link test is in `tests/03_link/` |
| `docs/prompts/` | The prompts that started each work session |
| `docs/session-notes/` | What each work session did and found |
| `plugin/` | The Servid plugin for Claude Code, and everything that an install copies: the skills, the rules and the workflow, the project code, the app and its server |
| `.claude-plugin/` | Makes this repository a plugin marketplace, so that people can install the plugin |
| `plugin/app/prototype/` | The app. Opened as a file it is the scripted prototype; served by the plugin, its first steps are real (`js/live.js`) |
| `reference/` | The workflow page that explains the plan step by step |
| `plugin/app/design-system/` | The Servid Design System: tokens and component classes for the app |
| `servir-design-system/` | Files of the SERVIR Design System (the look of the videos) that the video engine needs. For now: the fonts |
| `tests/01_engines/video/` | The source of the HyperFrames test project, without audio or renders |
| `tests/03_link/` | The test of the link between a local page and Claude Code |

## Install Servid in Claude Code

You need Claude Code, Node.js 22.19 or later, and FFmpeg.

    claude plugin marketplace add zeamayys-rgb/servid
    claude plugin install servid@servid

In Claude Code, type `/servid:setup` once. It checks your computer and installs the video engine (HyperFrames) in `~/Servid/engine`. Then type `/servid:start` to make a video by chat. Servid keeps each video in `~/Servid/projects/`.

Optional: connect Google Drive to read your material from a Drive folder, and ElevenLabs for an AI voice. Without them, you give a folder on your computer, and you record the voice yourself or use captions only.

Type `/servid:app` to open the app with guided screens. Its steps after Gaps still show sample data.

## Open the prototype

Open `plugin/app/prototype/index.html` in a browser. It needs no install and no build step. It loads its look from `plugin/app/design-system/`, so keep the two folders side by side. With a static server, serve `plugin/app/` and open `/prototype/`.

After a change to the prototype, run the walk in `plugin/app/prototype/walk.js`. It clicks through every step and lists what changed for a person who uses the app. The file starts with how to run it.

## The plan wins

`docs/servir-video-workflow-plan.md` is the source of truth. If the prototype, the reference page or this file disagrees with the plan, the plan wins.

## Not in this repository

Rendered videos, stills and audio are left out on purpose. The test audio was made on a free ElevenLabs plan and stays internal.
