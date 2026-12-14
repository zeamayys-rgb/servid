# Servid

Servid is the SERVIR Video Generator. It takes a person from an idea to a finished video in four phases (brief, write, make, review), the way they would work with a freelance video editor. Claude Code does the work on the person's own computer, HyperFrames makes the video, and ElevenLabs makes the voice, sound effects and music.

## Status

Prototype and tests only. No engine and no backend are built yet.

- A scripted prototype of the app exists. It uses sample data and saves nothing.
- Two tests are done: a render test (HyperFrames and ElevenLabs on one Mac) and a Google Drive folder test.
- A terms check is done. It is a reading of public pages, not legal advice.

## Folders

| Folder | What is in it |
|---|---|
| `docs/` | The workflow plan, the design direction, the saved project state and the terms check |
| `docs/tests/` | The reports of the two tests |
| `docs/prompts/` | The prompts that started each work session |
| `prototype/` | The scripted prototype of the app. Open `index.html` in a browser |
| `reference/` | The workflow page that explains the plan step by step |
| `design-system/` | The Servid Design System: tokens and component classes for the app |
| `tests/01_engines/video/` | The source of the HyperFrames test project, without audio or renders |

## The plan wins

`docs/servir-video-workflow-plan.md` is the source of truth. If the prototype, the reference page or this file disagrees with the plan, the plan wins.

## Not in this repository

Rendered videos, stills and audio are left out on purpose. The test audio was made on a free ElevenLabs plan and stays internal.
