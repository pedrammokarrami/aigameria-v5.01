# Phase 8 final report — universal real game playability

**Overall: PARTIAL**

Measured in real Chromium (Chromium 161.0.8219.4) on 2026-12-21T10:56:47.240Z, v22.24.0 on linux x64. The audit file is `docs/phase8/real-game-validation/audit.json`.

- CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106
- Runtime job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156721043408 (success)
- Evidence job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156723876003
- Unit job: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720712928 (success)
- Commit: b1241d4b166aaf4b6c591141279e08915815494d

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
| A Dark Room (`a-dark-room`) | html5-native | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
| Chrome Dino (T-Rex Runner) (`chrome-dino`) | html5-native | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
| Sapper (WASM-4) (`sapper-wasm4`) | wasm4 | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
| Formula 1 (WASM-4) (`formula-1-wasm4`) | wasm4 | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
| Clumsy Bird (`clumsy-bird`) | melonjs | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
| Blockly Games: Maze (`blockly-games-maze`) | blockly-games | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
| Hextris (`hextris`) | html5-native | tested | BLOCKED | BLOCKED | BLOCKED | 2 | desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 / mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 |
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
| genesis | 156720712929 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720712929 |
| amiga | 156720744051 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720744051 |
| sega32x | 156720712966 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720712966 |
| msx | 156720713239 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720713239 |
| pcengine | 156720713123 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720713123 |
| switch | 156720713311 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720713311 |
| steam | 156720713197 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720713197 |
| gbc | 156720712940 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720712940 |
| megadrive | 156720713232 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720713232 |
| c64 | 156720713167 | success | https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50784991106/job/156720713167 |

Phase 7 runtime audit: exit code 0, job conclusion success.

## Blockers and limitations

- 2048 (`2048`): NOT_PLAYABLE — Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe.
- A Dark Room (`a-dark-room`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- Chrome Dino (T-Rex Runner) (`chrome-dino`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- Sapper (WASM-4) (`sapper-wasm4`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- Formula 1 (WASM-4) (`formula-1-wasm4`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- Clumsy Bird (`clumsy-bird`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- Blockly Games: Maze (`blockly-games-maze`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

- Hextris (`hextris`): BLOCKED — desktop: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible
 | mobile: the Phase 8 probe could not complete: locator.waitFor: Timeout 15000ms exceeded.
Call log:
  - waiting for locator('#universalRuntime iframe.rt-frame').first() to be visible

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

