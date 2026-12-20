# Nintendo Wii — overview

- Console id: `wii`. Current project module: `apps/web/console-os/nintendo/wii/`
  (head `18ad7ab`, not modified here).
- Evidence status: **partial reference.** The channel grid was seen
  rendered in an unlicensed recreation demo (`zuvv/WiiMenu`, S09/S10,
  **no licence**) in phase 2; the screen vocabulary comes from the
  project's earlier Wii note (S24). No original Nintendo manual, footage
  or hardware was read for this mission.

## What is VERIFIED

- `zuvv/WiiMenu` exists, is public, has **no licence** (`license: null`),
  is React + TypeScript + Vite, last push 2026-12-16, and its demo
  (https://zuvv.github.io/WiiMenu/) rendered in a browser in phase 2:
  a glossy channel grid with Photo, Forecast, News and Wii Shop channels
  as buttons, a clock reading "Wed 12/16" and a scrolling news ticker
  (S09, S10, S24). VERIFIED only for what rendered.
- `Tomoeko/Wii_Menu_HTML` is CC0 for its authored source but its README
  states Nintendo software, artwork, fonts, WADs and NAND data are not
  included, and it cannot render without a System Menu WAD the user must
  supply (S11). `andrewplus/Wii.JS` is GPL-3.0 and desktop-only per its
  README (S18). `MauroProto/wii-tv` is licence "Other" and its optional
  pack uses original faces, icons and sounds not covered (S19).

## What is INFERRED

- Health and safety notice first, then the Channel menu with a hand
  pointer (S24).
- A grid of rounded channel tiles on a pale, faintly checkered ground;
  top bar: "Wii" left, clock and date, Mii right; two round corner
  buttons: Wii Options and Message Board (S24).
- The pointer selects channels; the d-pad moves the focused tile; A or
  Enter opens; the hand pointer rests on the focused tile and the tile
  takes a bright frame (S24).
- Channels: Disc Channel, Mii Channel, Photo Channel, Wii Shop Channel,
  game channels, Message Board, Wii Options (S24).
- Wii Options → Wii Settings (display, sound, storage); Data Management
  under Wii Settings (S24).
- The Wii Shop Channel closed in 2019; nothing may imply an online
  service still works (S24).

## What is UNKNOWN

- The Mii Channel, Photo Channel, Message Board, Wii Settings and Data
  Management screens: contents, navigation and behaviour.
- Pointer behaviour details (how the pointer is moved with the pad,
  whether it can leave the screen), and the hand pointer's motion.
- Tile zoom on open, transitions, durations and easings.
- Whether the startup can be skipped and how.
- Sound content (chime, pointer, selection); no recording is held.
- The Mii shown top right: how it is modelled (UNKNOWN; not invented).

## Screens identified

`wii.health`, `wii.menu`, `wii.disc`, `wii.mii`, `wii.photo`, `wii.shop`,
`wii.board`, `wii.options`, `wii.settings`, `wii.data`, `wii.game` (11).
