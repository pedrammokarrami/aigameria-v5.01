# Phase 8 final report — universal real game playability

**Overall: BLOCKED**

Measured in real Chromium (Chromium 161.0.8219.4) on 2026-12-22T15:30:01.968Z, v22.24.0 on linux x64. The audit file is `docs/phase8/real-game-validation/audit.json`.

- CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51096032005
- Runtime job: unknown (not found)
- Evidence job: unknown
- Unit job: unknown (not found)
- Commit: 8e5f933714b9a71507946fddf9f07bc74e8326eb

## Runtime families

| runtime | verification | PASS | PARTIAL | BLOCKED | tested games |
| --- | --- | --- | --- | --- | --- |
| Browser-native HTML5 (DOM, Canvas, WebGL) (`html5-native`) | VERIFIED | 6 | 2 | 0 | a-dark-room: PASS, chrome-dino: PARTIAL, hexgl: PARTIAL, astray: NOT_PLAYABLE, catch-the-cat: PASS, floppy-bird: PASS, battle-city: PASS, river-raid: PASS, pac-man: PASS, skifree-js: NOT_PLAYABLE |
| WASM-4 (WebAssembly fantasy console) (`wasm4`) | NOT_PLAYABLE | 0 | 0 | 0 | 2048: NOT_PLAYABLE, sapper-wasm4: NOT_PLAYABLE, formula-1-wasm4: NOT_PLAYABLE |
| MelonJS (HTML5 game engine) (`melonjs`) | PARTIAL | 0 | 1 | 0 | clumsy-bird: PARTIAL |
| Blockly Games (visual-programming runtime) (`blockly-games`) | VERIFIED | 2 | 0 | 0 | blockly-games-maze: PASS, blockly-games-bird: PASS |

## Games

| game | runtime | tested | status | desktop | mobile | evidence files | reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2048 (`2048`) | wasm4 | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input was delivered but neither the rendered picture nor the game DOM changed |
| A Dark Room (`a-dark-room`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Chrome Dino (T-Rex Runner) (`chrome-dino`) | html5-native | tested | PARTIAL | PARTIAL | PARTIAL | 10 | desktop: real input changed the game, but: a second input showed no continued progression / mobile: real input changed the game, but: a second input showed no continued progression |
| Sapper (WASM-4) (`sapper-wasm4`) | wasm4 | tested | NOT_PLAYABLE | NOT_PLAYABLE | PARTIAL | 8 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input changed the game, but: a second input showed no continued progression |
| Formula 1 (WASM-4) (`formula-1-wasm4`) | wasm4 | tested | NOT_PLAYABLE | NOT_PLAYABLE | PARTIAL | 8 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input changed the game, but: a second input showed no continued progression |
| Clumsy Bird (`clumsy-bird`) | melonjs | tested | PARTIAL | PARTIAL | PARTIAL | 10 | desktop: real input changed the game, but: audio initialisation was expected but not observed in the game frame / mobile: real input changed the game, but: audio initialisation was expected but not observed in the game frame |
| Blockly Games: Maze (`blockly-games-maze`) | blockly-games | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Hextris (`hextris`) | html5-native | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: the hosted page refused to load in the frame (chrome-error://chromewebdata/) / mobile: the hosted page refused to load in the frame (chrome-error://chromewebdata/) |
| HexGL (`hexgl`) | html5-native | tested | PARTIAL | PASS | PARTIAL | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: real input changed the game, but: a second input showed no continued progression |
| Astray (`astray`) | html5-native | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input was delivered but neither the rendered picture nor the game DOM changed |
| Catch The Cat (`catch-the-cat`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Floppy Bird (`floppy-bird`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Battle City (`battle-city`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| River Raid (`river-raid`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| Pac-Man (`pac-man`) | html5-native | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |
| SkiFree (`skifree-js`) | html5-native | tested | NOT_PLAYABLE | NOT_PLAYABLE | NOT_PLAYABLE | 6 | desktop: real input was delivered but neither the rendered picture nor the game DOM changed / mobile: real input was delivered but neither the rendered picture nor the game DOM changed |
| Blockly Games: Bird (`blockly-games-bird`) | blockly-games | tested | PASS | PASS | PASS | 10 | desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit / mobile: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit |

## Phase 7 regression

The Phase 7 regression did not fully pass in this run; see `docs/phase8/regression/regression-summary.json` for each console's job conclusion.

| console | job | conclusion | link |
| --- | --- | --- | --- |
| genesis | not run | not run |  |
| amiga | not run | not run |  |
| sega32x | not run | not run |  |
| msx | not run | not run |  |
| pcengine | not run | not run |  |
| switch | not run | not run |  |
| steam | not run | not run |  |
| gbc | not run | not run |  |
| megadrive | not run | not run |  |
| c64 | not run | not run |  |

Phase 7 runtime audit: exit code 0, job conclusion not run.

## Blockers and limitations

- 2048 (`2048`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- Chrome Dino (T-Rex Runner) (`chrome-dino`): PARTIAL — desktop: real input changed the game, but: a second input showed no continued progression | mobile: real input changed the game, but: a second input showed no continued progression
- Sapper (WASM-4) (`sapper-wasm4`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input changed the game, but: a second input showed no continued progression
- Formula 1 (WASM-4) (`formula-1-wasm4`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input changed the game, but: a second input showed no continued progression
- Clumsy Bird (`clumsy-bird`): PARTIAL — desktop: real input changed the game, but: audio initialisation was expected but not observed in the game frame | mobile: real input changed the game, but: audio initialisation was expected but not observed in the game frame
- Hextris (`hextris`): NOT_PLAYABLE — desktop: the hosted page refused to load in the frame (chrome-error://chromewebdata/) | mobile: the hosted page refused to load in the frame (chrome-error://chromewebdata/)
- HexGL (`hexgl`): PARTIAL — desktop: measured on this viewport: rendered picture, input effect, continued progression, audio/save as expected, clean exit | mobile: real input changed the game, but: a second input showed no continued progression
- Astray (`astray`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
- SkiFree (`skifree-js`): NOT_PLAYABLE — desktop: real input was delivered but neither the rendered picture nor the game DOM changed | mobile: real input was delivered but neither the rendered picture nor the game DOM changed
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

