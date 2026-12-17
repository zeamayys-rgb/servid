A choice that needs a picture: a video style, a mood direction, a voice.

- `sv-options` is a grid of three `sv-option sv-card` buttons with `aria-pressed`.
- Each has a 16:9 picture (`sv-option__picture`, or an `sv-frame`), a kicker, a name and one line of text.
- The selected card gets the ink outline and the hard shadow; its kicker adds " · selected", so the state does not rest on the outline alone.
- `sv-option--wide` is a shorter row across all columns for the way out ("Use my own").
