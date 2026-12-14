# Servid: first test in Claude Code (HyperFrames render + ElevenLabs audio)

How to use: open this folder in Claude Code, then paste everything below the line as your first message.

---

You are helping me with Servid, the SERVIR Video Generator. Before we build any app, I need to know whether the two engines work on this laptop. Run the two tests below and write me a report. Do not build the Servid app in this session.

## Read first

All of these are in this folder. Read them in this order.

1. `servir-video-workflow-plan.md`: the plan. It is the source of truth. If another file disagrees with it, the plan wins.
2. `servir-video-design-direction.md`: the look of the app, and the note that video frames follow the SERVIR look.
3. `SERVIR video workflow.html`: the same plan for requesters. Read the text of sections "3 Make" and "Next" only.
4. `Servid prototype.html` and `Servid Design System.zip`: background only for this session. Do not unzip, edit or refactor them now.

Ignore the folder `zz trash`.

## What I want to learn

1. Can HyperFrames render a short SERVIR-style video from a local project on this laptop? How long does it take and how does it look?
2. Can ElevenLabs make a voice line, a sound effect and a piece of music from this laptop, and can we put them under the video?
3. What must be installed on a requester's laptop, exactly, with versions?

## Rules

- Work only inside a new folder `tests/01_engines/` in this folder. Do not change, move or delete any existing file.
- Check the current documentation before you run anything: the HyperFrames repository (https://github.com/heygen-com/hyperframes) and the ElevenLabs API or MCP documentation. Do not rely on memory for commands, package names or version numbers.
- Before you install anything outside `tests/01_engines/` (a global package, Homebrew, a system tool), tell me what and why, and wait for my yes.
- Secrets: never ask me to paste an API key in the chat, and never write a key into a file. Read the ElevenLabs key from the environment variable `ELEVENLABS_API_KEY`. If it is not set, stop and tell me how to set it in my terminal.
- Cost: ElevenLabs uses paid credits. Keep to one voice line, one sound effect and one piece of music. Tell me the expected credit use before the first call, and do not repeat a call that succeeded.
- If a step fails twice, stop, write down the exact error and ask me. Do not work around a failure with a different engine.
- Write in plain English: short sentences, active voice.

## Step 0: check the laptop

Report the operating system and the versions of Node.js, npm, FFmpeg, Chrome or Chromium, and git. The plan expects Node.js 22.19 or later and FFmpeg. List what is missing and how you would install it. Wait for my yes before you install.

## Test 1: HyperFrames render

Make one 20-second video, 1920 x 1080, 16:9, 30 frames per second, with no audio.

- Type: platform walkthrough, in the SERVIR look for video frames: deep navy background `#0b1c28`, white text, SERVIR blue `#2380b0` as the accent, headlines in Roboto Condensed bold capitals, other text in Roboto.
- Scene 1 (0 to 6 s): three picture tiles side by side, with the caption "It rains in Accra. For most people, it is a normal wet afternoon."
- Scene 2 (6 to 14 s): the headline "WHERE TO CHECK FIRST" above a mock platform screen that you build in HTML: a simple map panel with three marked areas and a list panel with three rows. Zoom slowly into the map; the areas pulse one at a time.
- Scene 3 (14 to 20 s): the big number "53,000" with the caption "people affected by the June 2015 flood", then a plain closing card with the word "SERVIR" in type. Do not draw a logo.
- Captions are burned in, large enough to read on a laptop.
- The mock screen and the tiles are placeholders. Use no real photos, no logos and no downloaded images.

Render a draft and then a full-quality MP4. Record for each: the command, the render time, the file size, and any warning. Extract three still frames (at about 3 s, 10 s and 17 s) as PNG files so that I can check the look fast.

## Test 2: ElevenLabs audio

Only after Test 1 works.

- Voice: one line, "It rains in Accra. For most people, it is a normal wet afternoon." Calm and warm, slow pace, English. Use a stock voice, not a cloned voice.
- Sound effect: soft rain on a street, about 6 seconds.
- Music: light, hopeful, no vocals, about 15 seconds.

Save the three files in `tests/01_engines/audio/`. Then make a second MP4 from the Test 1 video with the voice and the rain under scene 1 and the music under scenes 2 and 3. Record the real length of the voice line, because in Servid the audio length sets the scene length.

Tell me which way you used to reach ElevenLabs (the API directly, or its MCP server) and why.

## What to give me at the end

A file `tests/01_engines/REPORT.md` with these parts:

1. **Result:** one line per test: worked, worked with problems, or failed.
2. **Laptop:** operating system and every version you used.
3. **Install list:** what a new requester must have, in order, with the exact commands.
4. **Test 1:** commands, render times for draft and full quality, file sizes, problems and how you solved them.
5. **Test 2:** how you connected, the credits used, the length of each audio file, problems.
6. **Files:** the path of each MP4, PNG and audio file.
7. **What this changes in the plan:** each point in `servir-video-workflow-plan.md` that the tests prove wrong or risky. Do not edit the plan; list the changes for me.
8. **AI disclosure:** one sentence that names the synthetic voice, sound effect and music, as the plan requires.

Then stop and wait for me. The next task, after I read the report, is the third test in the plan (the Drive folder and Google Drive for desktop), not the app.
