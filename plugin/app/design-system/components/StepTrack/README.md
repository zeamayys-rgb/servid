The header and the line of steps on top of every screen. It looks like a video timeline: four phases, each a row of clips.

- `sv-top`: the wordmark, the product description, the name of the video, then on the right the connection tag and small buttons.
- `sv-track`: an ordered list of phases; each phase has an uppercase name (`sv-track__phase`) and a row of `sv-step` chips.
- A step is plain (not reached), `sv-step--done` (mint) or current (`aria-current="step"`: blue, ink outline, hard shadow).
- A step with an approval carries an `sv-diamond`.
- The track scrolls sideways on a narrow window; chips never wrap or shrink.
