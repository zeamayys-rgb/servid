# Servid plugin v0.1 (chat door): the merge note of the draft

> **Merged on 15 December 2026.** This note came with a plugin draft that a claude.ai chat left in `_from-chat/servid-plugin/`. The draft is now part of `plugin/`, and `_from-chat/` is gone. What changed in the merge:
> - The draft's `/servid:start` (by chat) and `/servid:setup` are kept. The app's command is now `/servid:app`.
> - The project code of the draft's helper moved to `plugin/lib/project.mjs`, and the app server uses it too. One state file format: the draft's, with `answers` and `intake` added for the gap questions.
> - The helper got four commands: `check`, `questions`, `found` and `answer`. `WORKFLOW.md` uses them in the Check and Gaps steps, so the quote check holds by chat too.
> - Project folders are named `SERVIR-Video_<name>_<year-month>` in both doors, and `SERVID_HOME` sets the place for both.
>
> The rest of this note is as it was written, as a record. Its "Where each file goes" table and the two "Add to" parts are done.

Made on 15 December 2026 in the claude.ai chat, at the owner's request: "make an MCP / git skill set, with CLAUDE.md as the main instruction and a workflow file on how it runs, prepare the dependencies, and make it available to everyone through Claude Code."

It is in this side folder on purpose. When it was written, another Claude Code session was working in `plugin/` of this repository (`plugin/server/`, `plugin/sample/`), so nothing here was written into `plugin/`, `CLAUDE.md` or `README.md`. Merge it when that session is at a safe point, then delete `_from-chat/`.

## What this is

A Claude Code plugin named `servid`, and a marketplace file that makes this repository installable by anyone:

```bash
claude plugin marketplace add zeamayys-rgb/servid
```
```bash
claude plugin install servid@servid
```

Then, in Claude Code: `/servid:setup` once, and `/servid:start` to make a video.

Version 0.1 is the **chat door** of the plan: the whole workflow by chat in Claude Code, with the state in the project folder. It has no MCP server of its own. The pull-link server in `plugin/server/` is the MCP part; add it to the same plugin with a `.mcp.json` when the app page is ready. The skills and the project files are made so that the app can use the same state.

## Where each file goes

| Here | Goes to | Note |
|---|---|---|
| `marketplace.json` | `.claude-plugin/marketplace.json` at the repository root | Makes the repository a marketplace. `source` is `./plugin`. |
| `plugin/.claude-plugin/plugin.json` | `plugin/.claude-plugin/plugin.json` | Name `servid`, version `0.1.0`. No author, licence or icon yet: owner decisions. |
| `plugin/skills/start/SKILL.md` | same path | `/servid:start`. The main instruction for a person who installed the plugin. |
| `plugin/skills/setup/SKILL.md` | same path | `/servid:setup`. Checks the computer and installs the engine. |
| `plugin/WORKFLOW.md` | same path | How Servid runs, phase by phase. The skill tells Claude to read it. |
| `plugin/GUARDRAILS.md` | same path | The rules, numbered. |
| `plugin/STORYLINE.md` | same path | The storyline format. |
| `plugin/scripts/servid.mjs` | same path | The helper. Node, no dependencies. |
| `plugin/templates/walkthrough/` | same path | A copy of `tests/01_engines/video/` (source only). Copied into each new project as `04_Working/scenes`. Its font could come from `servir-design-system/fonts` instead. |

Why not a `CLAUDE.md` inside the plugin: Claude Code does not load a `CLAUDE.md` at a plugin root as context, and `claude plugin validate` warns about one. For a person who installs the plugin, the main instruction must be a skill. The `CLAUDE.md` at the repository root stays the main instruction for sessions that work on this repository.

## Add to the root `CLAUDE.md`

```markdown
## The plugin (`plugin/`)

- `plugin/` is the Servid plugin that people install. The repository root is its marketplace (`.claude-plugin/marketplace.json`).
- The main instruction for a requester is the skill `plugin/skills/start/SKILL.md`. It reads `plugin/GUARDRAILS.md` and `plugin/WORKFLOW.md`. Keep these three in line with the plan.
- Do not put a `CLAUDE.md` in `plugin/`: Claude Code does not load it there.
- `plugin/scripts/servid.mjs` holds the approval order and the render guard in code. Do not weaken them. It has no dependencies; keep it so.
- The HyperFrames version is pinned in one place: the top of `plugin/scripts/servid.mjs`.
- After a change in `plugin/`, run `claude plugin validate ./plugin` and `claude plugin validate .`, and raise `version` in `plugin/.claude-plugin/plugin.json`. People who installed the plugin get an update only when the version changes.
- Everything in `plugin/` is public and runs on other people's computers. No secrets, no personal paths, no internal links.
```

## Add to the root `README.md`

```markdown
## Install Servid in Claude Code

You need Claude Code, Node.js 22.19 or later, and FFmpeg.

    claude plugin marketplace add zeamayys-rgb/servid
    claude plugin install servid@servid

In Claude Code, type `/servid:setup` once. It checks your computer and installs the video engine (HyperFrames) in `~/Servid/engine`. Then type `/servid:start` to make a video. Servid keeps each video in `~/Servid/projects/`.

Optional: connect Google Drive to read your material from a Drive folder, and ElevenLabs for an AI voice. Without them, you give a folder on your computer, and you record the voice yourself or use captions only.
```

Also change the Status section: version 0.1 of the plugin works by chat; the app is not built yet.

## What was tested, and what was not

Tested on 15 December 2026 in a Linux workspace with Claude Code, Node 22.23 and FFmpeg 6.1:

- `claude plugin validate ./plugin` and `claude plugin validate .`: both pass, with warnings for no icon, no author and no licence file.
- `claude plugin marketplace add <this repository as a local folder>` and `claude plugin install servid@servid`: installed, and `claude plugin details servid` lists the skills `setup` and `start`, no MCP server.
- The helper: `doctor`, `setup` (it installed HyperFrames 0.10.43), `new`, `list`, `approve` in and out of order, `unapprove` with the later approvals, `can-build`, the refusal of a synced folder, the refusal of a render before approvals 1 to 3.
- One real render through the helper: the template, 20 seconds, draft quality, 43 seconds with software graphics.

Not tested:

- **The skills in a real session.** Nobody has yet typed `/servid:start` and made a video with it. The workflow text is a first version; run it once from start to end and fix what is unclear.
- The install from GitHub (only from a local folder), a Mac, Windows, and a laptop without Node.js or FFmpeg.
- The Drive and ElevenLabs paths of the workflow.
- `hfBin` on Windows (`hyperframes.cmd`).

## Owner decisions before this goes to other people

1. **Licence.** The repository has no licence file, so other people may not legally reuse it. Choose one, and say which organization owns the code (SIG or SIG-NAL).
2. **What is public.** The repository is public. `docs/` holds the shared Drive folder link, internal plans and test reports with paths of the owner's laptop. Decide what stays.
3. **Anthropic's terms.** The plugin only gives skills and a helper to the person's own Claude Code, and touches no sign-in. That is on the allowed side of the terms check. The check still says: ask Anthropic before Servid is offered widely.
4. **ElevenLabs.** A video that leaves the organization needs a paid plan. The guardrails say so (rule 19).
5. **Telemetry.** The helper runs HyperFrames with telemetry off. This answers the open question in the plan with "off for everyone"; change it in `servid.mjs` if the owner decides otherwise.
6. **Voices.** Guardrail 18 allows stock voices only. This answers the open question in the plan with "stock only".
7. **Names.** The commands are `/servid:start` and `/servid:setup` (a plugin command always has the plugin name in front).

## For the plan (not edited here)

- "Requirements", row 2: the plugin exists as version 0.1 (chat door).
- "Product shape": the engine lives in `~/Servid/engine` and the projects in `~/Servid/projects`; `SERVID_HOME` changes the place.
- `servid-state.json` has a first real shape: see `newProject` in `servid.mjs`.
