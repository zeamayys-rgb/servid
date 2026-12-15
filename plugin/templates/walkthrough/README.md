# Walkthrough template

A working HyperFrames project from the Servid engine test (14 December 2026): a 20-second platform walkthrough in the SERVIR look. `index.html` is the root, and `compositions/` has one file per scene and a caption track. Every picture is a placeholder. Servid copies this folder into each new video project as `04_Working/scenes` and rewrites the scenes from the approved storyline.

Keep `index.html` the only HTML file in this folder itself. HyperFrames reads a second page here as a second video, and its check fails. Scenes go in `compositions/`.

## Add sound

Copy the audio files that the video uses into `assets/audio/`. Then put one `<audio>` tag for each file in `index.html`, inside the element with `data-composition-id`, after the last composition. This is how the engine test did it:

```html
<audio id="vo" data-start="0.3" data-track-index="3" data-volume="1.6" src="assets/audio/voice-line.mp3"></audio>
<audio id="rain" data-start="0" data-duration="6" data-track-index="4" data-volume="3.98" data-fade-in="0.3" data-fade-out="0.6" src="assets/audio/rain-sfx.mp3"></audio>
<audio id="music" data-start="6" data-duration="14" data-track-index="5" data-volume="0.35" data-fade-in="0.4" data-fade-out="1.4" src="assets/audio/music.mp3"></audio>
```

Times are in seconds. Give each sound its own `data-track-index`. The volumes fit the files of that test: measure yours and set them again. HyperFrames allows at most `3.98` (+12 dB).

The font in `assets/fonts` is Roboto Condensed under the SIL Open Font License; see `assets/fonts/LICENSE`.
