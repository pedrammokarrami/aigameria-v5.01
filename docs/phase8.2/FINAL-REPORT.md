# Phase 8.2 final report — third runtime family: melonJS and Clumsy Bird

Run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325, commit `39872b142fa705bc0eeb7ea75c9007b4cb4e0444`, browser Chromium 161.0.8219.4, generated 2026-12-21T18:15:10.502Z.

## Mission result

MISSION PARTIAL: the third family did not pass on every profile; the Phase 7 regression passed. See the per-profile rows and the exact reasons below.

| Question | Answer |
| --- | --- |
| 1. Which third runtime family was chosen | `melonjs` (melonJS HTML5 game engine), with Clumsy Bird |
| 2. Its original repository | Runtime: https://github.com/melonjs/melonJS (MIT). Game: https://github.com/ellisonleao/clumsy-bird at commit `fae3d487d5` (GPL-3.0). |
| 3. Which ready game was used | Clumsy Bird, opened at https://ellisonleao.github.io/clumsy-bird/ in the bridge frame (no file copied). |
| 4. Runtime licence | MIT (melonJS engine, vendored in the game's `js/melonJS-min.js`; howler.js MIT inside it). |
| 5. Game licence | GPL-3.0 (Clumsy Bird, `ellisonleao/clumsy-bird`, source commit `fae3d487d5`). Vault legal status: OPEN_LICENSE. |
| 6. Did the game really build | Nothing was built here: the repository is archived and its own prebuilt hosted files (`index.html`, `js/melonJS-min.js`, `build/clumsy-min.js`, data assets) were served by `ellisonleao.github.io` and loaded in the frame. The Vault lists the repository as archived with a live GitHub Pages build on 2026-12-21. |
| 7. Did it run on Desktop (1440x900) | PARTIAL — real input changed the game, but: the keyboard control test failed; 1 failed request(s) and 0 error response(s) were seen |
| 8. Did it run on Mobile (iPhone 15 Pro Max 430x932 and iPhone SE 375x667) | iPhone 15 Pro Max: PARTIAL — real input changed the game, but: 1 failed request(s) and 0 error response(s) were seen. iPhone SE: PARTIAL — real input changed the game, but: 1 failed request(s) and 0 error response(s) were seen. |
| 9. First input effect | first input: menu -> play; picture changed; second input: max rise 64.5px per frame (pre-input 0px), audio new source yes |
| 10. Second input independent progress | first input: menu -> play; picture changed; second input: max rise 64.5px per frame (pre-input 0px), audio new source yes |
| 11. PASS / FAIL counts | Browser rows: PASS 0, PARTIAL 6, NOT_PLAYABLE 3, BLOCKED 0 (game-level: PASS 0, PARTIAL 2, NOT_PLAYABLE 14). |
| 12. Was the third family VERIFIED | no — No melonJS game passed on all three profiles in this run; the melonJS family is not VERIFIED. |
| 13. Regression in the two previous runtimes | no — a-dark-room: NOT_PLAYABLE, blockly-games-maze: PARTIAL |
| 14. Was there real physical-device testing | No — the two mobile profiles are Chromium device emulations with touch; no physical phone or controller was attached. Audible output is not observable in headless Chromium. |
| 15. What limitations remain | See `docs/phase8.2/known-limitations.md`: cross-origin frame (no pause, no direct save-slot read), emulated phone profiles, headless audio instrumentation instead of audible output, archived game repository on GitHub Pages as an external availability risk, and the synthetic Gamepad API only. |

## Measured rows of this run

| Game | Runtime | Profile | Status | Checks passed | Reason |
| --- | --- | --- | --- | --- | --- |
| clumsy-bird | `melonjs` | desktop | PARTIAL | 11/12 | real input changed the game, but: the keyboard control test failed; 1 failed request(s) and 0 error response(s) were seen |
| a-dark-room | `html5-native` | desktop | NOT_PLAYABLE | 2/12 | real input was delivered but neither the game DOM nor the rendered picture changed |
| blockly-games-maze | `blockly-games` | desktop | PARTIAL | 10/12 | real input changed the game, but: the resize test failed; 1 failed request(s) and 0 error response(s) were seen |
| clumsy-bird | `melonjs` | iphone15promax | PARTIAL | 11/12 | real input changed the game, but: 1 failed request(s) and 0 error response(s) were seen |
| a-dark-room | `html5-native` | iphone15promax | NOT_PLAYABLE | 2/12 | real input was delivered but neither the game DOM nor the rendered picture changed |
| blockly-games-maze | `blockly-games` | iphone15promax | PARTIAL | 10/12 | real input changed the game, but: the resize test failed; 1 failed request(s) and 0 error response(s) were seen |
| clumsy-bird | `melonjs` | iphonese | PARTIAL | 11/12 | real input changed the game, but: 1 failed request(s) and 0 error response(s) were seen |
| a-dark-room | `html5-native` | iphonese | NOT_PLAYABLE | 2/12 | real input was delivered but neither the game DOM nor the rendered picture changed |
| blockly-games-maze | `blockly-games` | iphonese | PARTIAL | 10/12 | real input changed the game, but: the resize test failed; 1 failed request(s) and 0 error response(s) were seen |

## Evidence

- `docs/phase8.2/real-game-validation/audit.json` — the whole audit of this run, with per-frame measurements, input channel counts, idle baseline and console/network records.
- `docs/phase8.2/real-game-validation/<game>/<profile>.json` — the per-profile result; `<profile>-console.log`, before/after screenshots and the exit screenshot live beside it.
- `docs/phase8.2/test-results/<game>-<profile>.json` — the per-test result with the failed check names and the required-check counts.
- `docs/phase8.2/traces/<game>-<profile>.zip` — the Playwright trace of that test (actions and network, no screenshots).
- `docs/phase8.2/runtime-registry.json`, `game-playability.json`, `game-catalog.json`, `licensing-audit.md`, `known-limitations.md`, `architecture.md`.
- `docs/phase8.2/regression/regression-summary.json` — the Phase 7 regression conclusions of this run.

## Registry and playability

Runtime families verified in this run: none.

Passed runtime families with a measured game: none.

## Phase 7 regression

All ten Phase 6 regression consoles passed in this run, and the Phase 7 real runtime audit exited 0.

| Console | Job | Conclusion | URL |
| --- | --- | --- | --- |
| genesis | 156999085890 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999085890 |
| amiga | 156999086383 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999086383 |
| sega32x | 156999086049 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999086049 |
| msx | 156999085831 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999085831 |
| pcengine | 156999085985 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999085985 |
| switch | 156999086156 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999086156 |
| steam | 156999086015 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999086015 |
| gbc | 156999086196 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999086196 |
| megadrive | 156999086022 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999086022 |
| c64 | 156999085919 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999085919 |

Phase 7 runtime audit: exit code 0, job conclusion success.

## CI jobs of this run

| Phase | Job | Conclusion | URL |
| --- | --- | --- | --- |
| Phase 8.2 unit and manifest checks | 156999085814 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999085814 |
| Phase 8.2 real game validation | 156999770333 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999770333 |
| Phase 8.2 evidence and reports | 157003076569 | in_progress | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/157003076569 |
| Phase 7 runtime audit regression | 156999085313 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50865712325/job/156999085313 |

Nothing was merged and nothing was deployed by this run. The branch is `feat/phase8.2-third-runtime`.

