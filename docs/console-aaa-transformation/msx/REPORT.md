# MSX — Phase 6 AAA console transformation

Generated: 2026-12-20T23:58:40.732Z · Commit: `5cede84` · Status: **PASS** · Evidence run 4948 ms

Scope: **MSX (`msx`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 6.16 | **9.5** | >= 8.5 | PASS |
| AAA Visual Quality | 4.89 | **9.56** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **10** | >= 8.5 | PASS |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 2 | 10 | 8 | >= 8 | PASS |
| Lighting & Reflections | 0 | 9 | 9 | >= 8 | PASS |
| Typography | 9 | 10 | 1 | — | — |
| Iconography | 9 | 10 | 1 | — | — |
| Background & Environment | 3 | 10 | 7 | — | — |
| Depth & Layering | 4 | 8 | 4 | — | — |
| Animation & Transitions | 2 | 10 | 8 | >= 8 | PASS |
| Responsive Quality | 7 | 10 | 3 | — | — |
| Visual Identity | 8 | 9 | 1 | — | — |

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

- **Material Quality — 10/10**: gradients=15 · gradientRules=25 · shadows=5 · shadowRules=15 · borders=14 · radii=1 · backdropFilters=0 · filters=1 · blendModes=2 · textures=4 · pseudoLayers=1
- **Lighting & Reflections — 9/10**: radialGradients=4 · coloredShadows=3 · glowMarks=1 · blendModes=2 · filters=1 · gradients=15 · textures=4
- **Typography — 10/10**: familyCount=16 · families=["\"Courier New\", monospace","\"MSX Pixel\", \"Courier New\", monospace"] · sizeCount=11 · weightCount=3 · letterSpacingCount=26 · uppercaseCount=25 · textShadowCount=2 · italicCount=0 · categories=["mono","pixel","modern-sans","serif","retro-sans"]
- **Iconography — 10/10**: iconMarks=13 · svgCount=5 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=3
- **Background & Environment — 10/10**: backgroundLayers=19 · radialGradients=4 · textures=4 · pseudoLayers=1 · hueFamilies=3
- **Depth & Layering — 8/10**: zIndex=24 · shadows=5 · transforms=0 · perspective=0 · distinctBackgrounds=13 · overlays=2
- **Animation & Transitions — 10/10**: transitionRules=17 · animationRules=3 · keyframesUsed=3 · keyframesDeclared=90 · animationNames=["mx-scan-drift","mx-boot-in","mx-blink"] · reducedMotionRules=6 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=47
- **Visual Identity — 9/10**: authenticityScore=9.5 · maxSimilarity=0.6395 · mostSimilarTo=genesis · hueFamilies=3 · logoMarks=3 · brandPresent=false

## Authenticity — new measurement

Score: **9.5/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 1.5 | 2 | blue 0.7525, black 0.18, cyan 0.0642 | white 0.0027 |
| typography | 2 | 2 | pixel, mono | — |
| layout | 2 | 2 | terminal, list, side-menu | — |
| icons | 2 | 2 | pixel-icons, text-labels | — |
| signature | 2 | 2 | MSX, BASIC, READY | — |

- Palette measured: `{"hues":{"red":0,"orange":0,"yellow":0,"green":0,"cyan":0.0642,"blue":0.7525,"indigo":0,"violet":0,"pink":0,"brown":0,"black":0.18,"grey":0.0006,"white":0.0027},"luminanceMean":26.4,"sampled":128000}`
- Gaps: Palette misses white (measured share 0.0027)
- Suggestions: Bring the expected palette hues (white) into the home's surfaces: MSX deep blue screen with white/cyan text

## Similarity and reference comparison

- Before: max similarity 0.6587 to gbc
- After: max similarity **0.6395** to **genesis** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.5336
- Desktop vs old reference: layout_drift, difference 56.889, layout 7.5673%, colour 49.3217%
- Mobile vs old mobile baseline: layout_drift, difference 60.4821, layout 9.7424%, colour 50.7398%
- Images: docs/console-aaa-transformation/msx/before-desktop.png, docs/console-aaa-transformation/msx/before-mobile.png, docs/console-aaa-transformation/msx/after-desktop.png, docs/console-aaa-transformation/msx/after-mobile.png, docs/console-aaa-transformation/msx/compare-reference-vs-after.png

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

- Authenticity: Palette misses white (measured share 0.0027)

## Changed files

- `apps/web/console-os/other/msx/msx.js`
- `apps/web/console-os/historic-homes-2.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/msx/REPORT.md`
- `docs/console-aaa-transformation/msx/scores.json`
- `docs/console-aaa-transformation/msx/before-desktop.png`
- `docs/console-aaa-transformation/msx/after-desktop.png`
- `docs/console-aaa-transformation/msx/before-mobile.png`
- `docs/console-aaa-transformation/msx/after-mobile.png`
- `docs/console-aaa-transformation/msx/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/msx/test-results/desktop.json`
- `docs/console-aaa-transformation/msx/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

