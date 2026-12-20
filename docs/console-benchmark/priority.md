# Priority improvement plans (top 10 furthest from AAA)

Selection: ten lowest AAA quality averages (tie: lower authenticity, then id). Commit: `80fe089`. Generated: 2026-12-20T18:58:27.372Z.

Every plan is independent for its console. Changing colours only is never an acceptable fix.

## 1. Commodore 64 (`c64`) — Commodore

- AAA quality: **4.56/10** (gap 5.44); authenticity: **5.83/10**; lineage: commodore; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 2/10, Material Quality 3/10
- Authentic target: BASIC/terminal screen with command line and disk directory list; palette: C64 blue screen with light-blue border and white/light-blue text
- Unique features to express: C64 blue BASIC screen; READY prompt and cursor; light-blue border
- Patterns to avoid: glassmorphism, neon-glow, modern-cards, generic-dashboard

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 2/10 | Lighting & Reflections 2/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 3/10 | Material Quality 3/10: surfaces are thin (0 gradients, 1 shadows, 2 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: C64 blue screen with light-blue border and white/light-blue text Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 5.83/10 | Palette misses white, grey (measured share 0, 0.0001); Typography misses pixel; measured categories: mono; Menu/layout misses side-menu; dossier expects: BASIC/terminal screen with command line and disk directory list; Iconography misses pixel-icons (0 icon marks, 0 svg, 0 emoji); Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (white, grey) into the home's surfaces: C64 blue screen with light-blue border and white/light-blue text Set the console's authentic type voice (pixel): C64 character ROM uppercase pixel monospace Restructure the home so the menu carries side-menu: BASIC/terminal screen with command line and disk directory list Draw the console's own icon language (pixel-icons): Character glyphs and text labels, no drawn icons Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards, generic-dashboard); keep the dossier's own vocabulary. Console-specific traits to express: C64 blue BASIC screen; READY prompt and cursor; light-blue border. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards, generic-dashboard). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: BASIC/terminal screen with command line and disk directory list.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 2. Sega Genesis (`genesis`) — Sega

- AAA quality: **4.67/10** (gap 5.33); authenticity: **4.67/10**; lineage: sega-console; desktop regression: match
- Weakest criteria: Lighting & Reflections 0/10, Animation & Transitions 2/10, Material Quality 2/10
- Authentic target: 16-bit grid of cartridges with bold diagonal/angular focus plate; palette: Black/charcoal grid with gold "16-bit" accent and blue highlights
- Unique features to express: gold 16-bit accent; angular high-contrast focus plate; dark grid backdrop
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Lighting & Reflections | 0/10 | Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 2/10 | Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black/charcoal grid with gold "16-bit" accent and blue highlights Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 4.67/10 | Palette misses blue, gold, white (measured share 0.0022, 0, 0.0004); Menu/layout misses list, side-menu; dossier expects: 16-bit grid of cartridges with bold diagonal/angular focus plate; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (blue, gold, white) into the home's surfaces: Black/charcoal grid with gold "16-bit" accent and blue highlights Restructure the home so the menu carries list, side-menu: 16-bit grid of cartridges with bold diagonal/angular focus plate Draw the console's own icon language (pictograms, minimal-glyphs): Pixel/arcade icons and cartridge art Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: gold 16-bit accent; angular high-contrast focus plate; dark grid backdrop. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: 16-bit grid of cartridges with bold diagonal/angular focus plate.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 3. Sega 32X (`sega32x`) — Sega

- AAA quality: **4.78/10** (gap 5.22); authenticity: **5.17/10**; lineage: sega-console; desktop regression: match
- Weakest criteria: Lighting & Reflections 0/10, Animation & Transitions 2/10, Material Quality 2/10
- Authentic target: Angular cartridge grid with bold 32X badge plate; palette: Dark hardware black with aggressive red and blue 32X accents
- Unique features to express: angular 32X emblem; red/blue techno accents; dark metallic plates
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Lighting & Reflections | 0/10 | Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 2/10 | Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Dark hardware black with aggressive red and blue 32X accents Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 5.17/10 | Palette misses red, white (measured share 0.0008, 0.0001); Menu/layout misses list, cartridge; dossier expects: Angular cartridge grid with bold 32X badge plate; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (red, white) into the home's surfaces: Dark hardware black with aggressive red and blue 32X accents Restructure the home so the menu carries list, cartridge: Angular cartridge grid with bold 32X badge plate Draw the console's own icon language (pictograms, minimal-glyphs): Angular techno glyphs and 32X emblem Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: angular 32X emblem; red/blue techno accents; dark metallic plates. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: Angular cartridge grid with bold 32X badge plate.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 4. Commodore Amiga (`amiga`) — Commodore

- AAA quality: **4.89/10** (gap 5.11); authenticity: **5.53/10**; lineage: commodore; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 2/10, Material Quality 3/10
- Authentic target: Workbench desktop: menu bar on top, disk icons, window frames; palette: Workbench grey/blue desktop with orange/white icon accents
- Unique features to express: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 2/10 | Lighting & Reflections 2/10: 0 radial gradients, 1 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 3/10 | Material Quality 3/10: surfaces are thin (0 gradients, 1 shadows, 2 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Workbench grey/blue desktop with orange/white icon accents Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 5.53/10 | Palette misses orange, white (measured share 0, 0.0002); Typography misses pixel; measured categories: retro-sans; Menu/layout misses side-menu; dossier expects: Workbench desktop: menu bar on top, disk icons, window frames; Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: Disk; Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (orange, white) into the home's surfaces: Workbench grey/blue desktop with orange/white icon accents Set the console's authentic type voice (pixel): Topaz-style pixel sans for Workbench labels Restructure the home so the menu carries side-menu: Workbench desktop: menu bar on top, disk icons, window frames Draw the console's own icon language (pictograms): Pixel disk/drawer/tool icons on the desktop Add the console-specific elements Disk; unique traits for this console: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: Workbench top menu bar; disk/drawer pixel icons; grey/blue/orange desktop palette. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: Workbench desktop: menu bar on top, disk icons, window frames.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 5. MSX (`msx`) — ASCII / Microsoft

- AAA quality: **5/10** (gap 5); authenticity: **5.66/10**; lineage: ascii; desktop regression: match
- Weakest criteria: Lighting & Reflections 0/10, Animation & Transitions 2/10, Material Quality 2/10
- Authentic target: MSX BASIC terminal with cartridge slots and command prompt; palette: MSX deep blue screen with white/cyan text
- Unique features to express: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Lighting & Reflections | 0/10 | Lighting & Reflections 0/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 2/10 | Material Quality 2/10: surfaces are thin (0 gradients, 0 shadows, 5 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: MSX deep blue screen with white/cyan text Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 5.66/10 | Palette misses cyan (measured share 0); Typography misses pixel; measured categories: mono; Menu/layout misses side-menu; dossier expects: MSX BASIC terminal with cartridge slots and command prompt; Iconography misses pixel-icons (1 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: READY; Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (cyan) into the home's surfaces: MSX deep blue screen with white/cyan text Set the console's authentic type voice (pixel): MSX character ROM pixel monospace Restructure the home so the menu carries side-menu: MSX BASIC terminal with cartridge slots and command prompt Draw the console's own icon language (pixel-icons): Character glyphs and text labels Add the console-specific elements READY; unique traits for this console: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: MSX blue BASIC screen; slot/cartridge command vocabulary; cyan border. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: MSX BASIC terminal with cartridge slots and command prompt.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 6. Steam Desktop (`steam`) — Valve

- AAA quality: **5.44/10** (gap 4.56); authenticity: **4.13/10**; lineage: steam; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 3/10, Depth & Layering 4/10
- Authentic target: Left library sidebar with a wide game list and a featured row; palette: Charcoal-blue Steam client with cyan accents and white type
- Unique features to express: left library sidebar; library list density; cyan Steam accent
- Patterns to avoid: glassmorphism, generic-dashboard

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 3/10 | Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Depth & Layering | 4/10 | Depth & Layering 4/10: z-index 4, shadows 0, transforms 0, surface tones 13 | Introduce clear layer depth: an ambient back layer, a focus plane and a foreground detail plane with real shadow/elevation hierarchy, not a single flat grid. Target the Depth & Layering rubric: 2 z-index/stacking, 2 layered shadows, 2 transform/perspective depth, 2 three or more surface tones, 2 blur/filter/overlay separation (each 0-2). | Depth & Layering >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 4.13/10 | Palette misses cyan, white, grey (measured share 0, 0.0005, 0.002); Typography misses modern-sans; measured categories: retro-sans; Menu/layout misses tile-row; dossier expects: Left library sidebar with a wide game list and a featured row; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji) | Align the page with the dossier: Bring the expected palette hues (cyan, white, grey) into the home's surfaces: Charcoal-blue Steam client with cyan accents and white type Set the console's authentic type voice (modern-sans): Compact neutral sans with bold headers and small metadata Restructure the home so the menu carries tile-row: Left library sidebar with a wide game list and a featured row Draw the console's own icon language (pictograms, minimal-glyphs): Flat line sidebar icons and game cover tiles Console-specific traits to express: left library sidebar; library list density; cyan Steam accent. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, generic-dashboard). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: Left library sidebar with a wide game list and a featured row.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 7. Game Boy Color (`gbc`) — Nintendo

- AAA quality: **5.44/10** (gap 4.56); authenticity: **5.96/10**; lineage: nintendo-handheld; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 2/10, Material Quality 3/10
- Authentic target: Handheld cartridge list with coloured title tiles; palette: Handheld LCD with limited saturated colour accents and dark bezel
- Unique features to express: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 2/10 | Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 3/10 | Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 6 borders, 9 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Handheld LCD with limited saturated colour accents and dark bezel Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 5.96/10 | Palette misses red, yellow, grey (measured share 0, 0, 0.0009); Typography misses pixel; measured categories: mono, retro-sans; Menu/layout misses cartridge; dossier expects: Handheld cartridge list with coloured title tiles; Signature features missing from the rendered home: Nintendo; Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (red, yellow, grey) into the home's surfaces: Handheld LCD with limited saturated colour accents and dark bezel Set the console's authentic type voice (pixel): Pixel bitmap font, bold small caps Restructure the home so the menu carries cartridge: Handheld cartridge list with coloured title tiles Add the console-specific elements Nintendo; unique traits for this console: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: handheld LCD bezel; limited colourful cartridge tiles; pixel cursor. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: Handheld cartridge list with coloured title tiles.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 8. NEC PC Engine (`pcengine`) — NEC

- AAA quality: **5.56/10** (gap 4.44); authenticity: **4.16/10**; lineage: nec; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 2/10, Material Quality 3/10
- Authentic target: HuCard shelf grid with compact console label strip; palette: White PC Engine shell, orange HuCard accent, dark screen
- Unique features to express: HuCard card grid; white/orange PC Engine hardware palette; compact label strip
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 2/10 | Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 3/10 | Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: White PC Engine shell, orange HuCard accent, dark screen Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 4.16/10 | Palette misses white, grey (measured share 0.0012, 0.0017); Typography misses display-italic; measured categories: retro-sans; Menu/layout misses cartridge; dossier expects: HuCard shelf grid with compact console label strip; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: HuCard; Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (white, grey) into the home's surfaces: White PC Engine shell, orange HuCard accent, dark screen Set the console's authentic type voice (display-italic): Clean 80s Japanese console sans with bold PC Engine mark Restructure the home so the menu carries cartridge: HuCard shelf grid with compact console label strip Draw the console's own icon language (pictograms, minimal-glyphs): HuCard cards and simple orange focus marks Add the console-specific elements HuCard; unique traits for this console: HuCard card grid; white/orange PC Engine hardware palette; compact label strip Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: HuCard card grid; white/orange PC Engine hardware palette; compact label strip. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: HuCard shelf grid with compact console label strip.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 9. Nintendo Switch (`switch`) — Nintendo

- AAA quality: **5.56/10** (gap 4.44); authenticity: **4.66/10**; lineage: nintendo-home; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 2/10, Material Quality 3/10
- Authentic target: Single horizontal row of square game tiles with a compact status bar; palette: Black/white HOME menu, red icon accent, blue Joy-Con accent
- Unique features to express: one-row square tiles; bottom system icon bar; red Joy-Con accent
- Patterns to avoid: glassmorphism, neon-glow, generic-dashboard

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 2/10 | Lighting & Reflections 2/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 3/10 | Material Quality 3/10: surfaces are thin (1 gradients, 0 shadows, 2 borders, 3 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Black/white HOME menu, red icon accent, blue Joy-Con accent Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 4.66/10 | Palette misses red, blue (measured share 0.0006, 0.0023); Typography misses modern-sans; measured categories: retro-sans; Menu/layout misses tile-row; dossier expects: Single horizontal row of square game tiles with a compact status bar; Iconography misses pictograms (1 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: HOME | Align the page with the dossier: Bring the expected palette hues (red, blue) into the home's surfaces: Black/white HOME menu, red icon accent, blue Joy-Con accent Set the console's authentic type voice (modern-sans): Clean neutral sans, medium weights, small uppercase labels Restructure the home so the menu carries tile-row: Single horizontal row of square game tiles with a compact status bar Draw the console's own icon language (pictograms): Simple line round icons in the bottom bar Add the console-specific elements HOME; unique traits for this console: one-row square tiles; bottom system icon bar; red Joy-Con accent Console-specific traits to express: one-row square tiles; bottom system icon bar; red Joy-Con accent. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, generic-dashboard). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: Single horizontal row of square game tiles with a compact status bar.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

## 10. Mega Drive (`megadrive`) — Sega

- AAA quality: **5.56/10** (gap 4.44); authenticity: **4.83/10**; lineage: sega-console; desktop regression: match
- Weakest criteria: Animation & Transitions 2/10, Lighting & Reflections 3/10, Material Quality 3/10
- Authentic target: 16-bit cartridge grid with angular focus and Mega Drive wordmark; palette: Same 16-bit black/blue/gold identity as Genesis, PAL naming
- Unique features to express: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate
- Patterns to avoid: glassmorphism, neon-glow, modern-cards

| # | Criterion | Now | Problem (measured) | Action | Acceptance |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Animation & Transitions | 2/10 | Animation & Transitions 2/10: 0 transition rules, 0 animation rules, 0 used keyframes, reduced-motion no | Rework Animation & Transitions from its measured evidence Target the Animation & Transitions rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2). | Animation & Transitions >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 2 | Lighting & Reflections | 3/10 | Lighting & Reflections 3/10: 0 radial gradients, 0 coloured shadows, 0 glow/reflection markers | Rework Lighting & Reflections from its measured evidence Target the Lighting & Reflections rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2). | Lighting & Reflections >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 3 | Material Quality | 3/10 | Material Quality 3/10: surfaces are thin (2 gradients, 0 shadows, 2 borders, 2 radii, 0 textures) | Give the home a material system (layered surfaces, edge highlights, controlled shadows and a tactile focus plate) instead of flat panels: Same 16-bit black/blue/gold identity as Genesis, PAL naming Target the Material Quality rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2). | Material Quality >= 8/10 with its evidence fields non-zero; no regression in desktop/mobile regression drift. |
| 4 | Authenticity | 4.83/10 | Palette misses gold, white (measured share 0.0008, 0); Menu/layout misses side-menu; dossier expects: 16-bit cartridge grid with angular focus and Mega Drive wordmark; Iconography misses pictograms, minimal-glyphs (0 icon marks, 0 svg, 0 emoji); Signature features missing from the rendered home: SEGA; Anti-authenticity patterns: modern-cards: 2 large-radius surfaces or card classes | Align the page with the dossier: Bring the expected palette hues (gold, white) into the home's surfaces: Same 16-bit black/blue/gold identity as Genesis, PAL naming Restructure the home so the menu carries side-menu: 16-bit cartridge grid with angular focus and Mega Drive wordmark Draw the console's own icon language (pictograms, minimal-glyphs): Arcade-style icons and cartridge thumbnails Add the console-specific elements SEGA; unique traits for this console: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate Remove the patterns this console never had (glassmorphism, neon-glow, modern-cards); keep the dossier's own vocabulary. Console-specific traits to express: Mega Drive wordmark treatment; gold 16-bit accent; angular focus plate. | Authenticity >= 8/10 with no anti-pattern violations (glassmorphism, neon-glow, modern-cards). |

Guardrails:
- Changing colours only is not an acceptable fix: the plan must change structure, typography, iconography or depth where they are the weakest criteria.
- Keep the console's authentic vocabulary: 16-bit cartridge grid with angular focus and Mega Drive wordmark.
- Do not change any of the 53 stored reference images without explicit approval; when a redesign is approved, update references in a separate reviewed change.

Verification: Re-run tests/console-benchmark/run.js on desktop 1280x800 and mobile 390x844; require the target criteria to reach 8/10 and the existing console-home regression to stay 0 layout drift until references are approved.

