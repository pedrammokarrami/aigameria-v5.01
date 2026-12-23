# AIGAMERIA — Universal Game Archive & Runtime: strategic runtime-selection update

Date: 2026-12-23
Repository: `pedrammokarrami/aigameria-v5.01` (local folder `Aigameria-Runtime-Expansion-Work`)
Branch: `strategy/runtime-selection-catalog` (isolated feature branch, not merged or deployed)
Start commit: `c1a50014ba4e07a0009f402f0e61ba945412b10f`
Backup branch: `backup/strategy-before-c1a5001` at the same start commit
Implementation commit: `fb7039d9c23e044e21b857eff1d8fd454c8f85ad`
Status of this change: source, tests and CI wiring applied; unit/parse checks passed; heavy browser jobs were still running when this report was written. No merge, deploy or production change was made.

## 1. What this change does

The platform now has one shared runtime-selection layer instead of deciding playability separately inside the player and each screen:

- `apps/web/game-library/runtime-selection.js` selects a runtime family from the game's own archive metadata (`verification_status`, `launchUrl`, technology, engine, asset requirements), checks the existing Phase 8 runtime registry for integration, and returns machine-readable diagnostics.
- A game is embeddable only when all of these are true: the archive status is `PLAYABLE` or `PARTIALLY_PLAYABLE`; a launch URL exists; the selected runtime family exists in the registry, is marked `integrated`, requires an iframe, declares `browser-html5`, and bundles no required assets; the game itself declares no required game files. `PARTIALLY_PLAYABLE` keeps the existing "with limitations" wording.
- Unavailable games keep their visible Play button but it is `disabled`, with `aria-disabled="true"`, and click, Enter/Space and gamepad A/Start are all guarded. This applies to the shared console kit, all five central console stores (PlayStation, Xbox, Nintendo, Steam and the Sega/Atari/legacy catalogue), Console TV's details card and the ten console-specific OS modules (PS1, PS2, PS3, PS4, PS5, PSP, Vita, Xbox 360, Dreamcast and Wii).
- `game-player/runtime.js` now requires both the real inner-runtime probe evidence and the shared selection verdict before it calls a game `native` and starts a frame. External-only and unprobed games stay not playable here with the reason shown.
- `play-status.js` exposes `playDisabledFor(game)` next to `playLabelFor(game)`, so every screen uses the same honesty rule.

The family detection now checks the declared family names (`WASM-4`, `MelonJS`, `Blockly Games`) before falling back to the generic emulator/HTML5 decision. This fixes games whose metadata names the family without the literal word `WebAssembly` being treated as browser-native HTML5 by accident.

No game code, ROM, BIOS, firmware or copyrighted asset was added. No game was rewritten to fit an engine.

## 2. Reused existing infrastructure (not recomputed)

| Existing component | How it is reused |
| --- | --- |
| AIGAMERIA Source Vault (`runtime/universal-gaming-v4` of `AIGAMERIA-HTML5-Game-Archive`, commit `cc37153cf5e789d0d87ad7285f63963a4806df43`) | Runtime metadata, licence and game-record reference. The Vault records 101 imported source repositories, 21 emulator cores, 12 game ports, 11 game engines, 14 modding projects and 15 AI tools (3.69 GB); 269 projects discovered, 77 catalog candidates not yet imported. Not duplicated here. |
| `SOURCE-VAULT-INDEX.md`, `ALL-EMULATORS.md`, `ALL-EMULATOR-CORES.md`, `ALL-GAME-PORTS.md`, `ALL-GAME-ENGINES.md`, `BUILD-COMPATIBILITY-MATRIX.md` | Kept as the discovery/index record; this change adds no competing discovery list. |
| `RUNTIME-LICENSE-AUDIT.md` | Licence status reference: 101 runtime entries — 38 APPROVED, 45 APPROVED_WITH_RESTRICTIONS, 18 REVIEW_REQUIRED; no commercial ROM/BIOS/firmware bundled; licence metadata verified from upstream SPDX files. |
| `apps/web/runtime-bridge/runtimes.json` | The existing four integrated browser families: `html5-native`, `wasm4` (ISC), `melonjs` (MIT), `blockly-games` (Apache-2.0). All require an iframe, all declare no bundled required assets, physical gamepad hardware is NOT VERIFIED and `pause_resume_support` is false for the hosted cross-origin frames. |
| `apps/web/game-library/archive-source.js`, `store-adapter.js`, `catalog-source.js` | The Game Archive is the single game catalog. Console TV reads `GET /api/catalog/archive`, then its last-known-good snapshot, then the archive's static GitHub API. `fixturesEnabled()` is false in Console TV; the local `game-library/games.json` is only the standalone preview harness fixture and never fills a missing archive answer in Console TV. `runtime-bridge/games.json` is the Phase 8 manifest written by the reporting script, not a second UI catalog. |
| `game-library/inner-verified.js` and `game-library/inxanity/evidence.json` | Existing real-probe evidence. A game is still Playable only when its exact launch URL has `PLAYABLE`/`PARTIALLY_PLAYABLE` evidence; the archive's older probe alone is not enough. |
| `runtime-bridge/bridge.js` iframe runtime adapter | Existing launch adapter; no new adapter or emulator wrapper was written. |
| `console-themes/console-kit.js`, `console-store/*.js`, `console-os/**` | Existing console UI and central catalog-driven stores, extended with the shared Play disable rule rather than copied. |
| `scripts/phase8-report.mjs`, `tests/phase8/*`, `.github/workflows/phase8-universal-playability.yml`, `.github/workflows/ci.yml` | Existing verification and CI infrastructure, extended with runtime-selection tests and parse checks. |

New repositories or games discovered in this turn: none. The change builds on the Vault and existing Universal Runtime work rather than running another broad discovery pass.

## 3. Licence verification and legal status

- Public GitHub availability is not redistribution permission. The Vault audit keeps licence status separate from technical availability.
- Runtime licences already verified upstream: WASM-4 runtime ISC (`aduros/wasm4`); melonJS MIT (`melonjs/melonJS`); Blockly Games Apache-2.0 (`blockly-games/blockly-games`). HTML5-native games vary per game: for example A Dark Room is MPL-2.0; Chrome Dino's extracted source is BSD-3-Clause while Google's art and trademark are not relicensed.
- Clumsy Bird game code/assets are GPL-3.0 (`ellisonleao/clumsy-bird`); the runtime registry records that separately from the MIT engine.
- No ROM, BIOS, firmware or commercial game asset is bundled by this change.
- **Gostown remains legally blocked.** Its EULA requires written permission from the Gostown Paradise Team for copying/distribution and prohibits derivative works; a disclaimer is not permission. Existing public `assets5` hosting remains test evidence and a legal blocker. Gostown is not claimed distributable and no Gostown asset was added to this repository.
- This change does not treat `LICENSE_VERIFIED` as automatic from `SOURCE_AVAILABLE` or `RUNTIME_SUPPORTED`.

## 4. Mission 08 re-evaluation under this strategy

| Mission 08 item | Status under this update | Evidence / remaining condition |
| --- | --- | --- |
| Do not run individual FPS tests / per-archive performance tests | Applied | Only shared runtime-selection and platform-level checks were added; no per-game benchmark harness was created. |
| Shared runtime infrastructure tests | Implemented | `tests/phase8/runtime-selection.test.mjs` (9 Node tests) covers family selection, embeddable rules, EXTERNAL_ONLY, external files, missing runtime integration, diagnostics and honest Play labelling. |
| Representative platform-level UI/launch contract | Implemented in source | Console TV, shared console kit, five central stores and ten OS modules guard and disable Play for unavailable games. |
| Preserve mobile/audio/offline/runtime requirements | Preserved | No mobile, audio, save or offline requirement was deleted to obtain a green result. The registry still records pause/resume as unsupported for cross-origin hosted builds, save state as the game's own storage, and physical gamepad as NOT VERIFIED. |
| 30 FPS is not a universal requirement | Applied | No universal 30 FPS gate was introduced. |
| Gostown licence restriction stays | **BLOCKED** | Written permission from the Gostown Paradise Team (or a legally compatible replacement) is still required; not claimed as resolved by this change. |
| Physical iPhone Safari | UNVERIFIED | Not run by this change; not claimed passed. |
| Physical Android Chrome | UNVERIFIED | Not run by this change; not claimed passed. |
| Physical offline | UNVERIFIED | Not run by this change; not claimed passed. |
| Mission 08 overall | **BLOCKED** | Still blocked by Gostown permission and the remaining physical-device/offline verification; green unit/parse CI does not mean every archived game is verified playable. |

## 5. Platform-level tests and CI

Implementation CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51353718960
Phase 8 CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51353719124

Observed results at the time of writing (15 passed, 2 browser jobs still running):

- PASS — `Phase 8 unit and manifest checks` (job 158655682272): registry/manifest unit checks and the new runtime-selection unit tests (24 s).
- PASS — `the console and games catalog` (job 158655681508): module parse checks, including `runtime-selection.js` and `play-status.js` (13 s).
- PASS — `the console sounds` (job 158655681621): includes `console-kit.js`, `console-store.js` and the module script extracted from `console-tv.html` (12 s).
- PASS — `the Game Sub page` (job 158655681073).
- PASS — `the coach's tests` (job 158655681665).
- PASS — all ten Phase 7 per-console regressions: genesis, amiga, sega32x, msx, pcengine, switch, steam, gbc, megadrive and c64 (53 s to 1 m 33 s each).
- Still running / not yet concluded at the time of writing: `Phase 8 real game validation` (job 158656064818) and `Phase 7 runtime audit regression` (job 158655681632). The Phase 8 evidence and acceptance jobs run after those.

CI links are also available from the run pages above; this report does not claim the two running browser jobs passed before they conclude. A passing unit/parse run is not a claim that every archived game is playable.

## 6. Duplication review

- The runtime family decision now lives only in `runtime-selection.js`; `gameRuntime` consumes its result instead of carrying a second runtime chooser.
- The game catalog is still read from one source (the Game Archive) through `archive-source.js` / `store-adapter.js` / `catalog-source.js`. `game-library/games.json` remains a labelled development fixture for the standalone preview harness; `runtime-bridge/games.json` remains the Phase 8 manifest/report output.
- The Play label and disabled state are defined once in `play-status.js` and reused by all screens; stores and OS modules no longer start a launch on their own when the shared verdict says the game is unavailable.
- `classifyPort` in `game-player/runtime.js` remains as the human-readable status label helper (browser-native / emulator / external / needs assets); it is not a second runtime-selection decision.

## 7. Honest remaining limits

- A green unit/parse run is not proof that every archived game is playable on every device.
- The Phase 8 set still contains untested candidates and `PARTIALLY_PLAYABLE` results; statuses remain `DISCOVERED`, `SOURCE_AVAILABLE`, `LICENSE_VERIFIED`, `BUILD_VERIFIED`, `RUNTIME_SUPPORTED`, `PLAYABLE`, `PARTIALLY_PLAYABLE` or `UNVERIFIED` only as their own evidence supports.
- Hosted third-party frames are cross-origin: pause/resume and save-state APIs are not exposed; physical gamepad hardware remains NOT VERIFIED; audible output is not observable in headless Chromium.
- No new runtime core, emulator, game port or game asset was written; the existing runtime families and Source Vault entries remain the foundation.
