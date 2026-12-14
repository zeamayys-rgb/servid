A dialog is for a short side task that must not move the requester off their step: edit the brief, see the full route, see what is saved.

- Use the native `<dialog class="sv-dialog">` with `showModal()`; the preview shows it as a plain box.
- `sv-dialog__head`: the title and a small Close button. `sv-dialog__body`: scrolls. `sv-dialog__foot`: Save first, then Cancel, then a fine note on what saving does.
- It closes with Close, the Esc key and a click outside.
- A dialog never holds a step of the flow and never opens another dialog.
