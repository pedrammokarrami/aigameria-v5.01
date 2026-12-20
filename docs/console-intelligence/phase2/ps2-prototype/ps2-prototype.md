# PS2 navigation and interaction prototype (documentation + data only)

This is the full PS2 path written as documentation and data; there is
**no running UI** here and no code was changed. `ps2.js` (head `18ad7ab`)
is untouched.

Source: `t1mdurden/ps2ui` (MIT, resolved). Every behaviour below was
read in that kit's source on 2026-12-16 (`keys.ts`, `region.ts`,
`Dashboard.tsx`, `MainMenu.tsx`, `MemoryCardBrowser.tsx`,
`SystemConfiguration.tsx`, `VersionInformation.tsx`, `motion.ts`) and
`DESIGN.md` / `sys-software-findings.md`. Its author says the kit was
built from console captures; the captures were not read here, so read
"VERIFIED (kit)" as *this is what the kit does*, "INFERRED" as *the
author's claim about the console*.

## 1. States

| State id | Name | Entered from |
|---|---|---|
| `boot` | Boot screen (towers, wordmark) | power on / `on` true |
| `menu` | Main menu (two words: Browser, System Configuration) | boot skip or boot end |
| `browser.cards` | Browser — card picker (Memory Card slot 1 / slot 2) | menu → Browser |
| `browser.saves` | Browser — save grid (6 columns) | Enter on the card picker |
| `browser.save` | Browser — opened save with commands Copy / Delete | Enter on a save |
| `browser.confirm` | Yes/No dialog (delete / copy / overwrite) | Enter on an enabled command |
| `browser.busy` | "Copying… Do not remove memory card devices." | Yes on the dialog |
| `browser.done` | "Copy completed." / "Delete completed." | busy timer |
| `config` | System Configuration (one option at a time) | menu → System Configuration |
| `config.edit` | Choosing a value for one option | Enter on an option that has values |
| `version` | Version Information | T (△) on the menu |

The exit kind is stored beside the state (`black`, `scatter`,
`contract`, `swap`) so the transition plays while the old screen is
still up.

## 2. The path (navigation)

1. **Boot → menu.** Any click, Enter or Space (the `role="button"`
   labelled "Skip the boot sequence") or the boot ending by itself
   (`onComplete`) puts the kit in `menu`. A **click** anywhere skips too.
   No black is played after a skip; after the natural end the boot is
   already black.
2. **Menu.** Browser and System Configuration; the cursor starts on
   Browser. ↑↓ move and **clamp** (no wrap). Hover (`onMouseEnter`) moves
   the cursor; a click moves and confirms. Enter confirms the row.
   T (△) opens Version Information.
3. **Menu → Browser** plays `scatter` (ring pulls in, lights scatter,
   1100 ms) and lands on `browser.cards`.
4. **Menu → System Configuration** plays `contract` (ring shrinks to
   the hub, twelve rods burst out, 400 ms) and lands on `config`.
5. **Menu → Version Information** plays `swap` (no black; the ring
   stays, the words change, 230 ms). Back plays `swap` again.
6. **Config → menu** plays the default `black` exit (750 ms).
7. **Browser → menu** plays the default `black` exit (750 ms).
8. **Between Browser views**: a black veil (250 ms out, 150 ms held),
   then the new view (`goView`); input is ignored while the veil runs.

## 3. Focus and selection rules

| State | Up / Down | Left / Right | Enter | Back |
|---|---|---|---|---|
| `menu` | ±1, clamped | — | confirm row | — |
| `browser.cards` | — | slot 1/2, clamped | to saves (cursor 0) | leave to menu |
| `browser.saves` | ±6 (6 columns), clamped | ±1, clamped | open the save under the cursor | to cards |
| `browser.save` | toggle the two commands | — | run the selected command | back to saves |
| `browser.confirm` | — | toggle Yes / No (default **No**) | answer | cancel to `browser.save` |
| `browser.busy` / `done` | ignored | ignored | ignored | ignored |
| `config` | ±1, **wraps** | — | open editing (if the option has values) | leave to menu |
| `config.edit` | — | choice ±1, clamped | keep the value | cancel, keep the old value |
| `version` | — (rows read-only) | — | — | back with `swap` |

Command focus on an opened save: when the save can be copied, focus
starts on Copy (0); otherwise on Delete (1). `canCopy` is true when the
save exists and the other card's free space plus any same-id save on that
card is at least this save's size.

Copy target is always the other slot. If the target holds a save with the
same id, `confirm-overwrite` runs first.

After a delete completes, the cursor is clamped to the new last save
(`Math.min(cursor, n - 1)`).

## 4. Keyboard and controller

| Input | Event |
|---|---|
| ArrowUp / ArrowDown | `up` / `down` |
| ArrowLeft / ArrowRight | `left` / `right` |
| Enter, Space | `confirm` (Space is also "click anywhere" for the boot skip) |
| Escape, Backspace | `back` |
| T | `triangle` → menu opens Version Information |
| D | `square` → mapped, no handler in the read blocks (console: □ focuses the clock per DESIGN.md) |

- Alt, Ctrl or Meta held: the key is ignored.
- Enter or Space on a focused `button, a, input, select, textarea`: the
  control is activated, not "confirm".
- **No gamepad code appears in the read files** — the pad's own
  D-pad/✕/○/△/□ is a copy of the keyboard events in the kit's model
  (type `OsdKey`). A future integration must add the pad itself.

## 5. Regions

| Region | Confirm / Back | Date | Time |
|---|---|---|---|
| `ntsc`, `pal` (default) | ✕ confirm, ○ back | `2026/10/09` | 24 h `15:26:23` |
| `ntsc-j` | ○ confirm, ✕ back | `2026/10/09` | 24 h |
| `pal` | ✕ confirm, ○ back | `09/10/2026` | 24 h |

Hint glyphs are outline ✕ ○ △ □ in `#8197ec`, `#e8505e`, `#3fc48e`,
`#ef8ad9`.

## 6. Timings read (kit) and the console's (author's claim)

| Moment | Kit (VERIFIED) | Console (INFERRED, DESIGN.md) |
|---|---|---|
| default exit (black) | 750 ms | ~0.75 s fade to black, 0.5–1 s black, ~0.75 s up |
| scatter | 1100 ms | 800 ms scatter + 300 ms black |
| contract | 400 ms | 130 frames of entrance (80/40/10) |
| swap | 230 ms | words out 220 ms, in 260 ms |
| Browser veil | 250 ms out + 150 ms hold (400 ms in per DESIGN) | ~0.5 s black, ~0.75 s fade in |
| busy | 1300 ms | not seen in footage |
| done | 1300 ms | not seen in footage |
| boot | 4.8 s (kit) | ~7 s blue space, ~10–12 s to game |
| cursor comet | 600 ms translate + squeeze | ring squeezes into a comet |
| option text flip | 267 ms | 16 frames |
| cubes tumble | 31–40 s per turn | ~36 s per turn |
| rod glint | 3.2 s (kit-only) | — |
| hint glyph flare | 260 ms (kit-only) | — |

Reduced motion (`prefers-reduced-motion` or `PS2Provider reducedMotion`)
skips every exit and veil.

## 7. Audio

The read files contain **no audio code**; the kit is silent. The
project's own synthesised PS2 chime (`console-boot/sound.js`) is an
APPROXIMATION. The original console's sounds are UNKNOWN here; the
`sys-software-findings.md` brief (in the same repo) mentions a boot
jingle using perfect fourths, a whoosh, wave/rumble ambience in System
Configuration and OSDSYS sound assets — recorded as INFERRED, and its
cited sources were not opened.

## 8. What the prototype data gives a future integration

`ps2-prototype.json` holds the states, the transitions (with
`duration_ms`), the key bindings, the focus rules, the region table and
the evidence label on each entry. `ps2-fixtures.json` holds input
sequences with the state and cursor expected after each step, derived
from the code read above. A future runtime can be tested against those
fixtures without reading any external source.

## 9. Open questions in this prototype

- Whether the original main menu is the two words plus an orbit (the kit)
  or an icon row (the project's Phase 1 record) — **conflicting**, UNKNOWN.
- Whether the console's save screen uses a 6-column grid (the kit's
  `COLS = 6`) — the kit's author's captures, INFERRED.
- □'s console function (the kit maps the key but does not handle it).
- Every sound and the boot's exact duration.
