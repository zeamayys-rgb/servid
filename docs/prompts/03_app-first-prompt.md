> **History, not the next task.** Written on 14 December 2026 and added here on 18 December 2026 from the owner's working folder. It was not run as written: the owner chose the pull link on 15 December (`tests/03_link/REPORT.md`), so the app talks to the real Claude Code and not to a stand-in. The milestones for the steps after Gaps (M3 to M6) are still a useful list.

# Servid: fourth session in Claude Code (build the app so that it works; connections come later)

How to use: open the new repository folder in Claude Code (not the old folder under ~/SIG), then paste everything below the line. Run `02_repo-setup-prompt.md` first.

---

You are helping me build Servid, the SERVIR Video Generator. The repository is set up. Now build the app so that one person can make a video with it from start to finish on this laptop. We will configure the real connections (Claude Code, the Google Drive connector, ElevenLabs) later. Until then each one has a stand-in.

## Read first

1. `CLAUDE.md` and `docs/servir-video-workflow-plan.md` (v0.4). The plan is the source of truth for screens, approvals, guardrails and the folder layout.
2. `docs/servid-saved-project-state.md`: the files that hold the state of a video. Build to this.
3. `docs/servid-terms-check.md`: what the app may never do with Claude sign-in and credentials.
4. `design-system/README.md`, `design-system/tokens.css`, `design-system/components/bundle.css` and the component READMEs: the look.
5. `prototype/index.html`: the approved behaviour and wording of every screen. It is scripted and has its own class names. Use it as the specification, not as the code base.
6. `docs/tests/01_engines.md` and `docs/tests/02_drive.md`: what works on this laptop, and the rules that came out of the tests.

## The idea: real app, stand-in connections

Everything inside the app is real: the screens, the state, the files on disk, the approvals, the render. Everything that reaches outside goes through an adapter with one small interface, and each adapter has a stand-in now and a real version later.

| Adapter | Stand-in now | Real version later (not in this session) |
|---|---|---|
| `assistant` (Claude's work: read the folder, find answers, write the idea, outline and storyline, apply review notes) | Fixtures: prepared answers for the sample video, plus simple rules. Clearly marked "sample answer" in the interface. | The person's own Claude Code |
| `source` (the video folder) | A local folder that the person picks, with the same five subfolders as the Drive folder | The Google Drive connector |
| `audio` (voice, sound effects, music) | The person's own audio file, or silence of the right length. No AI voice. | ElevenLabs |
| `engine` (render) | **Real from the start:** the HyperFrames CLI, as in the engine test | the same |

Rules for the adapters:
- One folder per adapter, one interface file, the stand-in beside it. A setting chooses which one runs. Adding the real version later must not change any screen.
- The stand-in never pretends. Where Claude, Drive or ElevenLabs is not connected, the Connect screen and the step say so in plain words.
- Do not write any code that signs in to Claude, calls Claude's API, or reads Claude credentials. Do not add MCP configuration. That is the later work.

## Decisions I have made

- The app runs on this laptop only: a local server that binds to `127.0.0.1`, opened in the browser. No accounts, no cloud, no telemetry.
- Node.js (already needed for HyperFrames). Keep dependencies few, pin exact versions, and explain each one. Propose the stack and whether a framework and a build step are worth it, then wait for my yes. My default is the simplest thing that can carry the review editor.
- Video projects live in `~/Servid/projects/<video>/` with the folder layout from the plan. The engine is installed once in `~/Servid/engine/`. The app refuses a projects folder or an engine folder inside a synced folder (`~/SIG`, `~/Library/CloudStorage`, iCloud Drive, OneDrive) and says why.
- The state of a video lives only in its project folder, in the files named in the saved-state doc. The app writes after every step and reads from disk on load. Closing the browser or stopping the server loses nothing.
- The look is the Servid Design System: `tokens.css`, `bundle.css` and the `sv-` classes. Light only. JetBrains Mono from Google Fonts, with the system monospace as the fallback when offline.
- Wording comes from the prototype and follows the brand book: plain English, sentence case, choices before typing, one task per screen.
- First video type only: platform walkthrough, 16:9, English.

## Guardrails that must hold in code, not only on screen

- Approvals in order: brief, outline, storyline, final video. Only a click by the person turns one on. Turning one off turns off the later ones, after a warning. A change to approved content turns its approval off.
- The Build step refuses to run until approvals 1 to 3 are on.
- In review, a picture, sound or timing change applies at once. A change to the narration needs the storyline approved again first.
- Every number on screen in the video comes from the project's documents. No count-up animations.
- Each render writes an AI disclosure note that says which parts are synthetic. With the stand-ins, it says that no synthetic voice was used.

## Milestones

Stop after each milestone, show me how to run it, tell me what you checked and what you did not, and wait for my yes. Commit in small steps. Push only after my yes.

**M0. Plan.** The stack, the folder layout of the code, the adapter interfaces, the route and the API list, and the test approach, as `docs/architecture.md`. No code yet.

**M1. Shell and state.** The server, the header and the step track, Connect (it checks Node.js, FFmpeg, the engine and the synced-folder rule, and shows Claude, Drive and ElevenLabs as "not connected yet"), "Your videos", new video, and state saved to and loaded from the project folder. "Continue in Claude Code" shows the real saved files.

**M2. Phase 1, Brief.** Folder (pick a local folder; copy it into the project), Check (the real check of what is in the subfolders, with the wait state when screens are missing, and "Check again"), Gaps (the questions, choices first), Look, and Brief with the edit modal and approval 1. Add a sample source folder under `samples/` with placeholder documents and three placeholder screenshots that you draw yourself, so that I can run it. No real documents.

**M3. Phase 2, Write.** Idea, Mood, Outline with approval 2, Voice (own recording or "no voice yet"; the AI voice option is visible and says "connect ElevenLabs later"), Storyline with row flags and approval 3. The content comes from the `assistant` stand-in and is saved as the real `.md` files. Editing a row by hand must work, because the stand-in cannot rewrite.

**M4. Phase 3, Make.** A real build: turn the approved storyline into a HyperFrames project from templates for the platform walkthrough (title, screen with zoom, big number, closing card, captions), in the SERVIR look for video frames. Use the person's screenshots. Run the HyperFrames check, add the SERVIR lines to the preflight, render, and save `v1` in `05_Outputs`. Show real progress and real times. Roboto Condensed must be shipped with the templates.

**M5. Phase 4, Review.** The editor: the real video in the preview, the timeline with tracks read from the HyperFrames project, comments pinned to a time, the history, and versions. A change that the app can make without Claude must work for real: caption text, the length and order of a scene, swapping a screenshot, sound level. Each applied change makes a new version by a new render. Chat is present and says that Claude is not connected yet. Then approval 4 and Delivered, with the final render and the files listed in the plan, "Open the folder", and the note about the upload to Drive by hand.

**M6. Hardening.** An automatic walk through every step in a real browser, a restart test (stop the server in the middle of each phase and continue), the guardrail tests above, and a short `docs/how-to-run.md`.

## Checking

- Test in a real browser, not only by reading the code. For each milestone tell me exactly what you ran.
- Keep the look honest: compare each screen with the same screen in the prototype and list the differences.
- If the plan and the prototype disagree, the plan wins. If the plan is silent, ask me.
- If something in the plan turns out wrong, do not edit the plan. Add the point to `docs/session-notes/04_app-first.md`.

## Not in this session

The link to Claude Code, MCP or connector configuration, the Google Drive connector, ElevenLabs, a hosted version, Windows, more video types, notifications, and sharing between people.
