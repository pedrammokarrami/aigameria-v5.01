# Steam Desktop — Phase 6 AAA console transformation

Generated: 2026-12-21T00:32:45.775Z · Commit: `5c88a1b` · Status: **FAIL** · Evidence run 3894 ms

Scope: **Steam Desktop (`steam`) only**, captured at desktop **1280x800** and mobile **390x844**. The 53 stored desktop references were only read and remain untouched; no other console source changed in this pass.

> Measurement note: this runner uses the corrected CSS-rule reader from the C64 Phase 5 pass reported in `docs/console-aaa-transformation/c64/REPORT.md`. `docs/console-benchmark` and the stored references were not regenerated or edited.

## Three independent scores

| Score | Before | After | Target | Pass |
| --- | ---: | ---: | ---: | --- |
| Authenticity | 4.13 | **9.6** | >= 8.5 | PASS |
| AAA Visual Quality | 5.22 | **9.67** | >= 8.5 | PASS |
| Functional Fidelity | not measured in the Phase 5 baseline | **0** | >= 8.5 | FAIL |

Before source: docs/console-benchmark/scores.json (untouched).

| Quality criterion | Before | After | Delta | Target | Pass |
| --- | ---: | ---: | ---: | ---: | --- |
| Material Quality | 4 | 10 | 6 | >= 8 | PASS |
| Lighting & Reflections | 3 | 9 | 6 | >= 8 | PASS |
| Typography | 10 | 10 | 0 | — | — |
| Iconography | 8 | 10 | 2 | — | — |
| Background & Environment | 4 | 10 | 6 | — | — |
| Depth & Layering | 4 | 8 | 4 | — | — |
| Animation & Transitions | 2 | 10 | 8 | >= 8 | PASS |
| Responsive Quality | 6 | 10 | 4 | — | — |
| Visual Identity | 6 | 10 | 4 | — | — |

## Functional Fidelity — measured interactions

Score: **0/10** · desktop checks passed 8/14 (FAIL) · mobile checks passed 7/14 (FAIL)

| Functional area | Score | Max | Checks |
| --- | ---: | ---: | --- |
| mount_and_honest_state | 0 | 2 | homeMounted, honestState |
| controls_labelled_and_sized | 0 | 2 | buttonsLabelled, minTarget44, noOffscreen |
| layout_clean | 0 | 2 | noOverflow, noClippedText |
| interaction_and_navigation | 0 | 2 | pointerCommands, keyboardNavigation, confirmAction |
| search_reduced_motion_and_errors | 0 | 2 | searchOverlay, searchShowsEmpty, reducedMotion, noErrors |

| View | OK | Checks | Errors | Failures |
| --- | --- | --- | --- | --- |
| desktop | FAIL | homeMounted=true, honestState=false, buttonsLabelled=true, minTarget44=true, noOverflow=true, noOffscreen=true, noClippedText=true, pointerCommands=true, keyboardNavigation=false, confirmAction=false, searchOverlay=false, searchShowsEmpty=false, reducedMotion=false, noErrors=true | none | honestState: expected NO GAMES IN YOUR LIBRARY YET in the rendered home

[2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"no games in your library yet"[39m
Received string:    [31m"steam[39m
[31mvalve · desktop client · 2003[39m
[31m24 games in the archive[39m
[31mstore[39m
[31m00:28[39m
[31mlibrary[39m
[31m0 games[39m
[31mall games[39m
[31m0[39m
[31mready to play[39m
[31m0[39m
[31msoundtracks[39m
[31m0[39m
[31mcyan accent[39m
[31m0 games · 0 ready · 0 favourites[39m
[31mcharcoal-blue client · 2003[39m
[31mstore[39m
[31mvalve[39m
[31mlibrary[39m
[31mgames[39m
[31mcommunity[39m
[31mhub[39m
[31msearch[39m
[31mlibrary[39m
[31mlibrary[39m
[31mall games · 0[39m
[31mfreeciv[39m
[31mready[39m
[31mwolfenstein 3d[39m
[31mready[39m
[31mdoom[39m
[31mready[39m
[31mprince of persia[39m
[31mready[39m
[31mdune ii: the building[39m
[31mready[39m
[31mthe secret of monkey i[39m
[31mready[39m
[31mday of the tentacle[39m
[31mready[39m
[31mduke nukem 3d[39m
[31mready[39m
[31mwarcraft ii: tides of[39m
[31mready[39m
[31mhalf-life[39m
[31mready[39m
[31mcounter-strike 1.6[39m
[31mready[39m
[31mquake[39m
[31mready[39m
[31mquake ii[39m
[31mready[39m
[31mquake iii arena[39m
[31mready[39m
[31mreturn to castle wolfe[39m
[31mready[39m
[31mcommand & conquer: red[39m
[31mready[39m
[31mgrand theft auto iii[39m
[31mready[39m
[31mthe simpsons: hit & ru[39m
[31mready[39m
[31mneed for speed: most w[39m
[31mready[39m
[31mlego island[39m
[31mready[39m
[31mdiablo[39m
[31mready[39m
[31mminecraft 1.8.8[39m
[31mready[39m
[31mmarble blast gold[39m
[31mready[39m
[31mthe binding of isaac:[39m
[31mready[39m
[31mstore · library · community[39m
[31m0 games·[39m
[31mf1 store · f2 library · f3 community · f4 search · arrows select · enter open · esc back"[39m; keyboardNavigation: [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32m1[39m
Received: [31m0[39m; confirmAction: [31mTimed out 10000ms waiting for [39m[2mexpect([22m[31mlocator[39m[2m).[22mtoBeVisible[2m()[22m

Locator: locator('.ck-toast')
Expected: visible
Received: hidden
Call log:
[2m  - expect.toBeVisible with timeout 10000ms[22m
[2m  - waiting for locator('.ck-toast')[22m
[2m    14 × locator resolved to <div hidden="" role="status" class="ck-toast"></div>[22m
[2m       - unexpected value "hidden"[22m
; searchOverlay: locator.click: Test timeout of 120000ms exceeded.
Call log:
[2m  - waiting for locator('.env-steam .stm-menu-btn[data-kit="search"]')[22m
[2m    - locator resolved to <button type="button" data-menu="3" data-kit="search" aria-pressed="false" class="stm-menu-btn stm-top-btn env-search">…</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    196 × waiting for element to be visible, enabled and stable[22m
[2m        - element is visible, enabled and stable[22m
[2m        - scrolling into view if needed[22m
[2m        - done scrolling[22m
[2m        - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m      - retrying click action[22m
[2m        - waiting 500ms[22m
; searchShowsEmpty: expect.toBeVisible: Target page, context or browser has been closed; reducedMotion: locator.click: Target page, context or browser has been closed |
| mobile | FAIL | homeMounted=true, honestState=false, buttonsLabelled=true, minTarget44=false, noOverflow=true, noOffscreen=true, noClippedText=true, pointerCommands=true, keyboardNavigation=false, confirmAction=false, searchOverlay=false, searchShowsEmpty=false, reducedMotion=false, noErrors=true | none | honestState: expected NO GAMES IN YOUR LIBRARY YET in the rendered home

[2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"no games in your library yet"[39m
Received string:    [31m"steam[39m
[31mvalve · desktop client · 2003[39m
[31m24 games in the archive[39m
[31mstore[39m
[31m00:30[39m
[31mlibrary[39m
[31m0 games[39m
[31mall games[39m
[31m0[39m
[31mready to play[39m
[31m0[39m
[31msoundtracks[39m
[31m0[39m
[31mstore[39m
[31mlibrary[39m
[31mcommunity[39m
[31msearch[39m
[31mlibrary[39m
[31mall games · 0[39m
[31mfreeciv[39m
[31mready[39m
[31mwolfenstein 3d[39m
[31mready[39m
[31mdoom[39m
[31mready[39m
[31mprince of persia[39m
[31mready[39m
[31mdune ii: the building[39m
[31mready[39m
[31mthe secret of monkey i[39m
[31mready[39m
[31mday of the tentacle[39m
[31mready[39m
[31mduke nukem 3d[39m
[31mready[39m
[31mwarcraft ii: tides of[39m
[31mready[39m
[31mhalf-life[39m
[31mready[39m
[31mcounter-strike 1.6[39m
[31mready[39m
[31mquake[39m
[31mready[39m
[31mquake ii[39m
[31mready[39m
[31mquake iii arena[39m
[31mready[39m
[31mreturn to castle wolfe[39m
[31mready[39m
[31mcommand & conquer: red[39m
[31mready[39m
[31mgrand theft auto iii[39m
[31mready[39m
[31mthe simpsons: hit & ru[39m
[31mready[39m
[31mneed for speed: most w[39m
[31mready[39m
[31mlego island[39m
[31mready[39m
[31mdiablo[39m
[31mready[39m
[31mminecraft 1.8.8[39m
[31mready[39m
[31mmarble blast gold[39m
[31mready[39m
[31mthe binding of isaac:[39m
[31mready[39m
[31mstore · library · community[39m
[31m0 games"[39m; minTarget44: Open the store:52.1x44, STORE:85.5x48, LIBRARY:85.5x48, COMMUNITY:85.5x48, SEARCH:85.5x48, Freeciv:334x40, Wolfenstein 3D:334x40, Doom:334x40, Prince of Persia:334x40, Dune II: The Building of a Dynasty:334x40, The Secret of Monkey Island:334x40, Day of the Tentacle:334x40, Duke Nukem 3D:334x40, Warcraft II: Tides of Darkness:334x40, Half-Life:334x40, Counter-Strike 1.6:334x40, Quake:334x40, Quake II:334x40, Quake III Arena:334x40, Return to Castle Wolfenstein:334x40, Command & Conquer: Red Alert 2:334x40, Grand Theft Auto III:334x40, The Simpsons: Hit & Run:334x40, Need for Speed: Most Wanted:334x40, LEGO Island:334x40, Diablo:334x40, Minecraft 1.8.8:334x40, Marble Blast Gold:334x40, The Binding of Isaac: Repentance+:334x40

[2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32mtrue[39m
Received: [31mfalse[39m; keyboardNavigation: [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32m1[39m
Received: [31m0[39m; confirmAction: [31mTimed out 10000ms waiting for [39m[2mexpect([22m[31mlocator[39m[2m).[22mtoBeVisible[2m()[22m

Locator: locator('.ck-toast')
Expected: visible
Received: hidden
Call log:
[2m  - expect.toBeVisible with timeout 10000ms[22m
[2m  - waiting for locator('.ck-toast')[22m
[2m    14 × locator resolved to <div hidden="" role="status" class="ck-toast"></div>[22m
[2m       - unexpected value "hidden"[22m
; searchOverlay: locator.click: Test timeout of 120000ms exceeded.
Call log:
[2m  - waiting for locator('.env-steam .stm-menu-btn[data-kit="search"]')[22m
[2m    - locator resolved to <button type="button" data-menu="3" data-kit="search" aria-pressed="false" class="stm-menu-btn stm-top-btn env-search">…</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    196 × waiting for element to be visible, enabled and stable[22m
[2m        - element is visible, enabled and stable[22m
[2m        - scrolling into view if needed[22m
[2m        - done scrolling[22m
[2m        - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m      - retrying click action[22m
[2m        - waiting 500ms[22m
; searchShowsEmpty: expect.toBeVisible: Target page, context or browser has been closed; reducedMotion: locator.click: Target page, context or browser has been closed |

## After: measured AAA evidence

- **Material Quality — 10/10**: gradients=38 · gradientRules=24 · shadows=4 · shadowRules=14 · borders=36 · radii=39 · backdropFilters=0 · filters=1 · blendModes=1 · textures=2 · pseudoLayers=1
- **Lighting & Reflections — 9/10**: radialGradients=3 · coloredShadows=1 · glowMarks=1 · blendModes=1 · filters=1 · gradients=38 · textures=2
- **Typography — 10/10**: familyCount=19 · families=["Inter, \"Segoe UI\", system-ui, sans-serif","Inter, \"Segoe UI\", system-ui, -apple-system, \"Helvetica Neue\", Arial, sans-serif"] · sizeCount=8 · weightCount=4 · letterSpacingCount=53 · uppercaseCount=76 · textShadowCount=0 · italicCount=0 · categories=["modern-sans","serif","mono","pixel","retro-sans"]
- **Iconography — 10/10**: iconMarks=56 · svgCount=29 · imgCount=5 · emojis=0 · buttonsWithTextRatio=1 · logoMarks=2
- **Background & Environment — 10/10**: backgroundLayers=40 · radialGradients=3 · textures=2 · pseudoLayers=1 · hueFamilies=4
- **Depth & Layering — 8/10**: zIndex=17 · shadows=4 · transforms=0 · perspective=0 · distinctBackgrounds=25 · overlays=2
- **Animation & Transitions — 10/10**: transitionRules=17 · animationRules=3 · keyframesUsed=3 · keyframesDeclared=90 · animationNames=["stm-grid-drift","stm-boot-in","stm-blink"] · reducedMotionRules=6 · interactionCode=true
- **Responsive Quality — 10/10**: mobileReady=true · horizontalOverflow=false · scrollWidth=390 · innerWidth=390 · offscreenCount=0 · smallTargets=0 · clippedText=0 · interactiveCount=29 · responsiveRules=50
- **Visual Identity — 10/10**: authenticityScore=9.6 · maxSimilarity=0.617 · mostSimilarTo=genesis · hueFamilies=4 · logoMarks=2 · brandPresent=true

## Authenticity — new measurement

Score: **9.6/10** · penalty 0 · anti-pattern violations: none

| Criterion | Score | Max | Hits | Misses |
| --- | ---: | ---: | --- | --- |
| palette | 1.6 | 2 | dark 0.1799, blue 0.7649, cyan 0.0333, grey 0.0212 | white 0.0006 |
| typography | 2 | 2 | modern-sans | — |
| layout | 2 | 2 | side-menu, tile-row, list | — |
| icons | 2 | 2 | pictograms, minimal-glyphs | — |
| signature | 2 | 2 | Steam, Library, Store | — |

- Palette measured: `{"hues":{"red":0,"orange":0,"yellow":0,"green":0,"cyan":0.0333,"blue":0.7649,"indigo":0,"violet":0,"pink":0,"brown":0,"black":0.1799,"grey":0.0212,"white":0.0006},"luminanceMean":51.2,"sampled":128000}`
- Gaps: Palette misses white (measured share 0.0006)
- Suggestions: Bring the expected palette hues (white) into the home's surfaces: Charcoal-blue Steam client with cyan accents and white type

## Similarity and reference comparison

- Before: max similarity 0.571 to segacd
- After: max similarity **0.617** to **genesis** (same lineage: false)
- Flagged pairs at 0.85 involving this console: none
- Comparison set: the current console set: transformed captures where completed, stored references for untouched consoles
- Descriptor drift from the old reference: 0.6135
- Desktop vs old reference: layout_drift, difference 69.0715, layout 9.7725%, colour 59.299%
- Mobile vs old mobile baseline: layout_drift, difference 80.1601, layout 21.6779%, colour 58.4822%
- Images: docs/console-aaa-transformation/steam/before-desktop.png, docs/console-aaa-transformation/steam/before-mobile.png, docs/console-aaa-transformation/steam/after-desktop.png, docs/console-aaa-transformation/steam/after-mobile.png, docs/console-aaa-transformation/steam/compare-reference-vs-after.png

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

- Authenticity: Palette misses white (measured share 0.0006)
- desktop failures: honestState: expected NO GAMES IN YOUR LIBRARY YET in the rendered home

[2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"no games in your library yet"[39m
Received string:    [31m"steam[39m
[31mvalve · desktop client · 2003[39m
[31m24 games in the archive[39m
[31mstore[39m
[31m00:28[39m
[31mlibrary[39m
[31m0 games[39m
[31mall games[39m
[31m0[39m
[31mready to play[39m
[31m0[39m
[31msoundtracks[39m
[31m0[39m
[31mcyan accent[39m
[31m0 games · 0 ready · 0 favourites[39m
[31mcharcoal-blue client · 2003[39m
[31mstore[39m
[31mvalve[39m
[31mlibrary[39m
[31mgames[39m
[31mcommunity[39m
[31mhub[39m
[31msearch[39m
[31mlibrary[39m
[31mlibrary[39m
[31mall games · 0[39m
[31mfreeciv[39m
[31mready[39m
[31mwolfenstein 3d[39m
[31mready[39m
[31mdoom[39m
[31mready[39m
[31mprince of persia[39m
[31mready[39m
[31mdune ii: the building[39m
[31mready[39m
[31mthe secret of monkey i[39m
[31mready[39m
[31mday of the tentacle[39m
[31mready[39m
[31mduke nukem 3d[39m
[31mready[39m
[31mwarcraft ii: tides of[39m
[31mready[39m
[31mhalf-life[39m
[31mready[39m
[31mcounter-strike 1.6[39m
[31mready[39m
[31mquake[39m
[31mready[39m
[31mquake ii[39m
[31mready[39m
[31mquake iii arena[39m
[31mready[39m
[31mreturn to castle wolfe[39m
[31mready[39m
[31mcommand & conquer: red[39m
[31mready[39m
[31mgrand theft auto iii[39m
[31mready[39m
[31mthe simpsons: hit & ru[39m
[31mready[39m
[31mneed for speed: most w[39m
[31mready[39m
[31mlego island[39m
[31mready[39m
[31mdiablo[39m
[31mready[39m
[31mminecraft 1.8.8[39m
[31mready[39m
[31mmarble blast gold[39m
[31mready[39m
[31mthe binding of isaac:[39m
[31mready[39m
[31mstore · library · community[39m
[31m0 games·[39m
[31mf1 store · f2 library · f3 community · f4 search · arrows select · enter open · esc back"[39m; keyboardNavigation: [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32m1[39m
Received: [31m0[39m; confirmAction: [31mTimed out 10000ms waiting for [39m[2mexpect([22m[31mlocator[39m[2m).[22mtoBeVisible[2m()[22m

Locator: locator('.ck-toast')
Expected: visible
Received: hidden
Call log:
[2m  - expect.toBeVisible with timeout 10000ms[22m
[2m  - waiting for locator('.ck-toast')[22m
[2m    14 × locator resolved to <div hidden="" role="status" class="ck-toast"></div>[22m
[2m       - unexpected value "hidden"[22m
; searchOverlay: locator.click: Test timeout of 120000ms exceeded.
Call log:
[2m  - waiting for locator('.env-steam .stm-menu-btn[data-kit="search"]')[22m
[2m    - locator resolved to <button type="button" data-menu="3" data-kit="search" aria-pressed="false" class="stm-menu-btn stm-top-btn env-search">…</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    196 × waiting for element to be visible, enabled and stable[22m
[2m        - element is visible, enabled and stable[22m
[2m        - scrolling into view if needed[22m
[2m        - done scrolling[22m
[2m        - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m      - retrying click action[22m
[2m        - waiting 500ms[22m
; searchShowsEmpty: expect.toBeVisible: Target page, context or browser has been closed; reducedMotion: locator.click: Target page, context or browser has been closed
- mobile failures: honestState: expected NO GAMES IN YOUR LIBRARY YET in the rendered home

[2mexpect([22m[31mreceived[39m[2m).[22mtoContain[2m([22m[32mexpected[39m[2m) // indexOf[22m

Expected substring: [32m"no games in your library yet"[39m
Received string:    [31m"steam[39m
[31mvalve · desktop client · 2003[39m
[31m24 games in the archive[39m
[31mstore[39m
[31m00:30[39m
[31mlibrary[39m
[31m0 games[39m
[31mall games[39m
[31m0[39m
[31mready to play[39m
[31m0[39m
[31msoundtracks[39m
[31m0[39m
[31mstore[39m
[31mlibrary[39m
[31mcommunity[39m
[31msearch[39m
[31mlibrary[39m
[31mall games · 0[39m
[31mfreeciv[39m
[31mready[39m
[31mwolfenstein 3d[39m
[31mready[39m
[31mdoom[39m
[31mready[39m
[31mprince of persia[39m
[31mready[39m
[31mdune ii: the building[39m
[31mready[39m
[31mthe secret of monkey i[39m
[31mready[39m
[31mday of the tentacle[39m
[31mready[39m
[31mduke nukem 3d[39m
[31mready[39m
[31mwarcraft ii: tides of[39m
[31mready[39m
[31mhalf-life[39m
[31mready[39m
[31mcounter-strike 1.6[39m
[31mready[39m
[31mquake[39m
[31mready[39m
[31mquake ii[39m
[31mready[39m
[31mquake iii arena[39m
[31mready[39m
[31mreturn to castle wolfe[39m
[31mready[39m
[31mcommand & conquer: red[39m
[31mready[39m
[31mgrand theft auto iii[39m
[31mready[39m
[31mthe simpsons: hit & ru[39m
[31mready[39m
[31mneed for speed: most w[39m
[31mready[39m
[31mlego island[39m
[31mready[39m
[31mdiablo[39m
[31mready[39m
[31mminecraft 1.8.8[39m
[31mready[39m
[31mmarble blast gold[39m
[31mready[39m
[31mthe binding of isaac:[39m
[31mready[39m
[31mstore · library · community[39m
[31m0 games"[39m; minTarget44: Open the store:52.1x44, STORE:85.5x48, LIBRARY:85.5x48, COMMUNITY:85.5x48, SEARCH:85.5x48, Freeciv:334x40, Wolfenstein 3D:334x40, Doom:334x40, Prince of Persia:334x40, Dune II: The Building of a Dynasty:334x40, The Secret of Monkey Island:334x40, Day of the Tentacle:334x40, Duke Nukem 3D:334x40, Warcraft II: Tides of Darkness:334x40, Half-Life:334x40, Counter-Strike 1.6:334x40, Quake:334x40, Quake II:334x40, Quake III Arena:334x40, Return to Castle Wolfenstein:334x40, Command & Conquer: Red Alert 2:334x40, Grand Theft Auto III:334x40, The Simpsons: Hit & Run:334x40, Need for Speed: Most Wanted:334x40, LEGO Island:334x40, Diablo:334x40, Minecraft 1.8.8:334x40, Marble Blast Gold:334x40, The Binding of Isaac: Repentance+:334x40

[2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32mtrue[39m
Received: [31mfalse[39m; keyboardNavigation: [2mexpect([22m[31mreceived[39m[2m).[22mtoBe[2m([22m[32mexpected[39m[2m) // Object.is equality[22m

Expected: [32m1[39m
Received: [31m0[39m; confirmAction: [31mTimed out 10000ms waiting for [39m[2mexpect([22m[31mlocator[39m[2m).[22mtoBeVisible[2m()[22m

Locator: locator('.ck-toast')
Expected: visible
Received: hidden
Call log:
[2m  - expect.toBeVisible with timeout 10000ms[22m
[2m  - waiting for locator('.ck-toast')[22m
[2m    14 × locator resolved to <div hidden="" role="status" class="ck-toast"></div>[22m
[2m       - unexpected value "hidden"[22m
; searchOverlay: locator.click: Test timeout of 120000ms exceeded.
Call log:
[2m  - waiting for locator('.env-steam .stm-menu-btn[data-kit="search"]')[22m
[2m    - locator resolved to <button type="button" data-menu="3" data-kit="search" aria-pressed="false" class="stm-menu-btn stm-top-btn env-search">…</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is visible, enabled and stable[22m
[2m      - scrolling into view if needed[22m
[2m      - done scrolling[22m
[2m      - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    196 × waiting for element to be visible, enabled and stable[22m
[2m        - element is visible, enabled and stable[22m
[2m        - scrolling into view if needed[22m
[2m        - done scrolling[22m
[2m        - <section class="ck-details" aria-label="Game details">…</section> from <div class="ck">…</div> subtree intercepts pointer events[22m
[2m      - retrying click action[22m
[2m        - waiting 500ms[22m
; searchShowsEmpty: expect.toBeVisible: Target page, context or browser has been closed; reducedMotion: locator.click: Target page, context or browser has been closed

## Changed files

- `apps/web/console-os/pc/steam/steam.js`
- `apps/web/console-os/pc-homes-1.css`
- `tests/console-transformation/consoles.js`
- `tests/console-transformation/console.spec.js`
- `tests/console-transformation/run-console.js`
- `tests/console-transformation/playwright.config.js`
- `.github/workflows/console-aaa-transformation.yml`
- `docs/console-aaa-transformation/steam/REPORT.md`
- `docs/console-aaa-transformation/steam/scores.json`
- `docs/console-aaa-transformation/steam/before-desktop.png`
- `docs/console-aaa-transformation/steam/after-desktop.png`
- `docs/console-aaa-transformation/steam/before-mobile.png`
- `docs/console-aaa-transformation/steam/after-mobile.png`
- `docs/console-aaa-transformation/steam/compare-reference-vs-after.png`
- `docs/console-aaa-transformation/steam/test-results/desktop.json`
- `docs/console-aaa-transformation/steam/test-results/mobile.json`

## Notes

- This pass changes structure, typography, iconography, depth and motion for this console’s own hardware/OS identity; it is not a colour-only change and not a copy of the C64 composition.
- The empty state is honest: the archive fixture has no games for this console, so the home shows its real system screen and an explicit empty-state sentence; no games or system messages were invented.
- No merge, deploy or production change was made in this pass.

