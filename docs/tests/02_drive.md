# Servid Drive folder test: report

14 December 2026, with a second run the same day for the full-length upload and the conflict. One MacBook Air (macOS 26.0.1), one Google account (the owner of the shared folder). Each time was measured once. Durations compare the laptop clock with Drive's own time stamps.

## 1. Result

| Test | Result |
|---|---|
| Step 0, setup | Pass, with one warning: the whole `~/SIG` folder is already backed up to Drive, with the engine in it. |
| 1.1 Make the folder template in Drive | Pass. 12 folders with the connector. |
| 1.2 Placeholder files | Pass after one mistake: the connector turned the first three PNG files into Google Docs. |
| 1.3 Read the folder ("Check") | Pass. The connector lists 5 items for each call. |
| 1.4 Copy to the laptop | Pass. All real files copied, and the checksums match. Google Docs do not copy as files. |
| 1.5 Move the stray PNG with the connector | Refused, as the plan expects. Drive for desktop moved it in 6 seconds. |
| 1.6 "Check again" | Pass, but only when the search goes folder by folder. |
| 2.1 Local `05_Outputs/v1` | Pass. |
| 2.2 Way A, project inside the Drive for desktop folder | Pass. The 4.3 MB MP4 was in Drive after 51 seconds. |
| 2.3 Way B, project outside | Pass by copy or by connector upload. A symbolic link does not work. |
| 2.4 Keep `node_modules` and the cache out (way A) | Two ways work. Plain folders and dot folders sync. |
| 2.5 Connector upload | Part. The small file and the 4.3 MB MP4 uploaded. A 30 MB and a 68.6 MB video were both refused. |
| 2.6 State files: change on both sides, conflict | Part. Laptop to Drive works (7 seconds). The connector cannot change a file in Drive; it can only add a second file with the same name. A real conflict on one file is not tested. |

## 2. Setup

**Drive connector.** Available. Google builds and runs it. Tools in this session: search, list recent, read metadata, read content, download, create (files and folders), copy, update (move, rename, star, lock), trash, share, list revisions, read permissions. It has no tool to replace the content of a file and no permanent delete. A second Drive server from the nonprofits plugin has an "upload revision" tool, but it is not signed in.

**Connector limits in the documentation.** "Claude can change only files it created" (support.claude.com, article 10166901). No upload or download size limit is stated, and nothing about MP4.

**Google Drive for desktop.** Installed, running, signed in. Version 134.0.1.0. The latest is 135.0 (1 December 2026).

**Mode.** My Drive is streamed. A second setting mirrors one computer folder:

| What | Path on the laptop | Place in Drive |
|---|---|---|
| My Drive (streamed) | `~/Library/CloudStorage/GoogleDrive-<account>/My Drive/` | My Drive |
| Shared Servid folder | `…/My Drive/Servir/Servid_Servir Video Generator/` | the shared folder |
| Computer folder (mirrored) | `~/SIG` | Computers > My Mac > SIG |

**The warning.** This project sits inside `~/SIG`, so Drive for desktop uploads all of it. The `node_modules` folder of `tests/01_engines` is in Drive now. The Drive for desktop log of today shows 150 upload failures and 50 download failures on names such as `lilconfig`, `rollup-darwin-arm64` and `tsc`. Other `node_modules` folders under `~/SIG` (`10_Adhoc Req/App/hyperframes`, `02_websites/planscape/helpdesk-prototype`) are in the same backup.

**Can both see the shared folder?** The connector: yes. Drive for desktop: yes, but the first two tries to list its parent folder "Servir" hung (over 2 minutes, then a 15-second limit). It worked a few minutes later.

**Other facts.** The laptop has 9.1 GB free. The documentation has no way to exclude a subfolder or a file pattern from sync, and says nothing about symbolic links or how a conflict is named.

## 3. Test 1: Drive to laptop

1. **Template.** 12 folders made with the connector, one call for each, in 36 seconds. They showed in the Drive for desktop folder less than a minute later.
2. **Placeholders.** A text file, three PNG files (two of 139 bytes, one of 154 KB) and later a fourth. The first three uploads became Google Docs named `screen-01`, `screen-02`, `screen-03`: the connector converts files to Google formats unless the call says not to. I uploaded them again with the conversion off. The three Google Docs are still there (see the clean-up list).
3. **Check.** One search for everything under the test folder. Problems:
   - It returns 5 items for each call, whatever page size is asked. A real folder of 40 files needs 8 calls or more.
   - Every item comes with about 700 characters of details.
4. **Copy.** Two ways, both worked:
   - *Connector download.* Each file is saved on the laptop by the app, and I copy it into `project/`. Six files landed within 7 seconds. All five real files have the same SHA-256 checksum as the originals, the 154 KB PNG included. It also works for files that the connector did not make.
   - *Drive for desktop.* One `cp -R` from the streamed folder into `project_desktop-copy/`. It returned at once (not timed).
   - *What did not copy:* Google Docs. The connector exports them as text (3 bytes here). Drive for desktop gives a 175-byte `.gdoc` pointer file. A real `01_Documents` folder will hold Google Docs and Slides, so Servid must export them (PDF or text) with the connector.
5. **Move the stray PNG.** I placed it with Drive for desktop, so the connector did not make it. Its details say `canMoveItemWithinDrive: false`. The move call failed with: "The request's OAuth scopes do not allow moving this file." The same move with `mv` in the Drive for desktop folder worked, and Drive showed it 6 seconds later with the same file ID.
6. **Check again.** A search with "under the test folder" and "changed after the last check" ignored the time and returned the old files. A search on one folder (`parentId`) with "created after" returned only the new `screen-04.png`. I copied only that one. Servid should keep a list of file IDs and compare, folder by folder.

## 4. Test 2: laptop to Drive

**Times (each measured once, while the `~/SIG` backup was also uploading):**

| Action | Time until Drive had it |
|---|---|
| Small PNG written in the streamed folder | 8 seconds |
| New folder `v1` with the 4.3 MB MP4 and `changes.md` (way A) | folder 7 seconds, both files 51 seconds |
| The same MP4 in `tests/02_drive/project/` (the existing `~/SIG` backup) | 8 seconds, in Computers > My Mac |
| The same MP4 with the connector | 4 seconds after the small file; under 20 seconds for both |
| Text file changed in the streamed folder | 7 seconds |
| File moved in the streamed folder | 6 seconds |
| Files made in Drive, until they show on the laptop | under 1 minute |

"In Drive" means that the connector, which reads the Drive API, returned the file. I did not open Drive in a browser.

**Way A.** Works with no action by the user. The MP4 in Drive has the same size (4,292,460 bytes).

**Way B.** What I tried:

| Way | Result |
|---|---|
| Symbolic link in the Drive folder that points to the outside `05_Outputs/v2` | Does not work. Drive gets a 99-byte file of type `inode/symlink`, not the content. |
| Servid copies `05_Outputs/vN` into the streamed folder after each render | Works. It is the same step as the way A test. |
| Servid uploads with the connector | Works for 4.3 MB, refused at 30 MB. Needs no Drive for desktop. |
| "Folders from your computer" in Drive for desktop | Works by itself, but the files land in Computers > My Mac, not in the shared folder. The documentation shows no way to set it up from a command or to point it at a shared folder. |

Servid can find the right local folder without asking: every item in the streamed folder has the attribute `com.google.drivefs.item-id#S`, which holds the Drive ID from the folder link. `fileproviderctl evaluate <file>` shows `isUploaded`.

**Keeping the engine out (way A).** Dummy folders with three small files:

| Way | Reached Drive? |
|---|---|
| Plain `node_modules` | Yes, all files |
| Plain `.hf-cache` (a dot folder) | Yes, all files |
| Folder marked with `xattr -w 'com.apple.fileprovider.ignore#P' 1 <folder>` before it enters the Drive folder | No. A file added later also stayed out. |
| Symbolic link to an engine folder outside | Only a 103-byte link file. Node.js loaded a module through the link. |

The attribute is a macOS feature. Google does not document it, and I did not test what happens when a tool deletes the folder and makes it again.

**Connector upload.** `small.txt` (59 bytes) and the 4.3 MB MP4 both uploaded, with the right size and type. The app sends the file itself (a "file reference"), so the file does not pass through Claude. Not tested: a Claude Code terminal session, which may not have file references.

**Connector upload of a full-length video (second run).** I joined the test video into two dummy videos: 5 minutes 20 seconds (68.6 MB) and 2 minutes 20 seconds (30 MB). Both uploads were refused before anything was sent, with the same message: "Nothing was uploaded: … either does not exist or can't be sent by reference from here (this message doesn't say which). Check the path. If it is right, a reference won't work for this file, but base64Content still accepts a file's base64." The files exist and the checksums were right, so size is the likely cause, but the message does not say so. The limit is somewhere between 4.3 MB and 30 MB. I stopped after the second failure and did not look for the exact number. Typing a video as base64 is not possible for Claude.

**State files.**
- The connector cannot make an empty file. Error: "Only the following first-party mimetypes are supported for empty files: …". I used one line of text ("placeholder", or `{}` for the JSON file).
- All eight files and the two folders showed on the laptop in under a minute.
- *Changed on the laptop:* `outline.md`. Drive had it after 7 seconds and keeps the old version as a revision.
- *Changed in Drive:* the connected connector has no tool to replace file content. The plugin's tool failed with: "Incompatible auth server: does not support dynamic client registration". The only thing the connector can do is add a second file with the same name.
- *Conflict (second run):* I changed `brief.md` on the laptop and, 2 seconds later, made a second `brief.md` in Drive with the connector. Result after 40 seconds:
  - Drive has two files named `brief.md` in `04_Working`. The first holds the laptop change, the second holds the Drive change. Nothing was lost.
  - On the laptop, Drive for desktop shows the second one as `brief (1).md`. So the same file has two different names on the two sides.
  - Servid on the laptop would go on reading `brief.md` and never see the change in `brief (1).md`.
- *Not tested:* two edits of the same file (for example two laptops, or an edit in Drive on the web). The documentation does not say what Drive for desktop does. macOS reports for this folder: "Provider supports upload with fail on conflict: no", which suggests that the last upload wins. That is a hint, not a test.

## 5. Recommendation

**Way B: keep the project folder outside every synced folder, and let Servid send the outputs.**

1. Local project folder: a plain folder that no sync tool watches, for example `~/Servid/projects/<video>/`. Not under `~/SIG`, not under `~/Library/CloudStorage`.
2. After each finished version, Servid copies `05_Outputs/vN` into the streamed Drive folder. It finds the folder by the Drive ID attribute. This makes Google Drive for desktop a requirement for delivery, not a recommendation: the connector refused a 30 MB video, so it is a fallback only for change lists, captions and short clips. Without Drive for desktop, the requester uploads the MP4 by hand.
3. Engine: one install for each laptop, outside every synced folder, for example `~/Library/Application Support/Servid/engine/`. At Connect, Servid refuses an engine path or a project path inside a synced folder.

Reasons:
- In way A every working file syncs: state files, scene files, audio, and anything a tool writes while it renders. Nothing documented keeps a folder out.
- This laptop shows the cost: one `node_modules` folder in a synced place gave 150 upload errors, and listing a Drive folder hung twice.
- A streamed folder can hold files that are online only, and its path has the account name and spaces in it. Windows uses a different path.
- Way B needs one copy step that Servid controls, and it took under a minute.

What way B gives up: the state files in `04_Working` do not reach Drive, so a colleague cannot continue the video on another computer. If that matters, Servid can copy the small text state files in the same step.

If way A is chosen later: keep the engine outside and, if a `node_modules` folder must be in the project, use a symbolic link or the ignore attribute.

**Owner decision after the test (14 December 2026):** the requester uploads the final MP4 to Drive by hand. Google Drive for desktop is not needed; if it is already connected, Servid uses it as point 2 says. The plan is now v0.4 and holds this decision.

## 6. What this changes in the plan

Proven wrong:

1. **"Product shape", Drive stays the shared home: "If the requester has Google Drive for desktop, that folder syncs to Drive by itself."** Not when the project is a local copy outside the Drive folder. Nothing syncs until Servid copies or uploads the files. The same sentence is in "Requirements" row 4, in step 15 "Delivered", and in `servid-saved-project-state.md` ("these files also sync to Drive").
2. **"Requirements" row 4: "Google Drive for desktop, recommended."** The plan's doubt about large MP4 files is right: the connector took a 4.3 MB video but refused 30 MB and 68.6 MB. A 5-minute video is about 65 MB. So Drive for desktop is the only automatic way to deliver the video, and "recommended" is too weak. "Connector upload stays a possible fallback for small files" is correct: keep it to files under about 4 MB until the limit is known.
3. **"The engine is installed once per laptop, outside the video folders."** Outside the video folders is not enough. On this laptop the engine test is inside a backed-up folder and its `node_modules` is in Drive. Say "outside every synced folder", and check it at Connect.

Risky:

4. **Step 2 "Folder" and step 3 "Check".** The connector lists 5 items for each call, and the time filter fails on a whole-folder search. A large folder means many calls. Keep a list of file IDs in the state file.
5. **`01_Documents` and `02_Assets/slides`.** Google Docs and Slides do not copy as files. Servid must export them, or ask for PDF and PPTX.
6. **Any upload by Servid.** The connector converts files to Google formats by default. A PNG became a Google Doc. Every upload must turn the conversion off.
7. **"Findings and risks": "may refuse to move or rename files it did not create."** Confirmed, with the exact error. Add: it also cannot replace the content of any file, and cannot make an empty file. So the connector can add files to Drive but cannot keep a state file up to date there. A second upload of `brief.md` makes a second file, which the laptop shows as `brief (1).md`.
8. **`servid-saved-project-state.md`, "lets a colleague pick the video up on another computer".** Needs way A or a copy of the state files, and the conflict between two computers is not tested.
9. **Requesters who do not own the shared folder.** Not tested. In Drive for desktop a shared folder shows only when it is in the person's My Drive (as a shortcut). Test with a second account.
10. **Connector upload depends on the app, and has a size limit that is not written down.** It worked here in the Claude desktop app up to 4.3 MB. Test it in a Claude Code terminal session, and find the limit between 4.3 MB and 30 MB, before the plan relies on it for anything.
11. **Free disk space.** 9.1 GB free on this laptop. One more reason for one engine install and for a size line at Connect.

## 7. Clean-up list

**Cleaned up on 14 December 2026, at the owner's request.** The Drive test folder is in Drive's trash (Drive deletes it for good after 30 days). The local test folders are in the Mac's Trash, in `servid-drive-test_2026-12-14`. The backup copies in Computers > My Mac went to Drive's trash by themselves. Only this report is left in `tests/02_drive/`. The list below shows what the test made.

**In Drive, inside the shared folder: `SERVIR-Video_Test-Drive_2026-12/`** (deleting this one folder removes all of it)
- `01_Documents/concept-note-placeholder.txt`
- `02_Assets/` with `logos`, `screenshots`, `prototype`, `slides`, `photos`, `brand`
- `02_Assets/screenshots/`: `screen-01.png`, `screen-02.png`, `screen-03.png`, `screen-04.png`, `stray-screen.png`, and three Google Docs `screen-01`, `screen-02`, `screen-03` (my mistake, not on the list you approved)
- `03_Video-References/` (empty)
- `04_Working/`: `servid-state.json`, `intake-log.md`, `brief.md`, a second `brief.md` (shown as `brief (1).md` on the laptop), `idea-summary.md`, `mood-board.md`, `outline.md`, `storyline.md`, `review-log.md`, `scenes/`, `audio/`
- `05_Outputs/v1/`: `servid-test2-hyperframes-mix.mp4`, `changes.md`
- `05_Outputs/v2-link` (a link file)
- `05_Outputs/connector-upload/`: `small.txt`, `servid-test2-hyperframes-mix.mp4`
- `engine-test/a_plain/` with `node_modules/dummy-pkg/` (`index.js`, `package.json`, `added-later.js`) and `.hf-cache/chrome-dummy.txt`
- `engine-test/b_xattr/` (empty in Drive)
- `engine-test/c_symlink/`: `node_modules`, `.hf-cache` (link files)

**In Drive, outside the test folder (made by your existing backup, not by me):**
- Computers > My Mac > SIG > 10_Adhoc Req > 2026_Servid_Servir Video Generator > tests > `02_drive/`, a copy of everything in the local folder below.

**On the laptop:**
- `tests/02_drive/` : `placeholders/` (with the two dummy videos `dummy-5min.mp4`, 68.6 MB, and `dummy-2min20.mp4`, 30 MB), `project/`, `project_desktop-copy/`, `engine-dummy/`, `REPORT.md`
- The test folder in the Drive for desktop folder: `~/Library/CloudStorage/GoogleDrive-<account>/My Drive/Servir/Servid_Servir Video Generator/SERVIR-Video_Test-Drive_2026-12/`. It is the same folder as in Drive, so deleting it on one side deletes it on the other. Two folders exist only on the laptop: `engine-test/b_xattr/node_modules` and `engine-test/b_xattr/.hf-cache`.
- Seven downloaded files in Claude's session folder: `~/.claude/projects/<project>/<session>/tool-results/` (names start with `mcp-3399b9e1`).
- One note in Claude's memory for this project, which says that `~/SIG` syncs to Drive: `~/.claude/projects/<project>/memory/sig-folder-synced-to-drive.md`

**Not part of this test, but you may want to act on it:** the engine test's `node_modules` (and the other `node_modules` folders under `~/SIG`) in Computers > My Mac > SIG.
