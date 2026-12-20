# PlayStation 2 — overview

- Console id: `ps2`. Current project module: `apps/web/console-os/playstation/ps2/ps2.js`
  (head `18ad7ab`). This mission does **not** touch it.
- Evidence status: the strongest of the six but still **C**: one clean-room
  recreation (`t1mdurden/ps2ui`, S01/S02) plus the project's earlier PS2
  reference note (S24). No original PS2 manual page, footage or hardware
  was read for this mission.
- Licence note: phase 1 read its `LICENSE` file as MIT with a clean-room
  addition; the GitHub API on 2026-12-16 reports `license.key: "other"` /
  NOASSERTION for the same repository. Until that discrepancy is re-read,
  no code or token is recorded as reusable.

## What is VERIFIED (what a source actually shows)

- The screen names exist: a boot screen, **Browser**, **System
  Configuration**, **Version Information** and a memory-card browser
  (S01 repository description and README list; S02 demo rendered them in
  phase 1 — VERIFIED for what the demo rendered, never for transitions).
- The recreation's colour tokens (recorded from its source in phase 1):
  `--ps2-ground-*`, `--ps2-ink-title: #e0e84a`, `--ps2-ink-focus: #4fc3f0` (S01).

## What is INFERRED

- Deep blue ground, drifting translucent cubes and the `PlayStation 2`
  wordmark on the boot, then the browser (S24).
- Two icons across the top of the home — **Browser** and **System
  Configuration** — with the browser's disc list underneath (S24).
- Navigation: d-pad left/right across the icon row and the disc list,
  Cross selects and opens a disc's details (S24).
- Selected icon lifts; the selected disc row takes the bright border/glow (S24).
- System Configuration shows a clock and version information; the memory
  card browser lists saves in the browser (S24).
- Memory card in 8 MB blocks; saves counted in blocks (S24).
- D-pad, Cross and Circle; analogue sticks came later (S24).

## What is UNKNOWN

- Every transition timing and easing; the cube drift speed.
- The disc list's row layout, typography and cover art treatment.
- What the disc detail panel contains and which buttons act there.
- Whether the original browser listed PS1 discs and how it handled them.
- Sound content (notes, length); only the existence of a startup chord
  and menu sounds is recorded, and those are the project's own synthesis.
- Controller behaviour inside System Configuration and the memory-card browser.

## Screens identified

`ps2.boot`, `ps2.browser`, `ps2.disc.detail`, `ps2.memorycard`,
`ps2.memorycard.saves`, `ps2.sysconfig`, `ps2.version` (7).

## Files

`screen-inventory.json`, `navigation-map.json`, `controller-mapping.json`,
`interaction-state-machine.json`, `animation-spec.json`, `audio-spec.json`,
`user-journeys.md`, `version-differences.md`, `implementation-candidates.md`,
`evidence-gaps.md`.
