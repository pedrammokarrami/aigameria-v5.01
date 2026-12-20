# Sega 32X — Phase 6 AAA console transformation

Generated: 2026-12-20T23:19:28.856Z · Commit: `e3d0236` · Status: **FAIL** · Evidence run 4468 ms

Scope: **Sega 32X (`sega32x`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 5.67 | **10** | >= 8.5 | PASS |
| AAA Visual Quality | 4.78 | **9.67** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **0** | >= 8.5 | FAIL |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 2 | 10 | 8 | >= 8 | PASS |
| Lighting & Reflections | 0 | 9 | 9 | >= 8 | PASS |
| Typography | 9 | 10 | 1 | — | — |
| Iconography | 8 | 10 | 2 | — | — |
| Background & Environment | 4 | 10 | 6 | — | — |
| Depth & Layering | 4 | 10 | 6 | — | — |
| Animation & Transitions | 2 | 10 | 8 | >= 8 | PASS |
| Responsive Quality | 7 | 9 | 2 | — | — |
| Visual Identity | 7 | 9 | 2 | — | — |

## Functional Fidelity — measured interactions

Score: **0/10** · desktop checks passed 13/14 (FAIL) · mobile checks passed 13/14 (FAIL)

| Functional area | Score | Max | Checks |
| --- | ---: | ---: | --- |
| mount_and_honest_state | 0 | 2 | homeMounted, honestState |
| controls_labelled_and_sized | 0 | 2 | buttonsLabelled, minTarget44, noOffscreen |
| layout_clean | 0 | 2 | noOverflow, noClippedText |
| interaction_and_navigation | 0 | 2 | pointerCommands, keyboardNavigation, confirmAction |
| search_reduced_motion_and_errors | 0 | 2 | searchOverlay, searchShowsEmpty, reducedMotion, noErrors |

| View | OK | Checks | Errors | Failures |
| --- | --- | --- | --- | --- |
| desktop | FAIL | homeMounted=true, honestState=true, buttonsLabelled=false, minTarget44=true, noOverflow=true, noOffscreen=true, noClippedText=true, pointerCommands=true, keyboardNavigation=true, confirmAction=true, searchOverlay=true, searchShowsEmpty=true, reducedMotion=true, noErrors=true | none | buttonsLabelled: [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32mtrue[39m
Received: [31mfalse[39m |
| mobile | FAIL | homeMounted=true, honestState=true, buttonsLabelled=true, minTarget44=false, noOverflow=true, noOffscreen=true, noClippedText=true, pointerCommands=true, keyboardNavigation=true, confirmAction=true, searchOverlay=true, searchShowsEmpty=true, reducedMotion=true, noErrors=true | none | minTarget44: CARTRIDGE:112x58, 32X BIOS:112x58, SEARCH:112x58, Open the store:56.3x26

[2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32mtrue[39m
Received: [31mfalse[39m |

## After: measured AAA evidence

- **Material Quality — 10/10**: gradients=21 · gradientRules=25 · shadows=8 · shadowRules=18 · borders=19 · radii=16 · backdropFilters=0 · filters=1 · blendModes=1 · textures=3 · pseudoLayers=5
- **Lighting & Reflections — 9/10**: radialGradients=4 · coloredShadows=3 · glowMarks=1 · blendModes=1 · filters=1 · gradients=21 · textures=3
- **Typography — 10/10**: familyCount=16 · families=["\"Helvetica Neue\", Arial, sans-serif","\"Arial Black\", Impact, \"Helvetica Neue\", sans-serif"] · sizeCount=15 · weightCount=5 · letterSpacingCount=36 · uppercaseCount=32 · textShadowCount=2 · italicCount=16 · categories=["retro-sans","modern-sans","serif","mono","pixel","display-italic"]
- **Iconography — 10/10**: iconMarks=12 · svgCount=5 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=2
- **Background & Environment — 10/10**: backgroundLayers=24 · radialGradients=4 · textures=3 · pseudoLayers=5 · hueFamilies=5
- **Depth & Layering — 10/10**: zIndex=29 · shadows=8 · transforms=0 · perspective=0 · distinctBackgrounds=42 · overlays=6
- **Animation & Transitions — 10/10**: transitionRules=9 · animationRules=3 · keyframesUsed=3 · keyframesDeclared=90 · animationNames=["s32-grid-drift","s32-boot-in","s32-blink"] · reducedMotionRules=6 · interactionCode=true
- **Responsive Quality — 9/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=1 · clippedText=0 · interactiveCount=4 · responsiveRules=43
- **Visual Identity — 9/10**: authenticityScore=10 · maxSimilarity=0.7142 · mostSimilarTo=genesis · hueFamilies=5 · logoMarks=2 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | black 0.1902, red 0.0245, blue 0.6787, white 0.0188 | — |
| typography | 2 | 2 | retro-sans, display-italic | — |
| layout | 2 | 2 | tile-grid, list, cartridge | — |
| icons | 2 | 2 | pictograms, minimal-glyphs | — |
| signature | 2 | 2 | 32X, SEGA | — |

- Palette measured: `{"hues":{"red":0.0245,"orange":0,"yellow":0,"green":0,"cyan":0.0004,"blue":0.6787,"indigo":0.0324,"violet":0.0199,"pink":0.0303,"brown":0,"black":0.1902,"grey":0.0047,"white":0.0188},"luminanceMean":29.6,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity and reference comparison

- Before: max similarity 0.9828 to megadrive
- After: max similarity **0.7142** to **genesis** (same lineage: true)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.3031
- Desktop vs old reference: layout_drift, difference 40.3628, layout 6.3381%, colour 34.0247%
- Mobile vs old mobile baseline: layout_drift, difference 36.0791, layout 8.3856%, colour 27.6935%
- Images: docs/console-aaa-transformation/sega32x/before-desktop.png, docs/console-aaa-transformation/sega32x/before-mobile.png, docs/console-aaa-transformation/sega32x/after-desktop.png, docs/console-aaa-transformation/sega32x/after-mobile.png, docs/console-aaa-transformation/sega32x/compare-reference-vs-after.png

## Acceptance targets

| Target | Pass |
| --- | --- |
| aaa_at_least_8_5 | PASS |
| authenticity_at_least_8_5 | PASS |
| functional_fidelity_at_least_8_5 | FAIL |
| animation_at_least_8 | PASS |
| lighting_at_least_8 | PASS |
| material_at_least_8 | PASS |
| zero_layout_overflow | FAIL |
| zero_unusable_mobile_controls | FAIL |
| zero_console_network_errors | FAIL |
| interactions_ok | FAIL |

## Remaining problems

- desktop failures: buttonsLabelled: [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32mtrue[39m
Received: [31mfalse[39m
- mobile failures: minTarget44: CARTRIDGE:112x58, 32X BIOS:112x58, SEARCH:112x58, Open the store:56.3x26

[2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32mtrue[39m
Received: [31mfalse[39m

## Changed files

- `apps/web/console-os/sega/sega32x/sega32x.js`
- `apps/web/console-os/sega/sega-homes-2.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/sega32x/REPORT.md`
- `docs/console-aaa-transformation/sega32x/scores.json`
- `docs/console-aaa-transformation/sega32x/before-desktop.png`
- `docs/console-aaa-transformation/sega32x/after-desktop.png`
- `docs/console-aaa-transformation/sega32x/before-mobile.png`
- `docs/console-aaa-transformation/sega32x/after-mobile.png`
- `docs/console-aaa-transformation/sega32x/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/sega32x/test-results/desktop.json`
- `docs/console-aaa-transformation/sega32x/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

