# NEC PC Engine — Phase 6 AAA console transformation

Generated: 2026-12-21T00:13:24.401Z · Commit: `bc58057` · Status: **PASS** · Evidence run 5084 ms

Scope: **NEC PC Engine (`pcengine`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 3.34 | **10** | >= 8.5 | PASS |
| AAA Visual Quality | 5.11 | **9.89** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **10** | >= 8.5 | PASS |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 3 | 10 | 7 | >= 8 | PASS |
| Lighting & Reflections | 2 | 9 | 7 | >= 8 | PASS |
| Typography | 10 | 10 | 0 | — | — |
| Iconography | 8 | 10 | 2 | — | — |
| Background & Environment | 3 | 10 | 7 | — | — |
| Depth & Layering | 6 | 10 | 4 | — | — |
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

- **Material Quality — 10/10**: gradients=18 · gradientRules=28 · shadows=6 · shadowRules=16 · borders=14 · radii=12 · backdropFilters=0 · filters=1 · blendModes=2 · textures=3 · pseudoLayers=2
- **Lighting & Reflections — 9/10**: radialGradients=3 · coloredShadows=3 · glowMarks=1 · blendModes=2 · filters=1 · gradients=18 · textures=3
- **Typography — 10/10**: familyCount=16 · families=["\"Helvetica Neue\", Arial, sans-serif","\"Arial Black\", Impact, \"Helvetica Neue\", Arial, sans-serif"] · sizeCount=10 · weightCount=3 · letterSpacingCount=26 · uppercaseCount=24 · textShadowCount=1 · italicCount=10 · categories=["retro-sans","modern-sans","serif","mono","pixel","display-italic"]
- **Iconography — 10/10**: iconMarks=11 · svgCount=4 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=2
- **Background & Environment — 10/10**: backgroundLayers=21 · radialGradients=3 · textures=3 · pseudoLayers=2 · hueFamilies=9
- **Depth & Layering — 10/10**: zIndex=23 · shadows=6 · transforms=0 · perspective=0 · distinctBackgrounds=28 · overlays=3
- **Animation & Transitions — 10/10**: transitionRules=17 · animationRules=2 · keyframesUsed=2 · keyframesDeclared=90 · animationNames=["hu-grid-drift","hu-blink"] · reducedMotionRules=7 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=40
- **Visual Identity — 10/10**: authenticityScore=10 · maxSimilarity=0.599 · mostSimilarTo=amiga · hueFamilies=9 · logoMarks=2 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | white 0.1453, black 0.3741, orange 0.0711, grey 0.1644 | — |
| typography | 2 | 2 | retro-sans, display-italic | — |
| layout | 2 | 2 | tile-grid, list, cartridge | — |
| icons | 2 | 2 | pictograms, minimal-glyphs | — |
| signature | 2 | 2 | PC Engine, NEC, HuCard | — |

- Palette measured: `{"hues":{"red":0.0449,"orange":0.0711,"yellow":0.0296,"green":0,"cyan":0,"blue":0.0276,"indigo":0.021,"violet":0.0001,"pink":0.0028,"brown":0.119,"black":0.3741,"grey":0.1644,"white":0.1453},"luminanceMean":89.9,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity and reference comparison

- Before: max similarity 0.7909 to switch
- After: max similarity **0.599** to **amiga** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.1894
- Desktop vs old reference: layout_drift, difference 81.493, layout 5.835%, colour 75.658%
- Mobile vs old mobile baseline: layout_drift, difference 92.1175, layout 7.7339%, colour 84.3836%
- Images: docs/console-aaa-transformation/pcengine/before-desktop.png, docs/console-aaa-transformation/pcengine/before-mobile.png, docs/console-aaa-transformation/pcengine/after-desktop.png, docs/console-aaa-transformation/pcengine/after-mobile.png, docs/console-aaa-transformation/pcengine/compare-reference-vs-after.png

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

- `apps/web/console-os/other/pcengine/pcengine.js`
- `apps/web/console-os/historic-homes-1.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/pcengine/REPORT.md`
- `docs/console-aaa-transformation/pcengine/scores.json`
- `docs/console-aaa-transformation/pcengine/before-desktop.png`
- `docs/console-aaa-transformation/pcengine/after-desktop.png`
- `docs/console-aaa-transformation/pcengine/before-mobile.png`
- `docs/console-aaa-transformation/pcengine/after-mobile.png`
- `docs/console-aaa-transformation/pcengine/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/pcengine/test-results/desktop.json`
- `docs/console-aaa-transformation/pcengine/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

