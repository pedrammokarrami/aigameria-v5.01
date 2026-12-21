# Nintendo Switch — Phase 6 AAA console transformation

Generated: 2026-12-21T00:23:23.533Z · Commit: `d546641` · Status: **PASS** · Evidence run 4871 ms

Scope: **Nintendo Switch (`switch`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 3.34 | **10** | >= 8.5 | PASS |
| AAA Visual Quality | 5.11 | **9.78** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **10** | >= 8.5 | PASS |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 3 | 10 | 7 | >= 8 | PASS |
| Lighting & Reflections | 2 | 9 | 7 | >= 8 | PASS |
| Typography | 9 | 10 | 1 | — | — |
| Iconography | 9 | 10 | 1 | — | — |
| Background & Environment | 3 | 9 | 6 | — | — |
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

- **Material Quality — 10/10**: gradients=12 · gradientRules=21 · shadows=3 · shadowRules=14 · borders=7 · radii=8 · backdropFilters=0 · filters=1 · blendModes=1 · textures=1 · pseudoLayers=0
- **Lighting & Reflections — 9/10**: radialGradients=3 · coloredShadows=0 · glowMarks=1 · blendModes=1 · filters=1 · gradients=12 · textures=1
- **Typography — 10/10**: familyCount=18 · families=["Inter, \"Segoe UI\", system-ui, sans-serif","Inter, \"Segoe UI\", system-ui, -apple-system, \"Helvetica Neue\", Arial, sans-serif"] · sizeCount=8 · weightCount=4 · letterSpacingCount=19 · uppercaseCount=17 · textShadowCount=0 · italicCount=0 · categories=["modern-sans","retro-sans","serif","mono","pixel"]
- **Iconography — 10/10**: iconMarks=9 · svgCount=4 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=2
- **Background & Environment — 9/10**: backgroundLayers=13 · radialGradients=3 · textures=1 · pseudoLayers=0 · hueFamilies=3
- **Depth & Layering — 10/10**: zIndex=18 · shadows=3 · transforms=0 · perspective=0 · distinctBackgrounds=22 · overlays=1
- **Animation & Transitions — 10/10**: transitionRules=16 · animationRules=2 · keyframesUsed=2 · keyframesDeclared=90 · animationNames=["swh-tile-in","swh-blink"] · reducedMotionRules=5 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=43
- **Visual Identity — 10/10**: authenticityScore=10 · maxSimilarity=0.6209 · mostSimilarTo=turbografx16 · hueFamilies=3 · logoMarks=2 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | black 0.7337, white 0.0033, red 0.0376, blue 0.0141 | — |
| typography | 2 | 2 | modern-sans | — |
| layout | 2 | 2 | tile-row, tile-grid, list | — |
| icons | 2 | 2 | minimal-glyphs, pictograms | — |
| signature | 2 | 2 | Switch, Nintendo, HOME | — |

- Palette measured: `{"hues":{"red":0.0376,"orange":0,"yellow":0,"green":0,"cyan":0.015,"blue":0.0141,"indigo":0,"violet":0,"pink":0,"brown":0,"black":0.7337,"grey":0.1963,"white":0.0033},"luminanceMean":42.9,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity and reference comparison

- Before: max similarity 0.8126 to atari5200
- After: max similarity **0.6209** to **turbografx16** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.4538
- Desktop vs old reference: layout_drift, difference 89.8151, layout 4.7035%, colour 85.1116%
- Mobile vs old mobile baseline: layout_drift, difference 99.1639, layout 9.757%, colour 89.407%
- Images: docs/console-aaa-transformation/switch/before-desktop.png, docs/console-aaa-transformation/switch/before-mobile.png, docs/console-aaa-transformation/switch/after-desktop.png, docs/console-aaa-transformation/switch/after-mobile.png, docs/console-aaa-transformation/switch/compare-reference-vs-after.png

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

- `apps/web/console-os/nintendo/switch/switch.js`
- `apps/web/console-os/nintendo/nintendo-homes-1.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/switch/REPORT.md`
- `docs/console-aaa-transformation/switch/scores.json`
- `docs/console-aaa-transformation/switch/before-desktop.png`
- `docs/console-aaa-transformation/switch/after-desktop.png`
- `docs/console-aaa-transformation/switch/before-mobile.png`
- `docs/console-aaa-transformation/switch/after-mobile.png`
- `docs/console-aaa-transformation/switch/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/switch/test-results/desktop.json`
- `docs/console-aaa-transformation/switch/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

