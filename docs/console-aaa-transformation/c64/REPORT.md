# Commodore 64 — Phase 5 AAA console transformation

Generated: 2026-12-20T20:39:59.627Z · Commit: `bb9ea38` · Status: **FAIL** · Evidence run 4726 ms

Scope: **C64 only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop reference images in `tests/console-home/references` were only read and remain untouched; no other console home source changed.

> Measurement note: `tests/console-benchmark/capture.js` now walks `CSSRuleList` by index (Chromium does not make it iterable) and reads a `CSSStyleRule` before its optional nested `cssRules`. Before this fix, every console bench reported **0** for CSS-rule-derived evidence (transition rules, animation rules, keyframes used/declared, responsive and reduced-motion rules, gradient/shadow/filter rule counts). This Phase 5 run uses the fixed reader; `docs/console-benchmark` and the 53 stored reference images were **not** regenerated or edited, so its C64 entry remains the untouched before baseline.

## Before / after scores

Before source: docs/console-benchmark/scores.json (untouched).

| Criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 3 | 10 | 7 | >= 8 | PASS |
| Lighting & Reflections | 2 | 9 | 7 | >= 8 | PASS |
| Typography | 7 | 10 | 3 | — | — |
| Iconography | 6 | 10 | 4 | — | — |
| Background & Environment | 2 | 10 | 8 | — | — |
| Depth & Layering | 5 | 10 | 5 | — | — |
| Animation & Transitions | 2 | 10 | 8 | >= 8 | PASS |
| Responsive Quality | 7 | 10 | 3 | — | — |
| Visual Identity | 6 | 10 | 4 | — | — |
| **AAA average** | 4.44 | **9.89** | 5.45 | >= 8.5 | PASS |
| **Authenticity** | 6.33 | **10** | 3.67 | >= 8.5 | PASS |

## After: measured evidence per quality criterion

### Material Quality — 10/10

- Rubric: 2 gradients on surfaces, 2 box-shadow layers, 2 border+radius hierarchy, 2 backdrop/filter or blend material, 2 texture/pseudo-element material (each 0-2)
- Measured: gradients=74 · gradientRules=27 · shadows=13 · shadowRules=13 · borders=69 · radii=66 · backdropFilters=0 · filters=3 · blendModes=2 · textures=6 · pseudoLayers=4

### Lighting & Reflections — 9/10

- Rubric: 2 radial/conic light or glow, 2 coloured shadow light, 2 highlight/reflection markers, 2 filter/blend lighting, 2 layered ambient background (each 0-2)
- Measured: radialGradients=6 · coloredShadows=4 · glowMarks=1 · blendModes=2 · filters=3 · gradients=74 · textures=6

### Typography — 10/10

- Rubric: 2 two or more font families, 2 four or more sizes, 2 three or more weights, 2 tracking/uppercase/text-shadow, 2 distinct display/logo face (each 0-2)
- Measured: familyCount=9 · families=["\"Courier New\", monospace","\"C64 Pixel\", \"Courier New\", monospace"] · sizeCount=13 · weightCount=3 · letterSpacingCount=38 · uppercaseCount=37 · textShadowCount=10 · italicCount=0 · categories=["mono","pixel","modern-sans","retro-sans","serif"]

### Iconography — 10/10

- Rubric: 2 at least two custom icon marks, 2 two or more drawn svg/art marks, 2 zero emoji, 2 labelled controls, 2 logo/wordmark mark (each 0-2)
- Measured: iconMarks=18 · svgCount=7 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=9

### Background & Environment — 10/10

- Rubric: 2 layered background (gradient/texture), 2 radial glow/ambient light, 2 pattern/noise/wave, 2 decorative layer/scene elements, 2 non-flat colour variety (each 0-2)
- Measured: backgroundLayers=80 · radialGradients=6 · textures=6 · pseudoLayers=4 · hueFamilies=5

### Depth & Layering — 10/10

- Rubric: 2 z-index/stacking, 2 layered shadows, 2 transform/perspective depth, 2 three or more surface tones, 2 blur/filter/overlay separation (each 0-2)
- Measured: zIndex=29 · shadows=13 · transforms=1 · perspective=2 · distinctBackgrounds=55 · overlays=7

### Animation & Transitions — 10/10

- Rubric: 2 three or more transition rules, 2 animation rules, 2 keyframes used, 2 reduced-motion support, 2 keyboard/pointer/gamepad interaction code (each 0-2)
- Measured: transitionRules=4 · animationRules=4 · keyframesUsed=4 · keyframesDeclared=66 · animationNames=["c64-boot-in","c64-scan-drift","c64-cursor-blink","c64-led-pulse"] · reducedMotionRules=3 · interactionCode=true

### Responsive Quality — 10/10

- Rubric: mobile 390x844: 2 no horizontal overflow, 2 no off-screen controls, 2 no targets under 32px, 2 no clipped text, 2 console media-query rules (each 0-2)
- Measured: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=48

### Visual Identity — 10/10

- Rubric: 3 authenticity score, 3 distinctiveness from other consoles, 2 palette hue richness, 2 logo/brand mark and maker name (all from measured evidence)
- Measured: authenticityScore=10 · maxSimilarity=0.558 · mostSimilarTo=steambigpicture · hueFamilies=5 · logoMarks=9 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | blue 0.6271, lightblue 0.6271, white 0.0386, grey 0.1558 | — |
| typography | 2 | 2 | pixel, mono | — |
| layout | 2 | 2 | terminal, list, side-menu | — |
| icons | 2 | 2 | pixel-icons, text-labels | — |
| signature | 2 | 2 | Commodore 64, READY, BASIC, LOAD | — |

- Palette measured: `{"hues":{"red":0.0001,"orange":0.0004,"yellow":0.0356,"green":0.0003,"cyan":0,"blue":0.6271,"indigo":0.0031,"violet":0.0001,"pink":0.0001,"brown":0,"black":0.1388,"grey":0.1558,"white":0.0386},"luminanceMean":65.8,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity — before and after

- Before (untouched baseline): max similarity 0.7625 to gba
- After: max similarity **0.558** to **steambigpicture** (same lineage: false)
- Flagged pairs at 0.85 involving C64: none
- Similarity descriptor drift from the old C64 reference: 0.3251
- Comparison set: the 52 stored console-home reference images (untouched and matching the unchanged homes)

## Captures and reference comparison

- Desktop capture: docs/console-aaa-transformation/c64/after-desktop.png (from the transformed home) · before: docs/console-aaa-transformation/c64/before-desktop.png
- Mobile capture: docs/console-aaa-transformation/c64/after-mobile.png · before: docs/console-aaa-transformation/c64/before-mobile.png
- Comparison image (old reference | transformed | diff): docs/console-aaa-transformation/c64/compare-reference-vs-after.png
- Desktop vs old reference: layout_drift, difference 85.7072, layout 8.0646%, colour 77.6427%
- Mobile vs old mobile baseline: layout_drift, difference 92.843, layout 13.9902%, colour 78.8528%
- Capture errors (desktop): none
- Capture errors (mobile): none
- Desktop capture evidence: 180/251 visible elements, fonts ["Courier New", monospace / "C64 Pixel", "Courier New", monospace], layout {"hasNav":true,"menuLike":true,"sidebarLike":true,"horizontalBar":false,"gridLike":false,"horizontalRow":false,"listLike":true,"channelGrid":false,"bubbleHome":false,"terminalLike":true,"cartridgeLike":false,"discListLike":false,"memoryCardLike":false,"dashboardLike":false,"tabsLike":false,"tileRowLike":false,"tileGridLike":false,"logoText":true,"clockText":true}
- Mobile responsive evidence: {"innerWidth":390,"innerHeight":844,"scrollWidth":390,"scrollHeight":844,"horizontalOverflow":false,"offscreenCount":0,"smallTargets":0,"clippedText":0,"interactiveCount":4,"hasViewportMeta":true}

## Interaction, layout and console/network errors

| View | OK | Checks | Errors | Failures |
| --- | --- | --- | --- | --- |
| desktop | FAIL | homeMounted=true, brandAndScreen=true, sideMenu=true, buttonsLabelled=true, directoryCommand=true, loadFlow=true, keyboardFKeys=true, searchOverlay=true, reducedMotion=false, minTarget44=true, noOverflow=true, noOffscreen=true, noClippedText=true, noErrors=true | none | reducedMotion: [2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"c64-cursor-blink"[39m
Received string:    [31m""[39m |
| mobile | FAIL | homeMounted=true, brandAndScreen=true, sideMenu=true, buttonsLabelled=true, directoryCommand=true, loadFlow=true, keyboardFKeys=true, searchOverlay=true, reducedMotion=false, minTarget44=true, noOverflow=true, noOffscreen=true, noClippedText=true, noErrors=true | none | reducedMotion: [2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"c64-cursor-blink"[39m
Received string:    [31m""[39m |

Interaction evidence files: `docs/console-aaa-transformation/c64/test-results/desktop.json` and `docs/console-aaa-transformation/c64/test-results/mobile.json`.

## Acceptance targets

| Target | Pass |
| --- | --- |
| aaa_at_least_8_5 | PASS |
| authenticity_at_least_8_5 | PASS |
| animation_at_least_8 | PASS |
| lighting_at_least_8 | PASS |
| material_at_least_8 | PASS |
| zero_layout_overflow | PASS |
| zero_unusable_mobile_controls | FAIL |
| zero_console_network_errors | FAIL |
| interactions_ok | FAIL |

## Remaining problems

- desktop failures: reducedMotion: [2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"c64-cursor-blink"[39m
Received string:    [31m""[39m
- mobile failures: reducedMotion: [2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"c64-cursor-blink"[39m
Received string:    [31m""[39m

## Changed files

- `apps/web/console-os/other/c64/c64.js`
- `apps/web/console-os/historic-homes-2.css`
- `tests/console-benchmark/capture.js`
- `tests/console-transformation/package.json`
- `tests/console-transformation/playwright.config.js`
- `tests/console-transformation/c64.spec.js`
- `tests/console-transformation/run-c64.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/c64/REPORT.md`
- `docs/console-aaa-transformation/c64/scores.json`
- `docs/console-aaa-transformation/c64/before-desktop.png`
- `docs/console-aaa-transformation/c64/after-desktop.png`
- `docs/console-aaa-transformation/c64/before-mobile.png`
- `docs/console-aaa-transformation/c64/after-mobile.png`
- `docs/console-aaa-transformation/c64/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/c64/test-results/desktop.json`
- `docs/console-aaa-transformation/c64/test-results/mobile.json`

## Notes

- Changing colour alone was not accepted: the structure changed to a breadbin 64 under a 1702 monitor with a 1541 drive, a left disk-command sidebar, a blue BASIC screen with directory/READY state, pixel SVG marks, plastic material gradients, CRT scanline/glow layers, keycaps and LEDs.
- The C64 home is honestly empty: the archive fixture has no C64 games, so the screen shows `0 "GAME ARCHIVE"`, `0 FILES ON THIS DISK`, `664 BLOCKS FREE.` and `READY.` with the blinking cursor; no game was invented.
- Preparation for the remaining nine consoles is in `docs/console-aaa-transformation/NEXT-9.md`; no source for them has been changed in this phase.

