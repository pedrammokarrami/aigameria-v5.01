# Commodore Amiga — Phase 6 AAA console transformation

Generated: 2026-12-20T23:41:52.415Z · Commit: `01af146` · Status: **PASS** · Evidence run 4696 ms

Scope: **Commodore Amiga (`amiga`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 5.03 | **10** | >= 8.5 | PASS |
| AAA Visual Quality | 4.67 | **9.67** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **10** | >= 8.5 | PASS |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 3 | 10 | 7 | >= 8 | PASS |
| Lighting & Reflections | 2 | 9 | 7 | >= 8 | PASS |
| Typography | 7 | 10 | 3 | — | — |
| Iconography | 7 | 10 | 3 | — | — |
| Background & Environment | 3 | 10 | 7 | — | — |
| Depth & Layering | 5 | 8 | 3 | — | — |
| Animation & Transitions | 2 | 10 | 8 | >= 8 | PASS |
| Responsive Quality | 7 | 10 | 3 | — | — |
| Visual Identity | 6 | 10 | 4 | — | — |

## Functional Fidelity — measured interactions

Score: **10/10** · desktop checks passed 14/14 (PASS) · mobile checks passed 14/14 (PASS)

| Functional area | Score | Max | Checks |
| --- | ---: | ---: | --- |
| mount_and_honest_state | 2 | 2 | homeMounted, honestState |
| controls_labelled_and_sized | 2 | 2 | buttonsLabelled, minTarget44, noOffscreen |
| layout_clean | 2 | 2 | noOverflow, noClippedText |
| interaction_and_navigation | 2 | 2 | pointerCommands, keyboardNavigation, confirmAction |
| search_reduced_motion_and_errors | 2 | 2 | searchOverlay, searchShowsEmpty, reducedMotion, noErrors |

| View | OK | Checks | Errors | Failures |
| --- | --- | --- | --- | --- |
| desktop | PASS | homeMounted=true, honestState=true, buttonsLabelled=true, minTarget44=true, noOverflow=true, noOffscreen=true, noClippedText=true, pointerCommands=true, keyboardNavigation=true, confirmAction=true, searchOverlay=true, searchShowsEmpty=true, reducedMotion=true, noErrors=true | none | none |
| mobile | PASS | homeMounted=true, honestState=true, buttonsLabelled=true, minTarget44=true, noOverflow=true, noOffscreen=true, noClippedText=true, pointerCommands=true, keyboardNavigation=true, confirmAction=true, searchOverlay=true, searchShowsEmpty=true, reducedMotion=true, noErrors=true | none | none |

## After: measured AAA evidence

- **Material Quality — 10/10**: gradients=20 · gradientRules=27 · shadows=6 · shadowRules=7 · borders=24 · radii=13 · backdropFilters=0 · filters=1 · blendModes=1 · textures=1 · pseudoLayers=4
- **Lighting & Reflections — 9/10**: radialGradients=4 · coloredShadows=3 · glowMarks=1 · blendModes=1 · filters=1 · gradients=20 · textures=1
- **Typography — 10/10**: familyCount=16 · families=["\"Amiga Pixel\", \"Courier New\", monospace","\"Helvetica Neue\", Arial, sans-serif"] · sizeCount=10 · weightCount=3 · letterSpacingCount=26 · uppercaseCount=21 · textShadowCount=0 · italicCount=0 · categories=["pixel","retro-sans","modern-sans","serif","mono"]
- **Iconography — 10/10**: iconMarks=18 · svgCount=7 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=3
- **Background & Environment — 10/10**: backgroundLayers=21 · radialGradients=4 · textures=1 · pseudoLayers=4 · hueFamilies=4
- **Depth & Layering — 8/10**: zIndex=16 · shadows=6 · transforms=0 · perspective=0 · distinctBackgrounds=28 · overlays=5
- **Animation & Transitions — 10/10**: transitionRules=16 · animationRules=3 · keyframesUsed=3 · keyframesDeclared=90 · animationNames=["wbm-dither-drift","wbm-window-in","wbm-blink"] · reducedMotionRules=5 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=54
- **Visual Identity — 10/10**: authenticityScore=10 · maxSimilarity=0.5906 · mostSimilarTo=switch · hueFamilies=4 · logoMarks=3 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | grey 0.1786, blue 0.29, orange 0.0139, white 0.4171, black 0.0991 | — |
| typography | 2 | 2 | pixel, retro-sans | — |
| layout | 2 | 2 | terminal, dashboard, side-menu, tile-grid | — |
| icons | 2 | 2 | pictograms, minimal-glyphs | — |
| signature | 2 | 2 | Amiga, Workbench, Disk | — |

- Palette measured: `{"hues":{"red":0,"orange":0.0139,"yellow":0,"green":0,"cyan":0,"blue":0.29,"indigo":0,"violet":0,"pink":0,"brown":0.0013,"black":0.0991,"grey":0.1786,"white":0.4171},"luminanceMean":167,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity and reference comparison

- Before: max similarity 0.7961 to switch
- After: max similarity **0.5906** to **switch** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.6445
- Desktop vs old reference: layout_drift, difference 89.249, layout 6.9652%, colour 82.2838%
- Mobile vs old mobile baseline: layout_drift, difference 97.5052, layout 14.6485%, colour 82.8567%
- Images: docs/console-aaa-transformation/amiga/before-desktop.png, docs/console-aaa-transformation/amiga/before-mobile.png, docs/console-aaa-transformation/amiga/after-desktop.png, docs/console-aaa-transformation/amiga/after-mobile.png, docs/console-aaa-transformation/amiga/compare-reference-vs-after.png

## Acceptance targets

| Target | Pass |
| --- | --- |
| aaa_at_least_8_5 | PASS |
| authenticity_at_least_8_5 | PASS |
| functional_fidelity_at_least_8_5 | PASS |
| animation_at_least_8 | PASS |
| lighting_at_least_8 | PASS |
| material_at_least_8 | PASS |
| zero_layout_overflow | PASS |
| zero_unusable_mobile_controls | PASS |
| zero_console_network_errors | PASS |
| interactions_ok | PASS |

## Remaining problems

- No measured problems remain in the quality, authenticity, capture and interaction evidence.

## Changed files

- `apps/web/console-os/other/amiga/amiga.js`
- `apps/web/console-os/historic-homes-2.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/amiga/REPORT.md`
- `docs/console-aaa-transformation/amiga/scores.json`
- `docs/console-aaa-transformation/amiga/before-desktop.png`
- `docs/console-aaa-transformation/amiga/after-desktop.png`
- `docs/console-aaa-transformation/amiga/before-mobile.png`
- `docs/console-aaa-transformation/amiga/after-mobile.png`
- `docs/console-aaa-transformation/amiga/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/amiga/test-results/desktop.json`
- `docs/console-aaa-transformation/amiga/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

