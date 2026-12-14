# Servid: what is saved in the project folder

Decision (14 December 2026, owner): everything a requester does in the Servid app is saved in the project folder, so that they can continue in Claude Code (or come back to the app) without starting again. This adds detail to `servir-video-workflow-plan.md`.

## Rule
The project folder is the only place where the state of a video lives. The app and Claude Code both read and write the same files. Neither keeps its own copy. The app saves after each step, not only at the end. The project folder sits on the requester's computer, outside every folder that a sync tool watches (plan v0.4).

## Files in `04_Working` (first draft of names)
| File | What it holds | Saved after |
|---|---|---|
| `servid-state.json` | Current step, every choice, the four approvals (on or off, when), and the Drive file IDs already copied (for "Check again") | Folder step, then every step |
| `intake-log.md` | What Claude found in the folder, and the requester's answers | Gaps |
| `brief.md` | The brief | Brief |
| `idea-summary.md` | The four idea boxes | Idea |
| `mood-board.md` | Look and mood chosen | Mood |
| `outline.md` | Outline with times | Outline |
| `storyline.md` | Storyline and the voice choice | Storyline |
| `scenes/`, `audio/` | The HyperFrames project and the audio | Build |
| `review-log.md` | Chat, comments and the history of changes | Review, on every change |

## How a requester continues in Claude Code
Open the project folder in Claude Code and type `/servid continue` (working name). Claude Code reads `servid-state.json`, says where the video is, and goes on from that step. The same guardrails apply: approvals in order, and a narration change needs the storyline approved again.

## To settle in the real build
- Two doors open at the same time: decide how the app sees a change that Claude Code made (watch the files, or reload on focus).
- Human-readable files (`.md`) are the source of truth for content; `servid-state.json` holds only status and choices, so the two cannot disagree.
- These files stay on the requester's laptop in the first version. The Drive test (14 December 2026) showed that they do not sync by themselves, and that the Drive connector cannot keep a file in Drive up to date: a second upload makes a second file. So there is no backup in Drive and no hand-over to a colleague yet. Open question in the plan.

## Prototype
The header link "Continue in Claude Code" opens a modal that lists these files with "Saved" or "Not yet", from the step the person has reached, and shows the command. Nothing is really saved in the prototype.
