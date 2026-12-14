# Servid: second test in Claude Code (the Drive folder and Google Drive for desktop)

How to use: in the same folder, start a new Claude Code session (or type /clear), then paste everything below the line.

---

You are helping me with Servid, the SERVIR Video Generator. The engine test is done (`tests/01_engines/REPORT.md`). Now test how a video folder moves between Google Drive and this laptop. Do not build the Servid app in this session.

## Read first

1. `servir-video-workflow-plan.md`: the plan and the source of truth. I updated it after the engine test. Read "Product shape", "Drive folder", "Requirements" and "Next build steps".
2. `servid-saved-project-state.md`: what Servid saves in the project folder.
3. `tests/01_engines/REPORT.md`, part 7 only.

## What I want to learn

1. Can Claude read a video folder in the shared Drive folder with the Google Drive connector, and copy it to this laptop?
2. Does Google Drive for desktop sync finished files from the laptop back to Drive, and how long does it take?
3. Where should the local project folder sit: inside the Google Drive for desktop folder, or outside it with only the outputs synced?
4. How do we keep the video engine (`node_modules`, the HyperFrames Chrome cache) out of the sync?

The shared Drive folder is <shared Drive folder link, kept out of this repository> . It was empty when last checked.

## Rules

- Local work goes only in a new folder `tests/02_drive/`. Do not change any other local file.
- In Drive, work only inside one new test folder named `SERVIR-Video_Test-Drive_2026-12` in the shared folder. Do not touch, move or delete anything else in my Drive.
- Before you create, change or delete anything in Drive, tell me exactly what and wait for my yes. One yes can cover the list of files for the whole test.
- Do not change any sharing setting in Drive.
- Do not install Google Drive for desktop or anything else without my yes. If Drive for desktop is not installed or not signed in, stop and tell me what to do.
- Use only placeholder files that you make yourself. No real documents, no personal data.
- If a step fails twice, stop, write down the exact error and ask me.
- Check the current documentation for the Drive connector and for Google Drive for desktop. Do not rely on memory.

## Step 0: check the setup

Report: is the Google Drive connector available in this session, and which tools does it have (read, create, move, rename, delete)? Is Google Drive for desktop installed and signed in, in which mode (stream or mirror), and where is its folder on this laptop? Can you see the shared folder in both?

## Test 1: Drive to laptop

1. Make the folder template from the plan in Drive: the test folder with `01_Documents`, `02_Assets` (with `logos`, `screenshots`, `prototype`, `slides`, `photos`, `brand`), `03_Video-References`, `04_Working`, `05_Outputs`.
2. Put small placeholder files in it: one text document in `01_Documents`, three PNG images in `02_Assets/screenshots`, and one file dropped in the wrong place (a PNG in the test folder root).
3. Read the folder with the connector and list what you find. This is the "Check" step of Servid.
4. Copy the folder to `tests/02_drive/project/`. Record how you copied it, the time, and any file type that did not copy.
5. Try to move the stray PNG to `02_Assets/screenshots` in Drive. The plan expects that the connector may refuse this. Record what happens.
6. Add one more file in Drive, then do "Check again": find the new file and copy only that one.

## Test 2: laptop to Drive

1. Put a copy of `tests/01_engines/renders/servid-test2-hyperframes-mix.mp4` (4.3 MB) in the local `05_Outputs/v1/`, with a short `changes.md`.
2. Test way A: the local project folder sits inside the Google Drive for desktop folder. Measure the time until the MP4 shows in Drive on the web.
3. Test way B: the local project folder sits outside it, and only `05_Outputs` reaches Drive. Find the simplest way that works without the user doing anything by hand, and say if there is none.
4. For way A, test how to keep a `node_modules` folder and a cache folder out of the sync. Use a small dummy folder, not the real engine.
5. If the connector can upload files: upload one small file and the 4.3 MB MP4 with it, and record the result and any size limit that the documentation states.
6. Also save the Servid state files from `servid-saved-project-state.md` as empty placeholders in `04_Working`, change one on the laptop and one in Drive, and record what the sync does with each change and with a conflict.

## What to give me at the end

A file `tests/02_drive/REPORT.md`:

1. **Result:** one line per test.
2. **Setup:** connector tools, Drive for desktop version and mode, folder paths.
3. **Test 1 and Test 2:** what you did, times, problems.
4. **Recommendation:** way A or way B, with the reasons, and how to keep the engine out of the sync.
5. **What this changes in the plan:** each point in `servir-video-workflow-plan.md` that the test proves wrong or risky. Do not edit the plan.
6. **Clean-up list:** every file and folder that this test made in Drive and on the laptop, so that I can delete them. Do not delete them yourself.

Then stop and wait for me.
