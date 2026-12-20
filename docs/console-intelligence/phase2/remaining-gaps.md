# Remaining gaps after Phase 2

Only gaps that still stand after the source reads. Closed gaps are named
at the bottom.

## Closed in Phase 2

- **ps2ui licence** — closed: MIT (see `ps2ui-licence.md`).
- **PS2 navigation rules and timings (kit-level)** — closed: read from
  the kit's source (`capability-matrix.md`, `verified-transitions.md`).
- **PS2 save-slot dealings (kit-level)** — closed: Copy/Delete, Yes/No
  with default No, capacity check, busy/done messages.
- **PS2 region button swap** — closed at kit level: `ntsc-j` swaps ✕/○.
- **PS4 keys and gamepad indices** — closed at kit level.
- **Wii pointer/cursor/sound-role model in the reconstruction** —
  closed at kit level.
- **Whether the MIT PS3 candidate is an XMB interface** — closed: it is a
  wave renderer only.

## Still open — PS2

| Gap | Label | What would close it |
|---|---|---|
| The captures ps2ui's author used are not in the repo or read here | INFERRED | Original console captures/records, or a direct Sony manual page |
| Boot timing on the console (kit plays 4.8 s; author's notes say ~7 s blue space) | INFERRED | A measured capture |
| Sound: ps2ui has no audio; original PS2 audio content | UNKNOWN | A licensed recording or a documented source |
| □ (square) action in the browser: key is mapped, no handler read | UNKNOWN | Read DESIGN/notes or a capture |
| What an opened save shows on entry (author says not seen in footage) | UNKNOWN | Original capture |
| Pre-open state of a memory card with no saves / other card states | UNKNOWN | A capture |
| Exact PS2 icon.sys title line splitting rules beyond the kit's two-line title | VERIFIED (kit) / UNKNOWN (console) | Original icon.sys documentation |
| Region PAL 50 Hz behaviour, disc list on the real browser | UNKNOWN | A capture or manual |
| Whether the real console's main menu is two words or an icon row (Phase 1 assumed icons; ps2ui has two words plus an orbit) | UNKNOWN — treat as conflicting | Direct evidence |

## Still open — PS3

| Gap | Label | What would close it |
|---|---|---|
| XMB layout, item order, navigation, cursor, transitions | INFERRED / UNKNOWN | An official manual page or footage |
| Button roles (Cross/Circle/Triangle/PS) | INFERRED (AI summary, LOW) | Direct manual page or footage |
| XMB wave colour values from Sony (not a recreation) | UNKNOWN | Sony documentation; psdevwiki cited by the recreation is a lead |
| No licensed XMB interface candidate remains | UNKNOWN | A new licensed source |
| Revisions, media categories, item counts | UNKNOWN | Firmware-specific sources |

## Still open — PS4

| Gap | Label | What would close it |
|---|---|---|
| Real home composition, tile size, details strip | INFERRED | Original footage |
| Everything outside the tile row (What's New, Library, etc.) | UNKNOWN | Original footage or manual |
| Sound content (recreation mp3s not licensed) | UNKNOWN | A licensed recording |
| Row scrolling wrap at the console | UNKNOWN | A capture |

## Still open — Xbox 360

| Gap | Label | What would close it |
|---|---|---|
| All source-level behaviour | UNKNOWN | A licensed source or source read of an unlicensed one (read-only) |
| Blades animation, Guide, memory | UNKNOWN | Original footage |
| NXE / Metro layouts | UNKNOWN | A source |

## Still open — Wii

| Gap | Label | What would close it |
|---|---|---|
| Real Wii Menu proportions (the recreation uses a fixed 1280×720 stage) | VERIFIED (kit) / UNKNOWN (console) | A capture |
| d-pad / keyboard / gamepad navigation on the console | UNKNOWN | Original footage or manual |
| Mii Channel, Message Board, Options, Settings, Data Management | UNKNOWN | Original footage |
| Wii Shop, closed since 2019 | UNKNOWN (closure recorded) | A capture of the closed state |
| Boot jingle timing relative to the first interaction on the console | UNKNOWN | A capture |
| The WAV files' origin in zuvv/WiiMenu | UNVERIFIED | Nothing (unlicensed; do not use) |

## Still open — PS1

- No source read. Every screen, key, transition and sound stays UNKNOWN;
  the Phase 1 skeleton is an inferred reconstruction only.

## Still open — all consoles

- **Original material**: no Sony / Microsoft / Nintendo manual page,
  footage or hardware capture was read in Phase 2.
- **Running anything**: nothing was cloned, built or run (no shell here).
- **Timings**: every console-side timing is INFERRED (ps2ui's captured
  numbers are the only ones with a stated origin, and that origin was
  not checked).
- **Sounds**: no licensed original recording is available to this project.
