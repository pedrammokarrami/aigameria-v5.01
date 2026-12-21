# Phase 8 final report — universal real game playability

**Overall: PARTIAL**

Measured in real Chromium (Chromium 161.0.8219.4) on 2026-12-21T12:56:59.987Z, v22.24.0 on linux x64. The audit file is `docs/phase8/real-game-validation/audit.json`.

- CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362
- Runtime job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789729397 (success)
- Evidence job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156792881998
- Unit job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789428683 (success)
- Commit: 3e9dfbec936c0723f9edac62c81b43aba91ba224

## Runtime families

| runtime | verification | PASS | PARTIAL | BLOCKED | tested games |
| --- | --- | --- | --- | --- | --- |
| Browser-native HTML5 (DOM, Canvas, WebGL) (`html5-native`) | VERIFIED | 1 | 1 | 0 | a-dark-room: PASS, chrome-dino: PARTIAL |
| WASM-4 (WebAssembly fantasy console) (`wasm4`) | PARTIAL | 0 | 1 | 0 | sapper-wasm4: NOT_PLAYABLE, formula-1-wasm4: PARTIAL |
| MelonJS (HTML5 game engine) (`melonjs`) | PARTIAL | 0 | 1 | 0 | clumsy-bird: PARTIAL |
| Blockly Games (visual-programming runtime) (`blockly-games`) | VERIFIED | 1 | 0 | 0 | blockly-games-maze: PASS |

## Games

| game | runtime | tested | status | desktop | mobile | evidence files | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2048 (`2048`) | wasm4 | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| A Dark Room (`a-dark-room`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Chrome Dino (T-Rex Runner) (`chrome-dino`) | html5-native | tested | PARTIAL | PARTIAL | PASS | 10 | desktop: real input changed the game, but: a second input showed no continued progression / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Sapper (WASM-4) (`sapper-wasm4`) | wasm4 | tested | NOT_PLAYABLE | NOT_PLAYABLE | PARTIAL | 7 | desktop: no real input could be delivered to the game inside the frame / mobile: real input changed the game, but: a second input showed no continued progression; exit did not return to Console TV |
| Formula 1 (WASM-4) (`formula-1-wasm4`) | wasm4 | tested | PARTIAL | PASS | PARTIAL | 9 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: real input changed the game, but: exit did not return to Console TV |
| Clumsy Bird (`clumsy-bird`) | melonjs | tested | PARTIAL | PARTIAL | PARTIAL | 10 | desktop: real input changed the game, but: a second input showed no continued progression; audio initialisation was expected but not observed in the game frame / mobile: real input changed the game, but: audio initialisation was expected but not observed in the game frame |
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
| genesis | 156789429669 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429669 |
| amiga | 156789429434 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429434 |
| sega32x | 156789429124 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429124 |
| msx | 156789429453 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429453 |
| pcengine | 156789429225 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429225 |
| switch | 156789429288 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429288 |
| steam | 156789429462 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429462 |
| gbc | 156789429236 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429236 |
| megadrive | 156789429262 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429262 |
| c64 | 156789429209 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50805309362/job/156789429209 |

Phase 7 runtime audit: exit code 0, job conclusion success.

## Blockers and limitations

- 2048 (`2048`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- Chrome Dino (T-Rex Runner) (`chrome-dino`): PARTIAL — desktop: real input changed the game, but: a second input showed no continued progression | mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit
- Sapper (WASM-4) (`sapper-wasm4`): NOT_PLAYABLE — desktop: no real input could be delivered to the game inside the frame | mobile: real input changed the game, but: a second input showed no continued progression; exit did not return to Console TV
- Formula 1 (WASM-4) (`formula-1-wasm4`): PARTIAL — desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit | mobile: real input changed the game, but: exit did not return to Console TV
- Clumsy Bird (`clumsy-bird`): PARTIAL — desktop: real input changed the game, but: a second input showed no continued progression; audio initialisation was expected but not observed in the game frame | mobile: real input changed the game, but: audio initialisation was expected but not observed in the game frame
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

