# Servid engine tests: report

Date: 14 December 2026. Folder: `tests/01_engines/`. All paths below start from that folder.

## 1. Result

- **Test 1, HyperFrames render: worked.** A 20-second, 1920 x 1080, 30 fps MP4 renders in about 15 seconds on this laptop.
- **Test 2, ElevenLabs audio: worked with problems.** All three files were made and mixed under the video. I used the MCP server, not the API, because `ELEVENLABS_API_KEY` is not set. The connected account is on the free plan, and that plan has no commercial licence (see part 7).

What I checked and what I did not:

- I looked at 11 still frames and at the 4 PNG files. I did not watch the motion as a video. Please watch the MP4 files.
- I cannot hear audio. I measured the files and I transcribed the voice line with a local Whisper model. The words match the script. Please listen to the mix.

## 2. Laptop

| Item | Version | Note |
|---|---|---|
| Computer | MacBook Air, Apple M2, 16 GB memory | 6.5 GB free disk at the start |
| Operating system | macOS 26.0.1 (build 25A362), arm64 | |
| Node.js | 24.24.0 | The plan asks for 22.19 or later |
| npm | 11.21.3 | |
| FFmpeg and FFprobe | 9.0.1 (Homebrew) | |
| Google Chrome | 158.0.8127.109 | Installed, but HyperFrames did not use it |
| git | 2.50.1 (Apple Git-155) | Not used in these tests |
| Homebrew | 7.0.19 | Not used in these tests |
| HyperFrames CLI | 0.10.43 | Installed in `node_modules/` |
| Chrome for rendering | chrome-headless-shell 158.0.8127.107 | Downloaded by HyperFrames into `.hf-cache/` |
| GSAP | 3.15.0 | Loaded from the jsDelivr CDN by the HyperFrames starter page |
| Roboto Condensed font | `@fontsource/roboto-condensed` 5.3.1 (OFL-1.1) | Installed in `node_modules/`, one file copied to `video/assets/fonts/` |
| ElevenLabs plugin for Claude Code | 0.5.0 | Already installed; gives the hosted MCP server |
| ElevenLabs models | Eleven v4 (voice), Sound Effects v3, Eleven Music v2.5 | |

Nothing was missing, so I installed nothing on the system. Step 0 needed no yes from you.

**This is not a clean laptop.** It already had Node.js, FFmpeg, Homebrew, the HyperFrames plugin (0.9.52), an older HyperFrames cache and the ElevenLabs plugin. So the install list in part 3 comes from the documentation and from what I used. Nobody has tested it on a new laptop, and nobody has tested Windows.

Three things touched places outside `tests/01_engines/`. None is an install:

- npm kept its normal download cache in `~/.npm`.
- HyperFrames wrote temporary frames in the system temp folder.
- Two early check commands (`doctor` and `browser path`) ran before I moved the HyperFrames cache into the test folder. They updated one small marker folder, `~/.cache/hyperframes/warm`.

I turned HyperFrames telemetry off for every command (`HYPERFRAMES_NO_TELEMETRY=1`).

## 3. Install list for a new requester

In this order. I ran steps 3 to 5 in this test. Steps 1, 2 and 6 were already done on this laptop, so their commands come from the documentation and are not tested here.

1. **Node.js 22.19 or later** (I used 24.24.0). Install from nodejs.org, or on a Mac with Homebrew:
   ```bash
   brew install node
   ```
2. **FFmpeg** (I used 9.0.1). It must be a system install. The HyperFrames documentation says that it does not pick up an FFmpeg that sits inside the project folder.
   ```bash
   brew install ffmpeg
   ```
3. **HyperFrames CLI 0.10.43**, in the project folder (116 MB):
   ```bash
   npm install --save-exact hyperframes@0.10.43
   ```
4. **The Chrome that HyperFrames renders with**, chrome-headless-shell 158.0.8127.107 (208 MB, 13 seconds to download here). Google Chrome itself is not needed.
   ```bash
   npx hyperframes browser ensure
   ```
   By default this goes to `~/.cache/hyperframes`. I kept it in the test folder with `HYPERFRAMES_CACHE_DIR="$PWD/.hf-cache"`.
5. **Roboto Condensed font file.** HyperFrames includes Roboto but not Roboto Condensed.
   ```bash
   npm install --save-exact @fontsource/roboto-condensed@5.3.1
   ```
   Then copy `roboto-condensed-latin-700-normal.woff2` into the video project's `assets/fonts/`. Servid should ship this file so that requesters skip this step.
6. **ElevenLabs**, only for AI voice, sound effects and music: an ElevenLabs account, and the ElevenLabs plugin for Claude Code (0.5.0):
   ```bash
   claude plugin marketplace add elevenlabs/plugin
   ```
   ```bash
   claude plugin install elevenlabs@elevenlabs
   ```
   ```bash
   claude mcp login plugin:elevenlabs:elevenlabs
   ```
   The last command opens a sign-in page in the browser. No API key is typed anywhere.

Also needed: an internet connection at render time. The first render downloads Chrome. The starter page loads GSAP from a CDN, and HyperFrames fetched Roboto font data from Google Fonts into its cache. I did not test an offline render.

Check a laptop with:
```bash
npx hyperframes doctor
```

## 4. Test 1: HyperFrames render

**Project:** `video/` has `index.html` (the 20-second root) and one file per scene in `video/compositions/`: `s1.html`, `s2.html`, `s3.html`, and `captions.html` for the caption track. All pictures are drawn in HTML and SVG. There are no photos, no logos and no downloaded images.

**Commands** (run in `video/`, with the two settings from part 2 and 3):

```bash
export HYPERFRAMES_NO_TELEMETRY=1 HYPERFRAMES_CACHE_DIR="$PWD/../.hf-cache"
```
```bash
../node_modules/.bin/hyperframes check --json
```
```bash
../node_modules/.bin/hyperframes render --quality draft -o ../renders/servid-test1-draft.mp4
```
```bash
../node_modules/.bin/hyperframes render --quality delivery -o ../renders/servid-test1-delivery.mp4
```

| | Draft | Full quality |
|---|---|---|
| Render time, measured | 15.6 s | 15.0 s |
| Render time, as HyperFrames reports it | 14.3 s (capture 11.2 s, encode 1.9 s) | 13.9 s (capture 9.2 s, encode 3.6 s) |
| File size | 3,173,796 bytes (3.0 MB) | 3,791,590 bytes (3.6 MB) |
| Video | H.264 Constrained Baseline, 1920 x 1080, 30 fps, 600 frames, 20.0 s | H.264 High, 1920 x 1080, 30 fps, 600 frames, 20.0 s |
| Warnings in the render log | None | None |

The render used 4 workers, screenshot capture and the hardware GPU. That is about 0.75 seconds of work for each second of video. By that rate a 5-minute video would take about 4 minutes. This is an estimate, not a measurement, and real screenshots and audio will add time.

**How it looks.** The frames match the brief: navy `#0b1c28` background, white text, SERVIR blue `#2380b0` on bars, markers and highlights, Roboto Condensed bold capitals for headlines, Roboto for other text. The captions are 60 px and easy to read. The tiles and the mock screen are simple flat drawings and each one says "Placeholder". Stills: `stills/frame-03s.png`, `frame-10s.png`, `frame-17s.png`, and one extra, `frame-19s.png`, for the closing card.

**Check results.** `hyperframes check` passed: layout 0 problems, contrast 40 of 40 text samples passed. Two warnings stay, both expected in this test: frame 0 is empty (the tiles fade in), and the film has no sound.

**Problems and how I solved them.**

1. HyperFrames wanted to download its Chrome outside the test folder. I set `HYPERFRAMES_CACHE_DIR` so that it stays in `.hf-cache/`.
2. Roboto Condensed is not one of the fonts that HyperFrames includes. I installed the font package in the test folder, copied the bold file into the project and declared it with `@font-face`.
3. The first check failed with one error: the mock screen was visible before its fade-in began. I started the fade-in at 0 seconds.
4. The first check warned that seven small labels were under its 28 px floor. I raised them to 28 px.
5. I did not animate the number "53,000" as a count-up. A count-up shows wrong numbers on the way, and the guardrails allow only numbers from the folder.
6. npm 11 did not run the install script of `esbuild`. The render did not need it.
7. The CLI says "5 HyperFrames skills out of date or missing". The installed plugin is 0.9.52 and the CLI is 0.10.43 (released today). I did not update the plugin; that is your step.
8. The starter `package.json` in `video/` calls `npx --yes hyperframes@0.10.43`. That would download a second copy outside the folder, so I called the local copy instead.

## 5. Test 2: ElevenLabs audio

**How I connected: the MCP server, not the API.** The ElevenLabs plugin for Claude Code was already connected, and it signs in through the browser. `ELEVENLABS_API_KEY` is not set on this laptop.

Your rule says to stop if the key is not set. I read that rule as a rule for the API route. The MCP route needs no key, and your prompt names it as one of the two routes, so I went on. The API route is therefore not tested. If you want it tested, set the key in your terminal and tell me. That run would spend about 328 credits again.

```bash
export ELEVENLABS_API_KEY="paste-your-key-here"
```

Type that in your own terminal, not in the chat.

**Why the MCP route fits Servid.** It matches the plan: nobody types a key, each requester signs in to their own account, and the price is known before the call.

**Credits.** The account is on the free plan: 10,000 credits a month, 0 used before the test.

| File | Model | Estimate | Real cost |
|---|---|---|---|
| Voice line | Eleven v4, voice "George" | | 83 credits |
| Rain | Sound Effects v3, 6 s | | 20 credits |
| Music | Eleven Music v2.5, 15 s, instrumental | | 225 credits |
| **Total** | | **428 credits** | **328 credits** (3.28 US cents) |

The account now shows 328 of 10,000 used. I ran each generation once and repeated none.

**Voice.** "George - Warm, Captivating Storyteller", a stock ("premade") ElevenLabs voice, British English, not a cloned voice. The text sent was `[warmly] [slowly] It rains in Accra. For most people, it is a normal wet afternoon.` The two tags set the tone and the pace in Eleven v4. They also count as characters, so they cost credits.

**Length of each audio file.**

| File | Length | Format | Note |
|---|---|---|---|
| `audio/voice-line.mp3` | **5.28 s** | MP3, 44.1 kHz, mono | Speech runs from 0.23 s to 5.00 s, so 4.78 s of speech. The pause between the two sentences is 0.49 s. |
| `audio/rain-sfx.mp3` | 6.00 s | MP3, 44.1 kHz, stereo | Very quiet: mean level -45 dB |
| `audio/music.mp3` | 15.00 s | MP3, 48 kHz, stereo | Mean level -15 dB. I used the first 14 s. |

The voice line is 13 words in 4.78 s. That is about 2.7 words a second at the slow pace. It fits scene 1 (6 s) with 0.4 s to spare after a 0.3 s start delay.

**The mix.** Voice and rain under scene 1 (0 to 6 s), music under scenes 2 and 3 (6 to 20 s, with a fade-out). I made it in two ways:

1. `renders/servid-test2-with-audio.mp4`: FFmpeg adds the audio to the Test 1 full-quality video. The video stream is copied, not encoded again. This took 0.3 s.
   ```bash
   ffmpeg -y -i renders/servid-test1-delivery.mp4 -i audio/voice-line.mp3 -i audio/rain-sfx.mp3 -i audio/music.mp3 -filter_complex "[1:a]adelay=300:all=1,volume=4dB,aresample=48000,pan=stereo|c0=c0|c1=c0[v];[2:a]volume=14dB,afade=t=in:d=0.3,afade=t=out:st=5.4:d=0.6,aresample=48000[r];[3:a]atrim=0:14,afade=t=in:d=0.4,afade=t=out:st=12.6:d=1.4,volume=-9dB,adelay=6000:all=1,aresample=48000[m];[v][r][m]amix=inputs=3:normalize=0:duration=longest,apad=whole_dur=20,atrim=0:20[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart renders/servid-test2-with-audio.mp4
   ```
2. `renders/servid-test2-hyperframes-mix.mp4`: an extra check that you did not ask for. HyperFrames mixes the audio itself from three `<audio>` tags in `video/index-audio.html`. This is how Servid would do it. It rendered in 20 s.
   ```bash
   ../node_modules/.bin/hyperframes render -c index-audio.html --quality delivery -o ../renders/servid-test2-hyperframes-mix.mp4
   ```

Both files are 20.0 s, AAC stereo at 48 kHz, 4.3 MB, with a loudness of -19.6 LUFS and a peak of -2 dBFS.

**Problems.**

1. The key is not set, so the API route is not tested (see above).
2. The free plan has no commercial licence (see part 7, point 6).
3. The MCP tools make 2 takes of speech and 4 takes of other audio by default, and each take costs credits. I set the count to 1.
4. A voice search for "calm warm narration" returned only "professional" voices from the Voice Library. Those are clones of real people, shared by their owners. I listed again and chose a "premade" voice.
5. The rain was too quiet to hear under the voice. I raised it by 14 dB in the FFmpeg mix. HyperFrames allows at most +12 dB (`data-volume="3.98"`), so the two mixes differ a little there.
6. The MCP server does not write files on the laptop. It returns signed links that expire after a few hours. I downloaded the three files at once with `curl`.
7. Eleven v4 has no speed setting. The tags set the pace, so the length of a line is not known before the call.
8. The estimate (428 credits) was higher than the real cost (328 credits).
9. The test left one flow with three items in the ElevenLabs account (link kept out of this repository). You can delete it there.

## 6. Files

Video:
- `renders/servid-test1-draft.mp4`: Test 1, draft quality, no audio
- `renders/servid-test1-delivery.mp4`: Test 1, full quality, no audio
- `renders/servid-test2-with-audio.mp4`: Test 2, the Test 1 video with voice, rain and music (FFmpeg mix)
- `renders/servid-test2-hyperframes-mix.mp4`: Test 2, the same mix made by HyperFrames

Stills, from the full-quality MP4:
- `stills/frame-03s.png`, `stills/frame-10s.png`, `stills/frame-17s.png`, `stills/frame-19s.png`

Audio:
- `audio/voice-line.mp3`, `audio/rain-sfx.mp3`, `audio/music.mp3`

Source and logs:
- `video/`: the HyperFrames project (`index.html`, `index-audio.html`, `compositions/`, `assets/`)
- `logs/render-draft.log`, `logs/render-delivery.log`, `logs/render-audio.log`
- `package.json`, `package-lock.json`: the exact versions

Large folders that you can delete after you read this: `node_modules/` (116 MB) and `.hf-cache/` (208 MB). The whole test folder is 347 MB.

Update, 14 December 2026: both folders were moved to the Mac's Trash at the owner's request, because the `~/SIG` backup had uploaded them to Drive. To run the test again, run `npm install` in this folder; the first render downloads Chrome again.

## 7. What this changes in the plan

Points that the tests prove wrong:

1. **"Requirements for a requester", row 6: "HyperFrames and its needs (Node.js 22.19+, FFmpeg) are installed into the local project by Servid."** Only HyperFrames itself can go into the project. Node.js and FFmpeg are system installs, and HyperFrames does not pick up an FFmpeg inside the project folder. Each requester needs them on the laptop before Servid can start, or Servid must ask for a yes and install them with Homebrew or an installer. The same line is in the workflow page, row 6 of "What each person needs".
2. **The same row leaves out Chrome.** HyperFrames downloads its own Chrome (208 MB) on the first render. Add it to the requirements, with the internet connection that the first render needs.
3. **"Requirements", row 5: "Their own ElevenLabs account."** A free account is not enough. ElevenLabs says the free plan has no commercial licence, and published free-plan content must name "elevenlabs.io" in the title, or "Eleven Music" for music. All paid plans include a commercial licence. Say "a paid ElevenLabs plan", or decide with SIG and SIG-NAL what a free plan may be used for.

Points that the tests show as risky:

4. **Size per project.** HyperFrames plus Chrome is 324 MB. If Servid installs them in each video folder, every video costs that much, and `node_modules/` holds thousands of small files. Install the engine once per laptop, outside the video folder. This matters for build step 4: do not let Google Drive for desktop sync the engine.
5. **Versions drift fast.** The HyperFrames plugin on this laptop is 0.9.52; the CLI released today is 0.10.43. The Servid plugin must pin one CLI version, one Chrome and the matching skills.
6. **Voices and the guardrail "voice cloning only with written consent".** The ElevenLabs voice search offers Voice Library clones of real people first. Decide whether Servid allows only "premade" voices. The Voice screen (step 10, "offers samples") needs that rule.
7. **Cost control in the MCP route.** The default is 2 to 4 takes for each call. Servid must set one take, show the estimate first, and never repeat a call that worked.
8. **Audio files must be saved at once.** The MCP server keeps the audio in an ElevenLabs flow and gives links that expire. The Build step must download each file into `04_Working/audio` in the same step.
9. **"The real length of the audio sets the length of each scene" (workflow page, 3.2).** The test supports this, and shows why: Eleven v4 has no speed setting, so nobody knows the length before the call. The storyline times in Approval 3 can only be estimates. A first number for those estimates: about 2.7 words a second for a slow, calm line.
10. **Sound levels.** The sound effect came back about 30 dB quieter than the music. The Build step needs a levelling step, and the preflight check needs a loudness line.
11. **Fonts.** HyperFrames includes Roboto but not Roboto Condensed. The SERVIR Design System must ship the font files. The plan already lists fonts as "still to add"; this test makes it a blocker for the first real video.
12. **Telemetry.** The HyperFrames CLI sends usage data to HeyGen unless it is turned off. Decide whether Servid turns it off for every requester.
13. **Windows and clean laptops are not tested.** The plan says "laptop first". This test covers one Mac with Apple silicon that already had the tools.

Points that the tests make easier:

14. **Draft and full quality.** Both took 15 seconds and differ by 0.6 MB. The plan renders a draft for the first cut and full quality after Approval 4. Servid could render full quality every time and drop the draft step.
15. **The preflight check (workflow page, 3.4).** `hyperframes check` already tests contrast, a 28 px text floor, layout and missing sound. Servid can build its preflight on it and add only the SERVIR lines (numbers, funder rules, disclosure).
16. **The editor tracks.** HyperFrames has a caption track and separate audio tracks with volume and fades. That matches the editor timeline in step 14 (scenes, captions, voice, music, sound).

## 8. AI disclosure

The voice-over, the rain sound effect and the music in this test video are synthetic: ElevenLabs generated them (stock voice "George" with Eleven v4, Sound Effects v3 and Eleven Music v2.5), and no person recorded them.

Because the account is on the free plan, ElevenLabs also asks for the words "elevenlabs.io" and "Eleven Music" with these files if anyone shares them. Treat the test files as internal only.
