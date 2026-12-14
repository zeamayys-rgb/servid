# Servid: third session in Claude Code (set up the repository, then split the prototype)

How to use: start a new Claude Code session in this folder (or type /clear), then paste everything below the line.

---

You are helping me with Servid, the SERVIR Video Generator. Two tests and a terms check are done. Now set up the git repository in a safe place and do plan step 3. Do not build any backend in this session.

The repository is https://github.com/zeamayys-rgb/servid . It is empty.

## Read first

1. `servir-video-workflow-plan.md` (v0.4): the source of truth. Read "Product shape", "Next build steps" and "Open questions for the owner".
2. `servid-terms-check.md`: the rules for how Servid may work with Claude Code.
3. `servir-video-design-direction.md` and the README inside `Servid Design System.zip`.
4. `tests/02_drive/REPORT.md`, the warning in part 2: this folder sits inside `~/SIG`, which Google Drive for desktop backs up.

## Rules

- Tell me the plan for each part and wait for my yes before you move files, run `git push`, or install anything.
- Never commit secrets, API keys, tokens or anything from `~/.claude`.
- Never force-push. Never change the repository's visibility or settings.
- Do not delete my files. To remove something from the project, leave it in the old folder and do not copy it.
- If a step fails twice, stop and ask me.

## Part 1: move the project out of the synced folder

1. Propose a new home that no sync tool watches, for example `~/Servid/servid/`. Check that it is not under `~/SIG`, `~/Library/CloudStorage`, iCloud Drive or OneDrive.
2. Clone the empty repository there.
3. Copy the project into it with this layout, and show me the tree before you commit:
   - `docs/`: the four `.md` docs (plan, design direction, saved project state, terms check) and the two test reports as `docs/tests/01_engines.md` and `docs/tests/02_drive.md`
   - `docs/prompts/`: the three prompt files `00_`, `01_`, `02_`
   - `prototype/`: `Servid prototype.html` as `index.html`
   - `reference/`: `SERVIR video workflow.html`
   - `design-system/`: the unzipped `Servid Design System.zip`
   - `tests/01_engines/video/`: the HyperFrames test project source only
4. Do not copy: `zz trash`, `.DS_Store`, `node_modules`, `.hf-cache`, the `.hyperframes` state folders, any MP4, PNG still or MP3 from the tests. The test audio was made on a free ElevenLabs plan and must stay internal (see the terms check).
5. Write a `.gitignore` that keeps those out for good: `node_modules/`, `.hf-cache/`, `.hyperframes/`, `renders/`, `*.mp4`, `*.mp3`, `*.wav`, `.DS_Store`, `.env*`, and the local video project folders.
6. Write a short `README.md`: what Servid is, the status (prototype and tests, no engine built), how the folders are laid out, and that the plan in `docs/` wins. Plain English, sentence case. Do not use Anthropic or Claude Code logos, and do not suggest a partnership.
7. Write a short `CLAUDE.md` for future sessions: read `docs/servir-video-workflow-plan.md` first; the rules from the terms check (no Claude sign-in in the app, never touch Claude credentials, the person's own Claude Code does the work); approvals are only turned on by a person; never put the engine or a project in a synced folder; plain English in the interface.
8. Before the first commit, search the files you will commit for things that should not be public and list them for me: email addresses, my local paths (`/Users/...`), Drive folder links, account names. I decide what stays.
9. Commit and, after my yes, push to `main`.

## Part 2: split the prototype (plan step 3)

Only after Part 1 is pushed.

1. Split `prototype/index.html` into small files: one HTML shell, one CSS file for layout, one JavaScript file per area (routing and state, guided steps, approvals and modals, editor). No framework and no build step yet; it must still open from a local file or a simple static server.
2. Move it to the Servid Design System: load `design-system/tokens.css` and `design-system/components/bundle.css`, and replace the prototype's own classes (`.btn`, `.tag`, `.card`, `.opt`, `.tg` and so on) with the `sv-` classes. Keep prototype-only styles (the editor, the timeline, the video frames) in the prototype's own CSS file, and list them for me as candidates for the design system.
3. Behaviour must not change. Before you start, write down a walk through every step from Connect to Delivered, with the approvals, the brief edit modal, the route modal, the saved-files modal and the editor. Run the same walk after the split, in a real browser, and report any difference.
4. Commit in small steps with clear messages. Push after my yes.

## What to give me at the end

A file `docs/session-notes/03_repo-setup.md`: the new folder path, the tree, what was left out and why, the list from Part 1 step 8 with my decisions, the result of the walk before and after, the candidates for the design system, and anything in the plan that this session proves wrong. Do not edit the plan; list the changes for me.

Then stop. The next task is plan step 1: choose the link between the local app and Claude Code.
