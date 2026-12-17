One screen has one blue button: the next action. Everything else is a plain button or a link.

- `sv-btn sv-btn--primary` (blue, ink outline, hard shadow): the next step. One per screen, last in the action row after Back.
- `sv-btn`: every other action (Back, Edit, Cancel, Close).
- `sv-btn sv-btn--approve` (amber with a diamond): only for an approval by a person. Never for an ordinary confirm.
- `sv-btn sv-btn--sm`: in the header and in dialog heads.
- `sv-link`: a way out of the flow that is not a step (Continue in Claude Code, Back to the folder check).

Labels start with a verb and use sentence case: "Check again", "Open the folder". A disabled primary button always has a visible reason next to it (a switch that is off, a field that is empty).
