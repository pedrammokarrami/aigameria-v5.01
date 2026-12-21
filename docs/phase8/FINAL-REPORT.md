# Phase 8 final report — universal real game playability

**Overall: BLOCKED**

No browser audit was written by this run, so no candidate is claimed playable; every tested candidate is BLOCKED.

- CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400
- Runtime job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156714176023 (skipped)
- Evidence job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156717492651
- Unit job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851413 (failure)
- Commit: b466fbbd2a05494d7feebf00a6c89a75036b2d9a

## Runtime families

| runtime | verification | PASS | PARTIAL | BLOCKED | tested games |
| --- | --- | --- | --- | --- | --- |
| Browser-native HTML5 (DOM, Canvas, WebGL) (`html5-native`) | BLOCKED | 0 | 0 | 2 | a-dark-room: BLOCKED, chrome-dino: BLOCKED |
| WASM-4 (WebAssembly fantasy console) (`wasm4`) | BLOCKED | 0 | 0 | 2 | sapper-wasm4: BLOCKED, formula-1-wasm4: BLOCKED |
| MelonJS (HTML5 game engine) (`melonjs`) | BLOCKED | 0 | 0 | 1 | clumsy-bird: BLOCKED |
| Blockly Games (visual-programming runtime) (`blockly-games`) | BLOCKED | 0 | 0 | 1 | blockly-games-maze: BLOCKED |

## Games

| game | runtime | tested | status | desktop | mobile | evidence files | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2048 (`2048`) | wasm4 | not tested | NOT_PLAYABLE | — | — | 0 | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| A Dark Room (`a-dark-room`) | html5-native | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
| Chrome Dino (T-Rex Runner) (`chrome-dino`) | html5-native | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
| Sapper (WASM-4) (`sapper-wasm4`) | wasm4 | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
| Formula 1 (WASM-4) (`formula-1-wasm4`) | wasm4 | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
| Clumsy Bird (`clumsy-bird`) | melonjs | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
| Blockly Games: Maze (`blockly-games-maze`) | blockly-games | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
| Hextris (`hextris`) | html5-native | tested | BLOCKED | — | — | 0 | The Phase 8 browser run did not write its audit. |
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
| genesis | 156713851978 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851978 |
| amiga | 156713851937 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851937 |
| sega32x | 156713852060 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713852060 |
| msx | 156713851898 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851898 |
| pcengine | 156713851865 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851865 |
| switch | 156713851785 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851785 |
| steam | 156713851999 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851999 |
| gbc | 156713851972 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713851972 |
| megadrive | 156713852078 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713852078 |
| c64 | 156713852140 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50782990400/job/156713852140 |

Phase 7 runtime audit: exit code 0, job conclusion success.

## Blockers and limitations

- 2048 (`2048`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- A Dark Room (`a-dark-room`): BLOCKED — The Phase 8 browser run did not write its audit.
- Chrome Dino (T-Rex Runner) (`chrome-dino`): BLOCKED — The Phase 8 browser run did not write its audit.
- Sapper (WASM-4) (`sapper-wasm4`): BLOCKED — The Phase 8 browser run did not write its audit.
- Formula 1 (WASM-4) (`formula-1-wasm4`): BLOCKED — The Phase 8 browser run did not write its audit.
- Clumsy Bird (`clumsy-bird`): BLOCKED — The Phase 8 browser run did not write its audit.
- Blockly Games: Maze (`blockly-games-maze`): BLOCKED — The Phase 8 browser run did not write its audit.
- Hextris (`hextris`): BLOCKED — The Phase 8 browser run did not write its audit.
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

