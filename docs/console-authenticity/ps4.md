# PlayStation 4 — reference specification

Status of evidence: `d4v1-sudo/Ps4-UI` (MIT **code only**; demo verified in
phase 1) documents the boot gate, the header (clock, user, trophies), the
horizontal tile row and gamepad navigation. Its SST font, artwork and
recorded sounds are **not covered** by its licence and are not used.
Files: `apps/web/console-os/playstation/ps4/`. Grade: **C**.

| Area | Documented behaviour | Evidence | In this project |
|---|---|---|---|
| Startup and boot | The PS profile gate ("Press the PS button"); the home appears behind it | reference (demo) | own boot module; no gate |
| Screen hierarchy | Profile avatar and name top-left, clock and power top-right; one horizontal row of same-size tiles centred on the selected one; the selected game's title, meta and Play/Details strip below | reference | same three bands |
| Navigation model | Left/right moves the row, the selected tile centred; down enters the detail/action area; cross opens | reference for the row | arrows, Enter, Esc, d-pad, A/B |
| Focus and selection | Selected tile raised and ringed; title of the selection shown in the strip | reference | `.is-selected` raised 10px |
| Menus and submenus | What's New, Library, Notifications, Settings, Store, Profile | documented by the hardware; not in the reference demo | only Store and game details today — the rest are open |
| System settings | Quick Menu and Settings open over the home | documented, not referenced | not built |
| Storage and memory | Settings → Storage; save data per game | documented, not referenced | not built |
| Game and media browsing | The tile row is the library's recent row; Library lists everything | documented | tile row from the catalog source; no Library screen |
| Sound | Synthesised chime; menu effects | our own synthesis | `console-boot/sound.js` (`ps4` notes) |
| Controller | D-pad, cross/circle; the PS button opens the Quick Menu | documented | arrows, pad A/B |
| Transitions | The row scrolls smoothly, the selected tile lifts | reference motion described | CSS transform, reduced-motion aware |
| Mobile | 16:9 | documented | fluid at 1280×800, 1920×1080 and phone widths |
| Revisions | Launch UI (2013) vs later updates (2015+) | documented | none modelled |
| Known gaps | No What's New, Library, Notifications, Settings, Profile, Quick Menu | verified as gaps | open |

**What would raise it:** a licence-compatible reference for the later
panels, and captures we may store.
