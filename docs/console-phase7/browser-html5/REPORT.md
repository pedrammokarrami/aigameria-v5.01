# Browser (HTML5) Native — Phase 7 real console validation

Generated: 2026-12-21T09:27:12.941Z · Commit: `2c641cd52df543e59806cb909587a267376d3914` · Run: 50768794062 · Console status: **PASS**

Scope: this report is written from the real browser run of this branch. The Phase 6 screenshots, reports and stored references were preserved; no visual redesign was made in this pass.

## Phase 7 acceptance

| Criterion | Status | Measured evidence |
| --- | --- | --- |
| phase6_regression_desktop | NOT_APPLICABLE | This archive-only card has no Phase 6 regression suite |
| phase6_regression_mobile | NOT_APPLICABLE | This archive-only card has no Phase 6 regression suite |
| phase6_quality_preserved | NOT_APPLICABLE | Archive-only card: no Phase 6 visual score or regression suite exists for it. |
| console_home_mounted | PASS | Console TV opened the console home at desktop and mobile sizes. |
| honest_state_and_metadata | PASS | Rendered home checks — expected system text: desktop=PASS, mobile=PASS; archive count equals the console's games: desktop=PASS, mobile=PASS; real archive metadata: desktop=PASS, mobile=PASS. |
| store_library | NOT_APPLICABLE | Archive-only console card has no environment store of its own. |
| search | NOT_APPLICABLE | Archive-only console card has no per-console search. |
| audio | PASS | Sound manager loaded, unlocked on a real gesture and recorded real cue activity (manager desktop=PASS, mobile=PASS; cues desktop=PASS, mobile=PASS). Audible speaker output is not observable in headless Chromium. |
| back_and_exit | PASS | Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=PASS; game exit checks are in game_execution). |
| game_execution | PASS | 1 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games. |
| pause_resume | PASS | The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game. |
| asset_vault | PASS | No external game asset is required by the claimed playable builds; no unverified build is labeled playable. |
| unverified_not_labeled_playable | PASS | Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status. |
| gamepad_controller | PASS | desktop: Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB. mobile: Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB. Gamepad input was injected as a synthetic standard pad through navigator.getGamepads; the CI runner has no physical pad, while pointer and keyboard input were exercised directly. |
| no_page_errors | PASS | Page-origin console/page errors recorded: desktop=0, mobile=0. Console messages logged by an embedded external game page are listed separately under known limitations. |

## Phase 6 baseline carried forward

- No Phase 6 score file exists for this console (archive-only card).

## Claimed playable games — real execution

| Game | Runtime | Desktop | Mobile | Pause/resume | Assets | Launch URL |
| --- | --- | --- | --- | --- | --- | --- |
| chrome-dino | native | PASS | PASS | held / held | none required | https://chromedino.com/ |

## Real runtime checks

### desktop (1280×800)

- Status: **PASS**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":true}`
- Archive and console game counts: {"platforms":38,"games":48,"webPorts":52,"consoleGames":8,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":24475,"nonDarkShare":0.9999,"meanLuma":245.2,"colorBuckets":226},"inputChangedShare":0.0018,"pauseChangedShare":0.0026}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-pause.png`
### mobile (390×844)

- Status: **PASS**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":true}`
- Archive and console game counts: {"platforms":38,"games":48,"webPorts":52,"consoleGames":8,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":23107,"nonDarkShare":0.9997,"meanLuma":241.4,"colorBuckets":316},"inputChangedShare":0.0056,"pauseChangedShare":0.0063}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-after-pause.png`

## Known limitations and remaining blockers

- Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB.
- This archive-only console has no environment module of its own; its store and per-console search are not present, so those checks are not applicable.
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- An embedded external game page logged 1 console message(s), recorded apart from this console's own page errors: console: Permissions policy violation: unload is not allowed in this document. (https://chromedino.com/js/jquery.min.js)

## CI

- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50768794062/job/156669530907) — job id **156669530907** · in_progress / pending · commit `2c641cd52df543e59806cb909587a267376d3914`

## Evidence files

- `docs/console-phase7/browser-html5/REPORT.md`
- `docs/console-phase7/browser-html5/scores.json`
- `docs/console-phase7/browser-html5/runtime-audit.json`
- `docs/console-phase7/browser-html5/runtime-audit-desktop.json`
- `docs/console-phase7/browser-html5/runtime-audit-mobile.json`
- `docs/console-phase7/browser-html5/test-results/desktop.json`
- `docs/console-phase7/browser-html5/test-results/mobile.json`
- `docs/console-phase7/browser-html5/screenshots/`

