# Steam Desktop — Phase 7 real console validation

Generated: 2026-12-21T08:52:59.643Z · Commit: `f928e543c9e46d1627c6ba9a3eddbce2ff1e2897` · Run: 50762447949 · Console status: **FAIL**

Scope: this report is written from the real browser run of this branch. The Phase 6 screenshots, reports and stored references were preserved; no visual redesign was made in this pass.

## Phase 7 acceptance

| Criterion | Status | Measured evidence |
| --- | --- | --- |
| phase6_regression_desktop | PASS | Phase 6 regression test passed |
| phase6_regression_mobile | PASS | Phase 6 regression test passed |
| phase6_quality_preserved | PASS | Phase 6 evidence and its screenshots are preserved; both regression viewports pass. |
| console_home_mounted | PASS | Console TV opened the console home at desktop and mobile sizes. |
| honest_state_and_metadata | PASS | Expected system text, its real archive count and its own game titles matched in the rendered home. |
| store_library | PASS | The console Store opened with its own content and closed again. |
| search | PASS | The shared search overlay opened, accepted input and closed. |
| audio | PASS | The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues. |
| back_and_exit | FAIL | Back returned to the wall and Esc returned from each launched game to the console home. |
| game_execution | PASS | No game is claimed playable in AIGAMERIA on this console; the archive games on it are honestly shown as Not Playable. |
| pause_resume | PASS | No claimed playable game on this console; pause/resume is not applicable. |
| asset_vault | PASS | No external game asset is required by the claimed playable builds; no unverified build is labeled playable. |
| unverified_not_labeled_playable | PASS | Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status. |
| gamepad_controller | PARTIAL | Synthetic gamepad check: locator.waitFor: Timeout 6000ms exceeded.
Call log:
  - waiting for locator('.store-shell').first() to be visible
    16 × locator resolved to hidden <div hidden="" class="store-shell"></div>
 |
| no_page_errors | PASS | No console or page error was recorded in the desktop and mobile audits. |

## Phase 6 baseline carried forward

- Phase 6 AAA visual quality: **9.67/10**
- Phase 6 Authenticity: **10/10**
- Phase 6 Functional Fidelity: **10/10**
- Phase 6 closest console similarity: **0.6247**
- Phase 6 evidence: `docs/console-aaa-transformation/steam/scores.json`

## Claimed playable games — real execution

No game is claimed playable in AIGAMERIA for this console. The archive games on it are shown as Not Playable, with the reason the archive or the inner-runtime probe recorded.

## Real runtime checks

### desktop (1280×800)

- Status: **FAIL**
- Archive and console game counts: {"platforms":38,"games":48,"webPorts":52,"consoleGames":24,"archiveError":"","storeError":""}
### mobile (390×844)

- Status: **FAIL**
- Archive and console game counts: {"platforms":38,"games":48,"webPorts":52,"consoleGames":24,"archiveError":"","storeError":""}

## Known limitations and remaining blockers

- back_and_exit: Back returned to the wall and Esc returned from each launched game to the console home.
- gamepad_controller: Synthetic gamepad check: locator.waitFor: Timeout 6000ms exceeded.
Call log:
  - waiting for locator('.store-shell').first() to be visible
    16 × locator resolved to hidden <div hidden="" class="store-shell"></div>

- Synthetic gamepad check: locator.waitFor: Timeout 6000ms exceeded.
Call log:
  - waiting for locator('.store-shell').first() to be visible
    16 × locator resolved to hidden <div hidden="" class="store-shell"></div>

- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.

## CI

- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50762447949/job/156645809187) — job id **156645809187** · completed / success · commit `f928e543c9e46d1627c6ba9a3eddbce2ff1e2897`
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50762447949/job/156650344135) — job id **156650344135** · in_progress / pending · commit `f928e543c9e46d1627c6ba9a3eddbce2ff1e2897`

## Evidence files

- `docs/console-phase7/steam/REPORT.md`
- `docs/console-phase7/steam/scores.json`
- `docs/console-phase7/steam/runtime-audit.json`
- `docs/console-phase7/steam/test-results/desktop.json`
- `docs/console-phase7/steam/test-results/mobile.json`
- `docs/console-phase7/steam/screenshots/`

