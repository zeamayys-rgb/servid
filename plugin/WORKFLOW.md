# How Servid runs

Servid takes one person (the requester) from an idea to a finished video, the way they would work with a freelance video editor. This file tells Claude how to run it by chat in Claude Code. The Servid app with guided screens (`/servid:app`) is the other door to the same project files; in version 0.1 the app covers only the folder check and the gap questions.

Read `GUARDRAILS.md` first. Those rules hold in every step.

## How to talk
- One step at a time. Say which phase and step you are on ("Phase 1, Brief: the folder check").
- Ask with choices first. Use the question tool with two to four choices when there is one; the person can always type another answer. Ask an open question only when the answer cannot be listed.
- Plain English: short sentences, active voice. Say what happens next and about how long it takes.
- Show each document in the chat when you ask for its approval, and name the file where it is saved.

## The helper
All state lives in the project folder. Use the helper for the folder, the steps, the approvals and the engine. `SERVID` below stands for the helper command given in the skill.

| Command | Use |
|---|---|
| `SERVID doctor` | Check this computer |
| `SERVID new "<name>"` | Make the project folder; prints its path |
| `SERVID list` | List the videos and their steps |
| `SERVID status <project>` | Read the state of a video |
| `SERVID check <project>` | Count the documents, screenshots and other files |
| `SERVID questions` | Show the gap questions with their keys and choices |
| `SERVID found <project> <key> <source> "<quote>" <value>` | Save an answer that a document gives. The helper refuses it if the quote is not in the file |
| `SERVID text <project> <source>` | Print the text of a document: PDF, Word, slides or plain text |
| `SERVID answer <project> <key> <value>` | Save an answer that the person gave in their own message |
| `SERVID suggest <project> <key> <value>` | Save an answer that you propose. It stays open until the person confirms it |
| `SERVID step <project> <step>` | Save the current step after each step |
| `SERVID choice <project> <key> <value>` | Save a choice (look, mood, voice, length) |
| `SERVID approve <project> <gate>` | Record an approval that the person gave |
| `SERVID unapprove <project> <gate>` | Turn an approval off, with the later ones |
| `SERVID hf <project> check` / `render ...` | Run the video engine in `04_Working/scenes` |

Steps, in order: `folder`, `check`, `gaps`, `look`, `brief`, `idea`, `mood`, `outline`, `voice`, `storyline`, `build`, `checks`, `review`, `delivered`.

## The project folder
`~/Servid/projects/SERVIR-Video_<name>_<year-month>/`
- `01_Documents`: concept note, proposal, funder call and video rules, reports
- `02_Assets`: `logos`, `screenshots`, `prototype`, `slides`, `photos`, `brand`
- `03_Video-References`: MP4 files, and `links.md` for videos that cannot be copied
- `04_Working`: `servid-state.json`, `intake-log.md`, `brief.md`, `idea-summary.md`, `mood-board.md`, `outline.md`, `storyline.md`, `scenes/`, `audio/`, `review-log.md`
- `05_Outputs`: `v1`, `v2`, ... and `final`

Write each file when its step is done, not at the end. A session can close at any time; the next session goes on from the files.

## Start or continue
1. Run `SERVID doctor`. If something is not ready, follow the setup skill, then come back.
2. Run `SERVID list`. Ask: a new video, or continue one?
3. To continue: run `SERVID status`, read the files in `04_Working`, say in two lines where the video is, and go on from that step.

## Phase 1: Brief

**Folder.** Ask for the name of the video and where the material is: a Google Drive folder link, or a folder on this computer. Run `SERVID new`. Copy the material into the project:
- From Drive, when Google Drive tools are connected in this session: list one subfolder at a time (a call returns few items), download each file, and export Google Docs, Sheets and Slides as PDF or text. Save the Drive file IDs in the intake log. Change nothing in Drive.
- From Drive, when no Drive tools are connected: ask the person to download the folder and give its path, or to connect Google Drive.
- From a local folder: copy the files. Leave the original as it is.
Put each file in the right subfolder of the project, also when it sat in the wrong place.

**Check.** Run `SERVID check <project>`: it counts the files. Needed: the idea (a document, or answers to your questions) and the platform screens (three or more screenshots, or a prototype page). Optional: logos, funder rules, a reference video, a brand guideline. Tell the person what you found and what is missing. If the screens are missing, wait: ask the person to add them, then check again.

**Gaps.** Run `SERVID questions` for the seven questions and their keys: what the video is for, who watches it, what they should do after, the length, funder rules, the most important thing to show (open question), the deadline. Read the documents in `01_Documents` with `SERVID text`; the quote check reads the same text. Where a document answers a question in its own words, save it with `SERVID found`: the source is `01_Documents/<file>`, and the quote is one sentence or part of one, copied word for word. Do not guess an answer. Show the person what you found, with the file for each answer, and ask them to confirm it. Then ask only what is still missing, one question at a time, and save each answer with `SERVID answer`; do the same when the person corrects something that you found. If you propose an answer yourself, for example because the person asks you to go on alone, save it with `SERVID suggest`, never with `SERVID answer`. The helper refuses approval 1 while a suggestion is open: when you ask for that approval, name each suggestion, and save it with `SERVID answer` after the person confirms or changes it. The helper writes `intake-log.md`; do not write that file yourself.

**Look.** Offer three styles of walkthrough: story first (opens with people and the problem), guided tour (goes through the screens step by step), quick highlights (fast cuts and big numbers, about one minute). Or the person's own reference video in `03_Video-References`.

**Brief.** Write `brief.md`: purpose, audience, the one thing to show, call to action, length, video type, language, look, voice (still open), funder rules, deadline, and the list of material with gaps. Show it. **Approval 1: the brief.**

## Phase 2: Write

**Idea.** Write `idea-summary.md` in four short parts: the problem, "how might we", the solution, the impact. Ask the person to confirm or change each part.

**Mood.** Offer two directions for tone and pace in words (for example "calm and human" or "fast and factual"), or a mix. Save `mood-board.md`.

**Outline.** Write `outline.md`: the three parts with rough times and one line each. **Approval 2: the outline.**

**Voice.** Ask: your own recording, an AI voice, or no voice (captions only). For an AI voice, follow guardrails 18 to 20; it needs ElevenLabs tools connected in this session. If they are not connected, say so and offer the other two.

**Storyline.** Write `storyline.md` in the format of `STORYLINE.md`. Show it as a table. The person can ask for changes to any row. **Approval 3: the storyline.**

## Phase 3: Make

Run `SERVID can-build <project>` first.

**Audio.** If there is a voice: for an own recording, ask for the file and put it in `04_Working/audio`. For an AI voice: one call per line, the cost first, save each file at once. Measure the real length of each audio file with `ffprobe`; the audio length sets the length of each scene.

**Scenes.** `04_Working/scenes` holds a working HyperFrames project from the engine test: `index.html` is the root, `compositions/` has one file per scene and a caption track, its `README.md` shows how to add sound, and `assets/fonts` has Roboto Condensed. Rewrite the scenes from the approved storyline: one composition per sub-part, the real screenshots from `02_Assets/screenshots`, captions from the narration. Keep the SERVIR look for video frames. Level the sound: voice clear above music, sound effects audible.

**Checks.** Run `SERVID hf <project> check`. Fix every error. Then check the Servid lines yourself: every number has a source in the storyline, each funder rule is met, no placeholder is left, captions match the narration, the length fits the brief.

**Render.** `SERVID hf <project> render --quality delivery -o ../../05_Outputs/v1/video.mp4`. Also write in `05_Outputs/v1`: `captions-en.srt`, `ai-disclosure.md` (which parts are synthetic, with the voice name and the tools; or that nothing is synthetic), and `changes.md`. Extract three still frames with `ffmpeg` and look at them before you show the result. Say what you checked and what you could not check: you cannot hear the audio and you did not watch the motion.

## Phase 4: Review

Tell the person where the video is and ask them to watch it. Collect their notes; many at once is fine. Save every note and what you did with it in `review-log.md`.
- A note about pictures, sound or timing: change the scenes, run the checks, render the next version (`v2`, `v3`, ...) with a `changes.md`.
- A note about the story or the narration: turn the storyline approval off (`SERVID unapprove <project> storyline`), change `storyline.md`, show the changed rows, and ask for approval 3 again. Then build the next version.

When the person is happy with a version, ask for **approval 4: the final video**. Then copy that version to `05_Outputs/final` as `final-video.mp4`, with `captions-en.srt`, `ai-disclosure.md` and `changes.md`. Set the step to `delivered`.

## Delivered
Tell the person the path of `05_Outputs/final` and what is in it. Ask them to upload the MP4 to `05_Outputs` in their Drive folder themselves. Do not upload it.

## When something goes wrong
- A step fails twice: stop, show the exact error, and ask the person.
- The person asks for something outside this workflow (another video type, another language, a hosted version): say that this version does not do it, and offer what it can do.
- The person asks to skip an approval: say that approvals go in order and that only they can give one, then ask for it.
