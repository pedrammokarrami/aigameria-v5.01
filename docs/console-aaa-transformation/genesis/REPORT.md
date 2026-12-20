# Sega Genesis — Phase 6 AAA console transformation

Generated: 2026-12-20T21:07:14.381Z · Commit: `60bd01b` · Status: **PASS** · Evidence run 4874 ms

Scope: **Sega Genesis (`genesis`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 4.17 | **10** | >= 8.5 | PASS |
| AAA Visual Quality | 4.56 | **9.89** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **10** | >= 8.5 | PASS |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 2 | 10 | 8 | >= 8 | PASS |
| Lighting & Reflections | 0 | 9 | 9 | >= 8 | PASS |
| Typography | 10 | 10 | 0 | — | — |
| Iconography | 8 | 10 | 2 | — | — |
| Background & Environment | 3 | 10 | 7 | — | — |
| Depth & Layering | 4 | 10 | 6 | — | — |
| Animation & Transitions | 2 | 10 | 8 | >= 8 | PASS |
| Responsive Quality | 7 | 10 | 3 | — | — |
| Visual Identity | 5 | 10 | 5 | — | — |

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

- **Material Quality — 10/10**: gradients=22 · gradientRules=24 · shadows=8 · shadowRules=10 · borders=19 · radii=16 · backdropFilters=0 · filters=1 · blendModes=1 · textures=3 · pseudoLayers=5
- **Lighting & Reflections — 9/10**: radialGradients=4 · coloredShadows=3 · glowMarks=1 · blendModes=1 · filters=1 · gradients=22 · textures=3
- **Typography — 10/10**: familyCount=12 · families=["\"Helvetica Neue\", Arial, sans-serif","\"Arial Black\", Impact, \"Helvetica Neue\", sans-serif"] · sizeCount=13 · weightCount=5 · letterSpacingCount=36 · uppercaseCount=33 · textShadowCount=2 · italicCount=16 · categories=["retro-sans","mono","serif","modern-sans","display-italic"]
- **Iconography — 10/10**: iconMarks=12 · svgCount=5 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=2
- **Background & Environment — 10/10**: backgroundLayers=25 · radialGradients=4 · textures=3 · pseudoLayers=5 · hueFamilies=5
- **Depth & Layering — 10/10**: zIndex=29 · shadows=8 · transforms=0 · perspective=0 · distinctBackgrounds=40 · overlays=6
- **Animation & Transitions — 10/10**: transitionRules=6 · animationRules=3 · keyframesUsed=3 · keyframesDeclared=69 · animationNames=["gn-grid-drift","gn-blink","gn-boot-in"] · reducedMotionRules=4 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=38
- **Visual Identity — 10/10**: authenticityScore=10 · maxSimilarity=0.5531 · mostSimilarTo=ps2 · hueFamilies=5 · logoMarks=2 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | black 0.2022, blue 0.6586, gold 0.0423, white 0.0323 | — |
| typography | 2 | 2 | retro-sans, display-italic | — |
| layout | 2 | 2 | tile-grid, list, side-menu | — |
| icons | 2 | 2 | pictograms, minimal-glyphs | — |
| signature | 2 | 2 | Genesis, SEGA | — |

- Palette measured: `{"hues":{"red":0,"orange":0.0097,"yellow":0.0423,"green":0,"cyan":0,"blue":0.6586,"indigo":0.0001,"violet":0,"pink":0,"brown":0.0501,"black":0.2022,"grey":0.0047,"white":0.0323},"luminanceMean":53.6,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity and reference comparison

- Before: max similarity 0.9826 to atari7800
- After: max similarity **0.5531** to **ps2** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.2239
- Desktop vs old reference: layout_drift, difference 81.1677, layout 6.3485%, colour 74.8191%
- Mobile vs old mobile baseline: layout_drift, difference 92.5085, layout 11.3774%, colour 81.1311%
- Images: docs/console-aaa-transformation/genesis/before-desktop.png, docs/console-aaa-transformation/genesis/before-mobile.png, docs/console-aaa-transformation/genesis/after-desktop.png, docs/console-aaa-transformation/genesis/after-mobile.png, docs/console-aaa-transformation/genesis/compare-reference-vs-after.png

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

- `apps/web/console-os/sega/genesis/genesis.js`
- `apps/web/console-os/sega/sega-homes-1.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/genesis/REPORT.md`
- `docs/console-aaa-transformation/genesis/scores.json`
- `docs/console-aaa-transformation/genesis/before-desktop.png`
- `docs/console-aaa-transformation/genesis/after-desktop.png`
- `docs/console-aaa-transformation/genesis/before-mobile.png`
- `docs/console-aaa-transformation/genesis/after-mobile.png`
- `docs/console-aaa-transformation/genesis/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/genesis/test-results/desktop.json`
- `docs/console-aaa-transformation/genesis/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

