# Servid (SERVIR Video Generator): workflow plan v0.4

Status (14 December 2026): product shape agreed with the owner. A scripted front-end prototype, a workflow page and a design system exist and agree with this plan. No backend is built yet. The first engine test passed on 14 December 2026: HyperFrames rendered and ElevenLabs made audio on one Mac (report: `tests/01_engines/REPORT.md` in the local Servid folder). The Drive folder test ran the same day (report: `tests/02_drive/REPORT.md`); after it the owner decided that the requester uploads the final MP4 to Drive by hand. Next: Phase 1 of the app.

## Where things are
- **Clickable prototype of the app** (sample data, nothing saved): https://claude.ai/artifact/GEErDMLZRBoH7aMkjprDjb
- **Workflow page** (the same plan explained step by step for requesters, v0.4): https://claude.ai/artifact/KNqu3tFHE8P87mGN9k8xmS
- **Servid Design System** (the look of the app): https://claude.ai/artifact/RnbLpKcWvdz2WQFDQ8FnPJ
- **SERVIR Design System** (the look of the videos): https://claude.ai/artifact/SUHdSg1koCU4bCV8p6ut2X
- **Shared Drive folder for all video projects:** <shared Drive folder link, kept out of this repository>
- Other project docs: `claude/servir-video-design-direction.md` (the look, short version), `claude/servid-saved-project-state.md` (what is saved in the project folder), `claude/servid-terms-check.md` (Anthropic and ElevenLabs terms).

If the prototype and this plan disagree, this plan wins.

## Goal
Anyone in SERVIR and its hubs turns an idea into a video with Claude, the way they would brief a freelance video editor. HyperFrames makes the video, ElevenLabs makes voice, sound effects and music, and SERVIR guardrails limit both to the kinds of video SERVIR wants.

## Product shape
- **Name:** Servid, described as "SERVIR Video Generator".
- **Two ways to use it, one project.** A person can chat in Claude Code, or open the Servid web app for the full product with a video editor. Both work on the same local project and can be switched at any time.
- **Everything is saved in the project folder** after each step, so a switch between the app and Claude Code never starts again. Details: `claude/servid-saved-project-state.md`.
- **Local first.** Claude Code runs on the requester's computer, copies the Drive folder into a local project folder and installs what the project needs. The local project folder sits outside every folder that a sync tool watches (Google Drive for desktop, OneDrive, iCloud). This replaces the earlier "Claude cloud session first" decision.
- **The web app is a local app** that talks to that project through an API. It is paired with the person's own Claude Code: the person starts Servid from Claude Code (working command name `/servid`), which opens the app already connected. Nobody types a password or key in the app. An API-key version can come later for a hosted app.
- **Terms check (14 December 2026, details in `servid-terms-check.md`):** Anthropic's published terms allow a person to sign in to the unmodified Claude Code program with their own plan, also when another product runs it. They do not allow a third-party app to offer its own Claude sign-in, to route requests through a person's plan, or to touch Claude credentials. So: Servid is a plugin plus a local page; the app has no "Sign in with Claude" step; Servid never reads or stores Claude tokens; the person's own Claude Code program does all Claude work; one person, one laptop, their own plan. A hosted Servid would need API keys. This is a reading of public pages, not legal advice; ask Anthropic before Servid is shared outside the organization.
- **Drive stays the shared home, and the requester brings the video back.** "Check again" pulls new files from Drive. Servid saves each finished version in the local project folder (`05_Outputs`) and does not upload it. The requester uploads the final MP4 to `05_Outputs` in the Drive folder by hand (owner decision, 14 December 2026). If Google Drive for desktop is already connected on the laptop, Servid copies the finished version into the Drive folder there, and Drive for desktop syncs it; Servid never asks anyone to install it. Reason (Drive test): the Drive connector took a 4.3 MB MP4 but refused 30 MB and 68.6 MB, and it cannot move, rename or replace files it did not create. A local project folder outside the Drive folder does not sync by itself, and a symbolic link does not help.
- **Sign-off:** the requester only. No separate video team role.
- **First video type:** platform walkthrough. **Language:** English. **Voice:** own recording, or the requester's own ElevenLabs account.
- **The engine is installed once per laptop,** outside the video folders and outside every synced folder: HyperFrames and the Chrome it downloads are about 324 MB and thousands of small files. No sync tool may reach them, and Servid checks this at Connect. In the Drive test, an engine inside a backed-up folder put its `node_modules` in Drive with 150 upload errors. The Servid plugin pins one HyperFrames version, one Chrome and the matching skills.
- **Laptop first.** No email or phone notifications in the first version.
- **Two design systems:** the app follows the Servid Design System; videos follow the SERVIR Design System.

## The app, screen by screen
One task per screen, choices before typing. A progress line on top shows every step; amber diamonds mark approvals. On guided steps the chat is hidden behind one "Ask Claude" button; in the editor it is always docked. The header has a "Full route" button (the four-phase route diagram in a modal) and a "Continue in Claude Code" link (a modal that lists the saved files and the command).

0. **Connect.** First run shows "not connected" with three things to do (install Claude Code, add the Servid plugin, type the start command) and "Check again". Then three lines: Claude Code (connected), Google Drive (connect), ElevenLabs (later, only for an AI voice). Connect also checks that the engine and the projects folder are not inside a synced folder.
1. **Home, "Your videos".** Each video with its current step and Continue, plus New video.

Phase 1 Brief
2. **Folder.** Name the video, paste the Drive folder link, copy it to the computer (waiting list), see the local project path. Google Docs, Sheets and Slides are copied as exported files (PDF or text).
3. **Check.** Needed: the idea (a document, or answers to questions) and the platform screens (three or more screenshots, or a prototype page). Optional, each with a default or a question: logos, funder rules, reference video, brand guideline. Missing screens make the check wait. A file in the wrong subfolder is sorted in the local copy; the Drive folder is not changed.
4. **Gaps.** First confirm what Claude found in the documents. Then only the missing questions, one per screen with a counter: what the video is for, who watches, what they should do after, length, funder rules, the most important thing to show (the only open-text one), deadline. Every choice list has "Other".
5. **Look.** Three style columns to use as the reference, all kinds of platform walkthrough (Story first, Guided tour, Quick highlights; names are a first draft), and one shorter row below for "Use my own reference video". The chosen style shows in the brief.
6. **Brief.** Read and confirm. **Approval 1.**

Phase 2 Write
7. **Idea.** Four boxes (problem, how might we, solution, impact); confirm or ask for a change on each.
8. **Mood.** Direction A, B or a mix.
9. **Outline.** Three parts with times. **Approval 2.**
10. **Voice.** Own voice or AI voice; an AI voice asks to connect ElevenLabs, then offers samples.
11. **Storyline.** One row per sub-part (time, narration and intonation, screen and motion, sound); flag rows to change. **Approval 3.**

Phase 3 Make
12. **Build.** Live checklist with rough times; the person can leave and come back.
13. **Checks.** Results of the automatic checks, then "Open the first cut".

Phase 4 Review
14. **Editor.** The whole review happens here. Side panel with Chat, Comments and History tabs. Preview with Video and Storyline tabs, a version switch, "Open the folder" and the amber "Approve final video" (**Approval 4**). Timeline with tracks for scenes, captions, voice, music and sound. Comments pin to a time and a clip, and can be sent to Claude. History lists every change by the person and by Claude. Guardrail: picture, sound and timing changes apply at once; a change to the narration shows an amber "Approve storyline change" card first. Left out on purpose: share, publish, community, and model, effort and skills pickers. In the first real version, free dragging and trimming of clips; in the prototype, only a nudge of the selected clip.
15. **Delivered.** Final MP4, captions, AI disclosure note and source project, saved in the local project folder. Buttons: "Open the folder" and "Open the Drive folder". A note asks the requester to upload the MP4 to `05_Outputs` in Drive. If Google Drive for desktop is connected, the note says that Servid has copied the files to the Drive folder already.

**Approvals:** approvals 1 to 3 are an on/off switch with a Continue button. Turning one off warns which later approvals it also cancels. The brief has an Edit button that opens a modal with its values; values set by Servid (video type, language, design) are locked, and saving a change turns the approval off. Approval 4 is one amber button in the editor. Claude never turns an approval on.

## Prototype status
One HTML page, scripted. Working: connect and Drive states, home, folder copy, the folder check that first waits and then passes, found answers and four gap questions, look, the four approvals, the brief edit modal, idea boxes, mood, voice with a simulated ElevenLabs connect, row flags, build run, the route modal, the saved-files modal, and the editor (select clips, move the playhead, fast play, nudge, chat with the storyline-change card, comments, history, versions). Not real: Claude's answers, the Drive check, saving, audio and video; "Open the folder" links to the shared Drive folder as a stand-in for the local folder. The prototype uses its own class names, not yet the `sv-` classes of the Servid Design System.

## Drive folder (one per video, inside the shared folder)
`SERVIR-Video_<project>_<year-month>/`
- `01_Documents` concept note, proposal, funder call and video rules, reports (requester)
- `02_Assets` with `logos`, `screenshots`, `prototype`, `slides`, `photos`, `brand` (requester)
- `03_Video-References` MP4 files, plus `links.md` for videos that cannot be copied (requester)
- `04_Working` state file, brief, idea summary, mood board, outline, storyline, scenes, audio, logs (Claude; kept in the local project folder, not in Drive in the first version)
- `05_Outputs` `v1`, `v2`, `final` with change lists (Claude makes them in the local project folder; the requester uploads the final MP4 here)

Claude reads the Drive folder and does not move, rename or change anything in it.

## Storyline format
Parts: 1 hook and problem, 2 how we build the solution, 3 impact and close. One row per sub-part. Story tools: a hook from the ground, a metaphor or analogy for the science, an ending that returns to the hook (BantayInit QC pattern: grandmother, tricycle driver, school head).

## Guardrails
Approved video types only (platform walkthrough first); funder rules come first; one story shape; plain English narration (short sentences, active voice, one idea per sentence, one word for one thing); facts and numbers only from the folder, with the source named; design system locked, logos used as files; synthetic voices named, voice cloning only with written consent; rights and privacy; approvals in order; the requester signs off.

## Requirements for a requester
1. Paid Claude plan with Claude Code on their computer.
2. The Servid plugin for Claude Code (to build): workflow, guardrails, video type, storyline template, writing rules, design system, and the local web app.
3. Google Drive connected (to read the folder at the check), and a video folder inside the shared Drive folder.
4. Google Drive for desktop: not needed. The requester uploads the final MP4 from the local folder to the Drive folder by hand. If it is already connected, Servid uses it to send the finished files. The local project folders and the engine must not sit inside a folder that it syncs.
5. Their own ElevenLabs account, connected by browser sign-in through the ElevenLabs plugin for Claude Code (no API key). Only for AI voice, sound effects and music. A paid plan is needed for any video that leaves the organization: the free plan has no commercial licence (checked against ElevenLabs' help centre, 14 December 2026).
6. Node.js 22.19 or later and FFmpeg, installed on the laptop itself. Servid cannot put them in the project folder; it checks for them at Connect and says how to install them (or installs them after a yes).
7. HyperFrames and the Chrome it renders with: Servid installs these, once per laptop, outside every synced folder. The first render needs an internet connection.

## Next build steps (in Claude Code)
Done on 14 December 2026: a HyperFrames render and ElevenLabs audio from a local project (one Mac with Apple silicon that already had the tools), and the Drive folder test (read and copy with the connector, sync with Google Drive for desktop, upload limits), and the terms check (`servid-terms-check.md`).

1. Choose the link between the local app and Claude Code. It must run the person's real, unmodified Claude Code program and must not touch Claude credentials (see the terms check). Move the project out of `~/SIG` first, into a folder that nothing syncs, and make it a git repository.
2. Add the font files (Roboto Condensed first) to the SERVIR Design System. This blocks the first real video.
3. Split the one-file prototype into small files and move it to the `sv-` classes of the Servid Design System.
4. Make Phase 1 real: the folder check and the gap questions with real Claude answers. Then the local API between the app and Claude Code, then the editor on top of HyperFrames.
5. Test on a clean laptop and on Windows, with a requester who does not own the shared Drive folder, and in a Claude Code terminal session. Render one long video with real screenshots.

## Rules for the Build step (from the engine test)
- One take per ElevenLabs call; show the credit estimate first; never repeat a call that worked.
- Download each audio file into `04_Working/audio` in the same step. ElevenLabs returns links that expire.
- Level the sound: the test sound effect was about 30 dB quieter than the music. The preflight check gets a loudness line.
- Let HyperFrames mix the audio from its own audio tracks.
- Build the preflight on `hyperframes check` (contrast, a 28 px text floor, layout, missing sound) and add the SERVIR lines: numbers, funder rules, disclosure.
- Do not animate a number as a count-up: it shows numbers that are not in the folder.
- Storyline times are estimates until the audio exists, because the voice model has no speed setting. First rate: about 2.7 words a second for a slow, calm line.
- To decide: render full quality every time and drop the draft render. In the test both took about 15 seconds for 20 seconds of video.

## Rules for the folder steps (from the Drive test)
- List the Drive folder one subfolder at a time: the connector returns 5 items for each call, and its time filter fails on a whole-folder search.
- Keep the list of copied Drive file IDs in `servid-state.json`. "Check again" compares IDs, not times.
- Copy files with the connector's download: in the test every file arrived with the same checksum. Export Google Docs, Sheets and Slides (PDF or text); they do not download as files.
- Do not move, rename or replace anything in Drive: the connector refuses this for files it did not create. Sort misplaced files in the local copy.
- If Servid ever uploads a small file: turn off the conversion to Google formats (a PNG became a Google Doc), stay under about 4 MB, give the file some content (an empty file is refused), and never upload the same name twice (Drive keeps both files, and a laptop shows the second as `name (1)`).
- When Google Drive for desktop is connected: find the Drive folder on the laptop by its Drive ID attribute, and copy only `05_Outputs/vN` into it. In the test a 4.3 MB MP4 reached Drive in 51 seconds.
- Never put `node_modules` or a render cache in a synced folder. Nothing documented keeps a subfolder out of the sync.

## Open questions for the owner
- Should the three styles on the Look screen be three video types instead of three kinds of walkthrough?
- Should the final approval be a switch like the other three?
- Do the outline and the storyline need an Edit button like the brief?
- Which organization owns the code repository, SIG or SIG-NAL? They are separate legal entities.
- ElevenLabs plan: a paid plan is needed for videos that leave the organization. Who pays: each requester, or the organization? The audio from the engine test was made on a free plan and stays internal.
- Claude plans: which plans does Servid support, Team seats of the organization, personal Pro or Max plans of hub colleagues, or both? Different Anthropic terms apply to each.
- Voices: should Servid allow only stock ("premade") ElevenLabs voices? The voice search offers clones of real people first, which touches the consent guardrail.
- Telemetry: the HyperFrames CLI sends usage data to HeyGen unless it is turned off. Should Servid turn it off for every requester?
- State files: should `04_Working` also reach Drive, so that a colleague can continue a video on another computer? In the first version it stays on the requester's laptop.
- Final files: the requester uploads the MP4. Should the captions file, the AI disclosure note and the change list go to Drive by hand too, or may Servid upload these small files with the connector?

## Findings and risks
- HyperFrames is open source (Apache 2.0): HTML scenes to MP4 through headless Chrome and FFmpeg. Its desktop app pairs with a local Claude Code; its chat connector renders on HeyGen servers with default settings.
- Drive test (14 December 2026): the connector read and copied a folder without errors. It cannot move, rename or replace files it did not create, and it refused a 30 MB video (4.3 MB worked; no limit is documented). Google Drive for desktop synced a 4.3 MB MP4 in 51 seconds and small files in 6 to 8 seconds. Not tested: a requester who does not own the shared folder, a Claude Code terminal session, Windows, and two people who edit the same file.
- The shared Drive folder is owned by a sig-gis.com account and open by link to that domain only (checked 13 December 2026). Hub colleagues on other domains need to be added.
- Engine test (14 December 2026): 20 seconds of 1080p video rendered in about 15 seconds on a MacBook Air M2; by that rate a 5-minute video takes about 4 minutes (an estimate). Three audio files cost 328 ElevenLabs credits. Not tested: a clean laptop, Windows, a long video, an offline render.
- HyperFrames versions move fast (plugin 0.9.52 and CLI 0.10.43 on the same day), and HyperFrames includes Roboto but not Roboto Condensed.
- Local first means each requester needs Claude Code installed; directors and board members may need help with that one-time setup.
- The ASD-STE100 skill targets text that AI agents read and says it is not for creative writing. Use its lighter "STE-flavored" mode for narration.
- A funder call can demand things the first release cannot do (for example a visible presenter). Claude must flag such a rule at the brief.
- The SERVIR Design System holds the brand book, all tokens and the cover. Logos, icons, imagery, fonts, components and slide templates are still to add. The Servid Design System has no logo, no icons, no React components and no editor components yet.
