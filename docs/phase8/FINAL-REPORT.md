# Phase 8 final report — universal real game playability

**Overall: PARTIAL**

Measured in real Chromium (Chromium 161.0.8219.4) on 2026-12-21T11:50:18.440Z, v22.24.0 on linux x64. The audit file is `docs/phase8/real-game-validation/audit.json`.

- CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592
- Runtime job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156751269566 (success)
- Evidence job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156754154112
- Unit job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750936369 (success)
- Commit: ad7510f3541157f3a0d8f986480d019eee8da91c

## Runtime families

| runtime | verification | PASS | PARTIAL | BLOCKED | tested games |
| --- | --- | --- | --- | --- | --- |
| Browser-native HTML5 (DOM, Canvas, WebGL) (`html5-native`) | PARTIAL | 0 | 1 | 0 | a-dark-room: NOT_PLAYABLE, chrome-dino: PARTIAL |
| WASM-4 (WebAssembly fantasy console) (`wasm4`) | NOT_PLAYABLE | 0 | 0 | 0 | sapper-wasm4: NOT_PLAYABLE, formula-1-wasm4: NOT_PLAYABLE |
| MelonJS (HTML5 game engine) (`melonjs`) | PARTIAL | 0 | 1 | 0 | clumsy-bird: PARTIAL |
| Blockly Games (visual-programming runtime) (`blockly-games`) | VERIFIED | 1 | 0 | 0 | blockly-games-maze: PASS |

## Games

| game | runtime | tested | status | desktop | mobile | evidence files | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2048 (`2048`) | wasm4 | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| A Dark Room (`a-dark-room`) | html5-native | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input was delivered but neither the rendered picture nor the game DOM changed |
| Chrome Dino (T-Rex Runner) (`chrome-dino`) | html5-native | tested | PARTIAL | PARTIAL | PASS | 10 | desktop: real input changed the game, but: a second input showed no continued progression / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Sapper (WASM-4) (`sapper-wasm4`) | wasm4 | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input was delivered but neither the rendered picture nor the game DOM changed |
| Formula 1 (WASM-4) (`formula-1-wasm4`) | wasm4 | tested | NOT_PLAYABLE | PASS | NOT_PLAYABLE | 8 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: real input was delivered but neither the rendered picture nor the game DOM changed |
| Clumsy Bird (`clumsy-bird`) | melonjs | tested | PARTIAL | PARTIAL | PARTIAL | 10 | desktop: real input changed the game, but: audio initialisation was expected but not observed in the game frame / mobile: real input changed the game, but: a second input showed no continued progression; audio initialisation was expected but not observed in the game frame |
| Blockly Games: Maze (`blockly-games-maze`) | blockly-games | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Hextris (`hextris`) | html5-native | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: the hosted page refused to load in the frame (chrome-error://chromewebdata/) / mobile: the hosted page refused to load in the frame (chrome-error://chromewebdata/) |
| HexGL (`hexgl`) | html5-native | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Astray (`astray`) | html5-native | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Floppy Bird (`floppy-bird`) | melonjs | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Battle City (`battle-city`) | html5-native | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| River Raid (`river-raid`) | html5-native | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Pac-Man (`pac-man`) | html5-native | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The Pac-Man name and characters remain Namco IP. |
| SkiFree (`skifree-js`) | html5-native | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The README credits the sprites to The Spriters Resource. |
| Blockly Games: Bird (`blockly-games-bird`) | blockly-games | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |

## Phase 7 regression

All ten Phase 6 regression consoles passed in this run, and the Phase 7 real runtime audit exited 0.

| console | job | conclusion | link |
| --- | --- | --- | --- |
| genesis | 156750937183 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937183 |
| amiga | 156750937070 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937070 |
| sega32x | 156750937460 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937460 |
| msx | 156750936963 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750936963 |
| pcengine | 156750937147 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937147 |
| switch | 156750937314 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937314 |
| steam | 156750937368 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937368 |
| gbc | 156750937251 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937251 |
| megadrive | 156750936962 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750936962 |
| c64 | 156750937221 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50793954592/job/156750937221 |

Phase 7 runtime audit: exit code 0, job conclusion success.

## Blockers and limitations

- 2048 (`2048`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- A Dark Room (`a-dark-room`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- Chrome Dino (T-Rex Runner) (`chrome-dino`): PARTIAL — desktop: real input changed the game, but: a second input showed no continued progression | mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit
- Sapper (WASM-4) (`sapper-wasm4`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- Formula 1 (WASM-4) (`formula-1-wasm4`): NOT_PLAYABLE — desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- Clumsy Bird (`clumsy-bird`): PARTIAL — desktop: real input changed the game, but: audio initialisation was expected but not observed in the game frame | mobile: real input changed the game, but: a second input showed no continued progression; audio initialisation was expected but not observed in the game frame
- Hextris (`hextris`): NOT_PLAYABLE — desktop: the hosted page refused to load in the frame (chrome-error://chromewebdata/) | mobile: the hosted page refused to load in the frame (chrome-error://chromewebdata/)
- HexGL (`hexgl`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- Astray (`astray`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- Floppy Bird (`floppy-bird`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- Battle City (`battle-city`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- River Raid (`river-raid`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- Pac-Man (`pac-man`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The Pac-Man name and characters remain Namco IP.
- SkiFree (`skifree-js`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The README credits the sprites to The Spriters Resource.
- Blockly Games: Bird (`blockly-games-bird`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- No physical gamepad is attached to CI: the synthetic Gamepad API test is separate and physical hardware validation is NOT VERIFIED.
- Audible speaker output is not observable in headless Chromium; audio is measured with instrumentation inside the game frame.
- Pause/resume is not exposed by the cross-origin hosted pages and is reported as not supported, never faked.
- External sites can change or refuse framing; their own run result is recorded honestly.

## Evidence

- `docs/phase8/real-game-validation/audit.json` — the raw browser audit.
- `docs/phase8/real-game-validation/<game>/<viewport>.json` and its PNG screenshots (launcher, before input, after input, after round two, exit back to Console TV).
- `docs/phase8/runtime-registry.json`, `docs/phase8/game-playability.json`, `docs/phase8/licensing-audit.md`, `docs/phase8/known-limitations.md`.
- `apps/web/runtime-bridge/games.json` and `apps/web/runtime-bridge/integrity.json` — the served manifest and its pinned digest.
- `docs/phase8/regression/regression-summary.json` and the per-console regression result folders.

Phase 7 games still verified in AIGAMERIA (not changed by Phase 8): chrome-dino, battle-city, river-raid.

