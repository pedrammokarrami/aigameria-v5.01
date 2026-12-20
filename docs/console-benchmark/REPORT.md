# Console Authenticity & AAA Visual Quality Benchmark

Generated: 2026-12-20T19:14:21.534Z · Commit: `e13068e` · Status: **PASS**

Scope: all **53 console homes** of Console TV, captured in Chromium at desktop **1280x800** and mobile **390x844**. Reference images of `tests/console-home/references` were only read and are verified untouched. Mobile baseline images are stored separately in `tests/console-benchmark/references-mobile`.

## Method

1. **Phase 1 — Console Authenticity**: each console has a dossier in `tests/console-benchmark/authenticity/dossiers.js` documenting its manufacturer/generation identity: palette, menu structure, typography, icons, background, behaviour, console-specific features and patterns to avoid. Authenticity is scored 0–10 against rendered DOM/CSS/pixel evidence (palette 2, typography 2, layout 2, icons 2, signature 2, minus up to 1 for anti-authenticity patterns).
2. **Phase 2 — AAA Visual Quality**: each home is scored 0–10 on nine criteria: Material Quality, Lighting & Reflections, Typography, Iconography, Background & Environment, Depth & Layering, Animation & Transitions, Responsive Quality (measured on the mobile capture), Visual Identity. Every criterion has a fixed rubric below and carries its measured evidence; no score is issued without evidence.
3. **Phase 3 — Automated Visual QA**: every run captures screenshot + reference + pixel difference + layout difference (contrast-normalised edge map, so colour-only drift is separate from layout drift), plus the quality and authenticity scores, identified problems and suggested fixes. Comparison images are in `docs/console-benchmark/images/<console>-compare.png` (reference | current | diff; amber = colour-only, magenta = layout).
4. **Phase 4 — Prioritized Improvement**: the ten consoles with the lowest AAA average receive independent plans in `priority.md` / `priority.json`; no plan accepts a colour-only change as AAA.

Captures pin the clock (2026-01-15T12:00:00Z), timezone (UTC), locale (en-US), reduced motion, a fresh localStorage, skipped intro film and blocked external network so two runs of the same code are comparable.

## Rubric

| Criterion | Rubric (each sub-point 0–2) | Average across 53 |
| --- | --- | ---: |
| Material Quality | 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2) | 5.02/10 |
| Lighting & Reflections | 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2) | 4.19/10 |
| Typography | 2 two or more font families, 2 four or more sizes, 2 three or more weights, 2 tracking/uppercase/text-shadow, 2 distinct display/logo face (each 0-2) | 9.17/10 |
| Iconography | 2 at least two custom icon marks, 2 two or more drawn svg/art marks, 2 zero emoji, 2 labelled controls, 2 logo/wordmark mark (each 0-2) | 8.91/10 |
| Background & Environment | 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2) | 5.66/10 |
| Depth & Layering | 2 z-index/stacking, 2 layered shadows, 2 transform/perspective depth, 2 three or more surface tones, 2 blur/filter/overlay separation (each 0-2) | 6.55/10 |
| Animation & Transitions | 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2) | 2.11/10 |
| Responsive Quality | mobile 390x844: 2 no horizontal overflow, 2 no off-screen controls, 2 no targets under 32px, 2 no clipped text, 2 console media-query rules (each 0-2) | 6.83/10 |
| Visual Identity | 3 authenticity score, 3 distinctiveness from other consoles, 2 palette hue richness, 2 logo/brand mark and maker name (all from measured evidence) | 6.85/10 |

Authenticity rubric:
- **palette**: 0-2: matched expected hue families in the rendered screenshot (each expected family counted once)
- **typography**: 0-2: matched expected typography categories in computed/declared fonts and italic style
- **layout**: 0-2: matched expected menu/layout signals in the rendered DOM and geometry
- **icons**: 0-2: matched expected icon traits in the rendered icon/svg/text-label evidence
- **signature**: 0-2: matched expected console signature keywords in rendered text, classes and aria labels
- **avoid**: up to -1: anti-authenticity patterns detected in CSS/DOM (glassmorphism, neon glow, modern cards, generic dashboard, stock photo)

## Regression benchmark

- Existing references untouched: **YES** (53 stored references checked by sha256; 0 problem(s))
- Desktop captures compared with stored references: **53/53 match**, 0 drift
- Existing regression test command: `node tests/console-home/run.js --compare` (run in the same CI job; it must pass with 53/53 match).
- Mobile captures: 53/53 captured, 0 baseline(s) created, 53 match, 0 drift; 52 consoles have mobile layout issues (overflow, off-screen controls, small targets or clipped text).

## Summary

- AAA quality average: **6.14/10**
- Authenticity average: **5.34/10**
- Criteria averages: Material Quality 5.02 · Lighting & Reflections 4.19 · Typography 9.17 · Iconography 8.91 · Background & Environment 5.66 · Depth & Layering 6.55 · Animation & Transitions 2.11 · Responsive Quality 6.83 · Visual Identity 6.85
- Problems identified: **454** across 53 consoles
- Overly similar pairs flagged at ≥ 0.85: **18** (16 across unrelated lineages, 2 within the same hardware lineage)

Top 5 console homes by AAA score:
- Xbox 360 (`xbox360`) — 8.11/10, authenticity 8.5/10
- Dreamcast (`dreamcast`) — 7.89/10, authenticity 6.66/10
- PSP (`psp`) — 7.67/10, authenticity 6.17/10
- Nintendo Wii (`wii`) — 7.56/10, authenticity 7/10
- Nintendo 3DS (`3ds`) — 7.44/10, authenticity 4.67/10

Bottom 10 console homes (improvement priority):
- Commodore 64 (`c64`) — 4.44/10, authenticity 6.33/10, weakest: Animation & Transitions, Background & Environment, Lighting & Reflections
- Sega Genesis (`genesis`) — 4.56/10, authenticity 4.17/10, weakest: Lighting & Reflections, Animation & Transitions, Material Quality
- Commodore Amiga (`amiga`) — 4.67/10, authenticity 5.03/10, weakest: Animation & Transitions, Lighting & Reflections, Background & Environment
- Sega 32X (`sega32x`) — 4.78/10, authenticity 5.67/10, weakest: Lighting & Reflections, Animation & Transitions, Material Quality
- MSX (`msx`) — 4.89/10, authenticity 6.16/10, weakest: Lighting & Reflections, Animation & Transitions, Material Quality
- Nintendo Switch (`switch`) — 5.11/10, authenticity 3.34/10, weakest: Animation & Transitions, Lighting & Reflections, Background & Environment
- NEC PC Engine (`pcengine`) — 5.11/10, authenticity 3.34/10, weakest: Animation & Transitions, Lighting & Reflections, Background & Environment
- Steam Desktop (`steam`) — 5.22/10, authenticity 4.13/10, weakest: Animation & Transitions, Lighting & Reflections, Background & Environment
- Game Boy Color (`gbc`) — 5.22/10, authenticity 5.8/10, weakest: Animation & Transitions, Lighting & Reflections, Background & Environment
- Mega Drive (`megadrive`) — 5.33/10, authenticity 4.67/10, weakest: Animation & Transitions, Lighting & Reflections, Material Quality

## Scores — all 53 consoles

Columns: M Material, L Lighting, T Typography, I Iconography, B Background, D Depth, A Animation, R Responsive, V Identity, AAA average, Auth authenticity, D-ref desktop reference status, Mobile mobile layout issues.

| Console | Maker | M | L | T | I | B | D | A | R | V | AAA | Auth | D-ref | Mobile |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Panasonic 3DO (`3do`) | Panasonic | 3 | 3 | 10 | 8 | 8 | 4 | 2 | 7 | 6 | 5.67 | 3.67 | match | 2 small |
| Nintendo 3DS (`3ds`) | Nintendo | 9 | 7 | 8 | 10 | 7 | 10 | 2 | 7 | 7 | 7.44 | 4.67 | match | 2 small |
| Commodore Amiga (`amiga`) | Commodore | 3 | 2 | 7 | 7 | 3 | 5 | 2 | 7 | 6 | 4.67 | 5.03 | match | 2 small |
| Atari 2600 (`atari2600`) | Atari | 4 | 3 | 9 | 10 | 5 | 5 | 2 | 7 | 9 | 6 | 7.66 | match | 2 small |
| Atari 5200 (`atari5200`) | Atari | 3 | 2 | 9 | 8 | 6 | 4 | 2 | 7 | 9 | 5.56 | 6.17 | match | 2 small |
| Atari 7800 (`atari7800`) | Atari | 3 | 3 | 9 | 8 | 5 | 4 | 2 | 7 | 7 | 5.33 | 5 | match | 2 small |
| Commodore 64 (`c64`) | Commodore | 3 | 2 | 7 | 6 | 2 | 5 | 2 | 7 | 6 | 4.44 | 6.33 | match | 2 small |
| Dreamcast (`dreamcast`) | Sega | 8 | 6 | 10 | 10 | 10 | 10 | 2 | 7 | 8 | 7.89 | 6.66 | match | 1 small |
| Nintendo DS (`ds`) | Nintendo | 5 | 5 | 7 | 8 | 6 | 6 | 2 | 7 | 5 | 5.67 | 5 | match | 2 small |
| Epic Games Launcher (`epicgames`) | Epic | 4 | 3 | 10 | 9 | 4 | 4 | 2 | 5 | 7 | 5.33 | 5.67 | match | 2 small, 5 clipped |
| Game Boy (`gameboy`) | Nintendo | 7 | 5 | 10 | 10 | 6 | 8 | 2 | 7 | 9 | 7.11 | 6.5 | match | 2 small |
| Nintendo GameCube (`gamecube`) | Nintendo | 4 | 4 | 9 | 9 | 7 | 6 | 2 | 7 | 8 | 6.22 | 4.33 | match | 2 small |
| Game Gear (`gamegear`) | Sega | 5 | 5 | 10 | 10 | 4 | 6 | 2 | 7 | 7 | 6.22 | 4.17 | match | 2 small |
| Game Boy Advance (`gba`) | Nintendo | 5 | 6 | 10 | 9 | 8 | 5 | 2 | 7 | 6 | 6.44 | 4.5 | match | 2 small |
| Game Boy Color (`gbc`) | Nintendo | 3 | 2 | 10 | 10 | 3 | 4 | 2 | 7 | 6 | 5.22 | 5.8 | match | 2 small |
| Sega Genesis (`genesis`) | Sega | 2 | 0 | 10 | 8 | 3 | 4 | 2 | 7 | 5 | 4.56 | 4.17 | match | 2 small |
| GOG Galaxy (`gog`) | CD Projekt | 5 | 6 | 10 | 8 | 9 | 7 | 2 | 7 | 7 | 6.78 | 4.17 | match | 2 small |
| Atari Jaguar (`jaguar`) | Atari | 3 | 3 | 10 | 8 | 7 | 4 | 2 | 7 | 7 | 5.67 | 4.67 | match | 2 small |
| Atari Lynx (`lynx`) | Atari | 5 | 5 | 9 | 10 | 5 | 6 | 2 | 7 | 7 | 6.22 | 3 | match | 2 small |
| Master System (`mastersystem`) | Sega | 3 | 2 | 10 | 10 | 4 | 4 | 2 | 7 | 8 | 5.56 | 5.83 | match | 2 small |
| Mega Drive (`megadrive`) | Sega | 3 | 3 | 9 | 8 | 4 | 6 | 2 | 7 | 6 | 5.33 | 4.67 | match | 2 small |
| MSX (`msx`) | ASCII / Microsoft | 2 | 0 | 9 | 9 | 3 | 4 | 2 | 7 | 8 | 4.89 | 6.16 | match | 2 small |
| Nintendo 64 (`n64`) | Nintendo | 7 | 5 | 10 | 8 | 6 | 10 | 2 | 7 | 8 | 7 | 5.37 | match | 2 small |
| SNK Neo Geo (`neogeo`) | SNK | 4 | 3 | 10 | 9 | 4 | 5 | 2 | 7 | 7 | 5.67 | 6 | match | 2 small |
| Neo Geo Pocket (`neogeopocket`) | SNK | 5 | 5 | 10 | 10 | 5 | 6 | 2 | 7 | 8 | 6.44 | 4.17 | match | 2 small |
| Nintendo Entertainment System (`nes`) | Nintendo | 6 | 3 | 9 | 10 | 7 | 5 | 2 | 7 | 9 | 6.44 | 7.16 | match | 2 small |
| PC Gaming Desktop (`pcdesktop`) | PC | 8 | 6 | 7 | 8 | 8 | 8 | 2 | 5 | 7 | 6.56 | 6 | match | 2 small, 11 clipped |
| NEC PC Engine (`pcengine`) | NEC | 3 | 2 | 10 | 8 | 3 | 6 | 2 | 7 | 5 | 5.11 | 3.34 | match | 2 small |
| PlayStation (`ps1`) | Sony | 5 | 3 | 10 | 10 | 8 | 6 | 2 | 7 | 9 | 6.67 | 10 | match | 1 small |
| PlayStation 2 (`ps2`) | Sony | 8 | 5 | 10 | 10 | 5 | 10 | 2 | 7 | 7 | 7.11 | 5.67 | match | 1 small |
| PlayStation 3 (`ps3`) | Sony | 9 | 6 | 7 | 8 | 8 | 10 | 4 | 7 | 8 | 7.44 | 8 | match | 1 small |
| PlayStation 4 (`ps4`) | Sony | 5 | 6 | 7 | 8 | 6 | 8 | 2 | 7 | 5 | 6 | 5.67 | match | 1 small |
| PlayStation 5 (`ps5`) | Sony | 6 | 6 | 7 | 8 | 8 | 8 | 4 | 8 | 5 | 6.67 | 6.5 | match | ok |
| PSP (`psp`) | Sony | 9 | 6 | 10 | 10 | 9 | 9 | 2 | 7 | 7 | 7.67 | 6.17 | match | 1 small |
| PS Vita (`psvita`) | Sony | 6 | 6 | 8 | 10 | 7 | 9 | 2 | 7 | 5 | 6.67 | 3.17 | match | 1 small |
| Sega Saturn (`saturn`) | Sega | 6 | 6 | 10 | 10 | 7 | 9 | 2 | 7 | 7 | 7.11 | 5.5 | match | 2 small |
| Sega 32X (`sega32x`) | Sega | 2 | 0 | 9 | 8 | 4 | 4 | 2 | 7 | 7 | 4.78 | 5.67 | match | 2 small |
| Sega CD (`segacd`) | Sega | 4 | 6 | 9 | 9 | 6 | 8 | 2 | 7 | 7 | 6.44 | 5.17 | match | 2 small |
| SG-1000 (`sg1000`) | Sega | 4 | 2 | 9 | 9 | 3 | 5 | 2 | 7 | 8 | 5.44 | 6.33 | match | 2 small |
| Super Nintendo Entertainment System (`snes`) | Nintendo | 4 | 3 | 9 | 9 | 4 | 5 | 2 | 7 | 8 | 5.67 | 6.33 | match | 2 small |
| Steam Desktop (`steam`) | Valve | 4 | 3 | 10 | 8 | 4 | 4 | 2 | 6 | 6 | 5.22 | 4.13 | match | 2 small, 1 clipped |
| Steam Big Picture (`steambigpicture`) | Valve | 5 | 6 | 10 | 8 | 8 | 8 | 2 | 5 | 6 | 6.44 | 4.33 | match | 2 small, 8 clipped |
| Steam Deck Gaming Mode (`steamdeck`) | Valve | 7 | 6 | 9 | 9 | 7 | 10 | 2 | 7 | 6 | 7 | 4.2 | match | 2 small |
| Nintendo Switch (`switch`) | Nintendo | 3 | 2 | 9 | 9 | 3 | 6 | 2 | 7 | 5 | 5.11 | 3.34 | match | 2 small |
| Nintendo Switch 2 (`switch2`) | Nintendo | 7 | 3 | 9 | 9 | 5 | 7 | 2 | 7 | 6 | 6.11 | 3.67 | match | 2 small |
| TurboGrafx-16 (`turbografx16`) | NEC | 3 | 3 | 10 | 9 | 5 | 4 | 2 | 7 | 6 | 5.44 | 4.34 | match | 2 small |
| Nintendo Wii (`wii`) | Nintendo | 8 | 7 | 10 | 10 | 6 | 10 | 2 | 7 | 8 | 7.56 | 7 | match | 1 small |
| Nintendo Wii U (`wiiu`) | Nintendo | 5 | 6 | 9 | 8 | 8 | 5 | 2 | 7 | 5 | 6.11 | 2.17 | match | 2 small |
| WonderSwan (`wonderswan`) | Bandai | 6 | 5 | 10 | 9 | 5 | 6 | 2 | 7 | 6 | 6.22 | 2.67 | match | 2 small |
| Xbox (`xbox`) | Microsoft | 6 | 8 | 8 | 8 | 7 | 10 | 2 | 7 | 7 | 7 | 7.33 | match | 2 small |
| Xbox 360 (`xbox360`) | Microsoft | 10 | 8 | 10 | 10 | 8 | 10 | 4 | 4 | 9 | 8.11 | 8.5 | match | 4 small, 4 clipped |
| Xbox One (`xboxone`) | Microsoft | 4 | 4 | 9 | 10 | 3 | 7 | 2 | 7 | 7 | 5.89 | 6 | match | 2 small |
| Xbox Series X|S (`xboxseries`) | Microsoft | 5 | 5 | 10 | 10 | 4 | 8 | 2 | 7 | 5 | 6.22 | 5.17 | match | 2 small |

## Phase 1 — Authenticity dossiers and findings (53 consoles)

### Panasonic 3DO (`3do`) — Panasonic
- **Generation / identity**: 3DO Interactive Multiplayer (1993) era · lineage `3do` · confidence medium (Documented 3DO Interactive Multiplayer conventions)
- **Palette**: black, gold, blue, white — Black 3DO hardware with gold 3DO mark and blue light
- **Menu / layout**: tile-grid, dashboard, tabs — 3DO launcher with large round-ish tiles and a top system bar
- **Typography**: modern-sans, retro-sans — Clean 90s sans with the 3DO wordmark
- **Icons**: pictograms, minimal-glyphs — Rounded 3DO orb icons and simple pictograms
- **Background**: dark, gradient, radial-glow — Black field with gold/blue 3DO light bloom
- **Behaviour**: Tile focus expands with details, smooth 90s easing
- **Console-specific features**: 3DO orb logo treatment; black/gold hardware palette; launcher tile grid
- **Signature keywords**: 3DO, Panasonic · **Avoid**: glassmorphism, neon-glow
- **Measured authenticity**: **3.67/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 0/2, signature 1/2
- **Gaps**: Palette misses gold, white (measured share 0, 0) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses dashboard, tabs; dossier expects: 3DO launcher with large round-ish tiles and a top system bar | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Panasonic
- **Closest console**: atari7800 (0.933)
- **Evidence**: DOM 12/83 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [blue 12%, indigo 42%, black 46%]
- **Comparison image**: `docs/console-benchmark/images/3do-compare.png` · mobile: `docs/console-benchmark/images/3do-mobile.png`

### Nintendo 3DS (`3ds`) — Nintendo
- **Generation / identity**: Nintendo 3DS (2011) HOME menu era · lineage `nintendo-handheld` · confidence high (Documented Nintendo 3DS HOME menu conventions)
- **Palette**: white, blue, grey, red — White HOME grid with red/blue app accents and cyan light
- **Menu / layout**: tile-grid, tabs, dashboard — 3D-depth tile grid with tabs and a small top status bar
- **Typography**: rounded, modern-sans — Rounded system sans with numbered/lettered labels
- **Icons**: pictograms, minimal-glyphs — Colourful rounded app icons with 3D spacing
- **Background**: light, gradient, pattern — Soft white-blue HOME wall with parallax depth layers
- **Behaviour**: Tile grid with depth parallax, shoulder tabs, touch and D-pad
- **Console-specific features**: dual-panel 3DS framing; depth-layered tile grid; Mii / app icon grid
- **Signature keywords**: Nintendo 3DS, 3DS, Mii, HOME · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **4.67/10** — palette 0.5/2, typography 0/2, layout 0.67/2, icons 2/2, signature 1.5/2
- **Gaps**: Palette misses white, grey, red (measured share 0, 0.0002, 0) | Typography misses rounded, modern-sans; measured categories: retro-sans | Menu/layout misses tabs, dashboard; dossier expects: 3D-depth tile grid with tabs and a small top status bar | Signature features missing from the rendered home: Mii
- **Closest console**: atari5200 (0.7395)
- **Evidence**: DOM 20/93 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [blue 89%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/3ds-compare.png` · mobile: `docs/console-benchmark/images/3ds-mobile.png`

### Commodore Amiga (`amiga`) — Commodore
- **Generation / identity**: Commodore Amiga (1985) Workbench era · lineage `commodore` · confidence high (Documented Amiga Workbench conventions)
- **Palette**: grey, blue, orange, white, black — Workbench grey/blue desktop with orange/white icon accents
- **Menu / layout**: terminal, dashboard, side-menu, tile-grid — Workbench desktop: menu bar on top, disk icons, window frames
- **Typography**: pixel, retro-sans — Topaz-style pixel sans for Workbench labels
- **Icons**: pictograms, minimal-glyphs — Pixel disk/drawer/tool icons on the desktop
- **Background**: grey, gradient, pattern, grid — Workbench grey/blue desktop with patterned dither or window panels
- **Behaviour**: Pointer-driven desktop with top menu bar, pixel icons, window layering
- **Console-specific features**: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette
- **Signature keywords**: Amiga, Workbench, Disk · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **5.03/10** — palette 1.2/2, typography 1/2, layout 0.5/2, icons 1/2, signature 1.33/2
- **Gaps**: Palette misses orange, white (measured share 0, 0.0002) | Typography misses pixel; measured categories: retro-sans | Menu/layout misses dashboard, side-menu, tile-grid; dossier expects: Workbench desktop: menu bar on top, disk icons, window frames | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Disk
- **Closest console**: switch (0.7961)
- **Evidence**: DOM 12/83 visible elements, fonts ["Helvetica Neue", Arial, sans-serif], colors [blue 6%, black 11%, grey 83%]
- **Comparison image**: `docs/console-benchmark/images/amiga-compare.png` · mobile: `docs/console-benchmark/images/amiga-mobile.png`

### Atari 2600 (`atari2600`) — Atari
- **Generation / identity**: Atari 2600 (1977) woodgrain era · lineage `atari` · confidence high (Documented Atari 2600 hardware and cartridge conventions)
- **Palette**: brown, wood, orange, black — Woodgrain brown, black screen, burnt-orange Atari accents
- **Menu / layout**: cartridge, list, side-menu — Cartridge shelf with a woodgrain frame and side cartridge art panel
- **Typography**: pixel, mono — Pixel/monospace labels with wide tracking, retro poster feel
- **Icons**: pixel-icons, text-labels — Pixel cartridges and simple orange cursor glyphs
- **Background**: dark, wood, gradient — Warm dark wood/leather gradient with a chunky frame
- **Behaviour**: D-pad list focus with orange reversed selection, no modern motion
- **Console-specific features**: woodgrain console shell; cartridge label panel; orange pixel cursor
- **Signature keywords**: Atari, 2600, cartridge · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **7.66/10** — palette 2/2, typography 1/2, layout 1.33/2, icons 2/2, signature 1.33/2
- **Gaps**: Typography misses pixel; measured categories: mono | Menu/layout misses side-menu; dossier expects: Cartridge shelf with a woodgrain frame and side cartridge art panel | Signature features missing from the rendered home: cartridge
- **Closest console**: nes (0.705)
- **Evidence**: DOM 23/95 visible elements, fonts ["Courier New", monospace], colors [orange 3%, brown 6%, black 90%]
- **Comparison image**: `docs/console-benchmark/images/atari2600-compare.png` · mobile: `docs/console-benchmark/images/atari2600-mobile.png`

### Atari 5200 (`atari5200`) — Atari
- **Generation / identity**: Atari 5200 (1982) silver era · lineage `atari` · confidence medium (Documented Atari 5200 hardware conventions)
- **Palette**: grey, silver, black, orange — Silver-grey console plastic, dark type and orange accent
- **Menu / layout**: tile-grid, list, cartridge — Two-column tile grid with metallic silver panels and orange focus
- **Typography**: retro-sans, mono — Clean 80s sans with compact bold labels
- **Icons**: pictograms, text-labels — Rounded rectangular tiles with text labels and simple art
- **Background**: light, gradient, grid — Silver-grey vertical gradient with subtle technical lines
- **Behaviour**: D-pad tile focus lifts and glows orange, simple 80s motion
- **Console-specific features**: silver console palette; two-column cartridge tile grid; orange lift focus
- **Signature keywords**: Atari, 5200 · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **6.17/10** — palette 1.5/2, typography 1/2, layout 0.67/2, icons 1/2, signature 2/2
- **Gaps**: Palette misses orange (measured share 0.0001) | Typography misses mono; measured categories: retro-sans | Menu/layout misses list, cartridge; dossier expects: Two-column tile grid with metallic silver panels and orange focus | Iconography misses pictograms (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: sega32x (0.925)
- **Evidence**: DOM 12/83 visible elements, fonts ["Helvetica Neue", Arial, sans-serif], colors [blue 74%, black 10%, grey 16%]
- **Comparison image**: `docs/console-benchmark/images/atari5200-compare.png` · mobile: `docs/console-benchmark/images/atari5200-mobile.png`

### Atari 7800 (`atari7800`) — Atari
- **Generation / identity**: Atari 7800 (1986) era · lineage `atari` · confidence medium (Documented Atari 7800 hardware conventions)
- **Palette**: black, grey, red, white — Charcoal/black shell with silver type and red Atari accent
- **Menu / layout**: list, tile-grid, side-menu — Angular cartridge list with a dark side panel and red focus bar
- **Typography**: retro-sans, mono — Angular 80s sans with bold uppercase labels
- **Icons**: pictograms, text-labels — Angular cartridge marks and pixel arrows
- **Background**: dark, gradient, pattern — Dark charcoal gradient with angular technical pattern
- **Behaviour**: D-pad list focus with red selection bar, snappy retro easing
- **Console-specific features**: charcoal angular shell; red selection bar; cartridge list panel
- **Signature keywords**: Atari, 7800 · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **5/10** — palette 1/2, typography 1/2, layout 0/2, icons 1/2, signature 2/2
- **Gaps**: Palette misses grey, white (measured share 0.0018, 0.0004) | Typography misses mono; measured categories: retro-sans | Menu/layout misses list, tile-grid, side-menu; dossier expects: Angular cartridge list with a dark side panel and red focus bar | Iconography misses pictograms (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: jaguar (0.9876) — same lineage
- **Evidence**: DOM 12/83 visible elements, fonts ["Helvetica Neue", Arial, sans-serif], colors [red 6%, black 93%]
- **Comparison image**: `docs/console-benchmark/images/atari7800-compare.png` · mobile: `docs/console-benchmark/images/atari7800-mobile.png`

### Commodore 64 (`c64`) — Commodore
- **Generation / identity**: Commodore 64 (1982) BASIC era · lineage `commodore` · confidence high (Documented Commodore 64 boot / BASIC screen conventions)
- **Palette**: blue, lightblue, white, grey — C64 blue screen with light-blue border and white/light-blue text
- **Menu / layout**: terminal, list, side-menu — BASIC/terminal screen with command line and disk directory list
- **Typography**: pixel, mono — C64 character ROM uppercase pixel monospace
- **Icons**: pixel-icons, text-labels — Character glyphs and text labels, no drawn icons
- **Background**: blue, solid, gradient — Commodore blue field with light-blue border frame
- **Behaviour**: Keyboard command line plus D-pad focus, blinking cursor, no modern transitions
- **Console-specific features**: C64 blue BASIC screen; READY prompt and cursor; light-blue border
- **Signature keywords**: Commodore 64, READY, BASIC, LOAD · **Avoid**: glassmorphism, neon-glow, modern-cards, generic-dashboard
- **Measured authenticity**: **6.33/10** — palette 1/2, typography 1/2, layout 1.33/2, icons 1/2, signature 2/2
- **Gaps**: Palette misses white, grey (measured share 0, 0.0001) | Typography misses pixel; measured categories: mono | Menu/layout misses side-menu; dossier expects: BASIC/terminal screen with command line and disk directory list | Iconography misses pixel-icons (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: gba (0.7625)
- **Evidence**: DOM 15/87 visible elements, fonts ["Courier New", monospace], colors [blue 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/c64-compare.png` · mobile: `docs/console-benchmark/images/c64-mobile.png`

### Dreamcast (`dreamcast`) — Sega
- **Generation / identity**: Dreamcast (1998) swirl era · lineage `sega-console` · confidence high (Documented Dreamcast system menu conventions)
- **Palette**: orange, white, grey, black — White/grey Dreamcast shell with the orange spiral accent and black type
- **Menu / layout**: disc-list, side-menu, tile-grid — Disc spinner and orange spiral menu with a clean white main panel
- **Typography**: retro-sans, display-italic — Clean rounded 90s sans with the italic Dreamcast wordmark
- **Icons**: pictograms, minimal-glyphs — Simple disc and VMU pictograms, orange highlights
- **Background**: light, gradient, radial-glow — Light grey-white field with the warm orange spiral glow
- **Behaviour**: Disc focus spins/advances, orange highlight sweep, smooth easing
- **Console-specific features**: orange spiral motif; spinning disc panel; light grey/white shell palette
- **Signature keywords**: Dreamcast, SEGA, swirl · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **6.66/10** — palette 1.5/2, typography 1/2, layout 1.33/2, icons 2/2, signature 1.33/2, penalty -0.5
- **Gaps**: Palette misses white (measured share 0.0012) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses tile-grid; dossier expects: Disc spinner and orange spiral menu with a clean white main panel | Signature features missing from the rendered home: SEGA | Anti-authenticity patterns: modern-cards: 10 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 10 large-radius surfaces or card classes
- **Closest console**: nes (0.4635)
- **Evidence**: DOM 51/120 visible elements, fonts ["Avenir Next", "Helvetica Neue", Arial, sans-serif / Arial], colors [red 9%, orange 4%, brown 20%, black 65%]
- **Comparison image**: `docs/console-benchmark/images/dreamcast-compare.png` · mobile: `docs/console-benchmark/images/dreamcast-mobile.png`

### Nintendo DS (`ds`) — Nintendo
- **Generation / identity**: Nintendo DS (2004) dual-screen era · lineage `nintendo-handheld` · confidence high (Documented Nintendo DS dual-screen menu conventions)
- **Palette**: white, grey, blue, black — White/silver handheld shell, two LCD panels, blue title accents
- **Menu / layout**: tile-grid, tabs, list — Dual-screen layout: upper title/status, lower icon grid and tabs
- **Typography**: pixel, retro-sans — Compact pixel/label font sized for tiny LCDs
- **Icons**: pixel-icons, pictograms — Small rounded-square app icons on the touch grid
- **Background**: light, gradient — Bright silver-white panels separated by a hinge gap
- **Behaviour**: Touch grid plus D-pad tabs, dual-panel emphasis, quick taps
- **Console-specific features**: two stacked LCD panels; touch icon grid on the lower screen; hinge separator
- **Signature keywords**: Nintendo DS, DS, PictoChat · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **5/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 1/2, signature 1.33/2
- **Gaps**: Palette misses white, grey (measured share 0, 0.0007) | Typography misses pixel; measured categories: retro-sans | Menu/layout misses tabs, list; dossier expects: Dual-screen layout: upper title/status, lower icon grid and tabs | Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: PictoChat
- **Closest console**: switch2 (0.3929)
- **Evidence**: DOM 16/90 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [blue 54%, black 46%]
- **Comparison image**: `docs/console-benchmark/images/ds-compare.png` · mobile: `docs/console-benchmark/images/ds-mobile.png`

### Epic Games Launcher (`epicgames`) — Epic
- **Generation / identity**: Epic Games Launcher (2018) era · lineage `epic` · confidence high (Documented Epic Games Launcher conventions)
- **Palette**: dark, black, white, grey — Near-black/white minimal launcher with a single blue-grey accent
- **Menu / layout**: side-menu, tile-grid, tile-row — Narrow left icon rail with large library cards
- **Typography**: modern-sans — Bold uppercase headings with clean modern sans metadata
- **Icons**: minimal-glyphs, pictograms — Minimal monochrome icon rail
- **Background**: dark, gradient, grid — Black/grey minimal field with subtle contrast panels
- **Behaviour**: Icon rail navigation, large library cards, fast hover states
- **Console-specific features**: narrow icon rail; bold uppercase heading blocks; high-contrast dark cards
- **Signature keywords**: Epic, Library, Store · **Avoid**: glassmorphism, neon-glow
- **Measured authenticity**: **5.67/10** — palette 2/2, typography 0/2, layout 0.67/2, icons 1/2, signature 2/2
- **Gaps**: Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses tile-grid, tile-row; dossier expects: Narrow left icon rail with large library cards | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
- **Closest console**: jaguar (0.5625)
- **Evidence**: DOM 161/268 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / Arial], colors [blue 6%, black 92%]
- **Comparison image**: `docs/console-benchmark/images/epicgames-compare.png` · mobile: `docs/console-benchmark/images/epicgames-mobile.png`

### Game Boy (`gameboy`) — Nintendo
- **Generation / identity**: Game Boy (1989) DMG handheld era · lineage `nintendo-handheld` · confidence high (Documented Game Boy DMG hardware and cartridge conventions)
- **Palette**: green, grey, black — DMG four-tone green-grey LCD palette, no colour accents
- **Menu / layout**: cartridge, list, tile-grid — Single-screen handheld list inside a grey-green LCD panel
- **Typography**: pixel, mono — Square pixel bitmap font, all caps, tight leading
- **Icons**: pixel-icons, text-labels — Pixel cartridges and simple arrow cursor
- **Background**: light, pattern, solid — Flat pale green LCD field with a subtle pixel grid
- **Behaviour**: D-pad column focus, instant inverted selection, no animation
- **Console-specific features**: DMG green LCD palette; single handheld screen bezel; pixel cartridge tiles
- **Signature keywords**: Game Boy, Nintendo, cartridge · **Avoid**: glassmorphism, neon-glow, modern-cards, generic-dashboard
- **Measured authenticity**: **6.5/10** — palette 2/2, typography 1/2, layout 0.67/2, icons 2/2, signature 1.33/2, penalty -0.5
- **Gaps**: Typography misses pixel; measured categories: retro-sans, mono | Menu/layout misses cartridge, tile-grid; dossier expects: Single-screen handheld list inside a grey-green LCD panel | Signature features missing from the rendered home: cartridge | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: steambigpicture (0.477)
- **Evidence**: DOM 19/90 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Courier New", monospace], colors [green 15%, blue 66%, black 10%, grey 9%]
- **Comparison image**: `docs/console-benchmark/images/gameboy-compare.png` · mobile: `docs/console-benchmark/images/gameboy-mobile.png`

### Nintendo GameCube (`gamecube`) — Nintendo
- **Generation / identity**: Nintendo GameCube (2001) disc era · lineage `nintendo-home` · confidence high (Documented GameCube hardware and disc menu conventions)
- **Palette**: purple, black, white, cyan — Indigo/purple cube plastic, black screen, cyan disc light
- **Menu / layout**: tile-grid, list, disc-list — Disc shelf grid with cube-like frames and a small disc spinner
- **Typography**: rounded, modern-sans — Rounded friendly sans with a compact GameCube wordmark
- **Icons**: minimal-glyphs, drawn-mark — Simple rounded icons and cube/disc mark
- **Background**: dark, gradient, radial-glow — Dark indigo room with a soft cyan disc glow
- **Behaviour**: Large rounded tiles, playful bounce easing, stick and D-pad navigation
- **Console-specific features**: indigo cube shell colour; disc tray metaphor; rounded toy-like tiles
- **Signature keywords**: GameCube, Nintendo GameCube, disc · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **4.33/10** — palette 1/2, typography 0/2, layout 0/2, icons 2/2, signature 1.33/2
- **Gaps**: Palette misses white, cyan (measured share 0, 0) | Typography misses rounded, modern-sans; measured categories: retro-sans | Menu/layout misses tile-grid, list, disc-list; dossier expects: Disc shelf grid with cube-like frames and a small disc spinner | Signature features missing from the rendered home: disc
- **Closest console**: 3do (0.8251)
- **Evidence**: DOM 23/95 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [blue 6%, indigo 79%, black 15%]
- **Comparison image**: `docs/console-benchmark/images/gamecube-compare.png` · mobile: `docs/console-benchmark/images/gamecube-mobile.png`

### Game Gear (`gamegear`) — Sega
- **Generation / identity**: Game Gear (1990) handheld era · lineage `sega-handheld` · confidence high (Documented Game Gear hardware conventions)
- **Palette**: black, blue, grey, white — Black handheld bezel with blue screen glow and white labels
- **Menu / layout**: tile-grid, list, cartridge — Compact handheld grid inside a dark bezel with status strip
- **Typography**: pixel, mono — Small pixel labels and a compact Sega wordmark
- **Icons**: pixel-icons, text-labels — Pixel cartridge icons and tiny arrow marks
- **Background**: dark, gradient, grid — Dark blue-gradient screen with scanline/grid texture
- **Behaviour**: D-pad tile focus, compact handheld density, quick selection
- **Console-specific features**: handheld screen bezel; blue backlit LCD field; compact cartridge tiles
- **Signature keywords**: Game Gear, SEGA · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.17/10** — palette 1/2, typography 0/2, layout 0.67/2, icons 1/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses grey, white (measured share 0.0028, 0) | Typography misses pixel, mono; measured categories: retro-sans | Menu/layout misses tile-grid, cartridge; dossier expects: Compact handheld grid inside a dark bezel with status strip | Iconography misses pixel-icons (3 icon marks, 0 svg, 0 emoji) | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: lynx (0.8128)
- **Evidence**: DOM 23/96 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [blue 32%, black 67%]
- **Comparison image**: `docs/console-benchmark/images/gamegear-compare.png` · mobile: `docs/console-benchmark/images/gamegear-mobile.png`

### Game Boy Advance (`gba`) — Nintendo
- **Generation / identity**: Game Boy Advance (2001) handheld era · lineage `nintendo-handheld` · confidence high (Documented Game Boy Advance hardware conventions)
- **Palette**: purple, blue, black, white — Indigo GBA shell, dark screen, blue-white pixel accents
- **Menu / layout**: cartridge, list, tile-grid — Wide handheld cartridge grid with a compact status line
- **Typography**: pixel, mono — 32-bit handheld pixel font with crisp labels
- **Icons**: pixel-icons, text-labels — Pixel cartridge art and simple glyphs
- **Background**: dark, gradient, pattern — Dark indigo handheld field with a soft gradient and grid
- **Behaviour**: D-pad tile focus, quick pixel selection, no glass layers
- **Console-specific features**: wide handheld cartridge grid; indigo GBA shell palette; pixel status bar
- **Signature keywords**: Game Boy Advance, GBA, Nintendo · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.5/10** — palette 1.5/2, typography 0/2, layout 0.67/2, icons 1/2, signature 1.33/2
- **Gaps**: Palette misses white (measured share 0) | Typography misses pixel, mono; measured categories: retro-sans | Menu/layout misses cartridge, list; dossier expects: Wide handheld cartridge grid with a compact status line | Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Nintendo
- **Closest console**: gbc (0.8174) — same lineage
- **Evidence**: DOM 16/91 visible elements, fonts ["Trebuchet MS", Arial, sans-serif / "Arial Black", "Trebuchet MS", Arial, sans-serif], colors [blue 89%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/gba-compare.png` · mobile: `docs/console-benchmark/images/gba-mobile.png`

### Game Boy Color (`gbc`) — Nintendo
- **Generation / identity**: Game Boy Color (1998) handheld era · lineage `nintendo-handheld` · confidence high (Documented Game Boy Color hardware and menu conventions)
- **Palette**: black, red, blue, yellow, grey — Handheld LCD with limited saturated colour accents and dark bezel
- **Menu / layout**: cartridge, list, tile-grid — Handheld cartridge list with coloured title tiles
- **Typography**: pixel, mono — Pixel bitmap font, bold small caps
- **Icons**: pixel-icons, text-labels — Pixel cartridge icons and arrow cursor
- **Background**: dark, pattern, solid — Dark handheld bezel around a compact LCD field
- **Behaviour**: D-pad navigation, crisp pixel highlights, no continuous animations
- **Console-specific features**: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor
- **Signature keywords**: Game Boy Color, GBC, Nintendo · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **5.8/10** — palette 0.8/2, typography 1/2, layout 0.67/2, icons 2/2, signature 1.33/2
- **Gaps**: Palette misses red, yellow, grey (measured share 0, 0, 0.0009) | Typography misses pixel; measured categories: mono, retro-sans | Menu/layout misses cartridge, tile-grid; dossier expects: Handheld cartridge list with coloured title tiles | Signature features missing from the rendered home: Nintendo
- **Closest console**: gba (0.8174) — same lineage
- **Evidence**: DOM 24/97 visible elements, fonts ["Courier New", monospace / "Trebuchet MS", Arial, sans-serif], colors [blue 88%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/gbc-compare.png` · mobile: `docs/console-benchmark/images/gbc-mobile.png`

### Sega Genesis (`genesis`) — Sega
- **Generation / identity**: Sega Genesis (1988) 16-bit era · lineage `sega-console` · confidence high (Documented Sega Genesis hardware and menu conventions)
- **Palette**: black, blue, gold, white — Black/charcoal grid with gold "16-bit" accent and blue highlights
- **Menu / layout**: tile-grid, list, side-menu — 16-bit grid of cartridges with bold diagonal/angular focus plate
- **Typography**: retro-sans, display-italic — Bold italic arcade sans, high contrast headers
- **Icons**: pictograms, minimal-glyphs — Pixel/arcade icons and cartridge art
- **Background**: dark, gradient, grid — Dark grid with blue/gold light bands and angular shapes
- **Behaviour**: D-pad tile focus, bold sliding highlight, arcade snappiness
- **Console-specific features**: gold 16-bit accent; angular high-contrast focus plate; dark grid backdrop
- **Signature keywords**: Genesis, SEGA · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.17/10** — palette 0.5/2, typography 2/2, layout 0.67/2, icons 0/2, signature 1/2
- **Gaps**: Palette misses blue, gold, white (measured share 0.0022, 0, 0.0004) | Menu/layout misses list, side-menu; dossier expects: 16-bit grid of cartridges with bold diagonal/angular focus plate | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: SEGA
- **Closest console**: atari7800 (0.9826)
- **Evidence**: DOM 12/83 visible elements, fonts ["Trebuchet MS", Arial, sans-serif / "Arial Black", Impact, sans-serif / "Arial Black", Arial, sans-serif], colors [black 100%]
- **Comparison image**: `docs/console-benchmark/images/genesis-compare.png` · mobile: `docs/console-benchmark/images/genesis-mobile.png`

### GOG Galaxy (`gog`) — CD Projekt
- **Generation / identity**: GOG Galaxy (2008) client era · lineage `gog` · confidence high (Documented GOG Galaxy client conventions)
- **Palette**: dark, violet, purple, white — Dark Galaxy purple/violet gradient with white type
- **Menu / layout**: side-menu, tile-grid, tile-row — Left sidebar with game shelf grid and purple featured band
- **Typography**: modern-sans — Rounded modern sans with light headings
- **Icons**: pictograms, minimal-glyphs — Flat purple-tinted sidebar icons and cover tiles
- **Background**: dark, gradient, radial-glow — Deep purple gradient with soft violet glow
- **Behaviour**: Sidebar + shelf focus, smooth hover and expansion, keyboard friendly
- **Console-specific features**: purple Galaxy gradient; DRM-free shelf framing; sidebar + shelf layout
- **Signature keywords**: GOG, Library, Store · **Avoid**: glassmorphism, generic-dashboard
- **Measured authenticity**: **4.17/10** — palette 1.5/2, typography 0/2, layout 0.67/2, icons 0/2, signature 2/2
- **Gaps**: Palette misses white (measured share 0.0019) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses side-menu, tile-grid; dossier expects: Left sidebar with game shelf grid and purple featured band | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: steambigpicture (0.7096)
- **Evidence**: DOM 183/267 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / Arial], colors [blue 53%, indigo 32%, black 15%]
- **Comparison image**: `docs/console-benchmark/images/gog-compare.png` · mobile: `docs/console-benchmark/images/gog-mobile.png`

### Atari Jaguar (`jaguar`) — Atari
- **Generation / identity**: Atari Jaguar (1993) 64-bit era · lineage `atari` · confidence medium (Documented Atari Jaguar hardware conventions)
- **Palette**: black, red, silver, white — Black Jaguar shell with silver type and aggressive red accents
- **Menu / layout**: tile-grid, list, cartridge — Angular cartridge grid with dark metallic plates and red focus
- **Typography**: retro-sans, display-italic — Heavy italic techno sans with 64-bit era labelling
- **Icons**: pictograms, minimal-glyphs — Angular techno glyphs and Jaguar emblem
- **Background**: dark, gradient, radial-glow — Dark metallic gradient with a red light streak
- **Behaviour**: Bold angular focus movement, red plate selection, D-pad
- **Console-specific features**: angular Jaguar emblem; red/black techno palette; metallic cartridge plates
- **Signature keywords**: Jaguar, Atari · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.67/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 0/2, signature 2/2
- **Gaps**: Palette misses silver, white (measured share 0.0016, 0.0003) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses list, cartridge; dossier expects: Angular cartridge grid with dark metallic plates and red focus | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: atari7800 (0.9876) — same lineage
- **Evidence**: DOM 12/83 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [red 9%, black 91%]
- **Comparison image**: `docs/console-benchmark/images/jaguar-compare.png` · mobile: `docs/console-benchmark/images/jaguar-mobile.png`

### Atari Lynx (`lynx`) — Atari
- **Generation / identity**: Atari Lynx (1989) handheld era · lineage `atari-handheld` · confidence medium (Documented Atari Lynx hardware conventions)
- **Palette**: black, white, red, grey — Black handheld shell with bright LCD palette and red accent
- **Menu / layout**: tile-grid, list, cartridge — Wide handheld screen with cartridge tile grid and compact status
- **Typography**: pixel, mono — Handheld pixel font with clear block labels
- **Icons**: pixel-icons, text-labels — Pixel cartridge art and simple arrows
- **Background**: dark, gradient, pattern — Dark handheld field with subtle LCD grid pattern
- **Behaviour**: D-pad tile focus, crisp pixel selection, no continuous animation
- **Console-specific features**: wide handheld LCD framing; pixel cartridge grid; red Lynx accent
- **Signature keywords**: Atari Lynx, Lynx, Atari · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **3/10** — palette 0.5/2, typography 0/2, layout 0/2, icons 1/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses white, red, grey (measured share 0, 0, 0.0016) | Typography misses pixel, mono; measured categories: retro-sans | Menu/layout misses tile-grid, list, cartridge; dossier expects: Wide handheld screen with cartridge tile grid and compact status | Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji) | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: gamegear (0.8128)
- **Evidence**: DOM 19/93 visible elements, fonts ["Helvetica Neue", Arial, sans-serif], colors [blue 8%, brown 4%, black 88%]
- **Comparison image**: `docs/console-benchmark/images/lynx-compare.png` · mobile: `docs/console-benchmark/images/lynx-mobile.png`

### Master System (`mastersystem`) — Sega
- **Generation / identity**: Master System (1985) era · lineage `sega-console` · confidence high (Documented Master System menu conventions)
- **Palette**: blue, white, black, red — Sega blue background, white text, black frame and red selection
- **Menu / layout**: list, side-menu, tile-grid — Blue Master System menu with left menu column and cartridge grid
- **Typography**: pixel, mono, display-italic — Bold pixel labels and italic Sega wordmark
- **Icons**: pixel-icons, pictograms — Pixel icons and simple cartridge thumbnails
- **Background**: dark, blue, gradient, grid — Deep Sega blue gradient with a pixel grid pattern
- **Behaviour**: D-pad tile/list focus, hard blue selection plate, quick transitions
- **Console-specific features**: Sega blue menu field; left column plus cartridge grid; red selection accent
- **Signature keywords**: Master System, SEGA · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **5.83/10** — palette 1.5/2, typography 0/2, layout 1.33/2, icons 1/2, signature 2/2
- **Gaps**: Palette misses red (measured share 0.0011) | Typography misses pixel, mono, display-italic; measured categories: retro-sans | Menu/layout misses tile-grid; dossier expects: Blue Master System menu with left menu column and cartridge grid | Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji)
- **Closest console**: gba (0.7144)
- **Evidence**: DOM 25/97 visible elements, fonts ["Trebuchet MS", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [blue 86%, black 10%, white 4%]
- **Comparison image**: `docs/console-benchmark/images/mastersystem-compare.png` · mobile: `docs/console-benchmark/images/mastersystem-mobile.png`

### Mega Drive (`megadrive`) — Sega
- **Generation / identity**: Mega Drive (1988) 16-bit era · lineage `sega-console` · confidence high (Documented Mega Drive hardware and menu conventions)
- **Palette**: black, blue, gold, white — Same 16-bit black/blue/gold identity as Genesis, PAL naming
- **Menu / layout**: tile-grid, list, side-menu — 16-bit cartridge grid with angular focus and Mega Drive wordmark
- **Typography**: retro-sans, display-italic — Bold italic arcade sans with high contrast headings
- **Icons**: pictograms, minimal-glyphs — Arcade-style icons and cartridge thumbnails
- **Background**: dark, gradient, grid — Dark grid with blue/gold light bands
- **Behaviour**: D-pad tile focus, bold highlight movement, arcade timing
- **Console-specific features**: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate
- **Signature keywords**: Mega Drive, SEGA · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.67/10** — palette 1/2, typography 2/2, layout 0.67/2, icons 0/2, signature 1/2
- **Gaps**: Palette misses gold, white (measured share 0.0008, 0) | Menu/layout misses tile-grid, side-menu; dossier expects: 16-bit cartridge grid with angular focus and Mega Drive wordmark | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: SEGA
- **Closest console**: sega32x (0.9828) — same lineage
- **Evidence**: DOM 13/84 visible elements, fonts ["Arial Black", Arial, sans-serif], colors [blue 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/megadrive-compare.png` · mobile: `docs/console-benchmark/images/megadrive-mobile.png`

### MSX (`msx`) — ASCII / Microsoft
- **Generation / identity**: MSX (1983) BASIC era · lineage `ascii` · confidence high (Documented MSX boot / BASIC screen conventions)
- **Palette**: blue, white, black, cyan — MSX deep blue screen with white/cyan text
- **Menu / layout**: terminal, list, side-menu — MSX BASIC terminal with cartridge slots and command prompt
- **Typography**: pixel, mono — MSX character ROM pixel monospace
- **Icons**: pixel-icons, text-labels — Character glyphs and text labels
- **Background**: dark, blue, solid, gradient — Deep blue MSX screen with a cyan border
- **Behaviour**: Keyboard terminal plus D-pad list focus, cursor, no modern motion
- **Console-specific features**: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border
- **Signature keywords**: MSX, BASIC, READY · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **6.16/10** — palette 1.5/2, typography 1/2, layout 1.33/2, icons 1/2, signature 1.33/2
- **Gaps**: Palette misses cyan (measured share 0) | Typography misses pixel; measured categories: mono | Menu/layout misses side-menu; dossier expects: MSX BASIC terminal with cartridge slots and command prompt | Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: READY
- **Closest console**: gbc (0.6587)
- **Evidence**: DOM 17/90 visible elements, fonts ["Courier New", monospace], colors [blue 87%, black 10%, white 3%]
- **Comparison image**: `docs/console-benchmark/images/msx-compare.png` · mobile: `docs/console-benchmark/images/msx-mobile.png`

### Nintendo 64 (`n64`) — Nintendo
- **Generation / identity**: Nintendo 64 (1996) 64-bit era · lineage `nintendo-home` · confidence high (Documented Nintendo 64 hardware and interface conventions)
- **Palette**: black, red, green, blue, yellow — Black console with the four N64 button colours as accents
- **Menu / layout**: tile-grid, list, cartridge — Bold 3D-styled tile grid with chunky focus plate and 3D logo mark
- **Typography**: retro-sans, display-italic — Heavy italic 64 wordmark and bold sans labels
- **Icons**: pictograms, drawn-mark — Chunky 3D-style icons and the N64 logo seal
- **Background**: dark, gradient, radial-glow — Dark field with coloured N64 light streaks and bevel depth
- **Behaviour**: Large tile focus with 3D press feel, D-pad and stick navigation
- **Console-specific features**: four-colour N64 button accents; chunky bevel focus plate; 3D 64 wordmark
- **Signature keywords**: Nintendo 64, N64, Nintendo · **Avoid**: glassmorphism, modern-cards, generic-dashboard
- **Measured authenticity**: **5.37/10** — palette 1.2/2, typography 1/2, layout 0.67/2, icons 1/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses green, yellow (measured share 0, 0.0003) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses tile-grid, cartridge; dossier expects: Bold 3D-styled tile grid with chunky focus plate and 3D logo mark | Iconography misses pictograms (0 icon marks, 0 svg, 0 emoji) | Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 2 large-radius surfaces or card classes
- **Closest console**: saturn (0.6041)
- **Evidence**: DOM 29/107 visible elements, fonts ["Trebuchet MS", Arial, sans-serif / Arial], colors [red 9%, blue 55%, violet 2%, black 32%]
- **Comparison image**: `docs/console-benchmark/images/n64-compare.png` · mobile: `docs/console-benchmark/images/n64-mobile.png`

### SNK Neo Geo (`neogeo`) — SNK
- **Generation / identity**: SNK Neo Geo AES (1990) arcade era · lineage `snk` · confidence high (Documented Neo Geo AES hardware and arcade conventions)
- **Palette**: red, black, white, gold — Neo Geo red/black arcade cabinet palette with white and gold type
- **Menu / layout**: tile-grid, list, side-menu — Arcade cartridge shelf with bold red headers and gold accents
- **Typography**: retro-sans, display-italic — Heavy arcade sans with NEO·GEO wordmark
- **Icons**: pictograms, minimal-glyphs — Arcade badges and chunky icons
- **Background**: dark, gradient, radial-glow — Black/red arcade gradient with warm gold glow
- **Behaviour**: D-pad arcade selection, heavy highlight movement, attract-like energy
- **Console-specific features**: NEO·GEO wordmark treatment; red/gold arcade palette; heavy arcade focus plate
- **Signature keywords**: NEO, GEO, SNK · **Avoid**: glassmorphism, modern-cards
- **Measured authenticity**: **6/10** — palette 1/2, typography 2/2, layout 0.67/2, icons 1/2, signature 1.33/2
- **Gaps**: Palette misses white, gold (measured share 0.0002, 0.0005) | Menu/layout misses tile-grid, side-menu; dossier expects: Arcade cartridge shelf with bold red headers and gold accents | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: SNK
- **Closest console**: turbografx16 (0.6517)
- **Evidence**: DOM 17/90 visible elements, fonts ["Arial Black", Arial, sans-serif / "Arial Black", Impact, sans-serif / "Helvetica Neue", Arial, sans-serif], colors [red 18%, black 82%]
- **Comparison image**: `docs/console-benchmark/images/neogeo-compare.png` · mobile: `docs/console-benchmark/images/neogeo-mobile.png`

### Neo Geo Pocket (`neogeopocket`) — SNK
- **Generation / identity**: Neo Geo Pocket (1998) handheld era · lineage `snk` · confidence high (Documented Neo Geo Pocket hardware conventions)
- **Palette**: white, blue, black, red — White handheld shell with blue/black LCD and red SNK accent
- **Menu / layout**: cartridge, tile-grid, list — Compact handheld cartridge grid with a status strip
- **Typography**: pixel, mono — Handheld pixel font with compact labels
- **Icons**: pixel-icons, text-labels — Pixel cartridge icons and small arrow cursor
- **Background**: dark, gradient, pattern — Dark handheld LCD field with subtle blue grid
- **Behaviour**: Stick/D-pad tile focus, instant pixel selection, no modern blur
- **Console-specific features**: handheld SNK shell palette; pixel cartridge grid; compact status strip
- **Signature keywords**: Neo Geo, SNK, Pocket · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.17/10** — palette 1/2, typography 0/2, layout 0.67/2, icons 1/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses white, red (measured share 0, 0.0006) | Typography misses pixel, mono; measured categories: retro-sans | Menu/layout misses cartridge, tile-grid; dossier expects: Compact handheld cartridge grid with a status strip | Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji) | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: gamegear (0.5638)
- **Evidence**: DOM 22/94 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [green 20%, blue 6%, black 73%]
- **Comparison image**: `docs/console-benchmark/images/neogeopocket-compare.png` · mobile: `docs/console-benchmark/images/neogeopocket-mobile.png`

### Nintendo Entertainment System (`nes`) — Nintendo
- **Generation / identity**: Nintendo Entertainment System (1983) 8-bit era · lineage `nintendo-home` · confidence high (Documented NES hardware and 8-bit menu conventions)
- **Palette**: grey, red, black, white — Grey console plastic, cartridge red, black screen, white pixel text
- **Menu / layout**: cartridge, list, tile-grid — Cartridge-style list with 8-bit spacing and simple focus arrow
- **Typography**: pixel, mono — Bitmap/pixel typeface, uppercase labels, no anti-aliased modern sans
- **Icons**: pixel-icons, text-labels — Pixel-drawn arrows and cartridge glyphs, textual labels
- **Background**: dark, solid, pattern — Near-black CRT field with a pixel grid or cartridge frame
- **Behaviour**: D-pad list movement, immediate pixel selection, no glass or glow
- **Console-specific features**: 8-bit cartridge shelf metaphor; pixel focus arrow; grey/red NES hardware palette
- **Signature keywords**: Nintendo, NES, cartridge · **Avoid**: glassmorphism, neon-glow, modern-cards, generic-dashboard
- **Measured authenticity**: **7.16/10** — palette 1.5/2, typography 1/2, layout 1.33/2, icons 2/2, signature 1.33/2
- **Gaps**: Palette misses white (measured share 0.0002) | Typography misses pixel; measured categories: mono | Menu/layout misses tile-grid; dossier expects: Cartridge-style list with 8-bit spacing and simple focus arrow | Signature features missing from the rendered home: cartridge
- **Closest console**: atari2600 (0.705)
- **Evidence**: DOM 27/101 visible elements, fonts ["Courier New", monospace], colors [red 5%, black 91%, grey 3%]
- **Comparison image**: `docs/console-benchmark/images/nes-compare.png` · mobile: `docs/console-benchmark/images/nes-mobile.png`

### PC Gaming Desktop (`pcdesktop`) — PC
- **Generation / identity**: PC desktop gaming (1995) launcher era · lineage `pc` · confidence medium (Documented PC desktop gaming launcher conventions)
- **Palette**: dark, blue, grey, white — Dark desktop utility with blue accents and grey window chrome
- **Menu / layout**: dashboard, tile-grid, side-menu — Desktop-style launcher with window/panel frame and library grid
- **Typography**: modern-sans, mono — Crisp utility sans with monospace technical labels
- **Icons**: pictograms, minimal-glyphs — Compact desktop icons and window controls
- **Background**: dark, gradient, grid — Dark desktop field with a subtle grid/window frame
- **Behaviour**: Pointer-first desktop focus, window/panel layering, keyboard shortcuts
- **Console-specific features**: windowed desktop frame; library grid + details panel; utility chrome typography
- **Signature keywords**: PC, Desktop, Library · **Avoid**: glassmorphism
- **Measured authenticity**: **6/10** — palette 2/2, typography 0/2, layout 0/2, icons 2/2, signature 2/2
- **Gaps**: Typography misses modern-sans, mono; measured categories: retro-sans | Menu/layout misses dashboard, tile-grid, side-menu; dossier expects: Desktop-style launcher with window/panel frame and library grid
- **Closest console**: steambigpicture (0.5897)
- **Evidence**: DOM 117/201 visible elements, fonts [Tahoma, "Helvetica Neue", Arial, sans-serif], colors [cyan 9%, blue 79%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/pcdesktop-compare.png` · mobile: `docs/console-benchmark/images/pcdesktop-mobile.png`

### NEC PC Engine (`pcengine`) — NEC
- **Generation / identity**: NEC PC Engine (1987) HuCard era · lineage `nec` · confidence high (Documented PC Engine hardware conventions)
- **Palette**: white, black, orange, grey — White PC Engine shell, orange HuCard accent, dark screen
- **Menu / layout**: tile-grid, list, cartridge — HuCard shelf grid with compact console label strip
- **Typography**: retro-sans, display-italic — Clean 80s Japanese console sans with bold PC Engine mark
- **Icons**: pictograms, minimal-glyphs — HuCard cards and simple orange focus marks
- **Background**: dark, gradient, pattern — Dark field with orange/white technical pattern
- **Behaviour**: D-pad tile focus, orange selection plate, simple snappy motion
- **Console-specific features**: HuCard card grid; white/orange PC Engine hardware palette; compact label strip
- **Signature keywords**: PC Engine, NEC, HuCard · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **3.34/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 0/2, signature 0.67/2
- **Gaps**: Palette misses white, grey (measured share 0.0012, 0.0017) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses tile-grid, cartridge; dossier expects: HuCard shelf grid with compact console label strip | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: NEC, HuCard
- **Closest console**: switch (0.7909)
- **Evidence**: DOM 12/83 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [yellow 88%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/pcengine-compare.png` · mobile: `docs/console-benchmark/images/pcengine-mobile.png`

### PlayStation (`ps1`) — Sony
- **Generation / identity**: PlayStation (1994) BIOS / CD Player era · lineage `playstation` · confidence high (Documented PlayStation BIOS / CD Player menu conventions)
- **Palette**: black, blue, grey, white — Deep navy grid screen, sharp blue lines, reversed white selection
- **Menu / layout**: side-menu, list, memory-card, disc-list — Main menu column (CD Player, Memory Card) beside the disc list
- **Typography**: mono, retro-sans, display-italic — Small monospaced caps and labels, italic PlayStation wordmark
- **Icons**: text-labels, drawn-mark — Tiny geometric menu marks and text labels, no glossy icons
- **Background**: dark, grid, gradient — Flat navy screen with faint square grid lines
- **Behaviour**: Column-and-list focus, instant reversed selection, no glass, no cinematic easing
- **Console-specific features**: CD Player / Memory Card menu column; reversed-out selection bar; disc count line
- **Signature keywords**: CD PLAYER, MEMORY CARD, PlayStation · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **10/10** — palette 2/2, typography 2/2, layout 2/2, icons 2/2, signature 2/2
- **Closest console**: steamdeck (0.5718)
- **Evidence**: DOM 35/110 visible elements, fonts ["Courier New", monospace / "Arial Black", "Helvetica Neue", Arial, sans-serif / "Trebuchet MS", "Lucida Grande", Arial, sans-serif], colors [blue 83%, black 11%, grey 6%]
- **Comparison image**: `docs/console-benchmark/images/ps1-compare.png` · mobile: `docs/console-benchmark/images/ps1-mobile.png`

### PlayStation 2 (`ps2`) — Sony
- **Generation / identity**: PlayStation 2 (2000) Browser / System Configuration era · lineage `playstation` · confidence high (Documented PlayStation 2 browser and system menu conventions)
- **Palette**: black, blue, white, grey — Blue-black background with blue particle light and white type
- **Menu / layout**: list, side-menu, memory-card, disc-list — Browser screen with Memory Card and disc entries in a vertical list
- **Typography**: retro-sans, display-italic — Clean console sans with italic PlayStation wordmark
- **Icons**: text-labels, drawn-mark — Small line/pixel glyphs beside plain text labels
- **Background**: dark, gradient, radial-glow — Blue ocean / particle tower atmosphere behind the browser
- **Behaviour**: Vertical browser list with default and Memory Card columns, steady focus
- **Console-specific features**: Memory Card (PS2) column; Browser / System Configuration vocabulary; blue particle background
- **Signature keywords**: Browser, Memory Card, PlayStation 2 · **Avoid**: glassmorphism, modern-cards, generic-dashboard
- **Measured authenticity**: **5.67/10** — palette 1.5/2, typography 1/2, layout 1.5/2, icons 2/2, signature 0.67/2, penalty -1
- **Gaps**: Palette misses white (measured share 0.0001) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses memory-card; dossier expects: Browser screen with Memory Card and disc entries in a vertical list | Signature features missing from the rendered home: Memory Card, PlayStation 2 | Anti-authenticity patterns: glassmorphism: backdrop-filter is used on 1 element(s); modern-cards: 14 large-radius surfaces or card classes
- **Anti-patterns**: glassmorphism: backdrop-filter is used on 1 element(s); modern-cards: 14 large-radius surfaces or card classes
- **Closest console**: xbox360 (0.5716)
- **Evidence**: DOM 64/128 visible elements, fonts [Arial / "Helvetica Neue", Arial, sans-serif], colors [blue 70%, black 14%, grey 16%]
- **Comparison image**: `docs/console-benchmark/images/ps2-compare.png` · mobile: `docs/console-benchmark/images/ps2-mobile.png`

### PlayStation 3 (`ps3`) — Sony
- **Generation / identity**: PlayStation 3 (2006) XMB era · lineage `playstation` · confidence high (Documented PlayStation 3 XrossMediaBar conventions)
- **Palette**: black, blue, grey, white — Near-black glass with blue wave hue that shifts by month
- **Menu / layout**: horizontal-bar, tabs, list — Cross Media Bar of category icons with vertical item columns beneath
- **Typography**: modern-sans, retro-sans — Fine light sans with wide tracking; small category labels
- **Icons**: pictograms, minimal-glyphs, drawn-mark — Glossy pictogram category icons along the XMB track
- **Background**: dark, wave, radial-glow — Animated ribbon wave in the selected month hue
- **Behaviour**: Left/right category navigation on a horizontal track, vertical list per category
- **Console-specific features**: horizontal XMB category track; month-hue wave background; cursor glow at the focal point
- **Signature keywords**: XMB, Game, Settings, Video · **Avoid**: generic-dashboard, modern-cards
- **Measured authenticity**: **8/10** — palette 1.5/2, typography 1/2, layout 2/2, icons 2/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses white (measured share 0.001) | Typography misses modern-sans; measured categories: retro-sans | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: xbox (0.4775)
- **Evidence**: DOM 84/249 visible elements, fonts ["Trebuchet MS", "Helvetica Neue", Arial, sans-serif / Arial], colors [green 48%, black 46%, grey 6%]
- **Comparison image**: `docs/console-benchmark/images/ps3-compare.png` · mobile: `docs/console-benchmark/images/ps3-mobile.png`

### PlayStation 4 (`ps4`) — Sony
- **Generation / identity**: PlayStation 4 (2013) home row era · lineage `playstation` · confidence high (Documented PlayStation 4 home screen conventions)
- **Palette**: black, blue, white, grey — Blue-black wave background, white tiles and blue focus glow
- **Menu / layout**: tile-row, horizontal-bar, list — Single horizontal row of content tiles with a selected-game panel above
- **Typography**: modern-sans, retro-sans — Clean modern sans, medium weight, generous size for the selected title
- **Icons**: minimal-glyphs, text-labels, drawn-mark — Small flat line icons for system actions, large art tiles for games
- **Background**: dark, blue, gradient, wave — Blue flowing wave and dimmed key-art world behind the row
- **Behaviour**: Horizontal tile focus, tile expands with details below, smooth row scroll
- **Console-specific features**: horizontal content row; selected tile expands; blue wave background
- **Signature keywords**: PlayStation, Home, Store, Library · **Avoid**: generic-dashboard, neon-glow
- **Measured authenticity**: **5.67/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 2/2, signature 1/2
- **Gaps**: Palette misses white, grey (measured share 0, 0.0002) | Typography misses retro-sans; measured categories: modern-sans | Menu/layout misses tile-row, horizontal-bar; dossier expects: Single horizontal row of content tiles with a selected-game panel above | Signature features missing from the rendered home: Home, Library
- **Closest console**: megadrive (0.8654)
- **Evidence**: DOM 23/92 visible elements, fonts ["Helvetica Neue", "SF Pro Text", Arial, sans-serif], colors [blue 88%, black 12%]
- **Comparison image**: `docs/console-benchmark/images/ps4-compare.png` · mobile: `docs/console-benchmark/images/ps4-mobile.png`

### PlayStation 5 (`ps5`) — Sony
- **Generation / identity**: PlayStation 5 (2020) cinematic home era · lineage `playstation` · confidence high (Documented PlayStation 5 control centre / home conventions)
- **Palette**: black, white, grey, blue — Deep black world, white light typography, minimal coloured chrome
- **Menu / layout**: tile-row, horizontal-bar, list — Cinematic horizontal strip of game tiles with a large selected form
- **Typography**: modern-sans — Large light-weight title with tight tracking; micro tracked kicker
- **Icons**: minimal-glyphs, drawn-mark — Hairline glyphs and text actions (Play, Details, Store), no boxes
- **Background**: dark, gradient, radial-glow, noise — Dark ambient art with film grain and soft radial light
- **Behaviour**: Tile strip grows the selected tile, details as a sheet, subtle cinematic crossfade
- **Console-specific features**: asymmetric selected tile strip; grain-lit dark world; borderless text actions
- **Signature keywords**: STORE, PLAY, DETAILS · **Avoid**: generic-dashboard, modern-cards
- **Measured authenticity**: **6.5/10** — palette 0.5/2, typography 2/2, layout 0/2, icons 2/2, signature 2/2
- **Gaps**: Palette misses white, grey, blue (measured share 0, 0.001, 0.0021) | Menu/layout misses tile-row, horizontal-bar, list; dossier expects: Cinematic horizontal strip of game tiles with a large selected form
- **Closest console**: xboxseries (0.832)
- **Evidence**: DOM 32/167 visible elements, fonts ["Helvetica Neue", "SF Pro Display", Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif], colors [black 100%]
- **Comparison image**: `docs/console-benchmark/images/ps5-compare.png` · mobile: `docs/console-benchmark/images/ps5-mobile.png`

### PSP (`psp`) — Sony
- **Generation / identity**: PSP (2004) XMB era · lineage `playstation` · confidence high (Documented PSP XMB conventions)
- **Palette**: black, blue, grey, white — Glossy black bezel with blue wave light and white type
- **Menu / layout**: horizontal-bar, tabs, list — XMB categories across with a vertical column per category
- **Typography**: modern-sans, retro-sans — Compact light sans scaled for a handheld screen
- **Icons**: pictograms, minimal-glyphs — Glossy rounded category icons on the XMB track
- **Background**: dark, wave, radial-glow — Blue wavy ribbon across a dark glass screen
- **Behaviour**: Shoulder-button category motion, vertical item column, handheld density
- **Console-specific features**: XMB bar adapted to a handheld; wavy blue ribbon; compact category columns
- **Signature keywords**: XMB, Game, Settings, PSP · **Avoid**: generic-dashboard, modern-cards
- **Measured authenticity**: **6.17/10** — palette 1.5/2, typography 1/2, layout 0.67/2, icons 2/2, signature 1.5/2, penalty -0.5
- **Gaps**: Palette misses white (measured share 0.001) | Typography misses modern-sans; measured categories: retro-sans, display-italic | Menu/layout misses horizontal-bar, tabs; dossier expects: XMB categories across with a vertical column per category | Signature features missing from the rendered home: XMB | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: wii (0.6885)
- **Evidence**: DOM 55/124 visible elements, fonts ["Avenir Next", "Helvetica Neue", Arial, sans-serif / Arial], colors [blue 88%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/psp-compare.png` · mobile: `docs/console-benchmark/images/psp-mobile.png`

### PS Vita (`psvita`) — Sony
- **Generation / identity**: PS Vita (2011) LiveArea bubble era · lineage `playstation` · confidence high (Documented PS Vita LiveArea conventions)
- **Palette**: black, blue, cyan, white — Dark glass with cyan-blue glow and white bubble labels
- **Menu / layout**: bubble-home, tile-grid — LiveArea bubbles scattered with a page of icons around the active bubble
- **Typography**: modern-sans, rounded — Soft rounded sans on bubble labels and page markers
- **Icons**: pictograms, minimal-glyphs — Glossy round app icons on floating bubbles
- **Background**: dark, gradient, radial-glow — Dark blue gradient with light bloom behind the bubbles
- **Behaviour**: Bubble focus expands the LiveArea with horizontal page switching
- **Console-specific features**: bubble-shaped LiveArea home; page marker dots; expanded active bubble
- **Signature keywords**: bubble, LiveArea, PS Vita · **Avoid**: generic-dashboard, modern-cards
- **Measured authenticity**: **3.17/10** — palette 1/2, typography 0/2, layout 0/2, icons 2/2, signature 0.67/2, penalty -0.5
- **Gaps**: Palette misses cyan, white (measured share 0, 0) | Typography misses modern-sans, rounded; measured categories: retro-sans | Menu/layout misses bubble-home, tile-grid; dossier expects: LiveArea bubbles scattered with a page of icons around the active bubble | Signature features missing from the rendered home: bubble, LiveArea | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: megadrive (0.9265)
- **Evidence**: DOM 20/85 visible elements, fonts ["Avenir Next", "Helvetica Neue", Arial, sans-serif], colors [blue 63%, black 37%]
- **Comparison image**: `docs/console-benchmark/images/psvita-compare.png` · mobile: `docs/console-benchmark/images/psvita-mobile.png`

### Sega Saturn (`saturn`) — Sega
- **Generation / identity**: Sega Saturn (1994) era · lineage `sega-console` · confidence high (Documented Sega Saturn system menu conventions)
- **Palette**: blue, grey, black, white — Saturn blue/grey disc interface with white type and silver rings
- **Menu / layout**: disc-list, tile-grid, tabs — Vertical disc list beside a rotating ring panel and system tabs
- **Typography**: retro-sans, modern-sans — Clean 90s technical sans with wide-tracked small labels
- **Icons**: pictograms, minimal-glyphs — Ring/disc pictograms and technical line icons
- **Background**: dark, gradient, radial-glow — Dark blue-grey gradient with concentric Saturn ring glow
- **Behaviour**: Disc list focus rotates the ring panel, tabs for system areas
- **Console-specific features**: concentric Saturn ring visual; vertical disc list; technical tab strip
- **Signature keywords**: Saturn, SEGA · **Avoid**: glassmorphism, modern-cards
- **Measured authenticity**: **5.5/10** — palette 1/2, typography 1/2, layout 0/2, icons 2/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses grey, white (measured share 0.0003, 0.0003) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses disc-list, tile-grid, tabs; dossier expects: Vertical disc list beside a rotating ring panel and system tabs | Anti-authenticity patterns: modern-cards: 8 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 8 large-radius surfaces or card classes
- **Closest console**: megadrive (0.6661) — same lineage
- **Evidence**: DOM 29/101 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / Arial], colors [blue 71%, black 29%]
- **Comparison image**: `docs/console-benchmark/images/saturn-compare.png` · mobile: `docs/console-benchmark/images/saturn-mobile.png`

### Sega 32X (`sega32x`) — Sega
- **Generation / identity**: Sega 32X (1994) add-on era · lineage `sega-console` · confidence high (Documented Sega 32X hardware conventions)
- **Palette**: black, red, blue, white — Dark hardware black with aggressive red and blue 32X accents
- **Menu / layout**: tile-grid, list, cartridge — Angular cartridge grid with bold 32X badge plate
- **Typography**: retro-sans, display-italic — Heavy italic techno sans with condensed labels
- **Icons**: pictograms, minimal-glyphs — Angular techno glyphs and 32X emblem
- **Background**: dark, gradient, grid — Dark metallic gradient with red/blue light streaks
- **Behaviour**: Fast angular focus movement, bold selection plate, D-pad
- **Console-specific features**: angular 32X emblem; red/blue techno accents; dark metallic plates
- **Signature keywords**: 32X, SEGA · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **5.67/10** — palette 1/2, typography 2/2, layout 0.67/2, icons 0/2, signature 2/2
- **Gaps**: Palette misses red, white (measured share 0.0008, 0.0001) | Menu/layout misses list, cartridge; dossier expects: Angular cartridge grid with bold 32X badge plate | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: megadrive (0.9828) — same lineage
- **Evidence**: DOM 14/85 visible elements, fonts ["Arial Black", Arial, sans-serif], colors [blue 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/sega32x-compare.png` · mobile: `docs/console-benchmark/images/sega32x-mobile.png`

### Sega CD (`segacd`) — Sega
- **Generation / identity**: Sega CD (1991) disc add-on era · lineage `sega-console` · confidence high (Documented Sega CD dashboard conventions)
- **Palette**: blue, black, white, grey — Deep blue disc interface with silver/white type and Sega accents
- **Menu / layout**: disc-list, tile-grid, tabs — Disc-focused shelf with a spinning disc panel and tabs
- **Typography**: retro-sans, display-italic — Modern 90s sans with italic Sega mark and disc labels
- **Icons**: pictograms, minimal-glyphs — Disc and CD audio glyphs, simple line icons
- **Background**: dark, gradient, radial-glow — Blue-black gradient with a CD rainbow light arc
- **Behaviour**: Disc focus expands into details, tab switching, smooth 90s easing
- **Console-specific features**: spinning disc panel; CD rainbow highlight; disc tray list
- **Signature keywords**: Sega CD, SEGA, CD · **Avoid**: glassmorphism, modern-cards
- **Measured authenticity**: **5.17/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 1/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses white, grey (measured share 0.0009, 0.0009) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses tile-grid, tabs; dossier expects: Disc-focused shelf with a spinning disc panel and tabs | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Anti-authenticity patterns: modern-cards: 5 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 5 large-radius surfaces or card classes
- **Closest console**: megadrive (0.6383) — same lineage
- **Evidence**: DOM 20/93 visible elements, fonts ["Helvetica Neue", Arial, sans-serif], colors [blue 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/segacd-compare.png` · mobile: `docs/console-benchmark/images/segacd-mobile.png`

### SG-1000 (`sg1000`) — Sega
- **Generation / identity**: SG-1000 (1983) 8-bit era · lineage `sega-console` · confidence medium (Documented SG-1000 hardware and Sega early menu conventions)
- **Palette**: blue, white, black, red — Sega blue and white with black screen and red accent
- **Menu / layout**: list, cartridge, side-menu — Simple cartridge list with a left title column and blue focus bar
- **Typography**: pixel, mono — Early 8-bit pixel/block font, uppercase labels
- **Icons**: pixel-icons, text-labels — Pixel cartridge marks and text labels
- **Background**: dark, solid, gradient — Dark blue field with simple grid or plain panel
- **Behaviour**: D-pad list focus, simple inverted selection, no animation
- **Console-specific features**: Sega blue title column; simple 8-bit cartridge list; red accent marker
- **Signature keywords**: SG-1000, SEGA · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **6.33/10** — palette 1.5/2, typography 1/2, layout 1.33/2, icons 1/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses white (measured share 0.0003) | Typography misses pixel; measured categories: mono | Menu/layout misses side-menu; dossier expects: Simple cartridge list with a left title column and blue focus bar | Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji) | Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 2 large-radius surfaces or card classes
- **Closest console**: megadrive (0.8048) — same lineage
- **Evidence**: DOM 19/91 visible elements, fonts ["Courier New", monospace], colors [blue 89%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/sg1000-compare.png` · mobile: `docs/console-benchmark/images/sg1000-mobile.png`

### Super Nintendo Entertainment System (`snes`) — Nintendo
- **Generation / identity**: Super Nintendo (1990) 16-bit era · lineage `nintendo-home` · confidence high (Documented SNES hardware and 16-bit UI conventions)
- **Palette**: grey, purple, white, black — SNES grey and purple button colours over a dark cartridge screen
- **Menu / layout**: cartridge, list, tile-grid — Cartridge library with mode-7 inspired framing and pixel focus
- **Typography**: pixel, retro-sans — 16-bit bitmap headers, clean pixel labels
- **Icons**: pixel-icons, text-labels — Pixel icons and cartridge label marks
- **Background**: dark, pattern, gradient — Dark gradient with 16-bit border pattern and subtle parallax
- **Behaviour**: D-pad navigation, immediate pixel highlight, no modern blur
- **Console-specific features**: 16-bit cartridge framing; purple/grey SNES button palette; pixel mode headers
- **Signature keywords**: Super Nintendo, SNES, Nintendo · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **6.33/10** — palette 1/2, typography 1/2, layout 1.33/2, icons 1/2, signature 2/2
- **Gaps**: Palette misses grey, white (measured share 0.0005, 0.0003) | Typography misses pixel; measured categories: retro-sans | Menu/layout misses tile-grid; dossier expects: Cartridge library with mode-7 inspired framing and pixel focus | Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji)
- **Closest console**: 3do (0.7192)
- **Evidence**: DOM 21/93 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [indigo 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/snes-compare.png` · mobile: `docs/console-benchmark/images/snes-mobile.png`

### Steam Desktop (`steam`) — Valve
- **Generation / identity**: Steam Desktop (2003) client era · lineage `steam` · confidence high (Documented Steam desktop client conventions)
- **Palette**: dark, blue, cyan, white, grey — Charcoal-blue Steam client with cyan accents and white type
- **Menu / layout**: side-menu, tile-row, list — Left library sidebar with a wide game list and a featured row
- **Typography**: modern-sans — Compact neutral sans with bold headers and small metadata
- **Icons**: pictograms, minimal-glyphs — Flat line sidebar icons and game cover tiles
- **Background**: dark, gradient, grid — Dark blue-grey client background with subtle gradient
- **Behaviour**: Sidebar + library list focus, hover highlights, smooth row scrolling
- **Console-specific features**: left library sidebar; library list density; cyan Steam accent
- **Signature keywords**: Steam, Library, Store · **Avoid**: glassmorphism, generic-dashboard
- **Measured authenticity**: **4.13/10** — palette 0.8/2, typography 0/2, layout 1.33/2, icons 0/2, signature 2/2
- **Gaps**: Palette misses cyan, white, grey (measured share 0, 0.0005, 0.002) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses tile-row; dossier expects: Left library sidebar with a wide game list and a featured row | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: segacd (0.571)
- **Evidence**: DOM 191/300 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / Arial / "Motiva Sans", "Helvetica Neue", Arial, sans-serif], colors [blue 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/steam-compare.png` · mobile: `docs/console-benchmark/images/steam-mobile.png`

### Steam Big Picture (`steambigpicture`) — Valve
- **Generation / identity**: Steam Big Picture (2012) couch era · lineage `steam` · confidence high (Documented Steam Big Picture conventions)
- **Palette**: dark, blue, cyan, white — Dark blue couch UI with bright cyan focus and white type
- **Menu / layout**: tile-row, tile-grid, horizontal-bar — Full-screen horizontal game row with large focus tiles
- **Typography**: modern-sans — Large readable sans sized for a TV at a distance
- **Icons**: pictograms, minimal-glyphs — Large flat controller-friendly icons
- **Background**: dark, gradient, radial-glow — Blue-black ambient gradient with soft glow behind the row
- **Behaviour**: Gamepad-first large tile focus, shoulder-tab sections, big easing
- **Console-specific features**: TV-scale tile row; controller-first focus plate; large metadata panel
- **Signature keywords**: Big Picture, Steam, Library · **Avoid**: glassmorphism, modern-cards
- **Measured authenticity**: **4.33/10** — palette 1/2, typography 0/2, layout 1.33/2, icons 0/2, signature 2/2
- **Gaps**: Palette misses cyan, white (measured share 0, 0.0024) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses tile-grid; dossier expects: Full-screen horizontal game row with large focus tiles | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
- **Closest console**: gog (0.7096)
- **Evidence**: DOM 136/220 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / Arial], colors [blue 90%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/steambigpicture-compare.png` · mobile: `docs/console-benchmark/images/steambigpicture-mobile.png`

### Steam Deck Gaming Mode (`steamdeck`) — Valve
- **Generation / identity**: Steam Deck (2022) Gaming Mode era · lineage `steam` · confidence high (Documented Steam Deck Gaming Mode conventions)
- **Palette**: dark, blue, cyan, white, black — Black handheld shell with blue/cyan SteamOS accents
- **Menu / layout**: tile-row, side-menu, dashboard — Recent games row plus library list with a quick-access overlay
- **Typography**: modern-sans — Compact readable sans with small metadata and big titles
- **Icons**: pictograms, minimal-glyphs — Compact line icons and a quick-access bar
- **Background**: dark, gradient, radial-glow — Dark SteamOS gradient with cyan glow
- **Behaviour**: Touch/stick hybrid focus, quick-access panel, resume-friendly tiles
- **Console-specific features**: handheld SteamOS layout; quick-access overlay; resume tile emphasis
- **Signature keywords**: Steam Deck, Library, Quick · **Avoid**: glassmorphism, generic-dashboard
- **Measured authenticity**: **4.2/10** — palette 1.2/2, typography 0/2, layout 1.33/2, icons 1/2, signature 0.67/2
- **Gaps**: Palette misses cyan, white (measured share 0, 0.0006) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses side-menu; dossier expects: Recent games row plus library list with a quick-access overlay | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Library, Quick
- **Closest console**: ps1 (0.5718)
- **Evidence**: DOM 119/204 visible elements, fonts ["Helvetica Neue", Arial, sans-serif], colors [blue 75%, black 25%]
- **Comparison image**: `docs/console-benchmark/images/steamdeck-compare.png` · mobile: `docs/console-benchmark/images/steamdeck-mobile.png`

### Nintendo Switch (`switch`) — Nintendo
- **Generation / identity**: Nintendo Switch (2017) HOME menu era · lineage `nintendo-home` · confidence high (Documented Switch HOME menu conventions)
- **Palette**: black, white, red, blue — Black/white HOME menu, red icon accent, blue Joy-Con accent
- **Menu / layout**: tile-row, tile-grid, list — Single horizontal row of square game tiles with a compact status bar
- **Typography**: modern-sans — Clean neutral sans, medium weights, small uppercase labels
- **Icons**: minimal-glyphs, pictograms — Simple line round icons in the bottom bar
- **Background**: dark, gradient, radial-glow — Neutral dark-grey theme with soft vignette, no busy environment
- **Behaviour**: Single horizontal tile row, tile grows on focus, fast snappy easing
- **Console-specific features**: one-row square tiles; bottom system icon bar; red Joy-Con accent
- **Signature keywords**: Switch, Nintendo, HOME · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **3.34/10** — palette 1/2, typography 0/2, layout 0.67/2, icons 1/2, signature 0.67/2
- **Gaps**: Palette misses red, blue (measured share 0.0006, 0.0023) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses tile-row, tile-grid; dossier expects: Single horizontal row of square game tiles with a compact status bar | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Nintendo, HOME
- **Closest console**: atari5200 (0.8126)
- **Evidence**: DOM 13/86 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [black 10%, white 90%]
- **Comparison image**: `docs/console-benchmark/images/switch-compare.png` · mobile: `docs/console-benchmark/images/switch-mobile.png`

### Nintendo Switch 2 (`switch2`) — Nintendo
- **Generation / identity**: Nintendo Switch 2 (2025) HOME era · lineage `nintendo-home` · confidence medium (Publicly shown Switch 2 HOME conventions (2025))
- **Palette**: black, white, red — Black and white modern HOME with the red Switch 2 accent
- **Menu / layout**: tile-row, tile-grid, list — Horizontal game tile row with compact system bar and roomier spacing
- **Typography**: modern-sans — Clean modern sans with slightly larger titles than Switch 1
- **Icons**: minimal-glyphs, pictograms — Minimal line icons in a bottom system bar
- **Background**: dark, gradient, radial-glow — Dark neutral theme with soft red-tinted ambient vignette
- **Behaviour**: One-row tile focus, snappy expansion, touch and D-pad friendly
- **Console-specific features**: Switch 2 red accent; roomy single-row tiles; top/bottom system chrome
- **Signature keywords**: Switch 2, Nintendo, HOME · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **3.67/10** — palette 0.67/2, typography 0/2, layout 0.67/2, icons 1/2, signature 1.33/2
- **Gaps**: Palette misses white, red (measured share 0, 0.0001) | Typography misses modern-sans; measured categories: retro-sans | Menu/layout misses tile-row, tile-grid; dossier expects: Horizontal game tile row with compact system bar and roomier spacing | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: HOME
- **Closest console**: gba (0.7273)
- **Evidence**: DOM 17/90 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [blue 43%, black 56%]
- **Comparison image**: `docs/console-benchmark/images/switch2-compare.png` · mobile: `docs/console-benchmark/images/switch2-mobile.png`

### TurboGrafx-16 (`turbografx16`) — NEC
- **Generation / identity**: TurboGrafx-16 (1987) HuCard era · lineage `nec` · confidence high (Documented TurboGrafx-16 hardware conventions)
- **Palette**: white, black, orange, grey — Western TurboGrafx black/orange branding over a dark screen
- **Menu / layout**: tile-grid, list, cartridge — HuCard shelf grid with TurboGrafx badge strip
- **Typography**: retro-sans, display-italic — Bold 80s sans with the TurboGrafx-16 wordmark
- **Icons**: pictograms, minimal-glyphs — HuCard cards and simple orange focus marks
- **Background**: dark, gradient, pattern — Dark field with orange/black technical pattern
- **Behaviour**: D-pad tile focus, orange selection plate, snappy retro motion
- **Console-specific features**: TurboGrafx-16 badge strip; HuCard grid; black/orange branding
- **Signature keywords**: TurboGrafx, NEC, HuCard · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **4.34/10** — palette 1/2, typography 1/2, layout 0.67/2, icons 1/2, signature 0.67/2
- **Gaps**: Palette misses white, grey (measured share 0, 0.0007) | Typography misses display-italic; measured categories: retro-sans | Menu/layout misses tile-grid, cartridge; dossier expects: HuCard shelf grid with TurboGrafx badge strip | Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: NEC, HuCard
- **Closest console**: genesis (0.7852)
- **Evidence**: DOM 15/88 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [brown 6%, black 93%]
- **Comparison image**: `docs/console-benchmark/images/turbografx16-compare.png` · mobile: `docs/console-benchmark/images/turbografx16-mobile.png`

### Nintendo Wii (`wii`) — Nintendo
- **Generation / identity**: Nintendo Wii (2006) Channel menu era · lineage `nintendo-home` · confidence high (Documented Wii Menu channel conventions)
- **Palette**: white, cyan, blue, grey — Clean white Wii Menu, pale blue sky and cyan channel tiles
- **Menu / layout**: channel-grid, tile-grid, bubble-home — Channel grid with clock, disc channel, Mii and hand pointer
- **Typography**: rounded, modern-sans — Rounded friendly sans and a light rounded Wii wordmark
- **Icons**: pictograms, minimal-glyphs — Friendly rounded channel pictograms
- **Background**: light, gradient, wave — Pale blue-white sky gradient with soft light and rounded tiles
- **Behaviour**: Channel focus with large rounded card and pointer/D-pad selection
- **Console-specific features**: channel grid with clock; Mii / disc channel slots; hand pointer metaphor
- **Signature keywords**: Wii, Mii, Channel, Wii Menu · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **7/10** — palette 1/2, typography 1/2, layout 2/2, icons 2/2, signature 1.5/2, penalty -0.5
- **Gaps**: Palette misses white, grey (measured share 0.0014, 0.0018) | Typography misses modern-sans; measured categories: retro-sans, rounded | Signature features missing from the rendered home: Wii Menu | Anti-authenticity patterns: modern-cards: 15 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 15 large-radius surfaces or card classes
- **Closest console**: atari5200 (0.8411)
- **Evidence**: DOM 88/156 visible elements, fonts [Arial / "Arial Rounded MT Bold", "Trebuchet MS", "Helvetica Neue", Arial, sans-serif / "Trebuchet MS", "Helvetica Neue", Arial, sans-serif], colors [blue 89%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/wii-compare.png` · mobile: `docs/console-benchmark/images/wii-mobile.png`

### Nintendo Wii U (`wiiu`) — Nintendo
- **Generation / identity**: Nintendo Wii U (2012) GamePad era · lineage `nintendo-home` · confidence high (Documented Wii U GamePad / WaraWara Plaza conventions)
- **Palette**: white, blue, black, cyan — White and light blue WaraWara Plaza with bright cyan accents
- **Menu / layout**: tile-grid, dashboard, tabs — GamePad-style asymmetrical dashboard: plaza tiles with a TV/secondary panel
- **Typography**: rounded, modern-sans — Rounded sans, light weights, compact Wii U wordmark
- **Icons**: pictograms, minimal-glyphs — Friendly rounded apps icons with Mii faces
- **Background**: light, gradient, radial-glow — Bright blue-white plaza background with soft ambient glow
- **Behaviour**: Dual-screen / GamePad emphasis, tile focus expands with plaza labels
- **Console-specific features**: GamePad screen-in-screen layout; WaraWara plaza tiles; dual-panel asymmetry
- **Signature keywords**: Wii U, Mii, GamePad, WaraWara · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **2.17/10** — palette 1/2, typography 0/2, layout 0.67/2, icons 0/2, signature 0.5/2
- **Gaps**: Palette misses white, cyan (measured share 0, 0) | Typography misses rounded, modern-sans; measured categories: retro-sans | Menu/layout misses dashboard, tabs; dossier expects: GamePad-style asymmetrical dashboard: plaza tiles with a TV/secondary panel | Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Mii, GamePad, WaraWara
- **Closest console**: gbc (0.643)
- **Evidence**: DOM 13/84 visible elements, fonts ["Trebuchet MS", Arial, sans-serif], colors [blue 83%, black 17%]
- **Comparison image**: `docs/console-benchmark/images/wiiu-compare.png` · mobile: `docs/console-benchmark/images/wiiu-mobile.png`

### WonderSwan (`wonderswan`) — Bandai
- **Generation / identity**: WonderSwan (1999) handheld era · lineage `bandai` · confidence medium (Documented WonderSwan hardware conventions)
- **Palette**: grey, teal, black, white — WonderSwan grey/teal handheld shell with monochrome LCD accents
- **Menu / layout**: cartridge, tile-grid, list — Compact handheld cartridge list with a simple title strip
- **Typography**: pixel, mono — Small pixel font with compact labels
- **Icons**: pixel-icons, text-labels — Pixel cartridge marks and text labels
- **Background**: dark, gradient, pattern — Dark handheld field with a faint pixel grid
- **Behaviour**: D-pad list/tile focus, crisp pixel highlight, simple orientation-aware layout
- **Console-specific features**: compact handheld LCD framing; grey/teal shell palette; pixel cartridge list
- **Signature keywords**: WonderSwan, Bandai · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **2.67/10** — palette 0.5/2, typography 0/2, layout 0.67/2, icons 1/2, signature 1/2, penalty -0.5
- **Gaps**: Palette misses grey, teal, white (measured share 0.0002, 0, 0) | Typography misses pixel, mono; measured categories: retro-sans | Menu/layout misses cartridge, tile-grid; dossier expects: Compact handheld cartridge list with a simple title strip | Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji) | Signature features missing from the rendered home: Bandai | Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
- **Anti-patterns**: modern-cards: 4 large-radius surfaces or card classes
- **Closest console**: atari5200 (0.7463)
- **Evidence**: DOM 13/84 visible elements, fonts ["Helvetica Neue", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [cyan 11%, blue 79%, black 10%]
- **Comparison image**: `docs/console-benchmark/images/wonderswan-compare.png` · mobile: `docs/console-benchmark/images/wonderswan-mobile.png`

### Xbox (`xbox`) — Microsoft
- **Generation / identity**: Xbox (2001) Dashboard era · lineage `xbox` · confidence high (Documented original Xbox Dashboard conventions)
- **Palette**: green, black, white, grey — Black dashboard with Xbox green orb glow and white type
- **Menu / layout**: tabs, list, dashboard — Dashboard blades/tabs in a vertical structure with menu list
- **Typography**: retro-sans, display-italic — Bold technical sans with italic Xbox wordmark
- **Icons**: pictograms, minimal-glyphs — Chunky dashboard icons and the green orb mark
- **Background**: dark, gradient, radial-glow — Dark background with green radial light and metallic frame
- **Behaviour**: Tab/list focus with green highlight plate, D-pad navigation
- **Console-specific features**: green orb dashboard light; dashboard tab strip; dark metallic frame
- **Signature keywords**: Xbox, Dashboard, Memory · **Avoid**: glassmorphism, modern-cards, generic-dashboard
- **Measured authenticity**: **7.33/10** — palette 1/2, typography 1/2, layout 1.33/2, icons 2/2, signature 2/2
- **Gaps**: Palette misses white, grey (measured share 0, 0.0011) | Typography misses display-italic; measured categories: modern-sans, retro-sans | Menu/layout misses tabs; dossier expects: Dashboard blades/tabs in a vertical structure with menu list
- **Closest console**: xboxone (0.5388) — same lineage
- **Evidence**: DOM 32/105 visible elements, fonts ["Segoe UI", Arial, sans-serif / "Segoe UI", "Trebuchet MS", Arial, sans-serif / "Arial Black", Arial, sans-serif], colors [green 29%, cyan 3%, black 67%]
- **Comparison image**: `docs/console-benchmark/images/xbox-compare.png` · mobile: `docs/console-benchmark/images/xbox-mobile.png`

### Xbox 360 (`xbox360`) — Microsoft
- **Generation / identity**: Xbox 360 (2005) Blades / NXE / Metro eras · lineage `xbox` · confidence high (Documented Xbox 360 Blades, NXE and Metro dashboard conventions)
- **Palette**: green, white, black, grey — Xbox 360 green and white over dark grey; each era keeps its own tone
- **Menu / layout**: tabs, tile-row, dashboard, list — Three switchable interface eras: Blades columns, NXE rows, Metro tiles
- **Typography**: modern-sans, retro-sans — Clean Segoe-like sans; bold condensed accents in Metro
- **Icons**: pictograms, minimal-glyphs — Rounded green/white dashboard icons and avatar tile
- **Background**: dark, gradient, wave, radial-glow — Dark abstract dashboard with green sweep and NXE wave
- **Behaviour**: Switch between Blades/NXE/Metro, each with its own row/column focus
- **Console-specific features**: three authentic dashboard modes; blade column layout; avatar / gamer tile
- **Signature keywords**: Blades, NXE, Metro, Xbox 360 · **Avoid**: glassmorphism, generic-dashboard
- **Measured authenticity**: **8.5/10** — palette 1.5/2, typography 2/2, layout 1.5/2, icons 2/2, signature 2/2, penalty -0.5
- **Gaps**: Palette misses white (measured share 0.0003) | Menu/layout misses dashboard; dossier expects: Three switchable interface eras: Blades columns, NXE rows, Metro tiles | Anti-authenticity patterns: glassmorphism: backdrop-filter is used on 1 element(s)
- **Anti-patterns**: glassmorphism: backdrop-filter is used on 1 element(s)
- **Closest console**: gba (0.6296)
- **Evidence**: DOM 90/206 visible elements, fonts ["Segoe UI", "Helvetica Neue", Arial, sans-serif / Arial], colors [blue 77%, black 10%, grey 13%]
- **Comparison image**: `docs/console-benchmark/images/xbox360-compare.png` · mobile: `docs/console-benchmark/images/xbox360-mobile.png`

### Xbox One (`xboxone`) — Microsoft
- **Generation / identity**: Xbox One (2013) dashboard era · lineage `xbox` · confidence high (Documented Xbox One dashboard conventions)
- **Palette**: black, green, white, grey — Black/grey modern dashboard with Xbox green accent
- **Menu / layout**: tile-grid, dashboard, tabs, list — Pinned tile grid with left guide panel and activity feed
- **Typography**: modern-sans — Segoe-like modern sans, light weights, small caps labels
- **Icons**: minimal-glyphs, pictograms — Flat white line icons, no orb gloss
- **Background**: dark, gradient, radial-glow — Dark grey dashboard with subtle green glow
- **Behaviour**: Tile focus expands with actions, guide panel on the left, D-pad
- **Console-specific features**: pinned tile dashboard; left guide panel; flat white icon set
- **Signature keywords**: Xbox One, Dashboard, Xbox, Guide · **Avoid**: glassmorphism, neon-glow, modern-cards
- **Measured authenticity**: **6/10** — palette 1/2, typography 2/2, layout 0/2, icons 2/2, signature 1/2
- **Gaps**: Palette misses white, grey (measured share 0, 0.0018) | Menu/layout misses tile-grid, dashboard, tabs, list; dossier expects: Pinned tile grid with left guide panel and activity feed | Signature features missing from the rendered home: Dashboard, Guide
- **Closest console**: xboxseries (0.7424) — same lineage
- **Evidence**: DOM 23/97 visible elements, fonts ["Segoe UI", "Trebuchet MS", Arial, sans-serif / "Segoe UI", Arial, sans-serif], colors [green 15%, black 85%]
- **Comparison image**: `docs/console-benchmark/images/xboxone-compare.png` · mobile: `docs/console-benchmark/images/xboxone-mobile.png`

### Xbox Series X|S (`xboxseries`) — Microsoft
- **Generation / identity**: Xbox Series X|S (2020) dashboard era · lineage `xbox` · confidence high (Documented Xbox Series dashboard conventions)
- **Palette**: black, green, white — Deep black dashboard with Xbox green accent and white type
- **Menu / layout**: tile-grid, dashboard, tabs — Same dashboard language as Xbox One with modern spacing and guide
- **Typography**: modern-sans — Modern Segoe-like sans with light title weights
- **Icons**: minimal-glyphs, pictograms — Flat line icons and simple green status marks
- **Background**: dark, gradient, radial-glow — Deep black with soft green radial glow
- **Behaviour**: Tile focus and guide panel, fast Quick Resume transitions
- **Console-specific features**: deep black dashboard; Quick Resume emphasis; pinned tile grid
- **Signature keywords**: Xbox Series, Dashboard, Xbox, Guide · **Avoid**: glassmorphism, neon-glow, generic-dashboard
- **Measured authenticity**: **5.17/10** — palette 0.67/2, typography 2/2, layout 0/2, icons 2/2, signature 1/2, penalty -0.5
- **Gaps**: Palette misses green, white (measured share 0, 0) | Menu/layout misses tile-grid, dashboard, tabs; dossier expects: Same dashboard language as Xbox One with modern spacing and guide | Signature features missing from the rendered home: Dashboard, Guide | Anti-authenticity patterns: glassmorphism: backdrop-filter is used on 1 element(s)
- **Anti-patterns**: glassmorphism: backdrop-filter is used on 1 element(s)
- **Closest console**: atari7800 (0.9549)
- **Evidence**: DOM 19/94 visible elements, fonts ["Segoe UI", "Trebuchet MS", Arial, sans-serif / "Segoe UI", Arial, sans-serif], colors [black 100%]
- **Comparison image**: `docs/console-benchmark/images/xboxseries-compare.png` · mobile: `docs/console-benchmark/images/xboxseries-mobile.png`

## Phase 2 — AAA Visual Quality findings (53 consoles)

### Commodore 64 (`c64`) — AAA 4.44/10 (authenticity 6.33/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 7 · Iconography 6 · Background & Environment 2 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0, 0.0001)
  - Typography misses pixel; measured categories: mono
  - Menu/layout misses side-menu; dossier expects: BASIC/terminal screen with command line and disk directory list
  - Iconography misses pixel-icons (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 3/10: surfaces are thin (0 gradients, 1 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Iconography 6/10: 0 custom icon marks, 0 inline svg, 0 logo marks, 0 emoji
  - Background & Environment 2/10: 0 background layers, 0 radial light, 0 textures, 2 hue families
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: C64 blue screen with light-blue border and white/light-blue text
  - Set the console's authentic type voice (pixel): C64 character ROM uppercase pixel monospace
  - Restructure the home so the menu carries side-menu: BASIC/terminal screen with command line and disk directory list
  - Draw the console's own icon language (pixel-icons): Character glyphs and text labels, no drawn icons
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: C64 blue screen with light-blue border and white/light-blue text
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Commodore blue field with light-blue border frame
  - Replace generic glyphs with the console's own drawn iconography: Character glyphs and text labels, no drawn icons
  - Build a convincing environment behind the menu: Commodore blue field with light-blue border frame
  - … 3 more in scores.json

### Sega Genesis (`genesis`) — AAA 4.56/10 (authenticity 4.17/10)
- Scores: Material Quality 2 · Lighting & Reflections 0 · Typography 10 · Iconography 8 · Background & Environment 3 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Lighting & Reflections, Animation & Transitions, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses blue, gold, white (measured share 0.0022, 0, 0.0004)
  - Menu/layout misses list, side-menu; dossier expects: 16-bit grid of cartridges with bold diagonal/angular focus plate
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: SEGA
  - Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 0 background layers, 0 radial light, 0 textures, 1 hue families
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 6
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (blue, gold, white) into the home's surfaces: Black/charcoal grid with gold "16-bit" accent and blue highlights
  - Restructure the home so the menu carries list, side-menu: 16-bit grid of cartridges with bold diagonal/angular focus plate
  - Draw the console's own icon language (pictograms, minimal-glyphs): Pixel/arcade icons and cartridge art
  - Add the console-specific elements SEGA; unique traits for this console: gold 16-bit accent; angular high-contrast focus plate; dark grid backdrop
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black/charcoal grid with gold "16-bit" accent and blue highlights
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark grid with blue/gold light bands and angular shapes
  - Build a convincing environment behind the menu: Dark grid with blue/gold light bands and angular shapes
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 2 more in scores.json

### Commodore Amiga (`amiga`) — AAA 4.67/10 (authenticity 5.03/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 7 · Iconography 7 · Background & Environment 3 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses orange, white (measured share 0, 0.0002)
  - Typography misses pixel; measured categories: retro-sans
  - Menu/layout misses dashboard, side-menu, tile-grid; dossier expects: Workbench desktop: menu bar on top, disk icons, window frames
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Disk
  - Material Quality 3/10: surfaces are thin (0 gradients, 1 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 0 background layers, 0 radial light, 0 textures, 3 hue families
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (orange, white) into the home's surfaces: Workbench grey/blue desktop with orange/white icon accents
  - Set the console's authentic type voice (pixel): Topaz-style pixel sans for Workbench labels
  - Restructure the home so the menu carries dashboard, side-menu, tile-grid: Workbench desktop: menu bar on top, disk icons, window frames
  - Draw the console's own icon language (pictograms): Pixel disk/drawer/tool icons on the desktop
  - Add the console-specific elements Disk; unique traits for this console: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Workbench grey/blue desktop with orange/white icon accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Workbench grey/blue desktop with patterned dither or window panels
  - Build a convincing environment behind the menu: Workbench grey/blue desktop with patterned dither or window panels
  - … 3 more in scores.json

### Sega 32X (`sega32x`) — AAA 4.78/10 (authenticity 5.67/10)
- Scores: Material Quality 2 · Lighting & Reflections 0 · Typography 9 · Iconography 8 · Background & Environment 4 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Lighting & Reflections, Animation & Transitions, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses red, white (measured share 0.0008, 0.0001)
  - Menu/layout misses list, cartridge; dossier expects: Angular cartridge grid with bold 32X badge plate
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 0 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 7
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (red, white) into the home's surfaces: Dark hardware black with aggressive red and blue 32X accents
  - Restructure the home so the menu carries list, cartridge: Angular cartridge grid with bold 32X badge plate
  - Draw the console's own icon language (pictograms, minimal-glyphs): Angular techno glyphs and 32X emblem
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Dark hardware black with aggressive red and blue 32X accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark metallic gradient with red/blue light streaks
  - Build a convincing environment behind the menu: Dark metallic gradient with red/blue light streaks
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### MSX (`msx`) — AAA 4.89/10 (authenticity 6.16/10)
- Scores: Material Quality 2 · Lighting & Reflections 0 · Typography 9 · Iconography 9 · Background & Environment 3 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Lighting & Reflections, Animation & Transitions, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses cyan (measured share 0)
  - Typography misses pixel; measured categories: mono
  - Menu/layout misses side-menu; dossier expects: MSX BASIC terminal with cartridge slots and command prompt
  - Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: READY
  - Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 5 borders, 2 radii, 0 textures)
  - Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 0 background layers, 0 radial light, 0 textures, 3 hue families
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (cyan) into the home's surfaces: MSX deep blue screen with white/cyan text
  - Set the console's authentic type voice (pixel): MSX character ROM pixel monospace
  - Restructure the home so the menu carries side-menu: MSX BASIC terminal with cartridge slots and command prompt
  - Draw the console's own icon language (pixel-icons): Character glyphs and text labels
  - Add the console-specific elements READY; unique traits for this console: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: MSX deep blue screen with white/cyan text
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Deep blue MSX screen with a cyan border
  - Build a convincing environment behind the menu: Deep blue MSX screen with a cyan border
  - … 2 more in scores.json

### NEC PC Engine (`pcengine`) — AAA 5.11/10 (authenticity 3.34/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 10 · Iconography 8 · Background & Environment 3 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0.0012, 0.0017)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses tile-grid, cartridge; dossier expects: HuCard shelf grid with compact console label strip
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: NEC, HuCard
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: White PC Engine shell, orange HuCard accent, dark screen
  - Set the console's authentic type voice (display-italic): Clean 80s Japanese console sans with bold PC Engine mark
  - Restructure the home so the menu carries tile-grid, cartridge: HuCard shelf grid with compact console label strip
  - Draw the console's own icon language (pictograms, minimal-glyphs): HuCard cards and simple orange focus marks
  - Add the console-specific elements NEC, HuCard; unique traits for this console: HuCard card grid; white/orange PC Engine hardware palette; compact label strip
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: White PC Engine shell, orange HuCard accent, dark screen
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark field with orange/white technical pattern
  - Build a convincing environment behind the menu: Dark field with orange/white technical pattern
  - … 3 more in scores.json

### Nintendo Switch (`switch`) — AAA 5.11/10 (authenticity 3.34/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 9 · Iconography 9 · Background & Environment 3 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses red, blue (measured share 0.0006, 0.0023)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses tile-row, tile-grid; dossier expects: Single horizontal row of square game tiles with a compact status bar
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Nintendo, HOME
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 3 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (red, blue) into the home's surfaces: Black/white HOME menu, red icon accent, blue Joy-Con accent
  - Set the console's authentic type voice (modern-sans): Clean neutral sans, medium weights, small uppercase labels
  - Restructure the home so the menu carries tile-row, tile-grid: Single horizontal row of square game tiles with a compact status bar
  - Draw the console's own icon language (pictograms): Simple line round icons in the bottom bar
  - Add the console-specific elements Nintendo, HOME; unique traits for this console: one-row square tiles; bottom system icon bar; red Joy-Con accent
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black/white HOME menu, red icon accent, blue Joy-Con accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Neutral dark-grey theme with soft vignette, no busy environment
  - Build a convincing environment behind the menu: Neutral dark-grey theme with soft vignette, no busy environment
  - … 3 more in scores.json

### Game Boy Color (`gbc`) — AAA 5.22/10 (authenticity 5.8/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 10 · Iconography 10 · Background & Environment 3 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses red, yellow, grey (measured share 0, 0, 0.0009)
  - Typography misses pixel; measured categories: mono, retro-sans
  - Menu/layout misses cartridge, tile-grid; dossier expects: Handheld cartridge list with coloured title tiles
  - Signature features missing from the rendered home: Nintendo
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 6 borders, 9 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 4/10: z-index 3, shadows 0, transforms 0, surface tones 14
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (red, yellow, grey) into the home's surfaces: Handheld LCD with limited saturated colour accents and dark bezel
  - Set the console's authentic type voice (pixel): Pixel bitmap font, bold small caps
  - Restructure the home so the menu carries cartridge, tile-grid: Handheld cartridge list with coloured title tiles
  - Add the console-specific elements Nintendo; unique traits for this console: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Handheld LCD with limited saturated colour accents and dark bezel
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark handheld bezel around a compact LCD field
  - Build a convincing environment behind the menu: Dark handheld bezel around a compact LCD field
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 2 more in scores.json

### Steam Desktop (`steam`) — AAA 5.22/10 (authenticity 4.13/10)
- Scores: Material Quality 4 · Lighting & Reflections 3 · Typography 10 · Iconography 8 · Background & Environment 4 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 6 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses cyan, white, grey (measured share 0, 0.0005, 0.002)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses tile-row; dossier expects: Left library sidebar with a wide game list and a featured row
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 4/10: surfaces are thin (6 gradients, 0 shadows, 5 borders, 30 radii, 0 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 6 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 13
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (cyan, white, grey) into the home's surfaces: Charcoal-blue Steam client with cyan accents and white type
  - Set the console's authentic type voice (modern-sans): Compact neutral sans with bold headers and small metadata
  - Restructure the home so the menu carries tile-row: Left library sidebar with a wide game list and a featured row
  - Draw the console's own icon language (pictograms, minimal-glyphs): Flat line sidebar icons and game cover tiles
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Charcoal-blue Steam client with cyan accents and white type
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark blue-grey client background with subtle gradient
  - Build a convincing environment behind the menu: Dark blue-grey client background with subtle gradient
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 3 more in scores.json

### Atari 7800 (`atari7800`) — AAA 5.33/10 (authenticity 5/10)
- Scores: Material Quality 3 · Lighting & Reflections 3 · Typography 9 · Iconography 8 · Background & Environment 5 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses grey, white (measured share 0.0018, 0.0004)
  - Typography misses mono; measured categories: retro-sans
  - Menu/layout misses list, tile-grid, side-menu; dossier expects: Angular cartridge list with a dark side panel and red focus bar
  - Iconography misses pictograms (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 3/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 1 background layers, 1 radial light, 0 textures, 2 hue families
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 5
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (grey, white) into the home's surfaces: Charcoal/black shell with silver type and red Atari accent
  - Set the console's authentic type voice (mono): Angular 80s sans with bold uppercase labels
  - Restructure the home so the menu carries list, tile-grid, side-menu: Angular cartridge list with a dark side panel and red focus bar
  - Draw the console's own icon language (pictograms): Angular cartridge marks and pixel arrows
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Charcoal/black shell with silver type and red Atari accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark charcoal gradient with angular technical pattern
  - Build a convincing environment behind the menu: Dark charcoal gradient with angular technical pattern
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 1 more in scores.json

### Epic Games Launcher (`epicgames`) — AAA 5.33/10 (authenticity 5.67/10)
- Scores: Material Quality 4 · Lighting & Reflections 3 · Typography 10 · Iconography 9 · Background & Environment 4 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 5 · Visual Identity 7
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses tile-grid, tile-row; dossier expects: Narrow left icon rail with large library cards
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Material Quality 4/10: surfaces are thin (25 gradients, 0 shadows, 3 borders, 27 radii, 0 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 25 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 4/10: z-index 5, shadows 0, transforms 0, surface tones 12
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - … 1 more in scores.json
- Suggestions:
  - Set the console's authentic type voice (modern-sans): Bold uppercase headings with clean modern sans metadata
  - Restructure the home so the menu carries tile-grid, tile-row: Narrow left icon rail with large library cards
  - Draw the console's own icon language (pictograms): Minimal monochrome icon rail
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Near-black/white minimal launcher with a single blue-grey accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Black/grey minimal field with subtle contrast panels
  - Build a convincing environment behind the menu: Black/grey minimal field with subtle contrast panels
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - … 1 more in scores.json

### Mega Drive (`megadrive`) — AAA 5.33/10 (authenticity 4.67/10)
- Scores: Material Quality 3 · Lighting & Reflections 3 · Typography 9 · Iconography 8 · Background & Environment 4 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses gold, white (measured share 0.0008, 0)
  - Menu/layout misses tile-grid, side-menu; dossier expects: 16-bit cartridge grid with angular focus and Mega Drive wordmark
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: SEGA
  - Material Quality 3/10: surfaces are thin (2 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 2 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 6/10: z-index 4, shadows 0, transforms 1, surface tones 5
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (gold, white) into the home's surfaces: Same 16-bit black/blue/gold identity as Genesis, PAL naming
  - Restructure the home so the menu carries tile-grid, side-menu: 16-bit cartridge grid with angular focus and Mega Drive wordmark
  - Draw the console's own icon language (pictograms, minimal-glyphs): Arcade-style icons and cartridge thumbnails
  - Add the console-specific elements SEGA; unique traits for this console: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Same 16-bit black/blue/gold identity as Genesis, PAL naming
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark grid with blue/gold light bands
  - Build a convincing environment behind the menu: Dark grid with blue/gold light bands
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 2 more in scores.json

### SG-1000 (`sg1000`) — AAA 5.44/10 (authenticity 6.33/10)
- Scores: Material Quality 4 · Lighting & Reflections 2 · Typography 9 · Iconography 9 · Background & Environment 3 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.0003)
  - Typography misses pixel; measured categories: mono
  - Menu/layout misses side-menu; dossier expects: Simple cartridge list with a left title column and blue focus bar
  - Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji)
  - Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes
  - Material Quality 4/10: surfaces are thin (1 gradients, 1 shadows, 5 borders, 4 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Sega blue and white with black screen and red accent
  - Set the console's authentic type voice (pixel): Early 8-bit pixel/block font, uppercase labels
  - Restructure the home so the menu carries side-menu: Simple cartridge list with a left title column and blue focus bar
  - Draw the console's own icon language (pixel-icons): Pixel cartridge marks and text labels
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Sega blue and white with black screen and red accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark blue field with simple grid or plain panel
  - Build a convincing environment behind the menu: Dark blue field with simple grid or plain panel
  - … 2 more in scores.json

### TurboGrafx-16 (`turbografx16`) — AAA 5.44/10 (authenticity 4.34/10)
- Scores: Material Quality 3 · Lighting & Reflections 3 · Typography 10 · Iconography 9 · Background & Environment 5 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0, 0.0007)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses tile-grid, cartridge; dossier expects: HuCard shelf grid with TurboGrafx badge strip
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: NEC, HuCard
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 4 borders, 3 radii, 0 textures)
  - Lighting & Reflections 3/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 1 background layers, 1 radial light, 0 textures, 2 hue families
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: Western TurboGrafx black/orange branding over a dark screen
  - Set the console's authentic type voice (display-italic): Bold 80s sans with the TurboGrafx-16 wordmark
  - Restructure the home so the menu carries tile-grid, cartridge: HuCard shelf grid with TurboGrafx badge strip
  - Draw the console's own icon language (pictograms): HuCard cards and simple orange focus marks
  - Add the console-specific elements NEC, HuCard; unique traits for this console: TurboGrafx-16 badge strip; HuCard grid; black/orange branding
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Western TurboGrafx black/orange branding over a dark screen
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark field with orange/black technical pattern
  - Build a convincing environment behind the menu: Dark field with orange/black technical pattern
  - … 3 more in scores.json

### Atari 5200 (`atari5200`) — AAA 5.56/10 (authenticity 6.17/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 9 · Iconography 8 · Background & Environment 6 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 9
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses orange (measured share 0.0001)
  - Typography misses mono; measured categories: retro-sans
  - Menu/layout misses list, cartridge; dossier expects: Two-column tile grid with metallic silver panels and orange focus
  - Iconography misses pictograms (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 6/10: 1 background layers, 0 radial light, 0 textures, 3 hue families
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 8
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (orange) into the home's surfaces: Silver-grey console plastic, dark type and orange accent
  - Set the console's authentic type voice (mono): Clean 80s sans with compact bold labels
  - Restructure the home so the menu carries list, cartridge: Two-column tile grid with metallic silver panels and orange focus
  - Draw the console's own icon language (pictograms): Rounded rectangular tiles with text labels and simple art
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Silver-grey console plastic, dark type and orange accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Silver-grey vertical gradient with subtle technical lines
  - Build a convincing environment behind the menu: Silver-grey vertical gradient with subtle technical lines
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 1 more in scores.json

### Master System (`mastersystem`) — AAA 5.56/10 (authenticity 5.83/10)
- Scores: Material Quality 3 · Lighting & Reflections 2 · Typography 10 · Iconography 10 · Background & Environment 4 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses red (measured share 0.0011)
  - Typography misses pixel, mono, display-italic; measured categories: retro-sans
  - Menu/layout misses tile-grid; dossier expects: Blue Master System menu with left menu column and cartridge grid
  - Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji)
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 6 borders, 2 radii, 0 textures)
  - Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 1 background layers, 0 radial light, 0 textures, 3 hue families
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 9
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (red) into the home's surfaces: Sega blue background, white text, black frame and red selection
  - Set the console's authentic type voice (pixel, mono, display-italic): Bold pixel labels and italic Sega wordmark
  - Restructure the home so the menu carries tile-grid: Blue Master System menu with left menu column and cartridge grid
  - Draw the console's own icon language (pixel-icons): Pixel icons and simple cartridge thumbnails
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Sega blue background, white text, black frame and red selection
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Deep Sega blue gradient with a pixel grid pattern
  - Build a convincing environment behind the menu: Deep Sega blue gradient with a pixel grid pattern
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 1 more in scores.json

### Panasonic 3DO (`3do`) — AAA 5.67/10 (authenticity 3.67/10)
- Scores: Material Quality 3 · Lighting & Reflections 3 · Typography 10 · Iconography 8 · Background & Environment 8 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses gold, white (measured share 0, 0)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses dashboard, tabs; dossier expects: 3DO launcher with large round-ish tiles and a top system bar
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Panasonic
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 3/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 5
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (gold, white) into the home's surfaces: Black 3DO hardware with gold 3DO mark and blue light
  - Set the console's authentic type voice (modern-sans): Clean 90s sans with the 3DO wordmark
  - Restructure the home so the menu carries dashboard, tabs: 3DO launcher with large round-ish tiles and a top system bar
  - Draw the console's own icon language (pictograms, minimal-glyphs): Rounded 3DO orb icons and simple pictograms
  - Add the console-specific elements Panasonic; unique traits for this console: 3DO orb logo treatment; black/gold hardware palette; launcher tile grid
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black 3DO hardware with gold 3DO mark and blue light
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Black field with gold/blue 3DO light bloom
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 2 more in scores.json

### Nintendo DS (`ds`) — AAA 5.67/10 (authenticity 5/10)
- Scores: Material Quality 5 · Lighting & Reflections 5 · Typography 7 · Iconography 8 · Background & Environment 6 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Visual Identity, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0, 0.0007)
  - Typography misses pixel; measured categories: retro-sans
  - Menu/layout misses tabs, list; dossier expects: Dual-screen layout: upper title/status, lower icon grid and tabs
  - Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: PictoChat
  - Material Quality 5/10: surfaces are thin (3 gradients, 2 shadows, 4 borders, 6 radii, 0 textures)
  - Lighting & Reflections 5/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Background & Environment 6/10: 3 background layers, 0 radial light, 0 textures, 2 hue families
  - … 3 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: White/silver handheld shell, two LCD panels, blue title accents
  - Set the console's authentic type voice (pixel): Compact pixel/label font sized for tiny LCDs
  - Restructure the home so the menu carries tabs, list: Dual-screen layout: upper title/status, lower icon grid and tabs
  - Draw the console's own icon language (pixel-icons): Small rounded-square app icons on the touch grid
  - Add the console-specific elements PictoChat; unique traits for this console: two stacked LCD panels; touch icon grid on the lower screen; hinge separator
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: White/silver handheld shell, two LCD panels, blue title accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Bright silver-white panels separated by a hinge gap
  - Build a convincing environment behind the menu: Bright silver-white panels separated by a hinge gap
  - … 3 more in scores.json

### Atari Jaguar (`jaguar`) — AAA 5.67/10 (authenticity 4.67/10)
- Scores: Material Quality 3 · Lighting & Reflections 3 · Typography 10 · Iconography 8 · Background & Environment 7 · Depth & Layering 4 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses silver, white (measured share 0.0016, 0.0003)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses list, cartridge; dossier expects: Angular cartridge grid with dark metallic plates and red focus
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 3/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 6
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (silver, white) into the home's surfaces: Black Jaguar shell with silver type and aggressive red accents
  - Set the console's authentic type voice (display-italic): Heavy italic techno sans with 64-bit era labelling
  - Restructure the home so the menu carries list, cartridge: Angular cartridge grid with dark metallic plates and red focus
  - Draw the console's own icon language (pictograms, minimal-glyphs): Angular techno glyphs and Jaguar emblem
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black Jaguar shell with silver type and aggressive red accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark metallic gradient with a red light streak
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### SNK Neo Geo (`neogeo`) — AAA 5.67/10 (authenticity 6/10)
- Scores: Material Quality 4 · Lighting & Reflections 3 · Typography 10 · Iconography 9 · Background & Environment 4 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, gold (measured share 0.0002, 0.0005)
  - Menu/layout misses tile-grid, side-menu; dossier expects: Arcade cartridge shelf with bold red headers and gold accents
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: SNK
  - Material Quality 4/10: surfaces are thin (2 gradients, 1 shadows, 4 borders, 4 radii, 0 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 2 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 5/10: z-index 4, shadows 1, transforms 0, surface tones 8
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, gold) into the home's surfaces: Neo Geo red/black arcade cabinet palette with white and gold type
  - Restructure the home so the menu carries tile-grid, side-menu: Arcade cartridge shelf with bold red headers and gold accents
  - Draw the console's own icon language (pictograms): Arcade badges and chunky icons
  - Add the console-specific elements SNK; unique traits for this console: NEO·GEO wordmark treatment; red/gold arcade palette; heavy arcade focus plate
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Neo Geo red/black arcade cabinet palette with white and gold type
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Black/red arcade gradient with warm gold glow
  - Build a convincing environment behind the menu: Black/red arcade gradient with warm gold glow
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 1 more in scores.json

### Super Nintendo Entertainment System (`snes`) — AAA 5.67/10 (authenticity 6.33/10)
- Scores: Material Quality 4 · Lighting & Reflections 3 · Typography 9 · Iconography 9 · Background & Environment 4 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses grey, white (measured share 0.0005, 0.0003)
  - Typography misses pixel; measured categories: retro-sans
  - Menu/layout misses tile-grid; dossier expects: Cartridge library with mode-7 inspired framing and pixel focus
  - Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji)
  - Material Quality 4/10: surfaces are thin (2 gradients, 1 shadows, 5 borders, 6 radii, 0 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 2 background layers, 0 radial light, 0 textures, 2 hue families
  - Depth & Layering 5/10: z-index 4, shadows 1, transforms 0, surface tones 12
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (grey, white) into the home's surfaces: SNES grey and purple button colours over a dark cartridge screen
  - Set the console's authentic type voice (pixel): 16-bit bitmap headers, clean pixel labels
  - Restructure the home so the menu carries tile-grid: Cartridge library with mode-7 inspired framing and pixel focus
  - Draw the console's own icon language (pixel-icons): Pixel icons and cartridge label marks
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: SNES grey and purple button colours over a dark cartridge screen
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark gradient with 16-bit border pattern and subtle parallax
  - Build a convincing environment behind the menu: Dark gradient with 16-bit border pattern and subtle parallax
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 1 more in scores.json

### Xbox One (`xboxone`) — AAA 5.89/10 (authenticity 6/10)
- Scores: Material Quality 4 · Lighting & Reflections 4 · Typography 9 · Iconography 10 · Background & Environment 3 · Depth & Layering 7 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0, 0.0018)
  - Menu/layout misses tile-grid, dashboard, tabs, list; dossier expects: Pinned tile grid with left guide panel and activity feed
  - Signature features missing from the rendered home: Dashboard, Guide
  - Material Quality 4/10: surfaces are thin (1 gradients, 1 shadows, 3 borders, 2 radii, 0 textures)
  - Lighting & Reflections 4/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: Black/grey modern dashboard with Xbox green accent
  - Restructure the home so the menu carries tile-grid, dashboard, tabs, list: Pinned tile grid with left guide panel and activity feed
  - Add the console-specific elements Dashboard, Guide; unique traits for this console: pinned tile dashboard; left guide panel; flat white icon set
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black/grey modern dashboard with Xbox green accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark grey dashboard with subtle green glow
  - Build a convincing environment behind the menu: Dark grey dashboard with subtle green glow
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Atari 2600 (`atari2600`) — AAA 6/10 (authenticity 7.66/10)
- Scores: Material Quality 4 · Lighting & Reflections 3 · Typography 9 · Iconography 10 · Background & Environment 5 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 9
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Typography misses pixel; measured categories: mono
  - Menu/layout misses side-menu; dossier expects: Cartridge shelf with a woodgrain frame and side cartridge art panel
  - Signature features missing from the rendered home: cartridge
  - Material Quality 4/10: surfaces are thin (2 gradients, 1 shadows, 6 borders, 2 radii, 0 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 2 background layers, 0 radial light, 0 textures, 3 hue families
  - Depth & Layering 5/10: z-index 4, shadows 1, transforms 0, surface tones 15
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Set the console's authentic type voice (pixel): Pixel/monospace labels with wide tracking, retro poster feel
  - Restructure the home so the menu carries side-menu: Cartridge shelf with a woodgrain frame and side cartridge art panel
  - Add the console-specific elements cartridge; unique traits for this console: woodgrain console shell; cartridge label panel; orange pixel cursor
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Woodgrain brown, black screen, burnt-orange Atari accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Warm dark wood/leather gradient with a chunky frame
  - Build a convincing environment behind the menu: Warm dark wood/leather gradient with a chunky frame
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### PlayStation 4 (`ps4`) — AAA 6/10 (authenticity 5.67/10)
- Scores: Material Quality 5 · Lighting & Reflections 6 · Typography 7 · Iconography 8 · Background & Environment 6 · Depth & Layering 8 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Visual Identity, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0, 0.0002)
  - Typography misses retro-sans; measured categories: modern-sans
  - Menu/layout misses tile-row, horizontal-bar; dossier expects: Single horizontal row of content tiles with a selected-game panel above
  - Signature features missing from the rendered home: Home, Library
  - Material Quality 5/10: surfaces are thin (5 gradients, 2 shadows, 4 borders, 5 radii, 0 textures)
  - Lighting & Reflections 6/10: 2 radial gradients, 2 coloured shadows, 0 glow/reflection markers
  - Background & Environment 6/10: 5 background layers, 2 radial light, 0 textures, 2 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: Blue-black wave background, white tiles and blue focus glow
  - Set the console's authentic type voice (retro-sans): Clean modern sans, medium weight, generous size for the selected title
  - Restructure the home so the menu carries tile-row, horizontal-bar: Single horizontal row of content tiles with a selected-game panel above
  - Add the console-specific elements Home, Library; unique traits for this console: horizontal content row; selected tile expands; blue wave background
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Blue-black wave background, white tiles and blue focus glow
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Blue flowing wave and dimmed key-art world behind the row
  - Build a convincing environment behind the menu: Blue flowing wave and dimmed key-art world behind the row
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - … 1 more in scores.json

### Nintendo Switch 2 (`switch2`) — AAA 6.11/10 (authenticity 3.67/10)
- Scores: Material Quality 7 · Lighting & Reflections 3 · Typography 9 · Iconography 9 · Background & Environment 5 · Depth & Layering 7 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, red (measured share 0, 0.0001)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses tile-row, tile-grid; dossier expects: Horizontal game tile row with compact system bar and roomier spacing
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: HOME
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 4 background layers, 0 radial light, 0 textures, 2 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, red) into the home's surfaces: Black and white modern HOME with the red Switch 2 accent
  - Set the console's authentic type voice (modern-sans): Clean modern sans with slightly larger titles than Switch 1
  - Restructure the home so the menu carries tile-row, tile-grid: Horizontal game tile row with compact system bar and roomier spacing
  - Draw the console's own icon language (pictograms): Minimal line icons in a bottom system bar
  - Add the console-specific elements HOME; unique traits for this console: Switch 2 red accent; roomy single-row tiles; top/bottom system chrome
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark neutral theme with soft red-tinted ambient vignette
  - Build a convincing environment behind the menu: Dark neutral theme with soft red-tinted ambient vignette
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - … 1 more in scores.json

### Nintendo Wii U (`wiiu`) — AAA 6.11/10 (authenticity 2.17/10)
- Scores: Material Quality 5 · Lighting & Reflections 6 · Typography 9 · Iconography 8 · Background & Environment 8 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Depth & Layering, Visual Identity · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, cyan (measured share 0, 0)
  - Typography misses rounded, modern-sans; measured categories: retro-sans
  - Menu/layout misses dashboard, tabs; dossier expects: GamePad-style asymmetrical dashboard: plaza tiles with a TV/secondary panel
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Mii, GamePad, WaraWara
  - Material Quality 5/10: surfaces are thin (3 gradients, 1 shadows, 3 borders, 4 radii, 0 textures)
  - Lighting & Reflections 6/10: 1 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 5/10: z-index 4, shadows 1, transforms 0, surface tones 6
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, cyan) into the home's surfaces: White and light blue WaraWara Plaza with bright cyan accents
  - Set the console's authentic type voice (rounded, modern-sans): Rounded sans, light weights, compact Wii U wordmark
  - Restructure the home so the menu carries dashboard, tabs: GamePad-style asymmetrical dashboard: plaza tiles with a TV/secondary panel
  - Draw the console's own icon language (pictograms, minimal-glyphs): Friendly rounded apps icons with Mii faces
  - Add the console-specific elements Mii, GamePad, WaraWara; unique traits for this console: GamePad screen-in-screen layout; WaraWara plaza tiles; dual-panel asymmetry
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: White and light blue WaraWara Plaza with bright cyan accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Bright blue-white plaza background with soft ambient glow
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 2 more in scores.json

### Nintendo GameCube (`gamecube`) — AAA 6.22/10 (authenticity 4.33/10)
- Scores: Material Quality 4 · Lighting & Reflections 4 · Typography 9 · Iconography 9 · Background & Environment 7 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, cyan (measured share 0, 0)
  - Typography misses rounded, modern-sans; measured categories: retro-sans
  - Menu/layout misses tile-grid, list, disc-list; dossier expects: Disc shelf grid with cube-like frames and a small disc spinner
  - Signature features missing from the rendered home: disc
  - Material Quality 4/10: surfaces are thin (7 gradients, 0 shadows, 9 borders, 3 radii, 0 textures)
  - Lighting & Reflections 4/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 6/10: z-index 4, shadows 0, transforms 7, surface tones 9
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white, cyan) into the home's surfaces: Indigo/purple cube plastic, black screen, cyan disc light
  - Set the console's authentic type voice (rounded, modern-sans): Rounded friendly sans with a compact GameCube wordmark
  - Restructure the home so the menu carries tile-grid, list, disc-list: Disc shelf grid with cube-like frames and a small disc spinner
  - Add the console-specific elements disc; unique traits for this console: indigo cube shell colour; disc tray metaphor; rounded toy-like tiles
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Indigo/purple cube plastic, black screen, cyan disc light
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark indigo room with a soft cyan disc glow
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Game Gear (`gamegear`) — AAA 6.22/10 (authenticity 4.17/10)
- Scores: Material Quality 5 · Lighting & Reflections 5 · Typography 10 · Iconography 10 · Background & Environment 4 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses grey, white (measured share 0.0028, 0)
  - Typography misses pixel, mono; measured categories: retro-sans
  - Menu/layout misses tile-grid, cartridge; dossier expects: Compact handheld grid inside a dark bezel with status strip
  - Iconography misses pixel-icons (3 icon marks, 0 svg, 0 emoji)
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Material Quality 5/10: surfaces are thin (2 gradients, 4 shadows, 5 borders, 6 radii, 0 textures)
  - Lighting & Reflections 5/10: 0 radial gradients, 3 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 2 background layers, 0 radial light, 0 textures, 2 hue families
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (grey, white) into the home's surfaces: Black handheld bezel with blue screen glow and white labels
  - Set the console's authentic type voice (pixel, mono): Small pixel labels and a compact Sega wordmark
  - Restructure the home so the menu carries tile-grid, cartridge: Compact handheld grid inside a dark bezel with status strip
  - Draw the console's own icon language (pixel-icons): Pixel cartridge icons and tiny arrow marks
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black handheld bezel with blue screen glow and white labels
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark blue-gradient screen with scanline/grid texture
  - Build a convincing environment behind the menu: Dark blue-gradient screen with scanline/grid texture
  - … 2 more in scores.json

### Atari Lynx (`lynx`) — AAA 6.22/10 (authenticity 3/10)
- Scores: Material Quality 5 · Lighting & Reflections 5 · Typography 9 · Iconography 10 · Background & Environment 5 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, red, grey (measured share 0, 0, 0.0016)
  - Typography misses pixel, mono; measured categories: retro-sans
  - Menu/layout misses tile-grid, list, cartridge; dossier expects: Wide handheld screen with cartridge tile grid and compact status
  - Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji)
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Material Quality 5/10: surfaces are thin (2 gradients, 4 shadows, 5 borders, 8 radii, 0 textures)
  - Lighting & Reflections 5/10: 0 radial gradients, 3 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 2 background layers, 0 radial light, 0 textures, 3 hue families
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, red, grey) into the home's surfaces: Black handheld shell with bright LCD palette and red accent
  - Set the console's authentic type voice (pixel, mono): Handheld pixel font with clear block labels
  - Restructure the home so the menu carries tile-grid, list, cartridge: Wide handheld screen with cartridge tile grid and compact status
  - Draw the console's own icon language (pixel-icons): Pixel cartridge art and simple arrows
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black handheld shell with bright LCD palette and red accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark handheld field with subtle LCD grid pattern
  - Build a convincing environment behind the menu: Dark handheld field with subtle LCD grid pattern
  - … 2 more in scores.json

### WonderSwan (`wonderswan`) — AAA 6.22/10 (authenticity 2.67/10)
- Scores: Material Quality 6 · Lighting & Reflections 5 · Typography 10 · Iconography 9 · Background & Environment 5 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses grey, teal, white (measured share 0.0002, 0, 0)
  - Typography misses pixel, mono; measured categories: retro-sans
  - Menu/layout misses cartridge, tile-grid; dossier expects: Compact handheld cartridge list with a simple title strip
  - Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Bandai
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Material Quality 6/10: surfaces are thin (3 gradients, 3 shadows, 5 borders, 5 radii, 0 textures)
  - Lighting & Reflections 5/10: 0 radial gradients, 3 coloured shadows, 0 glow/reflection markers
  - … 4 more in scores.json
- Suggestions:
  - Bring the expected palette hues (grey, teal, white) into the home's surfaces: WonderSwan grey/teal handheld shell with monochrome LCD accents
  - Set the console's authentic type voice (pixel, mono): Small pixel font with compact labels
  - Restructure the home so the menu carries cartridge, tile-grid: Compact handheld cartridge list with a simple title strip
  - Draw the console's own icon language (pixel-icons): Pixel cartridge marks and text labels
  - Add the console-specific elements Bandai; unique traits for this console: compact handheld LCD framing; grey/teal shell palette; pixel cartridge list
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: WonderSwan grey/teal handheld shell with monochrome LCD accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark handheld field with a faint pixel grid
  - … 4 more in scores.json

### Xbox Series X|S (`xboxseries`) — AAA 6.22/10 (authenticity 5.17/10)
- Scores: Material Quality 5 · Lighting & Reflections 5 · Typography 10 · Iconography 10 · Background & Environment 4 · Depth & Layering 8 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Background & Environment, Visual Identity · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses green, white (measured share 0, 0)
  - Menu/layout misses tile-grid, dashboard, tabs; dossier expects: Same dashboard language as Xbox One with modern spacing and guide
  - Signature features missing from the rendered home: Dashboard, Guide
  - Anti-authenticity patterns: glassmorphism: backdrop-filter is used on 1 element(s)
  - Material Quality 5/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures)
  - Lighting & Reflections 5/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 4/10: 1 background layers, 1 radial light, 0 textures, 1 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (green, white) into the home's surfaces: Deep black dashboard with Xbox green accent and white type
  - Restructure the home so the menu carries tile-grid, dashboard, tabs: Same dashboard language as Xbox One with modern spacing and guide
  - Add the console-specific elements Dashboard, Guide; unique traits for this console: deep black dashboard; Quick Resume emphasis; pinned tile grid
  - Remove the patterns this console never had (glassmorphism, neon-glow, generic-dashboard); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Deep black dashboard with Xbox green accent and white type
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Deep black with soft green radial glow
  - Build a convincing environment behind the menu: Deep black with soft green radial glow
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - … 1 more in scores.json

### Game Boy Advance (`gba`) — AAA 6.44/10 (authenticity 4.5/10)
- Scores: Material Quality 5 · Lighting & Reflections 6 · Typography 10 · Iconography 9 · Background & Environment 8 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Depth & Layering, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0)
  - Typography misses pixel, mono; measured categories: retro-sans
  - Menu/layout misses cartridge, list; dossier expects: Wide handheld cartridge grid with a compact status line
  - Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Nintendo
  - Material Quality 5/10: surfaces are thin (3 gradients, 1 shadows, 4 borders, 4 radii, 0 textures)
  - Lighting & Reflections 6/10: 1 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 5/10: z-index 3, shadows 1, transforms 0, surface tones 7
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Indigo GBA shell, dark screen, blue-white pixel accents
  - Set the console's authentic type voice (pixel, mono): 32-bit handheld pixel font with crisp labels
  - Restructure the home so the menu carries cartridge, list: Wide handheld cartridge grid with a compact status line
  - Draw the console's own icon language (pixel-icons): Pixel cartridge art and simple glyphs
  - Add the console-specific elements Nintendo; unique traits for this console: wide handheld cartridge grid; indigo GBA shell palette; pixel status bar
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Indigo GBA shell, dark screen, blue-white pixel accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark indigo handheld field with a soft gradient and grid
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - … 2 more in scores.json

### Neo Geo Pocket (`neogeopocket`) — AAA 6.44/10 (authenticity 4.17/10)
- Scores: Material Quality 5 · Lighting & Reflections 5 · Typography 10 · Iconography 10 · Background & Environment 5 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, red (measured share 0, 0.0006)
  - Typography misses pixel, mono; measured categories: retro-sans
  - Menu/layout misses cartridge, tile-grid; dossier expects: Compact handheld cartridge grid with a status strip
  - Iconography misses pixel-icons (2 icon marks, 0 svg, 0 emoji)
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Material Quality 5/10: surfaces are thin (2 gradients, 3 shadows, 5 borders, 6 radii, 0 textures)
  - Lighting & Reflections 5/10: 0 radial gradients, 2 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 2 background layers, 0 radial light, 0 textures, 3 hue families
  - … 2 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, red) into the home's surfaces: White handheld shell with blue/black LCD and red SNK accent
  - Set the console's authentic type voice (pixel, mono): Handheld pixel font with compact labels
  - Restructure the home so the menu carries cartridge, tile-grid: Compact handheld cartridge grid with a status strip
  - Draw the console's own icon language (pixel-icons): Pixel cartridge icons and small arrow cursor
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: White handheld shell with blue/black LCD and red SNK accent
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark handheld LCD field with subtle blue grid
  - Build a convincing environment behind the menu: Dark handheld LCD field with subtle blue grid
  - … 2 more in scores.json

### Nintendo Entertainment System (`nes`) — AAA 6.44/10 (authenticity 7.16/10)
- Scores: Material Quality 6 · Lighting & Reflections 3 · Typography 9 · Iconography 10 · Background & Environment 7 · Depth & Layering 5 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 9
- Weakest: Animation & Transitions, Lighting & Reflections, Depth & Layering · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.0002)
  - Typography misses pixel; measured categories: mono
  - Menu/layout misses tile-grid; dossier expects: Cartridge-style list with 8-bit spacing and simple focus arrow
  - Signature features missing from the rendered home: cartridge
  - Material Quality 6/10: surfaces are thin (1 gradients, 1 shadows, 9 borders, 2 radii, 1 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 5/10: z-index 4, shadows 1, transforms 0, surface tones 15
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Grey console plastic, cartridge red, black screen, white pixel text
  - Set the console's authentic type voice (pixel): Bitmap/pixel typeface, uppercase labels, no anti-aliased modern sans
  - Restructure the home so the menu carries tile-grid: Cartridge-style list with 8-bit spacing and simple focus arrow
  - Add the console-specific elements cartridge; unique traits for this console: 8-bit cartridge shelf metaphor; pixel focus arrow; grey/red NES hardware palette
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Grey console plastic, cartridge red, black screen, white pixel text
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Near-black CRT field with a pixel grid or cartridge frame
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Sega CD (`segacd`) — AAA 6.44/10 (authenticity 5.17/10)
- Scores: Material Quality 4 · Lighting & Reflections 6 · Typography 9 · Iconography 9 · Background & Environment 6 · Depth & Layering 8 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Material Quality, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0.0009, 0.0009)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses tile-grid, tabs; dossier expects: Disc-focused shelf with a spinning disc panel and tabs
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Anti-authenticity patterns: modern-cards: 5 large-radius surfaces or card classes
  - Material Quality 4/10: surfaces are thin (2 gradients, 2 shadows, 4 borders, 6 radii, 0 textures)
  - Lighting & Reflections 6/10: 2 radial gradients, 2 coloured shadows, 0 glow/reflection markers
  - Background & Environment 6/10: 2 background layers, 2 radial light, 0 textures, 2 hue families
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: Deep blue disc interface with silver/white type and Sega accents
  - Set the console's authentic type voice (display-italic): Modern 90s sans with italic Sega mark and disc labels
  - Restructure the home so the menu carries tile-grid, tabs: Disc-focused shelf with a spinning disc panel and tabs
  - Draw the console's own icon language (pictograms): Disc and CD audio glyphs, simple line icons
  - Remove the patterns this console never had (glassmorphism, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Deep blue disc interface with silver/white type and Sega accents
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Blue-black gradient with a CD rainbow light arc
  - Build a convincing environment behind the menu: Blue-black gradient with a CD rainbow light arc
  - … 1 more in scores.json

### Steam Big Picture (`steambigpicture`) — AAA 6.44/10 (authenticity 4.33/10)
- Scores: Material Quality 5 · Lighting & Reflections 6 · Typography 10 · Iconography 8 · Background & Environment 8 · Depth & Layering 8 · Animation & Transitions 2 · Responsive Quality 5 · Visual Identity 6
- Weakest: Animation & Transitions, Material Quality, Responsive Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses cyan, white (measured share 0, 0.0024)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses tile-grid; dossier expects: Full-screen horizontal game row with large focus tiles
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 5/10: surfaces are thin (25 gradients, 2 shadows, 3 borders, 26 radii, 0 textures)
  - Lighting & Reflections 6/10: 1 radial gradients, 2 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - Responsive Quality 5/10 (mobile 390x844): overflow no, 0 off-screen, 2 small targets, 8 clipped text, 0 console media rules
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (cyan, white) into the home's surfaces: Dark blue couch UI with bright cyan focus and white type
  - Set the console's authentic type voice (modern-sans): Large readable sans sized for a TV at a distance
  - Restructure the home so the menu carries tile-grid: Full-screen horizontal game row with large focus tiles
  - Draw the console's own icon language (pictograms, minimal-glyphs): Large flat controller-friendly icons
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Dark blue couch UI with bright cyan focus and white type
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Blue-black ambient gradient with soft glow behind the row
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - Rebuild the mobile composition at 390x844: a single-column hierarchy with 44px touch targets, no clipped labels and console-specific mobile rules rather than a squeezed desktop layout.
  - … 1 more in scores.json

### PC Gaming Desktop (`pcdesktop`) — AAA 6.56/10 (authenticity 6/10)
- Scores: Material Quality 8 · Lighting & Reflections 6 · Typography 7 · Iconography 8 · Background & Environment 8 · Depth & Layering 8 · Animation & Transitions 2 · Responsive Quality 5 · Visual Identity 7
- Weakest: Animation & Transitions, Responsive Quality, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Typography misses modern-sans, mono; measured categories: retro-sans
  - Menu/layout misses dashboard, tile-grid, side-menu; dossier expects: Desktop-style launcher with window/panel frame and library grid
  - Lighting & Reflections 6/10: 1 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - Responsive Quality 5/10 (mobile 390x844): overflow no, 0 off-screen, 2 small targets, 11 clipped text, 0 console media rules
- Suggestions:
  - Set the console's authentic type voice (modern-sans, mono): Crisp utility sans with monospace technical labels
  - Restructure the home so the menu carries dashboard, tile-grid, side-menu: Desktop-style launcher with window/panel frame and library grid
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark desktop field with a subtle grid/window frame
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - Rebuild the mobile composition at 390x844: a single-column hierarchy with 44px touch targets, no clipped labels and console-specific mobile rules rather than a squeezed desktop layout.

### PlayStation (`ps1`) — AAA 6.67/10 (authenticity 10/10)
- Scores: Material Quality 5 · Lighting & Reflections 3 · Typography 10 · Iconography 10 · Background & Environment 8 · Depth & Layering 6 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 9
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Material Quality 5/10: surfaces are thin (1 gradients, 0 shadows, 10 borders, 1 radii, 1 textures)
  - Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Depth & Layering 6/10: z-index 4, shadows 0, transforms 0, surface tones 15
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Deep navy grid screen, sharp blue lines, reversed white selection
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Flat navy screen with faint square grid lines
  - Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### PlayStation 5 (`ps5`) — AAA 6.67/10 (authenticity 6.5/10)
- Scores: Material Quality 6 · Lighting & Reflections 6 · Typography 7 · Iconography 8 · Background & Environment 8 · Depth & Layering 8 · Animation & Transitions 4 · Responsive Quality 8 · Visual Identity 5
- Weakest: Animation & Transitions, Visual Identity, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey, blue (measured share 0, 0.001, 0.0021)
  - Menu/layout misses tile-row, horizontal-bar, list; dossier expects: Cinematic horizontal strip of game tiles with a large selected form
  - Material Quality 6/10: surfaces are thin (3 gradients, 0 shadows, 0 borders, 0 radii, 1 textures)
  - Lighting & Reflections 6/10: 0 radial gradients, 0 coloured shadows, 1 glow/reflection markers
  - Animation & Transitions 4/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - Visual Identity 5/10: authenticity 6.5/10, closest console similarity 0, 1 hue families
- Suggestions:
  - Bring the expected palette hues (white, grey, blue) into the home's surfaces: Deep black world, white light typography, minimal coloured chrome
  - Restructure the home so the menu carries tile-row, horizontal-bar, list: Cinematic horizontal strip of game tiles with a large selected form
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Deep black world, white light typography, minimal coloured chrome
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark ambient art with film grain and soft radial light
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - Sharpen this console's own identity: Cinematic horizontal strip of game tiles with a large selected form; signature elements asymmetric selected tile strip, grain-lit dark world, borderless text actions

### PS Vita (`psvita`) — AAA 6.67/10 (authenticity 3.17/10)
- Scores: Material Quality 6 · Lighting & Reflections 6 · Typography 8 · Iconography 10 · Background & Environment 7 · Depth & Layering 9 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 5
- Weakest: Animation & Transitions, Visual Identity, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses cyan, white (measured share 0, 0)
  - Typography misses modern-sans, rounded; measured categories: retro-sans
  - Menu/layout misses bubble-home, tile-grid; dossier expects: LiveArea bubbles scattered with a page of icons around the active bubble
  - Signature features missing from the rendered home: bubble, LiveArea
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Material Quality 6/10: surfaces are thin (2 gradients, 1 shadows, 2 borders, 6 radii, 0 textures)
  - Lighting & Reflections 6/10: 2 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - … 1 more in scores.json
- Suggestions:
  - Bring the expected palette hues (cyan, white) into the home's surfaces: Dark glass with cyan-blue glow and white bubble labels
  - Set the console's authentic type voice (modern-sans, rounded): Soft rounded sans on bubble labels and page markers
  - Restructure the home so the menu carries bubble-home, tile-grid: LiveArea bubbles scattered with a page of icons around the active bubble
  - Add the console-specific elements bubble, LiveArea; unique traits for this console: bubble-shaped LiveArea home; page marker dots; expanded active bubble
  - Remove the patterns this console never had (generic-dashboard, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Dark glass with cyan-blue glow and white bubble labels
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark blue gradient with light bloom behind the bubbles
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - … 1 more in scores.json

### GOG Galaxy (`gog`) — AAA 6.78/10 (authenticity 4.17/10)
- Scores: Material Quality 5 · Lighting & Reflections 6 · Typography 10 · Iconography 8 · Background & Environment 9 · Depth & Layering 7 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Material Quality, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.0019)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses side-menu, tile-grid; dossier expects: Left sidebar with game shelf grid and purple featured band
  - Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji)
  - Material Quality 5/10: surfaces are thin (25 gradients, 1 shadows, 27 borders, 74 radii, 0 textures)
  - Lighting & Reflections 6/10: 1 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Dark Galaxy purple/violet gradient with white type
  - Set the console's authentic type voice (modern-sans): Rounded modern sans with light headings
  - Restructure the home so the menu carries side-menu, tile-grid: Left sidebar with game shelf grid and purple featured band
  - Draw the console's own icon language (pictograms, minimal-glyphs): Flat purple-tinted sidebar icons and cover tiles
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Dark Galaxy purple/violet gradient with white type
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Deep purple gradient with soft violet glow
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Nintendo 64 (`n64`) — AAA 7/10 (authenticity 5.37/10)
- Scores: Material Quality 7 · Lighting & Reflections 5 · Typography 10 · Iconography 8 · Background & Environment 6 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses green, yellow (measured share 0, 0.0003)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses tile-grid, cartridge; dossier expects: Bold 3D-styled tile grid with chunky focus plate and 3D logo mark
  - Iconography misses pictograms (0 icon marks, 0 svg, 0 emoji)
  - Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes
  - Lighting & Reflections 5/10: 1 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Background & Environment 6/10: 1 background layers, 1 radial light, 0 textures, 4 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (green, yellow) into the home's surfaces: Black console with the four N64 button colours as accents
  - Set the console's authentic type voice (display-italic): Heavy italic 64 wordmark and bold sans labels
  - Restructure the home so the menu carries tile-grid, cartridge: Bold 3D-styled tile grid with chunky focus plate and 3D logo mark
  - Draw the console's own icon language (pictograms): Chunky 3D-style icons and the N64 logo seal
  - Remove the patterns this console never had (glassmorphism, modern-cards, generic-dashboard); keep the dossier's own vocabulary.
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark field with coloured N64 light streaks and bevel depth
  - Build a convincing environment behind the menu: Dark field with coloured N64 light streaks and bevel depth
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Steam Deck Gaming Mode (`steamdeck`) — AAA 7/10 (authenticity 4.2/10)
- Scores: Material Quality 7 · Lighting & Reflections 6 · Typography 9 · Iconography 9 · Background & Environment 7 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 6
- Weakest: Animation & Transitions, Visual Identity, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses cyan, white (measured share 0, 0.0006)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses side-menu; dossier expects: Recent games row plus library list with a quick-access overlay
  - Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji)
  - Signature features missing from the rendered home: Library, Quick
  - Lighting & Reflections 6/10: 1 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - Visual Identity 6/10: authenticity 4.2/10, closest console similarity 0, 2 hue families
- Suggestions:
  - Bring the expected palette hues (cyan, white) into the home's surfaces: Black handheld shell with blue/cyan SteamOS accents
  - Set the console's authentic type voice (modern-sans): Compact readable sans with small metadata and big titles
  - Restructure the home so the menu carries side-menu: Recent games row plus library list with a quick-access overlay
  - Draw the console's own icon language (pictograms): Compact line icons and a quick-access bar
  - Add the console-specific elements Library, Quick; unique traits for this console: handheld SteamOS layout; quick-access overlay; resume tile emphasis
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark SteamOS gradient with cyan glow
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - Sharpen this console's own identity: Recent games row plus library list with a quick-access overlay; signature elements handheld SteamOS layout, quick-access overlay, resume tile emphasis

### Xbox (`xbox`) — AAA 7/10 (authenticity 7.33/10)
- Scores: Material Quality 6 · Lighting & Reflections 8 · Typography 8 · Iconography 8 · Background & Environment 7 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Material Quality, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0, 0.0011)
  - Typography misses display-italic; measured categories: modern-sans, retro-sans
  - Menu/layout misses tabs; dossier expects: Dashboard blades/tabs in a vertical structure with menu list
  - Material Quality 6/10: surfaces are thin (2 gradients, 2 shadows, 3 borders, 4 radii, 0 textures)
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: Black dashboard with Xbox green orb glow and white type
  - Set the console's authentic type voice (display-italic): Bold technical sans with italic Xbox wordmark
  - Restructure the home so the menu carries tabs: Dashboard blades/tabs in a vertical structure with menu list
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black dashboard with Xbox green orb glow and white type
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Game Boy (`gameboy`) — AAA 7.11/10 (authenticity 6.5/10)
- Scores: Material Quality 7 · Lighting & Reflections 5 · Typography 10 · Iconography 10 · Background & Environment 6 · Depth & Layering 8 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 9
- Weakest: Animation & Transitions, Lighting & Reflections, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Typography misses pixel; measured categories: retro-sans, mono
  - Menu/layout misses cartridge, tile-grid; dossier expects: Single-screen handheld list inside a grey-green LCD panel
  - Signature features missing from the rendered home: cartridge
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Lighting & Reflections 5/10: 0 radial gradients, 2 coloured shadows, 0 glow/reflection markers
  - Background & Environment 6/10: 2 background layers, 0 radial light, 0 textures, 4 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Set the console's authentic type voice (pixel): Square pixel bitmap font, all caps, tight leading
  - Restructure the home so the menu carries cartridge, tile-grid: Single-screen handheld list inside a grey-green LCD panel
  - Add the console-specific elements cartridge; unique traits for this console: DMG green LCD palette; single handheld screen bezel; pixel cartridge tiles
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards, generic-dashboard); keep the dossier's own vocabulary.
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Flat pale green LCD field with a subtle pixel grid
  - Build a convincing environment behind the menu: Flat pale green LCD field with a subtle pixel grid
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### PlayStation 2 (`ps2`) — AAA 7.11/10 (authenticity 5.67/10)
- Scores: Material Quality 8 · Lighting & Reflections 5 · Typography 10 · Iconography 10 · Background & Environment 5 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.0001)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses memory-card; dossier expects: Browser screen with Memory Card and disc entries in a vertical list
  - Signature features missing from the rendered home: Memory Card, PlayStation 2
  - Anti-authenticity patterns: glassmorphism: backdrop-filter is used on 1 element(s); modern-cards: 14 large-radius surfaces or card classes
  - Lighting & Reflections 5/10: 0 radial gradients, 5 coloured shadows, 0 glow/reflection markers
  - Background & Environment 5/10: 10 background layers, 0 radial light, 0 textures, 3 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Blue-black background with blue particle light and white type
  - Set the console's authentic type voice (display-italic): Clean console sans with italic PlayStation wordmark
  - Restructure the home so the menu carries memory-card: Browser screen with Memory Card and disc entries in a vertical list
  - Add the console-specific elements Memory Card, PlayStation 2; unique traits for this console: Memory Card (PS2) column; Browser / System Configuration vocabulary; blue particle background
  - Remove the patterns this console never had (glassmorphism, modern-cards, generic-dashboard); keep the dossier's own vocabulary.
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Blue ocean / particle tower atmosphere behind the browser
  - Build a convincing environment behind the menu: Blue ocean / particle tower atmosphere behind the browser
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Sega Saturn (`saturn`) — AAA 7.11/10 (authenticity 5.5/10)
- Scores: Material Quality 6 · Lighting & Reflections 6 · Typography 10 · Iconography 10 · Background & Environment 7 · Depth & Layering 9 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Lighting & Reflections, Material Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses grey, white (measured share 0.0003, 0.0003)
  - Typography misses modern-sans; measured categories: retro-sans
  - Menu/layout misses disc-list, tile-grid, tabs; dossier expects: Vertical disc list beside a rotating ring panel and system tabs
  - Anti-authenticity patterns: modern-cards: 8 large-radius surfaces or card classes
  - Material Quality 6/10: surfaces are thin (2 gradients, 1 shadows, 9 borders, 9 radii, 0 textures)
  - Lighting & Reflections 6/10: 1 radial gradients, 1 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (grey, white) into the home's surfaces: Saturn blue/grey disc interface with white type and silver rings
  - Set the console's authentic type voice (modern-sans): Clean 90s technical sans with wide-tracked small labels
  - Restructure the home so the menu carries disc-list, tile-grid, tabs: Vertical disc list beside a rotating ring panel and system tabs
  - Remove the patterns this console never had (glassmorphism, modern-cards); keep the dossier's own vocabulary.
  - Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Saturn blue/grey disc interface with white type and silver rings
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Dark blue-grey gradient with concentric Saturn ring glow
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Nintendo 3DS (`3ds`) — AAA 7.44/10 (authenticity 4.67/10)
- Scores: Material Quality 9 · Lighting & Reflections 7 · Typography 8 · Iconography 10 · Background & Environment 7 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Background & Environment, Visual Identity · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey, red (measured share 0, 0.0002, 0)
  - Typography misses rounded, modern-sans; measured categories: retro-sans
  - Menu/layout misses tabs, dashboard; dossier expects: 3D-depth tile grid with tabs and a small top status bar
  - Signature features missing from the rendered home: Mii
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white, grey, red) into the home's surfaces: White HOME grid with red/blue app accents and cyan light
  - Set the console's authentic type voice (rounded, modern-sans): Rounded system sans with numbered/lettered labels
  - Restructure the home so the menu carries tabs, dashboard: 3D-depth tile grid with tabs and a small top status bar
  - Add the console-specific elements Mii; unique traits for this console: dual-panel 3DS framing; depth-layered tile grid; Mii / app icon grid
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### PlayStation 3 (`ps3`) — AAA 7.44/10 (authenticity 8/10)
- Scores: Material Quality 9 · Lighting & Reflections 6 · Typography 7 · Iconography 8 · Background & Environment 8 · Depth & Layering 10 · Animation & Transitions 4 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Responsive Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.001)
  - Typography misses modern-sans; measured categories: retro-sans
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Lighting & Reflections 6/10: 4 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 4/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Near-black glass with blue wave hue that shifts by month
  - Set the console's authentic type voice (modern-sans): Fine light sans with wide tracking; small category labels
  - Remove the patterns this console never had (generic-dashboard, modern-cards); keep the dossier's own vocabulary.
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Animated ribbon wave in the selected month hue
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Nintendo Wii (`wii`) — AAA 7.56/10 (authenticity 7/10)
- Scores: Material Quality 8 · Lighting & Reflections 7 · Typography 10 · Iconography 10 · Background & Environment 6 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Background & Environment, Lighting & Reflections · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white, grey (measured share 0.0014, 0.0018)
  - Typography misses modern-sans; measured categories: retro-sans, rounded
  - Signature features missing from the rendered home: Wii Menu
  - Anti-authenticity patterns: modern-cards: 15 large-radius surfaces or card classes
  - Background & Environment 6/10: 17 background layers, 0 radial light, 0 textures, 2 hue families
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white, grey) into the home's surfaces: Clean white Wii Menu, pale blue sky and cyan channel tiles
  - Set the console's authentic type voice (modern-sans): Rounded friendly sans and a light rounded Wii wordmark
  - Add the console-specific elements Wii Menu; unique traits for this console: channel grid with clock; Mii / disc channel slots; hand pointer metaphor
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Build a convincing environment behind the menu: Pale blue-white sky gradient with soft light and rounded tiles
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### PSP (`psp`) — AAA 7.67/10 (authenticity 6.17/10)
- Scores: Material Quality 9 · Lighting & Reflections 6 · Typography 10 · Iconography 10 · Background & Environment 9 · Depth & Layering 9 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 7
- Weakest: Animation & Transitions, Lighting & Reflections, Visual Identity · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.001)
  - Typography misses modern-sans; measured categories: retro-sans, display-italic
  - Menu/layout misses horizontal-bar, tabs; dossier expects: XMB categories across with a vertical column per category
  - Signature features missing from the rendered home: XMB
  - Anti-authenticity patterns: modern-cards: 4 large-radius surfaces or card classes
  - Lighting & Reflections 6/10: 2 radial gradients, 0 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Glossy black bezel with blue wave light and white type
  - Set the console's authentic type voice (modern-sans): Compact light sans scaled for a handheld screen
  - Restructure the home so the menu carries horizontal-bar, tabs: XMB categories across with a vertical column per category
  - Add the console-specific elements XMB; unique traits for this console: XMB bar adapted to a handheld; wavy blue ribbon; compact category columns
  - Remove the patterns this console never had (generic-dashboard, modern-cards); keep the dossier's own vocabulary.
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Blue wavy ribbon across a dark glass screen
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Dreamcast (`dreamcast`) — AAA 7.89/10 (authenticity 6.66/10)
- Scores: Material Quality 8 · Lighting & Reflections 6 · Typography 10 · Iconography 10 · Background & Environment 10 · Depth & Layering 10 · Animation & Transitions 2 · Responsive Quality 7 · Visual Identity 8
- Weakest: Animation & Transitions, Lighting & Reflections, Responsive Quality · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.0012)
  - Typography misses display-italic; measured categories: retro-sans
  - Menu/layout misses tile-grid; dossier expects: Disc spinner and orange spiral menu with a clean white main panel
  - Signature features missing from the rendered home: SEGA
  - Anti-authenticity patterns: modern-cards: 10 large-radius surfaces or card classes
  - Lighting & Reflections 6/10: 3 radial gradients, 4 coloured shadows, 0 glow/reflection markers
  - Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: White/grey Dreamcast shell with the orange spiral accent and black type
  - Set the console's authentic type voice (display-italic): Clean rounded 90s sans with the italic Dreamcast wordmark
  - Restructure the home so the menu carries tile-grid: Disc spinner and orange spiral menu with a clean white main panel
  - Add the console-specific elements SEGA; unique traits for this console: orange spiral motif; spinning disc panel; light grey/white shell palette
  - Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary.
  - Add a directional light story (ambient glow, specular edge highlight, focus bloom) rooted in this console's palette: Light grey-white field with the warm orange spiral glow
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.

### Xbox 360 (`xbox360`) — AAA 8.11/10 (authenticity 8.5/10)
- Scores: Material Quality 10 · Lighting & Reflections 8 · Typography 10 · Iconography 10 · Background & Environment 8 · Depth & Layering 10 · Animation & Transitions 4 · Responsive Quality 4 · Visual Identity 9
- Weakest: Animation & Transitions, Responsive Quality, Background & Environment · desktop regression: match · mobile regression: match
- Problems:
  - Palette misses white (measured share 0.0003)
  - Menu/layout misses dashboard; dossier expects: Three switchable interface eras: Blades columns, NXE rows, Metro tiles
  - Anti-authenticity patterns: glassmorphism: backdrop-filter is used on 1 element(s)
  - Animation & Transitions 4/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no
  - Responsive Quality 4/10 (mobile 390x844): overflow no, 0 off-screen, 4 small targets, 4 clipped text, 0 console media rules
- Suggestions:
  - Bring the expected palette hues (white) into the home's surfaces: Xbox 360 green and white over dark grey; each era keeps its own tone
  - Restructure the home so the menu carries dashboard: Three switchable interface eras: Blades columns, NXE rows, Metro tiles
  - Remove the patterns this console never had (glassmorphism, generic-dashboard); keep the dossier's own vocabulary.
  - Give the console its own motion grammar (focus travel, opening transition, ambient loop) with a reduced-motion path; avoid a static swap.
  - Rebuild the mobile composition at 390x844: a single-column hierarchy with 44px touch targets, no clipped labels and console-specific mobile rules rather than a squeezed desktop layout.

## Phase 4 — Prioritized improvement (top 10)

See `priority.md` for the full independent plan of each of the ten consoles furthest from AAA:

### 1. Commodore 64 (`c64`) — AAA 4.44/10, authenticity 6.33/10
Weakest: Animation & Transitions 2/10, Background & Environment 2/10, Lighting & Reflections 2/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Commodore 64 its own motion grammar in Keyboard command line plus D-pad focus, blinking cursor, no modern transitions: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Background & Environment (2/10 → target 8+)**: Background & Environment 2/10: 0 background layers, 0 radial light, 0 textures, 2 hue families → Rebuild the background of Commodore 64 as Commodore blue field with light-blue border frame, with layered environment depth (C64 blue BASIC screen) rather than a flat single colour. Measured: 0 background layers, 0 radial light, 0 textures, 2 hue families. Acceptance criteria: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2). Acceptance: Background & Environment >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (2/10 → target 8+)**: Lighting & Reflections 2/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers → Light the Commodore 64 home as Commodore blue field with light-blue border frame using the Commodore palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 1 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (6.33/10 → target 8+)**: Palette misses white, grey (measured share 0, 0.0001); Typography misses pixel; measured categories: mono; Menu/layout misses side-menu; dossier expects: BASIC/terminal screen with command line and disk directory list; Iconography misses pixel-icons (0 icon marks, 0 svg, 0 emoji) → Align the page with the dossier: Bring the expected palette hues (white, grey) into the home's surfaces: C64 blue screen with light-blue border and white/light-blue text Set the console's authentic type voice (pixel): C64 character ROM uppercase pixel monospace Restructure the home so the menu carries side-menu: BASIC/terminal screen with command line and disk directory list Draw the console's own icon language (pixel-icons): Character glyphs and text labels, no drawn icons Console-specific traits to express: C64 blue BASIC screen; READY prompt and cursor; light-blue border. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards, generic-dashboard).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: BASIC/terminal screen with command line and disk directory list.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 2. Sega Genesis (`genesis`) — AAA 4.56/10, authenticity 4.17/10
Weakest: Lighting & Reflections 0/10, Animation & Transitions 2/10, Material Quality 2/10.
- **Lighting & Reflections (0/10 → target 8+)**: Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the Sega Genesis home as Dark grid with blue/gold light bands and angular shapes using the Sega palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Sega Genesis its own motion grammar in D-pad tile focus, bold sliding highlight, arcade snappiness: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Material Quality (2/10 → target 8+)**: Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) → Build a layered material system for Sega Genesis: Black/charcoal grid with gold "16-bit" accent and blue highlights; surfaces must carry Dark grid with blue/gold light bands and angular shapes and the unique gold 16-bit accent. Replace flat panels with gradients, shadows, borders/pseudo-texture and a tactile focus plate. Measured: 0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures. Acceptance criteria: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). Acceptance: Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (4.17/10 → target 8+)**: Palette misses blue, gold, white (measured share 0.0022, 0, 0.0004); Menu/layout misses list, side-menu; dossier expects: 16-bit grid of cartridges with bold diagonal/angular focus plate; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: SEGA → Align the page with the dossier: Bring the expected palette hues (blue, gold, white) into the home's surfaces: Black/charcoal grid with gold "16-bit" accent and blue highlights Restructure the home so the menu carries list, side-menu: 16-bit grid of cartridges with bold diagonal/angular focus plate Draw the console's own icon language (pictograms, minimal-glyphs): Pixel/arcade icons and cartridge art Add the console-specific elements SEGA; unique traits for this console: gold 16-bit accent; angular high-contrast focus plate; dark grid backdrop Console-specific traits to express: gold 16-bit accent; angular high-contrast focus plate; dark grid backdrop. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: 16-bit grid of cartridges with bold diagonal/angular focus plate.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 3. Commodore Amiga (`amiga`) — AAA 4.67/10, authenticity 5.03/10
Weakest: Animation & Transitions 2/10, Lighting & Reflections 2/10, Background & Environment 3/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Commodore Amiga its own motion grammar in Pointer-driven desktop with top menu bar, pixel icons, window layering: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (2/10 → target 8+)**: Lighting & Reflections 2/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers → Light the Commodore Amiga home as Workbench grey/blue desktop with patterned dither or window panels using the Commodore palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 1 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Background & Environment (3/10 → target 8+)**: Background & Environment 3/10: 0 background layers, 0 radial light, 0 textures, 3 hue families → Rebuild the background of Commodore Amiga as Workbench grey/blue desktop with patterned dither or window panels, with layered environment depth (Workbench top menu bar) rather than a flat single colour. Measured: 0 background layers, 0 radial light, 0 textures, 3 hue families. Acceptance criteria: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2). Acceptance: Background & Environment >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (5.03/10 → target 8+)**: Palette misses orange, white (measured share 0, 0.0002); Typography misses pixel; measured categories: retro-sans; Menu/layout misses dashboard, side-menu, tile-grid; dossier expects: Workbench desktop: menu bar on top, disk icons, window frames; Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: Disk → Align the page with the dossier: Bring the expected palette hues (orange, white) into the home's surfaces: Workbench grey/blue desktop with orange/white icon accents Set the console's authentic type voice (pixel): Topaz-style pixel sans for Workbench labels Restructure the home so the menu carries dashboard, side-menu, tile-grid: Workbench desktop: menu bar on top, disk icons, window frames Draw the console's own icon language (pictograms): Pixel disk/drawer/tool icons on the desktop Add the console-specific elements Disk; unique traits for this console: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette Console-specific traits to express: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: Workbench desktop: menu bar on top, disk icons, window frames.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 4. Sega 32X (`sega32x`) — AAA 4.78/10, authenticity 5.67/10
Weakest: Lighting & Reflections 0/10, Animation & Transitions 2/10, Material Quality 2/10.
- **Lighting & Reflections (0/10 → target 8+)**: Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the Sega 32X home as Dark metallic gradient with red/blue light streaks using the Sega palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Sega 32X its own motion grammar in Fast angular focus movement, bold selection plate, D-pad: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Material Quality (2/10 → target 8+)**: Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) → Build a layered material system for Sega 32X: Dark hardware black with aggressive red and blue 32X accents; surfaces must carry Dark metallic gradient with red/blue light streaks and the unique angular 32X emblem. Replace flat panels with gradients, shadows, borders/pseudo-texture and a tactile focus plate. Measured: 0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures. Acceptance criteria: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). Acceptance: Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (5.67/10 → target 8+)**: Palette misses red, white (measured share 0.0008, 0.0001); Menu/layout misses list, cartridge; dossier expects: Angular cartridge grid with bold 32X badge plate; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) → Align the page with the dossier: Bring the expected palette hues (red, white) into the home's surfaces: Dark hardware black with aggressive red and blue 32X accents Restructure the home so the menu carries list, cartridge: Angular cartridge grid with bold 32X badge plate Draw the console's own icon language (pictograms, minimal-glyphs): Angular techno glyphs and 32X emblem Console-specific traits to express: angular 32X emblem; red/blue techno accents; dark metallic plates. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: Angular cartridge grid with bold 32X badge plate.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 5. MSX (`msx`) — AAA 4.89/10, authenticity 6.16/10
Weakest: Lighting & Reflections 0/10, Animation & Transitions 2/10, Material Quality 2/10.
- **Lighting & Reflections (0/10 → target 8+)**: Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the MSX home as Deep blue MSX screen with a cyan border using the ASCII / Microsoft palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give MSX its own motion grammar in Keyboard terminal plus D-pad list focus, cursor, no modern motion: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Material Quality (2/10 → target 8+)**: Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 5 borders, 2 radii, 0 textures) → Build a layered material system for MSX: MSX deep blue screen with white/cyan text; surfaces must carry Deep blue MSX screen with a cyan border and the unique MSX blue BASIC screen. Replace flat panels with gradients, shadows, borders/pseudo-texture and a tactile focus plate. Measured: 0 gradients, 0 shadows, 5 borders, 2 radii, 0 textures. Acceptance criteria: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). Acceptance: Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (6.16/10 → target 8+)**: Palette misses cyan (measured share 0); Typography misses pixel; measured categories: mono; Menu/layout misses side-menu; dossier expects: MSX BASIC terminal with cartridge slots and command prompt; Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: READY → Align the page with the dossier: Bring the expected palette hues (cyan) into the home's surfaces: MSX deep blue screen with white/cyan text Set the console's authentic type voice (pixel): MSX character ROM pixel monospace Restructure the home so the menu carries side-menu: MSX BASIC terminal with cartridge slots and command prompt Draw the console's own icon language (pixel-icons): Character glyphs and text labels Add the console-specific elements READY; unique traits for this console: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border Console-specific traits to express: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: MSX BASIC terminal with cartridge slots and command prompt.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 6. NEC PC Engine (`pcengine`) — AAA 5.11/10, authenticity 3.34/10
Weakest: Animation & Transitions 2/10, Lighting & Reflections 2/10, Background & Environment 3/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give NEC PC Engine its own motion grammar in D-pad tile focus, orange selection plate, simple snappy motion: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (2/10 → target 8+)**: Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the NEC PC Engine home as Dark field with orange/white technical pattern using the NEC palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Background & Environment (3/10 → target 8+)**: Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families → Rebuild the background of NEC PC Engine as Dark field with orange/white technical pattern, with layered environment depth (HuCard card grid) rather than a flat single colour. Measured: 1 background layers, 0 radial light, 0 textures, 2 hue families. Acceptance criteria: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2). Acceptance: Background & Environment >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (3.34/10 → target 8+)**: Palette misses white, grey (measured share 0.0012, 0.0017); Typography misses display-italic; measured categories: retro-sans; Menu/layout misses tile-grid, cartridge; dossier expects: HuCard shelf grid with compact console label strip; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: NEC, HuCard → Align the page with the dossier: Bring the expected palette hues (white, grey) into the home's surfaces: White PC Engine shell, orange HuCard accent, dark screen Set the console's authentic type voice (display-italic): Clean 80s Japanese console sans with bold PC Engine mark Restructure the home so the menu carries tile-grid, cartridge: HuCard shelf grid with compact console label strip Draw the console's own icon language (pictograms, minimal-glyphs): HuCard cards and simple orange focus marks Add the console-specific elements NEC, HuCard; unique traits for this console: HuCard card grid; white/orange PC Engine hardware palette; compact label strip Console-specific traits to express: HuCard card grid; white/orange PC Engine hardware palette; compact label strip. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: HuCard shelf grid with compact console label strip.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 7. Nintendo Switch (`switch`) — AAA 5.11/10, authenticity 3.34/10
Weakest: Animation & Transitions 2/10, Lighting & Reflections 2/10, Background & Environment 3/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Nintendo Switch its own motion grammar in Single horizontal tile row, tile grows on focus, fast snappy easing: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (2/10 → target 8+)**: Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the Nintendo Switch home as Neutral dark-grey theme with soft vignette, no busy environment using the Nintendo palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Background & Environment (3/10 → target 8+)**: Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families → Rebuild the background of Nintendo Switch as Neutral dark-grey theme with soft vignette, no busy environment, with layered environment depth (one-row square tiles) rather than a flat single colour. Measured: 1 background layers, 0 radial light, 0 textures, 2 hue families. Acceptance criteria: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2). Acceptance: Background & Environment >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (3.34/10 → target 8+)**: Palette misses red, blue (measured share 0.0006, 0.0023); Typography misses modern-sans; measured categories: retro-sans; Menu/layout misses tile-row, tile-grid; dossier expects: Single horizontal row of square game tiles with a compact status bar; Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: Nintendo, HOME → Align the page with the dossier: Bring the expected palette hues (red, blue) into the home's surfaces: Black/white HOME menu, red icon accent, blue Joy-Con accent Set the console's authentic type voice (modern-sans): Clean neutral sans, medium weights, small uppercase labels Restructure the home so the menu carries tile-row, tile-grid: Single horizontal row of square game tiles with a compact status bar Draw the console's own icon language (pictograms): Simple line round icons in the bottom bar Add the console-specific elements Nintendo, HOME; unique traits for this console: one-row square tiles; bottom system icon bar; red Joy-Con accent Console-specific traits to express: one-row square tiles; bottom system icon bar; red Joy-Con accent. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, generic-dashboard).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: Single horizontal row of square game tiles with a compact status bar.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 8. Steam Desktop (`steam`) — AAA 5.22/10, authenticity 4.13/10
Weakest: Animation & Transitions 2/10, Lighting & Reflections 3/10, Background & Environment 4/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Steam Desktop its own motion grammar in Sidebar + library list focus, hover highlights, smooth row scrolling: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (3/10 → target 8+)**: Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the Steam Desktop home as Dark blue-grey client background with subtle gradient using the Valve palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Background & Environment (4/10 → target 8+)**: Background & Environment 4/10: 6 background layers, 0 radial light, 0 textures, 2 hue families → Rebuild the background of Steam Desktop as Dark blue-grey client background with subtle gradient, with layered environment depth (left library sidebar) rather than a flat single colour. Measured: 6 background layers, 0 radial light, 0 textures, 2 hue families. Acceptance criteria: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2). Acceptance: Background & Environment >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (4.13/10 → target 8+)**: Palette misses cyan, white, grey (measured share 0, 0.0005, 0.002); Typography misses modern-sans; measured categories: retro-sans; Menu/layout misses tile-row; dossier expects: Left library sidebar with a wide game list and a featured row; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) → Align the page with the dossier: Bring the expected palette hues (cyan, white, grey) into the home's surfaces: Charcoal-blue Steam client with cyan accents and white type Set the console's authentic type voice (modern-sans): Compact neutral sans with bold headers and small metadata Restructure the home so the menu carries tile-row: Left library sidebar with a wide game list and a featured row Draw the console's own icon language (pictograms, minimal-glyphs): Flat line sidebar icons and game cover tiles Console-specific traits to express: left library sidebar; library list density; cyan Steam accent. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, generic-dashboard).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: Left library sidebar with a wide game list and a featured row.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 9. Game Boy Color (`gbc`) — AAA 5.22/10, authenticity 5.8/10
Weakest: Animation & Transitions 2/10, Lighting & Reflections 2/10, Background & Environment 3/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Game Boy Color its own motion grammar in D-pad navigation, crisp pixel highlights, no continuous animations: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (2/10 → target 8+)**: Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the Game Boy Color home as Dark handheld bezel around a compact LCD field using the Nintendo palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Background & Environment (3/10 → target 8+)**: Background & Environment 3/10: 1 background layers, 0 radial light, 0 textures, 2 hue families → Rebuild the background of Game Boy Color as Dark handheld bezel around a compact LCD field, with layered environment depth (handheld LCD bezel) rather than a flat single colour. Measured: 1 background layers, 0 radial light, 0 textures, 2 hue families. Acceptance criteria: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2). Acceptance: Background & Environment >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (5.8/10 → target 8+)**: Palette misses red, yellow, grey (measured share 0, 0, 0.0009); Typography misses pixel; measured categories: mono, retro-sans; Menu/layout misses cartridge, tile-grid; dossier expects: Handheld cartridge list with coloured title tiles; Signature features missing from the rendered home: Nintendo → Align the page with the dossier: Bring the expected palette hues (red, yellow, grey) into the home's surfaces: Handheld LCD with limited saturated colour accents and dark bezel Set the console's authentic type voice (pixel): Pixel bitmap font, bold small caps Restructure the home so the menu carries cartridge, tile-grid: Handheld cartridge list with coloured title tiles Add the console-specific elements Nintendo; unique traits for this console: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor Console-specific traits to express: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: Handheld cartridge list with coloured title tiles.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

### 10. Mega Drive (`megadrive`) — AAA 5.33/10, authenticity 4.67/10
Weakest: Animation & Transitions 2/10, Lighting & Reflections 3/10, Material Quality 3/10.
- **Animation & Transitions (2/10 → target 8+)**: Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no → Give Mega Drive its own motion grammar in D-pad tile focus, bold highlight movement, arcade timing: tile focus travel, an opening transition and a subtle ambient loop, with a reduced-motion path (measured: 0 transition rules, 0 animation rules, 0 used keyframes, 0 reduced-motion rules). No generic fade. Acceptance criteria: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). Acceptance: Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Lighting & Reflections (3/10 → target 8+)**: Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers → Light the Mega Drive home as Dark grid with blue/gold light bands using the Sega palette: one ambient glow layer, a specular highlight on the focused item and coloured shadows; avoid flat or generic neon lighting. Measured: 0 radial gradients, 0 coloured shadows, 0 reflection/glow markers. Acceptance criteria: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). Acceptance: Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Material Quality (3/10 → target 8+)**: Material Quality 3/10: surfaces are thin (2 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) → Build a layered material system for Mega Drive: Same 16-bit black/blue/gold identity as Genesis, PAL naming; surfaces must carry Dark grid with blue/gold light bands and the unique Mega Drive wordmark treatment. Replace flat panels with gradients, shadows, borders/pseudo-texture and a tactile focus plate. Measured: 2 gradients, 0 shadows, 2 borders, 2 radii, 0 textures. Acceptance criteria: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). Acceptance: Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift.
- **Authenticity (4.67/10 → target 8+)**: Palette misses gold, white (measured share 0.0008, 0); Menu/layout misses tile-grid, side-menu; dossier expects: 16-bit cartridge grid with angular focus and Mega Drive wordmark; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: SEGA → Align the page with the dossier: Bring the expected palette hues (gold, white) into the home's surfaces: Same 16-bit black/blue/gold identity as Genesis, PAL naming Restructure the home so the menu carries tile-grid, side-menu: 16-bit cartridge grid with angular focus and Mega Drive wordmark Draw the console's own icon language (pictograms, minimal-glyphs): Arcade-style icons and cartridge thumbnails Add the console-specific elements SEGA; unique traits for this console: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate Console-specific traits to express: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate. Acceptance: Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards).
- Guardrail: Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Guardrail: Keep the console's authentic vocabulary: 16-bit cartridge grid with angular focus and Mega Drive wordmark.
- Guardrail: Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.
- Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## Similarity across the 53 homes

Threshold: 0.85 (overall = 0.5 edge-map cosine + 0.3 block-layout cosine + 0.2 hue-distribution cosine). Same-lineage pairs are listed separately because shared hardware families (for example Genesis and Mega Drive) legitimately share a visual language.

| Pair | Similarity | Lineage | Flag |
| --- | ---: | --- | --- |
| atari7800 ↔ jaguar | 0.9876 | same | overly similar |
| megadrive ↔ sega32x | 0.9828 | same | overly similar |
| genesis ↔ atari7800 | 0.9826 | unrelated | overly similar |
| genesis ↔ jaguar | 0.9786 | unrelated | overly similar |
| xboxseries ↔ atari7800 | 0.9549 | unrelated | overly similar |
| xboxseries ↔ jaguar | 0.9501 | unrelated | overly similar |
| xboxseries ↔ genesis | 0.9473 | unrelated | overly similar |
| atari7800 ↔ 3do | 0.933 | unrelated | overly similar |
| jaguar ↔ 3do | 0.9284 | unrelated | overly similar |
| psvita ↔ megadrive | 0.9265 | unrelated | overly similar |
| sega32x ↔ atari5200 | 0.925 | unrelated | overly similar |
| genesis ↔ 3do | 0.9204 | unrelated | overly similar |
| megadrive ↔ atari5200 | 0.9152 | unrelated | overly similar |
| psvita ↔ sega32x | 0.915 | unrelated | overly similar |
| xboxseries ↔ 3do | 0.8914 | unrelated | overly similar |
| psvita ↔ atari5200 | 0.8689 | unrelated | overly similar |
| ps4 ↔ megadrive | 0.8654 | unrelated | overly similar |
| ps4 ↔ sega32x | 0.8599 | unrelated | overly similar |

## Evidence files

- `docs/console-benchmark/scores.json` — all 53 consoles, nine criteria with measured evidence, authenticity criteria, regression and mobile metrics, problems and suggestions.
- `docs/console-benchmark/authenticity.json` — the 53 dossiers and authenticity evaluation evidence.
- `docs/console-benchmark/similarity.json` — every pair score, flagged pairs and the top 25 pairs.
- `docs/console-benchmark/priority.json` / `priority.md` — the top 10 consoles and their independent improvement plans.
- `docs/console-benchmark/images/<console>-compare.png` — reference | current | diff comparison for every console (desktop).
- `docs/console-benchmark/images/<console>-mobile.png` — mobile 390x844 capture thumbnail for every console.
- `tests/console-benchmark/references-mobile/` — mobile baseline captures (separate from the untouched 53 desktop references).

## Reproduce

```bash
cd tests/console-benchmark && npm install && npx playwright install --with-deps chromium
node tests/console-benchmark/run.js
node --test tests/console-home-compare.test.mjs tests/console-benchmark.test.mjs
cd tests/console-home && npm install && node run.js --compare  # existing regression benchmark
```

The CI job `.github/workflows/console-benchmark.yml` runs the unit tests, the existing Console Home regression benchmark, this benchmark and commits only the generated benchmark evidence (never the stored desktop references) back to the branch.

