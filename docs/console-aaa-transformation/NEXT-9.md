# Phase 5 — preparation for the next nine consoles

## Phase 6 progress

- [x] Sega Genesis (`genesis`) — completed: Authenticity 10/10, AAA 9.89/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/genesis/REPORT.md`.
- [x] Commodore Amiga (`amiga`) — completed: Authenticity 10/10, AAA 9.67/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/amiga/REPORT.md`.
- [x] Sega 32X (`sega32x`) — completed: Authenticity 10/10, AAA 9.78/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/sega32x/REPORT.md`.
- [x] MSX (`msx`) — completed: Authenticity 9.5/10, AAA 9.56/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/msx/REPORT.md`.
- [x] NEC PC Engine (`pcengine`) — completed: Authenticity 10/10, AAA 9.89/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/pcengine/REPORT.md`.
- [x] Nintendo Switch (`switch`) — completed: Authenticity 10/10, AAA 9.78/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/switch/REPORT.md`.
- [x] Steam Desktop (`steam`) — completed: Authenticity 10/10, AAA 9.67/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/steam/REPORT.md`.
- [x] Game Boy Color (`gbc`) — completed: Authenticity 10/10, AAA 9.89/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/gbc/REPORT.md`.
- [x] Mega Drive (`megadrive`) — completed: Authenticity 10/10, AAA 9.89/10, Functional Fidelity 10/10; report `docs/console-aaa-transformation/megadrive/REPORT.md`.

All nine consoles of this phase are now implemented and measured on the shared
Phase 6 harness. This file records them in the requested order, their untouched
baseline from `docs/console-benchmark/scores.json`, the dossier targets from
`tests/console-benchmark/authenticity/dossiers.js`, and the readiness constraints
for the passes. Each console keeps its own module, stylesheet, hardware identity
and evidence under `docs/console-aaa-transformation/<id>/`; C64's Phase 5 report is
`docs/console-aaa-transformation/c64/REPORT.md`.

## Required order

1. Sega Genesis (`genesis`)
2. Commodore Amiga (`amiga`)
3. Sega 32X (`sega32x`)
4. MSX (`msx`)
5. NEC PC Engine (`pcengine`)
6. Nintendo Switch (`switch`)
7. Steam Desktop (`steam`)
8. Game Boy Color (`gbc`)
9. Mega Drive (`megadrive`)

Each pass follows the same C64 pattern: keep the existing module entry point and
`createConsoleKit` / `attachConsole` integration, keep its CSS in the linked
console stylesheet, never edit the 53 stored references, and measure real
desktop 1280x800 and mobile 390x844 captures before reporting a score.

## Untouched baselines (before any work)

| # | Console | AAA now | Authenticity now | Weakest criteria now |
| ---: | --- | ---: | ---: | --- |
| 1 | Sega Genesis (`genesis`) | 4.67 | 4.67 | Lighting, Animation, Material |
| 2 | Commodore Amiga (`amiga`) | 4.89 | 5.53 | Animation, Lighting, Material |
| 3 | Sega 32X (`sega32x`) | 4.78 | 5.17 | Lighting, Animation, Material |
| 4 | MSX (`msx`) | 5.00 | 5.66 | Lighting, Animation, Material |
| 5 | NEC PC Engine (`pcengine`) | 5.56 | 4.16 | Animation, Lighting, Material |
| 6 | Nintendo Switch (`switch`) | 5.56 | 4.66 | Animation, Lighting, Material |
| 7 | Steam Desktop (`steam`) | 5.44 | 4.13 | Animation, Lighting, Depth |
| 8 | Game Boy Color (`gbc`) | 5.44 | 5.96 | Animation, Lighting, Material |
| 9 | Mega Drive (`megadrive`) | 5.56 | 4.83 | Animation, Lighting, Material |

All nine have `match` on the stored desktop reference and already show mobile
layout issues in the baseline evidence: mostly `2 small` (two targets under
32px), plus `1 clipped` on Steam Desktop. Their baseline scores and the C64
baseline are from the untouched `docs/console-benchmark/scores.json`; the C64
Phase 5 report records the one-time CSS-rule reading fix made in
`tests/console-benchmark/capture.js` (see `c64/REPORT.md`).

## Authentic targets to build toward

### 1. Sega Genesis — maker Sega, lineage `sega-console`
- Palette: black, blue, gold, white — charcoal grid, gold "16-bit" accent, blue highlights.
- Menu/layout: tile-grid, list, side-menu — 16-bit cartridge grid with a bold angular focus plate.
- Typography: retro-sans, display-italic — bold italic arcade sans, high-contrast headers.
- Icons: pictograms, minimal-glyphs — pixel/arcade icons and cartridge art.
- Background: dark, gradient, grid — dark grid with blue/gold light bands and angular shapes.
- Unique: gold 16-bit accent, angular high-contrast focus plate, dark grid backdrop.
- Avoid: glassmorphism, neon-glow, modern-cards.

### 2. Commodore Amiga — maker Commodore, lineage `commodore`
- Palette: grey, blue, orange, white, black — Workbench grey/blue desktop with orange/white icon accents.
- Menu/layout: terminal, dashboard, side-menu, tile-grid — Workbench top menu bar, disk icons, window frames.
- Typography: pixel, retro-sans — Topaz-style pixel sans for Workbench labels.
- Icons: pictograms, minimal-glyphs — pixel disk/drawer/tool icons on the desktop.
- Background: grey, gradient, pattern, grid — Workbench grey/blue dithered desktop with window panels.
- Unique: Workbench top menu bar, disk/drawer pixel icons, grey/blue/orange desktop palette.
- Avoid: glassmorphism, neon-glow, modern-cards.

### 3. Sega 32X — maker Sega, lineage `sega-console`
- Palette: black, red, blue, white — dark hardware with aggressive red and blue 32X accents.
- Menu/layout: tile-grid, list, cartridge — angular cartridge grid with bold 32X badge plate.
- Typography: retro-sans, display-italic — heavy italic techno sans with condensed labels.
- Icons: pictograms, minimal-glyphs — angular techno glyphs and 32X emblem.
- Background: dark, gradient, grid — dark metallic gradient with red/blue light streaks.
- Unique: angular 32X emblem, red/blue techno accents, dark metallic plates.
- Avoid: glassmorphism, neon-glow, modern-cards.

### 4. MSX — maker ASCII / Microsoft, lineage `ascii`
- Palette: blue, white, black, cyan — deep blue MSX screen with white/cyan text.
- Menu/layout: terminal, list, side-menu — BASIC terminal with cartridge slots and command prompt.
- Typography: pixel, mono — character ROM pixel monospace.
- Icons: pixel-icons, text-labels — character glyphs and text labels.
- Background: dark, blue, solid, gradient — deep blue MSX screen with a cyan border.
- Unique: MSX blue BASIC screen, slot/cartridge command vocabulary, cyan border.
- Avoid: glassmorphism, neon-glow, modern-cards.
- Note: MSX is the nearest neighbour in the C64 similarity set; the redesigned C64 is a breadbin 64, 1702 monitor and 1541 drive, so MSX should stay a BASIC terminal and must not reuse that hardware composition.

### 5. NEC PC Engine — maker NEC, lineage `nec`
- Palette: white, black, orange, grey — white PC Engine shell, orange HuCard accent, dark screen.
- Menu/layout: tile-grid, list, cartridge — HuCard shelf grid with compact console label strip.
- Typography: retro-sans, display-italic — clean 80s Japanese console sans with bold PC Engine mark.
- Icons: pictograms, minimal-glyphs — see the dossier for the exact traits.
- Read the full dossier in `tests/console-benchmark/authenticity/dossiers.js` before writing the module (the same rule applies to every console).

### 6. Nintendo Switch — maker Nintendo, lineage `nintendo-home`
- Palette: black, white, red, blue — black/white HOME menu, red icon accent, blue Joy-Con accent.
- Menu/layout: tile-row, tile-grid, list — single horizontal row of square game tiles with compact status bar.
- Typography: modern-sans — clean neutral sans, medium weights, small uppercase labels.
- Icons: minimal-glyphs, pictograms — simple line round icons in the bottom bar.
- Background: dark, gradient, radial-glow — neutral dark-grey theme with soft vignette.
- Unique: one-row square tiles, bottom system icon bar, red Joy-Con accent.
- Avoid: glassmorphism, neon-glow, generic-dashboard.

### 7. Steam Desktop — maker Valve, lineage `steam`
- Palette: dark, blue, cyan, white, grey — charcoal-blue client with cyan accents and white type.
- Menu/layout: side-menu, tile-row, list — left library sidebar with a wide game list and featured row.
- Typography: modern-sans — compact neutral sans with bold headers and small metadata.
- Icons: pictograms, minimal-glyphs — flat line sidebar icons and game cover tiles.
- Background: dark, gradient, grid — dark blue-grey client background with subtle gradient.
- Unique: left library sidebar, library list density, cyan Steam accent.
- Avoid: glassmorphism, generic-dashboard.

### 8. Game Boy Color — maker Nintendo, lineage `nintendo-handheld`
- Palette: black, red, blue, yellow, grey — handheld LCD with limited saturated accents and dark bezel.
- Menu/layout: cartridge, list, tile-grid — handheld cartridge list with coloured title tiles.
- Typography: pixel, mono — pixel bitmap font, bold small caps.
- Icons: pixel-icons, text-labels — pixel cartridge icons and arrow cursor.
- Background: dark, pattern, solid — dark handheld bezel around a compact LCD field.
- Unique: handheld LCD bezel, limited colourful cartridge tiles, pixel cursor.
- Avoid: glassmorphism, neon-glow, modern-cards.

### 9. Mega Drive — maker Sega, lineage `sega-console`
- Palette: black, blue, gold, white — same 16-bit identity as Genesis, PAL naming.
- Menu/layout: tile-grid, list, side-menu — 16-bit cartridge grid with angular focus and Mega Drive wordmark.
- Typography: retro-sans, display-italic — bold italic arcade sans with high-contrast headings.
- Icons: pictograms, minimal-glyphs — arcade-style icons and cartridge thumbnails.
- Background: dark, gradient, grid — dark grid with blue/gold light bands.
- Unique: Mega Drive wordmark treatment, gold 16-bit accent, angular focus plate.
- Avoid: glassmorphism, neon-glow, modern-cards.
- Note: Mega Drive shares a lineage with Genesis; keep the two distinct through their own wordmarks and naming while preserving Sega's 16-bit vocabulary.

## Readiness checklist for each next pass

- Read the console's current module and its CSS block before editing; keep the
  module's exported `mount...` entry point and its `createConsoleKit` /
  `attachConsole` contract.
- Keep its own `--ck-*` overlay styling and its own sounds; do not borrow C64's
  hardware composition or another console's module.
- Make the layout visibly structural (hardware, chassis, focus layer, icons,
  type scale, depth, motion), not a colour-only change; obey the console's
  `avoid` list.
- Keep all interactive controls at least 32px on desktop and 44px on mobile;
  no horizontal overflow, no clipped text, no off-screen controls.
- Respect `prefers-reduced-motion` in CSS and in the module's timed behaviour.
- Keep the original 53 references untouched; capture desktop and mobile through
  `tests/console-benchmark/capture.js` (the `only` option captures one console
  without touching the full 53-console benchmark run).
- Write the evidence only under `docs/console-aaa-transformation/<console>/`
  and commit on `feat/console-aaa-transformation`; never merge or deploy
  without confirmation.
