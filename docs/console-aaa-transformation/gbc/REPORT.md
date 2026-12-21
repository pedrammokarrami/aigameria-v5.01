# Game Boy Color — Phase 6 AAA console transformation

Generated: 2026-12-21T00:53:55.690Z · Commit: `dc477ea` · Status: **PASS** · Evidence run 5153 ms

Scope: **Game Boy Color (`gbc`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 5.8 | **10** | >= 8.5 | PASS |
| AAA Visual Quality | 5.22 | **9.89** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **10** | >= 8.5 | PASS |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 3 | 10 | 7 | >= 8 | PASS |
| Lighting & Reflections | 2 | 9 | 7 | >= 8 | PASS |
| Typography | 10 | 10 | 0 | — | — |
| Iconography | 10 | 10 | 0 | — | — |
| Background & Environment | 3 | 10 | 7 | — | — |
| Depth & Layering | 4 | 10 | 6 | — | — |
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

- **Material Quality — 10/10**: gradients=15 · gradientRules=25 · shadows=6 · shadowRules=16 · borders=14 · radii=10 · backdropFilters=0 · filters=1 · blendModes=1 · textures=2 · pseudoLayers=2
- **Lighting & Reflections — 9/10**: radialGradients=4 · coloredShadows=1 · glowMarks=1 · blendModes=1 · filters=1 · gradients=15 · textures=2
- **Typography — 10/10**: familyCount=16 · families=["\"Courier New\", monospace","\"GBC Pixel\", \"Courier New\", monospace"] · sizeCount=10 · weightCount=3 · letterSpacingCount=20 · uppercaseCount=19 · textShadowCount=0 · italicCount=0 · categories=["mono","pixel","modern-sans","serif","retro-sans"]
- **Iconography — 10/10**: iconMarks=10 · svgCount=4 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=2
- **Background & Environment — 10/10**: backgroundLayers=17 · radialGradients=4 · textures=2 · pseudoLayers=2 · hueFamilies=4
- **Depth & Layering — 10/10**: zIndex=13 · shadows=6 · transforms=0 · perspective=0 · distinctBackgrounds=25 · overlays=3
- **Animation & Transitions — 10/10**: transitionRules=17 · animationRules=2 · keyframesUsed=2 · keyframesDeclared=90 · animationNames=["cgb-tile-drift","cgb-blink"] · reducedMotionRules=7 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=4 · responsiveRules=46
- **Visual Identity — 10/10**: authenticityScore=10 · maxSimilarity=0.6423 · mostSimilarTo=msx · hueFamilies=4 · logoMarks=2 · brandPresent=true

## Authenticity — new measurement

Score: **10/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 2 | 2 | black 0.1704, red 0.0261, blue 0.6209, yellow 0.0147, grey 0.1518 | — |
| typography | 2 | 2 | pixel, mono | — |
| layout | 2 | 2 | cartridge, list, tile-grid | — |
| icons | 2 | 2 | pixel-icons, text-labels | — |
| signature | 2 | 2 | Game Boy Color, GBC, Nintendo | — |

- Palette measured: `{"hues":{"red":0.0261,"orange":0,"yellow":0.0147,"green":0.0001,"cyan":0,"blue":0.6209,"indigo":0,"violet":0,"pink":0,"brown":0.0156,"black":0.1704,"grey":0.1518,"white":0.0004},"luminanceMean":55.2,"sampled":128000}`
- Gaps: none
- Suggestions: none

## Similarity and reference comparison

- Before: max similarity 0.8174 to gba
- After: max similarity **0.6423** to **msx** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.641
- Desktop vs old reference: layout_drift, difference 79.5025, layout 7.2973%, colour 72.2053%
- Mobile vs old mobile baseline: layout_drift, difference 77.7172, layout 12.0139%, colour 65.7033%
- Images: docs/console-aaa-transformation/gbc/before-desktop.png, docs/console-aaa-transformation/gbc/before-mobile.png, docs/console-aaa-transformation/gbc/after-desktop.png, docs/console-aaa-transformation/gbc/after-mobile.png, docs/console-aaa-transformation/gbc/compare-reference-vs-after.png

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

- `apps/web/console-os/nintendo/gbc/gbc.js`
- `apps/web/console-os/nintendo/nintendo-homes-2.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/gbc/REPORT.md`
- `docs/console-aaa-transformation/gbc/scores.json`
- `docs/console-aaa-transformation/gbc/before-desktop.png`
- `docs/console-aaa-transformation/gbc/after-desktop.png`
- `docs/console-aaa-transformation/gbc/before-mobile.png`
- `docs/console-aaa-transformation/gbc/after-mobile.png`
- `docs/console-aaa-transformation/gbc/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/gbc/test-results/desktop.json`
- `docs/console-aaa-transformation/gbc/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

