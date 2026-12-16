# PlayStation 1 — reference specification

Status of evidence: **inferred reconstruction.** No licence-compatible PS1
interface was found (see `research.md`). Every line below is from
documented knowledge of the hardware, not a compared capture. The project's
home is at `apps/web/console-os/playstation/ps1/`. Grade: **C**.

| Area | Documented behaviour | Inferred or verified | In this project |
|---|---|---|---|
| Startup and boot | Power on: black, the Sony Computer Entertainment notice, then the coloured PS logo; no disc reaches the browser menu | inferred | own boot module, start-up only |
| Screen hierarchy | Navy ground with a grid; `PlayStation` wordmark top-left; the `MAIN MENU` column with **CD player** and **Memory card**; a panel beside it | inferred | two-pane: `MAIN MENU` column + CD panel |
| Navigation model | Left/right crosses the menu and the list; up/down walks rows in the panel; crosses/Enter selects, triangle/Esc backs out | inferred | arrows + Enter + Esc, touch, d-pad |
| Focus and selection | One row reversed out (pale bar, dark ink) — no glow, no fade | inferred | `.is-selected`, `aria-current`, reversed row |
| Menus and submenus | CD player (disc list), Memory card (blocks), no third main screen | inferred | CD list; memory card panel with static save rows |
| System settings | The original browser had no general settings screen; date/time was set from the BIOS | inferred | none, deliberately not invented |
| Storage and memory | Memory card of 15 blocks; per-save blocks used | inferred | static sample rows only, labelled as shell |
| Game and media browsing | Disc list with name, genre, year, disc size; audio CD playback for audio discs | inferred | disc list with the console's own game data |
| Sound | Startup sound; menu move/select | inferred | per-console synthesised chime |
| Controller | D-pad and the standard buttons; DualShock and the analogue sticks came later | inferred | arrows, mouse, touch, d-pad, A/B |
| Transitions | Instant screen cuts; the boot fades through black | inferred | CSS cuts, reduced-motion aware |
| Mobile | 4:3 output | inferred | fluid layout, two panes stack under 700px |
| Revisions | SCPH-1001 to 9000: the browser text and music player differ slightly; the DualShock is later hardware | inferred | none modelled |
| Known gaps | No audio CD player, no memory-card writing, no boot logo of the real console | verified as gaps | open |

**What would raise it:** a verified, licence-compatible PS1 OSD reference
(opened demo, code licence clear, assets not required).
