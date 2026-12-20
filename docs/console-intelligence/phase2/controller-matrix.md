# Controller and keyboard matrix (Phase 2)

Read from the recreation sources where a file was read. "VERIFIED (kit)"
means the code does this; whether the console's own pad did it is stated
separately.

## PS2 — from ps2ui `src/system/keys.ts`, `region.ts` (VERIFIED, kit)

| Input | Keyboard (kit) | Pad meaning (kit) | Action |
|---|---|---|---|
| Up / Down | ArrowUp / ArrowDown | D-pad up/down | Arm on the main menu: **clamped**; System Configuration: moves options, **wraps**; Browser save grid: ±6 rows; opened save: toggles Copy/Delete; confirm dialog: toggles Yes/No |
| Left / Right | ArrowLeft / ArrowRight | D-pad left/right | Card picker: slot ∓/± (clamped); save grid: ±1 (clamped); System Configuration editing: choice ∓/± (clamped); dialog: Yes/No toggle |
| Confirm | Enter, Space | ✕ (`cross`) on NTSC/`ntsc-j` unless swapped | Opens the selected row, confirms a command, keeps a setting, answers a dialog |
| Back | Escape, Backspace | ○ (`circle`), swapped on `ntsc-j` | Leaves a screen, cancels editing, cancels a dialog, leaves the Browser to the menu |
| Triangle | T | △ | Main menu: opens Version Information |
| Square | D | □ | Mapped in `keys.ts`; **no handler found** in the read blocks (DESIGN notes the console uses □ to focus the clock) |
| Modifier keys | any Alt/Ctrl/Meta | — | Press is ignored |
| Enter/Space on a focused control | — | — | Activates the control instead of "confirm" (guarded in `osdKey`) |

`regionButtons()` returns `{confirm:'cross', back:'circle'}` for every
region except `ntsc-j`, which returns `{confirm:'circle', back:'cross'}`
— VERIFIED (kit). Recorded as a region difference, not as a measured
Sony fact.

## PS4 — from Ps4-UI `assets/js/script.js` (VERIFIED, kit)

| Input | Keyboard (kit) | Gamepad (kit, polled every 130 ms) | Action |
|---|---|---|---|
| Up | ArrowUp, KeyW | button 12, `axes[1] === 1` | Jump to the previous row of equal `offsetTop`; wraps 0 → last |
| Down | ArrowDown, KeyS | button 13, `axes[1] === -1` | Jump to the next row; wraps last → 0 |
| Left | ArrowLeft, KeyA | button 14, `axes[0] === -1` | Previous focusable; wraps |
| Right | ArrowRight, KeyD | button 15, `axes[0] === 1` | Next focusable; wraps |
| Confirm / click | Enter, Space | button 0 | Click the focused item; also unlocks the gate |
| First / last | ShiftLeft, ShiftRight | button 4 / 8 | Jump to the first / last focusable |
| Jump last | — | button 5 | Jump to the last focusable |
| Unlock | (15 s timer, or Enter/Space) | button 16 | Opens the gate (PS button) |
| Rumble hint | — | buttons 8/9 → `vibrationActuator.playEffect('dual-rumble')` | Haptic buzz |
| Also mapped (keyboard test) | — | — | The keyboard test earlier mapped the same actions to different keys; see the kit |

Kit artefacts: `current` is used in the handlers while its own variable is
`index` (the kit maintains two counters); the 15 s unlock timer runs on
load and the kit also logs a 15-second countdown. These are recorded as
kit behaviour, not console behaviour.

## Wii — from WiiMenu `src/wii/` (VERIFIED, kit)

| Input | Where read | Action |
|---|---|---|
| Pointer hover | WiiMenu.tsx, cursor.ts | Sets cursor mode open on the news globe; otherwise point |
| Pointer down (first, anywhere) | WiiMenu.tsx | Plays the boot jingle unless the first target is a navigation control |
| Pointer click on a channel tile | ChannelGrid/WiiMenu.tsx | Opens the channel: overlay zooms from the tile's rectangle |
| Overlay back button | WiiMenu.tsx | Returns to the menu and plays `back` |
| d-pad / Enter / Esc | — | **No handler found** in the read files |
| Keyboard | — | **No handler found** in the read files |
| Gamepad | — | **No handler found** in the read files |

So the Wii recreation's controller model in the files read is
pointer-only; the Phase 1 inference that a Wii remote pointer is the
selection model is consistent with it, and d-pad navigation in this
recreation is UNKNOWN.

## PS3

| Input | Evidence |
|---|---|
| ✕ confirm, ○ cancel, △ options, PS button shows the XMB, direction keys select | INFERRED — Phase 1 record from an AI-written summary (LOW); no source read |
| Shoulder buttons / search keys | UNKNOWN |

## Xbox 360

| Input | Evidence |
|---|---|
| D-pad turns blades (left/right) and walks rows (up/down), A opens | INFERRED — Phase 1 record |
| B back, Y dashboard switch, Guide button | UNKNOWN / Phase 1 APPROXIMATION |
| No source read in Phase 2 | — |

## PS1

| Input | Evidence |
|---|---|
| UNKNOWN — nothing read (Phase 1 inferred the family convention only) | — |

## Project implementation comparison (APPROXIMATION, S25)

The project's own modules (head `18ad7ab`) use their own keyboard maps
and a synthetic gamepad button 13 for PS2 d-pad down (Phase 1 test
record). They are this project's APPROXIMATION and were not changed here.
