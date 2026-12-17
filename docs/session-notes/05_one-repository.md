# One repository for Servid (18 December 2026)

The owner asked to bring the Servid working folder together in this repository. Most of it was here already.

## What changed

- The app moved into the plugin: `prototype/` is now `plugin/app/prototype/`, and `design-system/` is now `plugin/app/design-system/`. An install copies only `plugin/`, so from version 0.1.3 the app comes with it. The addresses in the app did not change.
- The app server reads only from `plugin/app/`. Before, its base was the whole repository.
- `docs/prompts/03_app-first-prompt.md` was missing here. It is added as history: it was not run as written.
- Older notes and test reports keep the old paths, because they are records.

## What stayed out, and why

| Item | Why |
|---|---|
| Renders, stills and audio of the render test | The audio was made on a free ElevenLabs plan and stays internal |
| The HyperFrames source code | Not ours. Servid installs a pinned version from npm |
| The engine and the video projects (`~/Servid/engine`, `~/Servid/projects`) | Installed tools, and documents that are not public |
| The Remotion video kit that was tried for one video | Its licence does not allow sharing the kit, and Remotion needs a paid licence for larger companies |
| A booth mockup for another product | Not part of Servid |

The other documents in the working folder are the same as here or older. The repository versions hold later fixes and leave out private links.

## For the owner to decide

1. The working folder's copy of the plan has a paragraph that this plan does not have: "Build order (owner decision, 14 December 2026): the app first, the connections later." The pull link decision of 15 December may replace it. The plan was not edited.
2. Who owns the code (SIG or SIG-NAL), the licence, and whether this repository stays public.
