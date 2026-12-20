# Xbox 360 — overview

- Console id: `xbox360`. Current project module:
  `apps/web/console-os/xbox/xbox360/` (head `18ad7ab`, not modified here).
- Evidence status: **the weakest sourced dashboard among the six.**
  The target recorded by the project is **Blades** (S24). The only
  working Blades implementation found (`ZivvoZ/dashx360`, 628 stars) has
  **no licence**, is a Windows C#/WPF desktop app, and its source was
  **not inspected** for this mission (S08). `tarmo1/360css` (MIT) covers
  control chrome only and was not built here (S05/S06).
  `mfrafael/xenia-dashboard` (MIT code only) models NXE and states its
  NXE artwork and sounds are not covered (S07).

## What is VERIFIED (read over HTTPS)

- `ZivvoZ/dashx360` exists, is public, has no licence (`license: null`),
  is C#, 628 stars, 40 forks, 48 open issues, last push 2026-11-05, and
  its description says "featuring Metro and Blades dashboard experiences"
  (S08 GitHub API record 2026-12-16).
- `tarmo1/360css` is MIT and rendered its parts sheet in a browser in
  phase 1 (long/short buttons with an Xbox-green focus gradient, input,
  progress, popup, slider, checkbox) — VERIFIED for what rendered (S06, S24).

## What is INFERRED

- Boot: the green globe assembles and the `XBOX 360` wordmark appears,
  then the dashboard (S24).
- Blades: the active blade is wide in the centre; the other blades are
  narrow vertical tabs with vertical labels either side; the open blade
  holds a vertical list of large rows (S24).
- The 2005 dashboard had four blades: Xbox Live, Games, Media, System;
  the project's earlier note records a fifth (Marketplace) as an **inferred
  addition**, so the fifth blade is not verified (S24).
- Left/right turns blades, up/down walks the open blade's rows, Cross
  (A) opens; Tab or Y switches dashboard (S24; dashboard switching is
  the project's own design, an APPROXIMATION).
- The active tab and the selected row take the Xbox green accent; the
  selected row has an arrow marker (S24).
- System blade rows: Console Settings, Family Settings, Turn Off Console
  (S24). Media blade: Music, Photos, Video (S24). Memory units under a
  profile (S24).
- NXE and Metro exist as later dashboards in the same environment (S24).

## What is UNKNOWN

- The Guide button's screen and its overlays; the details behind the
  Guide overlay.
- All Blades animation behaviour (the project's note calls its own
  transitions CSS approximations).
- Memory screen, and Console Settings/Family Settings contents.
- Blades' other rows in each blade beyond those named.
- Every duration, easing and sound content.
- NXE and Metro layouts in any competent detail (only a code license and
  a description exist here).

## Screens identified

`xb360.boot`, `xb360.blades.home`, `xb360.nxe.home`, `xb360.metro.home`,
`xb360.system.blade`, `xb360.media.blade`, `xb360.settings`,
`xb360.guide`, `xb360.memory` (9).
