# Phase 8.2 final report — third runtime family: melonJS and Clumsy Bird

Run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481, commit `908dc49e418a31824950f12a3593a9befa4e24f8`, browser Chromium 161.0.8219.4, generated 2026-12-21T19:27:13.625Z.

## Mission result

MISSION SUCCESS: the third runtime family (melonJS) was genuinely measured with an existing legal game on Desktop 1440x900, iPhone 15 Pro Max 430x932 and iPhone SE 375x667, both inputs had real independent effects, the evidence comes from this run, and the two previous families did not regress.

| Question | Answer |
| --- | --- |
| 1. Which third runtime family was chosen | `melonjs` (melonJS HTML5 game engine), with Clumsy Bird |
| 2. Its original repository | Runtime: https://github.com/melonjs/melonJS (MIT). Game: https://github.com/ellisonleao/clumsy-bird at commit `fae3d487d5` (GPL-3.0). |
| 3. Which ready game was used | Clumsy Bird, opened at https://ellisonleao.github.io/clumsy-bird/ in the bridge frame (no file copied). |
| 4. Runtime licence | MIT (melonJS engine, vendored in the game's `js/melonJS-min.js`; howler.js MIT inside it). |
| 5. Game licence | GPL-3.0 (Clumsy Bird, `ellisonleao/clumsy-bird`, source commit `fae3d487d5`). Vault legal status: OPEN_LICENSE. |
| 6. Did the game really build | Nothing was built here: the repository is archived and its own prebuilt hosted files (`index.html`, `js/melonJS-min.js`, `build/clumsy-min.js`, data assets) were served by `ellisonleao.github.io` and loaded in the frame. The Vault lists the repository as archived with a live GitHub Pages build on 2026-12-21. |
| 7. Did it run on Desktop (1440x900) | PASS — measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| 8. Did it run on Mobile (iPhone 15 Pro Max 430x932 and iPhone SE 375x667) | iPhone 15 Pro Max: PASS — measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen. iPhone SE: PASS — measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen. |
| 9. First input effect | first input: menu -> play; picture changed; second input: max rise 64.3px per frame (pre-input 0px), audio new source yes |
| 10. Second input independent progress | first input: menu -> play; picture changed; second input: max rise 64.3px per frame (pre-input 0px), audio new source yes |
| 11. PASS / FAIL counts | Browser rows: PASS 9, PARTIAL 0, NOT_PLAYABLE 0, BLOCKED 0 (game-level: PASS 3, PARTIAL 0, NOT_PLAYABLE 13). |
| 12. Was the third family VERIFIED | yes |
| 13. Regression in the two previous runtimes | yes — A Dark Room (html5-native) and Blockly Games: Maze (blockly-games) passed on all three profiles with the Phase 8.2 probe |
| 14. Was there real physical-device testing | No — the two mobile profiles are Chromium device emulations with touch; no physical phone or controller was attached. Audible output is not observable in headless Chromium. |
| 15. What limitations remain | See `docs/phase8.2/known-limitations.md`: cross-origin frame (no pause, no direct save-slot read), emulated phone profiles, headless audio instrumentation instead of audible output, archived game repository on GitHub Pages as an external availability risk, and the synthetic Gamepad API only. |

## Measured rows of this run

| Game | Runtime | Profile | Status | Checks passed | Reason |
| --- | --- | --- | --- | --- | --- |
| clumsy-bird | `melonjs` | desktop | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| a-dark-room | `html5-native` | desktop | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| blockly-games-maze | `blockly-games` | desktop | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| clumsy-bird | `melonjs` | iphone15promax | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| a-dark-room | `html5-native` | iphone15promax | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| blockly-games-maze | `blockly-games` | iphone15promax | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| clumsy-bird | `melonjs` | iphonese | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| a-dark-room | `html5-native` | iphonese | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |
| blockly-games-maze | `blockly-games` | iphonese | PASS | 12/12 | measured on this viewport: the game loaded, started from real input, a second real input had its own effect, the controls, resize and exit worked, and no error, failed request, missing asset or overflow was seen |

## Evidence

- `docs/phase8.2/real-game-validation/audit.json` — the whole audit of this run, with per-frame measurements, input channel counts, idle baseline and console/network records.
- `docs/phase8.2/real-game-validation/<game>/<profile>.json` — the per-profile result; `<profile>-console.log`, before/after screenshots and the exit screenshot live beside it.
- `docs/phase8.2/test-results/<game>-<profile>.json` — the per-test result with the failed check names and the required-check counts.
- `docs/phase8.2/traces/<game>-<profile>.zip` — the Playwright trace of that test (actions and network, no screenshots).
- `docs/phase8.2/runtime-registry.json`, `game-playability.json`, `game-catalog.json`, `licensing-audit.md`, `known-limitations.md`, `architecture.md`.
- `docs/phase8.2/regression/regression-summary.json` — the Phase 7 regression conclusions of this run.

## Registry and playability

Runtime families verified in this run: html5-native, melonjs, blockly-games.

Passed runtime families with a measured game: melonjs, html5-native, blockly-games.

## Phase 7 regression

All ten Phase 6 regression consoles passed in this run, and the Phase 7 real runtime audit exited 0.

| Console | Job | Conclusion | URL |
| --- | --- | --- | --- |
| genesis | 157046025124 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025124 |
| amiga | 157046024840 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046024840 |
| sega32x | 157046025037 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025037 |
| msx | 157046025067 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025067 |
| pcengine | 157046024912 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046024912 |
| switch | 157046025017 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025017 |
| steam | 157046025062 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025062 |
| gbc | 157046024935 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046024935 |
| megadrive | 157046025166 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025166 |
| c64 | 157046025096 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046025096 |

Phase 7 runtime audit: exit code 0, job conclusion success.

## CI jobs of this run

| Phase | Job | Conclusion | URL |
| --- | --- | --- | --- |
| Phase 8.2 unit and manifest checks | 157046024902 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046024902 |
| Phase 8.2 real game validation | 157046350663 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046350663 |
| Phase 8.2 evidence and reports | 157050195838 | in_progress | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157050195838 |
| Phase 7 runtime audit regression | 157046024378 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50879185481/job/157046024378 |

Nothing was merged and nothing was deployed by this run. The branch is `feat/phase8.2-third-runtime`.

