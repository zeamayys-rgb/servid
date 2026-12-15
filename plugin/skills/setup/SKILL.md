---
name: setup
description: Set up or check this computer for Servid. Checks Node.js and FFmpeg, and installs the HyperFrames video engine once, outside synced folders. Use when the person types /servid:setup, when the Servid check says "Not ready yet", or when a render fails because the engine is missing.
---

# Servid: set up this computer

The helper command is:
```
node "${CLAUDE_PLUGIN_ROOT}/scripts/servid.mjs"
```

## Steps

1. Run the helper with `doctor`. Show the person the lines that say `FIX`, in plain words.
2. **Node.js or FFmpeg is missing or too old.** These are installs on the computer itself; Servid cannot put them in a project. Say what is missing and how to install it (the doctor line gives the command). Offer to run the install. Wait for a yes before you install anything.
3. **The Servid folder is inside a synced folder.** Servid keeps its engine and its videos in `~/Servid` by default. If that place is synced, ask the person for a folder that no sync tool watches, and tell them to set the environment variable `SERVID_HOME` to it. If the person's computer backs up a folder that the helper cannot know about, they can list it in `SERVID_SYNCED`.
4. **The video engine is not installed.** Tell the person what the setup does: it installs HyperFrames in `~/Servid/engine` (about 120 MB) and downloads the browser that HyperFrames renders with (about 210 MB). It needs an internet connection and a few minutes. After their yes, run the helper with `setup`.
5. Run `doctor` again. When it says "Ready.", tell the person, and go back to what they wanted to do.

## What the setup never does

- It does not sign in anywhere and does not read Claude sign-in data.
- It does not install Node.js or FFmpeg without a yes.
- It does not turn on HyperFrames telemetry: the helper runs the engine with telemetry off.

## Optional connections

Servid works without these. Say so when the person asks.
- **Google Drive:** to read the material from a Drive folder. Without it, the person gives a folder on this computer.
- **ElevenLabs:** for an AI voice, sound effects and music. Without it, the person records the voice themselves, or the video has captions only. A video that leaves the organization needs a paid ElevenLabs plan.
