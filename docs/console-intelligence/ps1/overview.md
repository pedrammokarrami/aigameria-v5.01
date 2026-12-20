# PlayStation 1 — overview

- Console id: `ps1`. Current project module: `apps/web/console-os/playstation/ps1/`.
- Evidence status of this whole folder: **inferred reconstruction**. No
  licensed PS1 interface was found in the sources read for this project, and
  no original PS1 manual page, footage or hardware was opened for this
  mission. Every line is INFERRED unless it says UNKNOWN.
- Sources used: S17 (`noxelisdev/PS1_Startup_Remake`, no licence, startup
  only), S01/S02 (the PS2 kit, cited only for the general convention of
  the PlayStation family and never as PS1 evidence), S24 (the project's
  earlier PS1 reference note).

## What is known with reasonable confidence (INFERRED)

- Power on: black screen → the maker's notice → the coloured PS logo.
  With no disc the unit reaches the browser screen; with a disc it starts
  the disc (this boot-to-menu vs boot-to-disc split is the one behaviour
  the project's earlier note already recorded as inferred).
- Home: a `PlayStation` wordmark and a single vertical **MAIN MENU**
  column with two rows, **CD player** and **Memory card**, beside a panel
  that shows the selected row's content.
- Navigation: up/down walks rows; left/right crosses between the menu
  column and the panel; Cross/Enter selects; Triangle/Back leaves.
- Focus and selection: one reversed-out row (pale bar, dark ink) — no glow.
- Screens: CD player (disc list), audio CD playback, memory card
  (blocks). No general settings screen: the browser of this generation did
  not have one; date/time was set from the BIOS.
- Storage vocabulary: memory cards counted in blocks.

## What is not known

- Every transition duration, easing and motion — UNKNOWN.
- Which button the boot notice can be skipped with, if at all — UNKNOWN.
- The exact labels, row count, typography and proportions — UNKNOWN.
- Sound content: the startup sound's notes and the menu move/select
  sounds — UNKNOWN (no recording available to this project).

## Screens identified

`ps1.boot`, `ps1.mainmenu`, `ps1.cdplayer`, `ps1.cdaudio`,
`ps1.memorycard` (5). See `screen-inventory.json`.

## Files

`screens` → `screen-inventory.json`, edges → `navigation-map.json`,
buttons → `controller-mapping.json`, states → `interaction-state-machine.json`,
motion → `animation-spec.json`, sound → `audio-spec.json`, journeys →
`user-journeys.md`, revisions → `version-differences.md`, candidates →
`implementation-candidates.md`, gaps → `evidence-gaps.md`.
