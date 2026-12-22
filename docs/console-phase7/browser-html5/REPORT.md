# Browser (HTML5) Native — Phase 7 real console validation

Generated: 2026-12-22T19:23:08.442Z · Commit: `079414319caa3b4c68796250ae76c89134a78c28` · Run: 51132090999 · Console status: **FAIL**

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
| back_and_exit | FAIL | Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=PASS; game exit checks are in game_execution). |
| game_execution | FAIL | 44 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games. |
| pause_resume | PARTIAL | The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game. |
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
| pokemon-redstone | native | PASS | PASS | held / held | none required | https://pokemon-redstone.pages.dev/ |
| redcoats | native | PASS | PASS | held / held | none required | https://redcoats.io/app/ |
| salty-seas | native | PASS | PASS | held / held | none required | https://saltyseas.io/app/ |
| sandstorm | native | PARTIAL | FAIL | supported, frame moved / held | none required | https://sandstorm.ink/play.html |
| guitar-hero-3 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://gh3.thediaryofchris.net/index.html |
| cuphead-wally-warbles | native | PASS | PASS | held / held | none required | https://turbowarp.org/178944041/embed |
| city-chase | native | PASS | PASS | held / held | none required | https://playgama.com/export/game/city-chase-escape-police?clid=p_a1e62e06-8452-4b40-8f90-5af6adddadc6 |
| tweetcraft | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://tweetcraft.jai.vin/ |
| skate-3 | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://skate.aaddpp.lol/ |
| surfd | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://surfd.net/ |
| plague-inc | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/plauge/index.html |
| granny-3 | native | PASS | PASS | held / held | none required | https://wasm.rip/files/granny/granny3.html |
| hill-climb-racing | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/hcr/index.html |
| airtime | native | FAIL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://playairtime.com/ |
| angry-birds-2 | native | FAIL | PASS | supported, frame moved / held | none required | https://naotomori1.github.io/AngryBirds2Port/ |
| meat-boy | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/meat-boy |
| super-mario-kart | native | FAIL | FAIL | held / supported, frame moved | none required | https://burnedpopcorn.github.io/SM-Kart-ZX-Web-Port/index.html |
| conkers-bad-fur-day-multiplayer | native | PASS | PASS | held / held | none required | https://conker.wtf/ |
| sandspiel | native | PASS | PASS | held / held | none required | https://sandspiel.club/ |
| tekken-6 | native | FAIL | FAIL | held / held | none required | https://tekken6.gamingretro.online/ |
| wwe-2k14 | native | FAIL | FAIL | held / held | none required | https://wwe2k14.gamingretro.online/ |
| f1-2012 | native | FAIL | FAIL | held / held | none required | https://f12012.gamingretro.online/ |
| forza-horizon-2 | native | FAIL | FAIL | held / held | none required | https://forzahorizon2.gamingretro.online/ |
| virtua-cop-2 | native | FAIL | FAIL | held / held | none required | https://vcop2.lol/ |
| sensible-world-of-soccer | native | FAIL | FAIL | supported, frame moved / held | none required | https://openswos.net/game/ |
| dr-driving | native | PARTIAL | FAIL | supported, frame moved / supported, frame moved | none required | https://krishnassh.github.io/DrDriving-PC/ |
| pinball-dreams | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://bjornharrtell.github.io/pinballdreams/ |
| road-rash | native | PASS | PASS | held / held | none required | https://roadrash.fun/ |
| paw-society | native | FAIL | FAIL | supported, frame moved / held | none required | https://game.pawsociety.app/ |
| midnight-club-los-angeles | native | FAIL | FAIL | held / held | none required | https://midnightclub.gamingretro.online/ |
| fifa-15 | native | FAIL | PASS | held / held | none required | https://fifa15.gamingretro.online/ |
| fifa-street-2012 | native | FAIL | PASS | held / held | none required | https://fifastreet2012.gamingretro.online/ |
| 2014-fifa-world-cup-brazil | native | FAIL | FAIL | held / held | none required | https://fifa14wc.gamingretro.online/ |
| tsukihime-remake | native | PASS | PASS | held / held | none required | https://arcueid.date/ |
| super-smash-bros-melee-online | native | FAIL | FAIL | held / held | none required | https://ps2.playtab.fun/R_MELEE/ |
| spider-man-3-xbox | native | FAIL | FAIL | held / held | none required | https://ps2.playtab.fun/R_SM3/ |
| crash-team-racing | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://ghostgames.app/ghostgames/g/crash-team-racing/ |
| gta-san-andreas-multiplayer | native | FAIL | PASS | unsupported / held | none required | https://play.samp.directory/ |
| cluster-rush | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/cluster-rush |
| nazi-zombies-portable | native | FAIL | FAIL | held / held | none required | https://nzp.gay/ |
| zelda-links-arena | native | PASS | PARTIAL | held / supported, frame moved | none required | https://linksarena.pages.dev/ |
| minecraft-classic | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://classic.minecraft.net/ |
| f1-championship-edition | native | FAIL | FAIL | held / held | none required | https://f1champs.cc/ |

## Real runtime checks

### desktop (1280×800)

- Status: **PARTIAL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":true}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":68,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":24376,"nonDarkShare":0.9999,"meanLuma":245.2,"colorBuckets":227},"inputChangedShare":0.0019,"pauseChangedShare":0.0023}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-pause.png`
- Game pokemon-redstone: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":83403,"nonDarkShare":0.8338,"meanLuma":26.5,"colorBuckets":401},"inputChangedShare":0.0102,"pauseChangedShare":0.0053}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/desktop/browser-html5-after-pause.png`
- Game redcoats: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":353450,"nonDarkShare":0.9999,"meanLuma":32.6,"colorBuckets":160},"inputChangedShare":0.0258,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/redcoats/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/redcoats/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/redcoats/desktop/browser-html5-after-pause.png`
- Game salty-seas: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":353916,"nonDarkShare":0.9999,"meanLuma":32.4,"colorBuckets":154},"inputChangedShare":0.0327,"pauseChangedShare":0.0036}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/salty-seas/desktop/browser-html5-after-pause.png`
- Game sandstorm: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":436205,"nonDarkShare":0.8024,"meanLuma":37.4,"colorBuckets":159},"inputChangedShare":0.7716,"pauseChangedShare":0.0864}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/sandstorm/desktop/browser-html5-after-pause.png`
- Game guitar-hero-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":297988,"nonDarkShare":0.7158,"meanLuma":54.2,"colorBuckets":214},"inputChangedShare":0.0064,"pauseChangedShare":0.0936}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/desktop/browser-html5-after-pause.png`
- Game cuphead-wally-warbles: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":13702,"nonDarkShare":0.9999,"meanLuma":115.2,"colorBuckets":69},"inputChangedShare":0.9999,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/desktop/browser-html5-after-pause.png`
- Game city-chase: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":616708,"nonDarkShare":0.6872,"meanLuma":45.9,"colorBuckets":1605},"inputChangedShare":0.8974,"pauseChangedShare":0.0083}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/city-chase/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/city-chase/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/city-chase/desktop/browser-html5-after-pause.png`
- Game tweetcraft: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":603978,"nonDarkShare":0.9998,"meanLuma":119.5,"colorBuckets":424},"inputChangedShare":0.9654,"pauseChangedShare":0.1366}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/tweetcraft/desktop/browser-html5-after-pause.png`
- Game skate-3: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":16866,"nonDarkShare":0.0219,"meanLuma":3.4,"colorBuckets":169},"inputChangedShare":0.0067,"pauseChangedShare":0.0832}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/skate-3/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/skate-3/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/skate-3/desktop/browser-html5-after-pause.png`
- Game surfd: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":758758,"nonDarkShare":0.9959,"meanLuma":77.4,"colorBuckets":125},"inputChangedShare":0.3617,"pauseChangedShare":0.4602}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/surfd/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/surfd/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/surfd/desktop/browser-html5-after-pause.png`
- Game plague-inc: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":6673,"nonDarkShare":0.0123,"meanLuma":11.9,"colorBuckets":58},"inputChangedShare":0.0034,"pauseChangedShare":0.9999}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-plague-inc-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/plague-inc/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-plague-inc-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/plague-inc/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-plague-inc-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/plague-inc/desktop/browser-html5-after-pause.png`
- Game granny-3: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4272,"nonDarkShare":0.9999,"meanLuma":31.9,"colorBuckets":5},"inputChangedShare":0.0046,"pauseChangedShare":0.0046}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-granny-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/granny-3/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-granny-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/granny-3/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-granny-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/granny-3/desktop/browser-html5-after-pause.png`
- Game hill-climb-racing: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":10277,"nonDarkShare":0.0091,"meanLuma":1.5,"colorBuckets":98},"inputChangedShare":0.0239,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/desktop/browser-html5-after-pause.png`
- Game airtime: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":347809,"nonDarkShare":0.1548,"meanLuma":12.5,"colorBuckets":346},"inputChangedShare":0.0638,"pauseChangedShare":0.806}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/airtime/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/airtime/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/airtime/desktop/browser-html5-after-pause.png`
- Game angry-birds-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":18056,"nonDarkShare":0.0086,"meanLuma":17.7,"colorBuckets":92},"inputChangedShare":0.0009,"pauseChangedShare":0.8141}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-angry-birds-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/angry-birds-2/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-angry-birds-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/angry-birds-2/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-angry-birds-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/angry-birds-2/desktop/browser-html5-after-pause.png`
- Game meat-boy: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":149523,"nonDarkShare":0.344,"meanLuma":29.6,"colorBuckets":263},"inputChangedShare":0.3883,"pauseChangedShare":0.3883}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-meat-boy-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/meat-boy/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-meat-boy-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/meat-boy/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-meat-boy-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/meat-boy/desktop/browser-html5-after-pause.png`
- Game super-mario-kart: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4126,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0.0387,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-mario-kart-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/super-mario-kart/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-mario-kart-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/super-mario-kart/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-mario-kart-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/super-mario-kart/desktop/browser-html5-after-pause.png`
- Game conkers-bad-fur-day-multiplayer: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":589386,"nonDarkShare":0.7798,"meanLuma":57.7,"colorBuckets":536},"inputChangedShare":0.8133,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/desktop/browser-html5-after-pause.png`
- Game sandspiel: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":138881,"nonDarkShare":0.9968,"meanLuma":231.5,"colorBuckets":278},"inputChangedShare":0.0251,"pauseChangedShare":0.0027}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/sandspiel/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/sandspiel/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/sandspiel/desktop/browser-html5-after-pause.png`
- Game tekken-6: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":265311,"nonDarkShare":0.3871,"meanLuma":22.1,"colorBuckets":255},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/tekken-6/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/tekken-6/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/tekken-6/desktop/browser-html5-after-pause.png`
- Game wwe-2k14: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":275039,"nonDarkShare":0.3912,"meanLuma":22.6,"colorBuckets":316},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-wwe-2k14-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/wwe-2k14/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-wwe-2k14-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/wwe-2k14/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-wwe-2k14-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/wwe-2k14/desktop/browser-html5-after-pause.png`
- Game f1-2012: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":263743,"nonDarkShare":0.3867,"meanLuma":21.9,"colorBuckets":257},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-2012-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/f1-2012/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-2012-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/f1-2012/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-2012-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/f1-2012/desktop/browser-html5-after-pause.png`
- Game forza-horizon-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":267791,"nonDarkShare":0.3848,"meanLuma":22.4,"colorBuckets":244},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-forza-horizon-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/forza-horizon-2/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-forza-horizon-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/forza-horizon-2/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-forza-horizon-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/forza-horizon-2/desktop/browser-html5-after-pause.png`
- Game virtua-cop-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":592030,"nonDarkShare":0.7584,"meanLuma":35.5,"colorBuckets":842},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-virtua-cop-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/virtua-cop-2/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-virtua-cop-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/virtua-cop-2/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-virtua-cop-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/virtua-cop-2/desktop/browser-html5-after-pause.png`
- Game sensible-world-of-soccer: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":28156,"nonDarkShare":0.0224,"meanLuma":2.9,"colorBuckets":104},"inputChangedShare":0.0216,"pauseChangedShare":0.0365}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sensible-world-of-soccer-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/sensible-world-of-soccer/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sensible-world-of-soccer-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/sensible-world-of-soccer/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sensible-world-of-soccer-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/sensible-world-of-soccer/desktop/browser-html5-after-pause.png`
- Game dr-driving: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":60942,"nonDarkShare":0.9988,"meanLuma":245.4,"colorBuckets":246},"inputChangedShare":0.9977,"pauseChangedShare":0.7526}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dr-driving/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dr-driving/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dr-driving/desktop/browser-html5-after-pause.png`
- Game pinball-dreams: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":70298,"nonDarkShare":0.3129,"meanLuma":23.2,"colorBuckets":146},"inputChangedShare":0.3134,"pauseChangedShare":0.4632}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pinball-dreams-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/pinball-dreams/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pinball-dreams-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/pinball-dreams/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pinball-dreams-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/pinball-dreams/desktop/browser-html5-after-pause.png`
- Game road-rash: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":832003,"nonDarkShare":0.5844,"meanLuma":31.2,"colorBuckets":955},"inputChangedShare":0.0017,"pauseChangedShare":0.0017}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-road-rash-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/road-rash/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-road-rash-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/road-rash/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-road-rash-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/road-rash/desktop/browser-html5-after-pause.png`
- Game paw-society: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":89394,"nonDarkShare":0.9955,"meanLuma":224.4,"colorBuckets":226},"inputChangedShare":0.004,"pauseChangedShare":0.0164}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/paw-society/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/paw-society/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/paw-society/desktop/browser-html5-after-pause.png`
- Game midnight-club-los-angeles: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":289408,"nonDarkShare":0.3912,"meanLuma":24.1,"colorBuckets":392},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-midnight-club-los-angeles-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-los-angeles/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-midnight-club-los-angeles-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-los-angeles/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-midnight-club-los-angeles-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/midnight-club-los-angeles/desktop/browser-html5-after-pause.png`
- Game fifa-15: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":317311,"nonDarkShare":0.4058,"meanLuma":23.6,"colorBuckets":282},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-15-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fifa-15/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-15-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fifa-15/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-15-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fifa-15/desktop/browser-html5-after-pause.png`
- Game fifa-street-2012: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":306965,"nonDarkShare":0.3696,"meanLuma":23,"colorBuckets":259},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-street-2012-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fifa-street-2012/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-street-2012-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fifa-street-2012/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-street-2012-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fifa-street-2012/desktop/browser-html5-after-pause.png`
- Game 2014-fifa-world-cup-brazil: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":339158,"nonDarkShare":0.5825,"meanLuma":29.8,"colorBuckets":355},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-2014-fifa-world-cup-brazil-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/2014-fifa-world-cup-brazil/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-2014-fifa-world-cup-brazil-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/2014-fifa-world-cup-brazil/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-2014-fifa-world-cup-brazil-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/2014-fifa-world-cup-brazil/desktop/browser-html5-after-pause.png`
- Game tsukihime-remake: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":468292,"nonDarkShare":0.9155,"meanLuma":25.8,"colorBuckets":96},"inputChangedShare":0.9159,"pauseChangedShare":0.0011}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tsukihime-remake-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/tsukihime-remake/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tsukihime-remake-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/tsukihime-remake/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tsukihime-remake-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/tsukihime-remake/desktop/browser-html5-after-pause.png`
- Game super-smash-bros-melee-online: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":391716,"nonDarkShare":0.9974,"meanLuma":65.9,"colorBuckets":799},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-smash-bros-melee-online-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/super-smash-bros-melee-online/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-smash-bros-melee-online-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/super-smash-bros-melee-online/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-smash-bros-melee-online-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/super-smash-bros-melee-online/desktop/browser-html5-after-pause.png`
- Game spider-man-3-xbox: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":337647,"nonDarkShare":0.758,"meanLuma":35,"colorBuckets":502},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-spider-man-3-xbox-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/spider-man-3-xbox/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-spider-man-3-xbox-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/spider-man-3-xbox/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-spider-man-3-xbox-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/spider-man-3-xbox/desktop/browser-html5-after-pause.png`
- Game crash-team-racing: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":337336,"nonDarkShare":0.2737,"meanLuma":32,"colorBuckets":754},"inputChangedShare":0.0288,"pauseChangedShare":0.1455}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-crash-team-racing-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/crash-team-racing/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-crash-team-racing-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/crash-team-racing/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-crash-team-racing-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/crash-team-racing/desktop/browser-html5-after-pause.png`
- Game gta-san-andreas-multiplayer: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":202535,"nonDarkShare":0.8851,"meanLuma":46.6,"colorBuckets":322}}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-gta-san-andreas-multiplayer-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas-multiplayer/desktop/browser-html5-before-input.png`
- Game cluster-rush: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":133105,"nonDarkShare":0.4429,"meanLuma":37,"colorBuckets":248},"inputChangedShare":0.0264,"pauseChangedShare":0.2859}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cluster-rush-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cluster-rush/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cluster-rush-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cluster-rush/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cluster-rush-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cluster-rush/desktop/browser-html5-after-pause.png`
- Game nazi-zombies-portable: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":10667,"nonDarkShare":0.0093,"meanLuma":0.8,"colorBuckets":120},"inputChangedShare":0.002,"pauseChangedShare":0.0025}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-nazi-zombies-portable-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/nazi-zombies-portable/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-nazi-zombies-portable-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/nazi-zombies-portable/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-nazi-zombies-portable-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/nazi-zombies-portable/desktop/browser-html5-after-pause.png`
- Game zelda-links-arena: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":505523,"nonDarkShare":0.9978,"meanLuma":46,"colorBuckets":465},"inputChangedShare":0.2458,"pauseChangedShare":0.0044}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-zelda-links-arena-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/zelda-links-arena/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-zelda-links-arena-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/zelda-links-arena/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-zelda-links-arena-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/zelda-links-arena/desktop/browser-html5-after-pause.png`
- Game minecraft-classic: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":388025,"nonDarkShare":0.9965,"meanLuma":144.7,"colorBuckets":321},"inputChangedShare":0.058,"pauseChangedShare":0.6287}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-minecraft-classic-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/minecraft-classic/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-minecraft-classic-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/minecraft-classic/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-minecraft-classic-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/minecraft-classic/desktop/browser-html5-after-pause.png`
- Game f1-championship-edition: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":17819,"nonDarkShare":0.0108,"meanLuma":1.5,"colorBuckets":52},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-championship-edition-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/f1-championship-edition/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-championship-edition-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/f1-championship-edition/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-championship-edition-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/f1-championship-edition/desktop/browser-html5-after-pause.png`
### mobile (390×844)

- Status: **PARTIAL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":true}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":68,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":23321,"nonDarkShare":0.9997,"meanLuma":241.4,"colorBuckets":318},"inputChangedShare":0.0056,"pauseChangedShare":0.0068}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-after-pause.png`
- Game pokemon-redstone: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":67051,"nonDarkShare":0.8622,"meanLuma":28.6,"colorBuckets":492},"inputChangedShare":0.0066,"pauseChangedShare":0.0036}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/mobile/browser-html5-after-pause.png`
- Game redcoats: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":128623,"nonDarkShare":0.9997,"meanLuma":34.7,"colorBuckets":239},"inputChangedShare":0.057,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/redcoats/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/redcoats/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/redcoats/mobile/browser-html5-after-pause.png`
- Game salty-seas: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":130711,"nonDarkShare":0.9997,"meanLuma":34.2,"colorBuckets":241},"inputChangedShare":0.0024,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/salty-seas/mobile/browser-html5-after-pause.png`
- Game sandstorm: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":26916,"nonDarkShare":0.5048,"meanLuma":24.4,"colorBuckets":87},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/sandstorm/mobile/browser-html5-after-pause.png`
- Game guitar-hero-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":53377,"nonDarkShare":0.2255,"meanLuma":17,"colorBuckets":169},"inputChangedShare":0.0019,"pauseChangedShare":0.2884}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/mobile/browser-html5-after-pause.png`
- Game cuphead-wally-warbles: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":698,"bytes":11545,"nonDarkShare":0.9997,"meanLuma":117.4,"colorBuckets":79},"inputChangedShare":0.9852,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/mobile/browser-html5-after-pause.png`
- Game city-chase: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":273294,"nonDarkShare":0.9237,"meanLuma":64.9,"colorBuckets":1738},"inputChangedShare":0.9854,"pauseChangedShare":0.0064}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/city-chase/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/city-chase/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/city-chase/mobile/browser-html5-after-pause.png`
- Game tweetcraft: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":268503,"nonDarkShare":0.9996,"meanLuma":126.6,"colorBuckets":392},"inputChangedShare":0.4333,"pauseChangedShare":0.4309}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/tweetcraft/mobile/browser-html5-after-pause.png`
- Game skate-3: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":6168,"nonDarkShare":0.0148,"meanLuma":2.3,"colorBuckets":130},"inputChangedShare":0,"pauseChangedShare":0.0347}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/skate-3/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/skate-3/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/skate-3/mobile/browser-html5-after-pause.png`
- Game surfd: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":300376,"nonDarkShare":0.9752,"meanLuma":66.9,"colorBuckets":177},"inputChangedShare":0.4388,"pauseChangedShare":0.4874}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/surfd/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/surfd/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/surfd/mobile/browser-html5-after-pause.png`
- Game plague-inc: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":5164,"nonDarkShare":0.0134,"meanLuma":12,"colorBuckets":101},"inputChangedShare":0.9996,"pauseChangedShare":0.9997}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-plague-inc-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/plague-inc/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-plague-inc-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/plague-inc/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-plague-inc-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/plague-inc/mobile/browser-html5-after-pause.png`
- Game granny-3: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":2667,"nonDarkShare":0.9996,"meanLuma":31.9,"colorBuckets":5},"inputChangedShare":0.008,"pauseChangedShare":0.008}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-granny-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/granny-3/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-granny-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/granny-3/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-granny-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/granny-3/mobile/browser-html5-after-pause.png`
- Game hill-climb-racing: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":8510,"nonDarkShare":0.0249,"meanLuma":3.8,"colorBuckets":172},"inputChangedShare":0.0028,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/mobile/browser-html5-after-pause.png`
- Game airtime: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":164544,"nonDarkShare":0.3315,"meanLuma":21.4,"colorBuckets":353},"inputChangedShare":0.56,"pauseChangedShare":0.045}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/airtime/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/airtime/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/airtime/mobile/browser-html5-after-pause.png`
- Game angry-birds-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":52380,"nonDarkShare":0.5305,"meanLuma":35.6,"colorBuckets":161},"inputChangedShare":0.3538,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-angry-birds-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/angry-birds-2/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-angry-birds-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/angry-birds-2/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-angry-birds-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/angry-birds-2/mobile/browser-html5-after-pause.png`
- Game meat-boy: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":87378,"nonDarkShare":0.647,"meanLuma":46,"colorBuckets":370},"inputChangedShare":0.0061,"pauseChangedShare":0.3958}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-meat-boy-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/meat-boy/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-meat-boy-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/meat-boy/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-meat-boy-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/meat-boy/mobile/browser-html5-after-pause.png`
- Game super-mario-kart: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":2523,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0,"pauseChangedShare":0.012}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-mario-kart-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/super-mario-kart/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-mario-kart-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/super-mario-kart/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-mario-kart-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/super-mario-kart/mobile/browser-html5-after-pause.png`
- Game conkers-bad-fur-day-multiplayer: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":255225,"nonDarkShare":0.8548,"meanLuma":66.1,"colorBuckets":605},"inputChangedShare":0.9177,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/mobile/browser-html5-after-pause.png`
- Game sandspiel: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":86720,"nonDarkShare":0.9927,"meanLuma":227.4,"colorBuckets":433},"inputChangedShare":0.033,"pauseChangedShare":0.0082}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/sandspiel/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/sandspiel/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/sandspiel/mobile/browser-html5-after-pause.png`
- Game tekken-6: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":80642,"nonDarkShare":0.4444,"meanLuma":28.3,"colorBuckets":139},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/tekken-6/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/tekken-6/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/tekken-6/mobile/browser-html5-after-pause.png`
- Game wwe-2k14: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":88194,"nonDarkShare":0.4071,"meanLuma":28.8,"colorBuckets":243},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-wwe-2k14-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/wwe-2k14/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-wwe-2k14-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/wwe-2k14/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-wwe-2k14-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/wwe-2k14/mobile/browser-html5-after-pause.png`
- Game f1-2012: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":79673,"nonDarkShare":0.4432,"meanLuma":27.8,"colorBuckets":137},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-2012-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/f1-2012/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-2012-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/f1-2012/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-2012-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/f1-2012/mobile/browser-html5-after-pause.png`
- Game forza-horizon-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":80635,"nonDarkShare":0.416,"meanLuma":28.6,"colorBuckets":137},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-forza-horizon-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/forza-horizon-2/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-forza-horizon-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/forza-horizon-2/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-forza-horizon-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/forza-horizon-2/mobile/browser-html5-after-pause.png`
- Game virtua-cop-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":233574,"nonDarkShare":0.7363,"meanLuma":44.4,"colorBuckets":911},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-virtua-cop-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/virtua-cop-2/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-virtua-cop-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/virtua-cop-2/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-virtua-cop-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/virtua-cop-2/mobile/browser-html5-after-pause.png`
- Game sensible-world-of-soccer: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":6879,"nonDarkShare":0.0073,"meanLuma":0.9,"colorBuckets":15},"inputChangedShare":0.0099,"pauseChangedShare":0.0074}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sensible-world-of-soccer-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/sensible-world-of-soccer/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sensible-world-of-soccer-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/sensible-world-of-soccer/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sensible-world-of-soccer-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/sensible-world-of-soccer/mobile/browser-html5-after-pause.png`
- Game dr-driving: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":12155,"nonDarkShare":0.388,"meanLuma":95.8,"colorBuckets":143},"inputChangedShare":0.0003,"pauseChangedShare":0.3868}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dr-driving/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dr-driving/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dr-driving/mobile/browser-html5-after-pause.png`
- Game pinball-dreams: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":30895,"nonDarkShare":0.2412,"meanLuma":12.8,"colorBuckets":89},"inputChangedShare":0.2412,"pauseChangedShare":0.6077}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pinball-dreams-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/pinball-dreams/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pinball-dreams-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/pinball-dreams/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pinball-dreams-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/pinball-dreams/mobile/browser-html5-after-pause.png`
- Game road-rash: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":230769,"nonDarkShare":0.4188,"meanLuma":28,"colorBuckets":1023},"inputChangedShare":0.9318,"pauseChangedShare":0.0036}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-road-rash-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/road-rash/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-road-rash-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/road-rash/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-road-rash-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/road-rash/mobile/browser-html5-after-pause.png`
- Game paw-society: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":false} · measurements {"before":{"width":366,"height":713,"bytes":85200,"nonDarkShare":0.9951,"meanLuma":176.1,"colorBuckets":465},"inputChangedShare":0.0019,"pauseChangedShare":0.0063}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/paw-society/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/paw-society/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/paw-society/mobile/browser-html5-after-pause.png`
- Game midnight-club-los-angeles: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":100597,"nonDarkShare":0.405,"meanLuma":31.4,"colorBuckets":316},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-midnight-club-los-angeles-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-los-angeles/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-midnight-club-los-angeles-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-los-angeles/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-midnight-club-los-angeles-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/midnight-club-los-angeles/mobile/browser-html5-after-pause.png`
- Game fifa-15: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":135269,"nonDarkShare":0.4057,"meanLuma":33.5,"colorBuckets":194},"inputChangedShare":0.0023,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-15-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fifa-15/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-15-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fifa-15/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-15-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fifa-15/mobile/browser-html5-after-pause.png`
- Game fifa-street-2012: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":131516,"nonDarkShare":0.374,"meanLuma":32.7,"colorBuckets":163},"inputChangedShare":0.0023,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-street-2012-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fifa-street-2012/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-street-2012-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fifa-street-2012/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-fifa-street-2012-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fifa-street-2012/mobile/browser-html5-after-pause.png`
- Game 2014-fifa-world-cup-brazil: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":124923,"nonDarkShare":0.7188,"meanLuma":44.6,"colorBuckets":309},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-2014-fifa-world-cup-brazil-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/2014-fifa-world-cup-brazil/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-2014-fifa-world-cup-brazil-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/2014-fifa-world-cup-brazil/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-2014-fifa-world-cup-brazil-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/2014-fifa-world-cup-brazil/mobile/browser-html5-after-pause.png`
- Game tsukihime-remake: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":90918,"nonDarkShare":0.2855,"meanLuma":16.3,"colorBuckets":108},"inputChangedShare":0.0018,"pauseChangedShare":0.0001}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tsukihime-remake-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/tsukihime-remake/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tsukihime-remake-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/tsukihime-remake/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tsukihime-remake-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/tsukihime-remake/mobile/browser-html5-after-pause.png`
- Game super-smash-bros-melee-online: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":95451,"nonDarkShare":0.9997,"meanLuma":69.3,"colorBuckets":320},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-smash-bros-melee-online-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/super-smash-bros-melee-online/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-smash-bros-melee-online-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/super-smash-bros-melee-online/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-super-smash-bros-melee-online-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/super-smash-bros-melee-online/mobile/browser-html5-after-pause.png`
- Game spider-man-3-xbox: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":91833,"nonDarkShare":0.9523,"meanLuma":43.6,"colorBuckets":257},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-spider-man-3-xbox-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/spider-man-3-xbox/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-spider-man-3-xbox-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/spider-man-3-xbox/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-spider-man-3-xbox-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/spider-man-3-xbox/mobile/browser-html5-after-pause.png`
- Game crash-team-racing: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":165930,"nonDarkShare":0.4224,"meanLuma":40.7,"colorBuckets":818},"inputChangedShare":1,"pauseChangedShare":0.1443}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-crash-team-racing-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/crash-team-racing/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-crash-team-racing-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/crash-team-racing/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-crash-team-racing-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/crash-team-racing/mobile/browser-html5-after-pause.png`
- Game gta-san-andreas-multiplayer: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":63881,"nonDarkShare":0.7081,"meanLuma":34.1,"colorBuckets":432},"inputChangedShare":0.1209,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-gta-san-andreas-multiplayer-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas-multiplayer/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-gta-san-andreas-multiplayer-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas-multiplayer/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-gta-san-andreas-multiplayer-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas-multiplayer/mobile/browser-html5-after-pause.png`
- Game cluster-rush: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":94838,"nonDarkShare":0.6408,"meanLuma":52.2,"colorBuckets":308},"inputChangedShare":0.2118,"pauseChangedShare":0.3289}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cluster-rush-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cluster-rush/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cluster-rush-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cluster-rush/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cluster-rush-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cluster-rush/mobile/browser-html5-after-pause.png`
- Game nazi-zombies-portable: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":9990,"nonDarkShare":0.0226,"meanLuma":2.4,"colorBuckets":216},"inputChangedShare":0.0431,"pauseChangedShare":0.008}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-nazi-zombies-portable-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/nazi-zombies-portable/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-nazi-zombies-portable-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/nazi-zombies-portable/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-nazi-zombies-portable-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/nazi-zombies-portable/mobile/browser-html5-after-pause.png`
- Game zelda-links-arena: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":231164,"nonDarkShare":0.9948,"meanLuma":63.9,"colorBuckets":610},"inputChangedShare":0.4454,"pauseChangedShare":0.0157}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-zelda-links-arena-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/zelda-links-arena/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-zelda-links-arena-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/zelda-links-arena/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-zelda-links-arena-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/zelda-links-arena/mobile/browser-html5-after-pause.png`
- Game minecraft-classic: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":366,"height":725,"bytes":40144,"nonDarkShare":0.9915,"meanLuma":153.8,"colorBuckets":207},"inputChangedShare":0.0131,"pauseChangedShare":0.6301}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-minecraft-classic-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/minecraft-classic/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-minecraft-classic-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/minecraft-classic/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-minecraft-classic-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/minecraft-classic/mobile/browser-html5-after-pause.png`
- Game f1-championship-edition: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":17868,"nonDarkShare":0.0424,"meanLuma":7.2,"colorBuckets":55},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-championship-edition-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/f1-championship-edition/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-championship-edition-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/f1-championship-edition/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-f1-championship-edition-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/f1-championship-edition/mobile/browser-html5-after-pause.png`

## Known limitations and remaining blockers

- back_and_exit: Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=PASS; game exit checks are in game_execution).
- game_execution: 44 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.
- pause_resume: The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.
- Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB.
- This archive-only console has no environment module of its own; its store and per-console search are not present, so those checks are not applicable.
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- A claimed playable game paused its input/picture but the cross-origin frame could not be proven fully frozen; measured pauseChangedShare is in gameExecutions.
- A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.
- An embedded external game page logged 119 console message(s), recorded apart from this console's own page errors: console: Permissions policy violation: unload is not allowed in this document. (https://chromedino.com/js/jquery.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16589/sync.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16576/sync.min.js) | console: Access to XMLHttpRequest at 'https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06' from origin 'https://redcoats.io' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://redcoats.io/app/) | console: Failed to load resource: net::ERR_FAILED (https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06) | console: Failed to load resource: the server responded with a status of 404 () (https://sandstorm.ink/sdk/v1.js) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/b4g1w/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/b4g1w/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/b4g1w/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/b4g1w/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: Framing 'https://id.sojo.gg/' violates the following Content Security Policy directive: "frame-ancestors https://tweetcraft.jai.vin https://minecraft-jai-vin-staging.sojodex.workers.dev https://x.com https://twitter.com https://sojo.gg". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1552441101050675201%2F4gccNvTs_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2100891231953817600%2F_qvBolNo_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2106867639788175362%2F7a2R5qo7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2061402645185839104%2Fyc68SLHl_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2046092293149802496%2FOS-M8cr7_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1865889895555747840%2FPhcDDb1X_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1899816696551981056%2F7upLAhmh_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2092117035744366593%2FJGFjwXdI_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2117223100077232129%2FNK8C1Tin_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2103599015057408000%2FMIhylhz7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2046092293149802496%2FOS-M8cr7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2061402645185839104%2Fyc68SLHl_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2100891231953817600%2F_qvBolNo_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2117223100077232129%2FNK8C1Tin_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2092117035744366593%2FJGFjwXdI_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1865889895555747840%2FPhcDDb1X_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2106867639788175362%2F7a2R5qo7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2103599015057408000%2FMIhylhz7_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1552441101050675201%2F4gccNvTs_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1899816696551981056%2F7upLAhmh_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2100891231953817600%2F_qvBolNo_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1865889895555747840%2FPhcDDb1X_400x400.png) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1552441101050675201%2F4gccNvTs_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2061402645185839104%2Fyc68SLHl_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2103599015057408000%2FMIhylhz7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2106867639788175362%2F7a2R5qo7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2117223100077232129%2FNK8C1Tin_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2046092293149802496%2FOS-M8cr7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1899816696551981056%2F7upLAhmh_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2092117035744366593%2FJGFjwXdI_normal.jpg) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/gameplay.json) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/player.json) | console: SecurityError: Failed to set a named property '__hcrLoaderAssets' on 'Window': Blocked a frame with origin "https://wasm.rip" from accessing a cross-origin frame. (https://wasm.rip/files/hcr/index.html) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://naotomori1.github.io/2110f5f1-9bcf-4641-9c06-61d6de0dfe71) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://naotomori1.github.io/2110f5f1-9bcf-4641-9c06-61d6de0dfe71) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://sandspiel.club/86.f9e2667f2667a099e149.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://sandspiel.club/728.9f96bdc52b5e36a5d122.js) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://tekken6.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://wwe2k14.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://f12012.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://forzahorizon2.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: [settings] SWOS.ini: ./SWOS.ini (not found, using defaults) (https://openswos.net/game/) | console: [gameplay] AMIGA (the shipped default) (https://openswos.net/game/) | console: [gameplay] contested ball: each side rated by the man at the ball ([tweaks] contest_own_ratings; offline matches only) (https://openswos.net/game/) | console: [gameplay] fire-hold lockout: off — fixed (an opponent's tackle no longer kills your shot charge) (https://openswos.net/game/) | console: emscripten_set_main_loop_timing: Cannot set timing mode for main loop since a main loop does not exist! Call emscripten_set_main_loop first to set one up. (https://openswos.net/game/) | pageerror: register_plugin is not defined (https://krishnassh.github.io/DrDriving-PC/mq_js_bundle.js:3:15606) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://midnightclub.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://midnightclub.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://midnightclub.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://midnightclub.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://midnightclub.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://midnightclub.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://midnightclub.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa15.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa15.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa15.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa15.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa15.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa15.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifastreet2012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifastreet2012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifastreet2012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifastreet2012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifastreet2012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifastreet2012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa14wc.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa14wc.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa14wc.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa14wc.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa14wc.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa14wc.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_MELEE?cadre=1) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_SM3?cadre=1) | console: Failed to load resource: the server responded with a status of 404 () (https://abacus.jasoncameron.dev/get/ghostgames-gfz/on-29966071) | console: Failed to load resource: the server responded with a status of 401 () (https://play.samp.directory/api/settings) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | pageerror: Cannot assign to read only property 'getGamepads' of object '#<Navigator>' (https://linksarena.pages.dev/arena-ui.js?v=870be3451234:641:23) | console: Failed to load resource: the server responded with a status of 500 () (https://linksarena.pages.dev/api/lobby)
- An embedded external game page logged 93 console message(s), recorded apart from this console's own page errors: console: Permissions policy violation: unload is not allowed in this document. (https://chromedino.com/js/jquery.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16589/sync.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16576/sync.min.js) | console: Access to XMLHttpRequest at 'https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06' from origin 'https://redcoats.io' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://redcoats.io/app/) | console: Failed to load resource: net::ERR_FAILED (https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06) | console: Failed to load resource: the server responded with a status of 400 () (https://googleads.g.doubleclick.net/pagead/ads?client=ca-pub-6115441201186904&output=html&h=250&slotname=0000000003&adk=2333807328&adf=3206556955&pi=t.ma~as.0000000003&abgtt=6&w=300&lmt=1797840607&format=300x250&url=https%3A%2F%2Fsandstorm.ink%2Fplay.html&aiof=14&asro=0&aimartd=4&aieuf=1&aicrs=1&uach=WyJMaW51eCIsIiIsIng4NiIsIiIsIjE2MS4wLjgyMTkuNCIsbnVsbCwwLG51bGwsIjY0IixbWyJIZWFkbGVzc0Nocm9tZSIsIjE2MS4wLjgyMTkuNCJdLFsiQ2hyb21pdW0iLCIxNjEuMC44MjE5LjQiXSxbIk5vdDtBPUJyYW5kIiwiMjQuMC4wLjAiXV0sMF0.&dt=1797966887628&bpp=2&bdt=119&idt=34&shv=r20261217&mjsv=m202612100101&ptt=9&saldr=aa&cookie_enabled=1&eoidce=1&prev_fmts=0x0&nras=1&correlator=6381262596515&frm=6&ife=1&pv=1&nhd=1&u_tz=0&u_his=3&u_h=844&u_w=390&u_ah=844&u_aw=390&u_cd=24&u_sd=1&dmc=16&adx=-12245933&ady=-12245933&biw=-12245933&bih=-12245933&isw=366&ish=725&ifk=1674123841&scr_x=-12245933&scr_y=-12245933&eid=95413381%2C95413386%2C95414149%2C95414175%2C95414189%2C95412874&oid=2&pvsid=6270730508709127&tmod=320196880&uas=0&nvt=1&xatf=1&top=http%3A%2F%2F127.0.0.1%3A4199&brdim=0%2C0%2C0%2C0%2C390%2C0%2C390%2C844%2C366%2C725&vis=1&rsz=%7Cm%7CfoeE%7C&abl=NF&pfx=0&fu=0&bc=31&bz=1&ifi=2&uci=2.tio4yvjoxc02&fsb=1&dtd=43) | console: Failed to load resource: the server responded with a status of 404 () (https://sandstorm.ink/sdk/v1.js) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/51pmg/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/51pmg/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/51pmg/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/51pmg/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: Framing 'https://id.sojo.gg/' violates the following Content Security Policy directive: "frame-ancestors https://tweetcraft.jai.vin https://minecraft-jai-vin-staging.sojodex.workers.dev https://x.com https://twitter.com https://sojo.gg". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/gameplay.json) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/player.json) | console: SecurityError: Failed to set a named property '__hcrLoaderAssets' on 'Window': Blocked a frame with origin "https://wasm.rip" from accessing a cross-origin frame. (https://wasm.rip/files/hcr/index.html) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://naotomori1.github.io/0adb36d2-20d7-479e-95c8-6148d9f35072) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://naotomori1.github.io/0adb36d2-20d7-479e-95c8-6148d9f35072) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: accelerometer is not allowed in this document. (https://sandspiel.club/86.f9e2667f2667a099e149.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://sandspiel.club/728.9f96bdc52b5e36a5d122.js) | console: Error importing `index.js`: Vl (https://sandspiel.club/728.9f96bdc52b5e36a5d122.js) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://tekken6.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://wwe2k14.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://f12012.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://forzahorizon2.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: [settings] SWOS.ini: ./SWOS.ini (not found, using defaults) (https://openswos.net/game/) | console: [gameplay] AMIGA (the shipped default) (https://openswos.net/game/) | console: [gameplay] contested ball: each side rated by the man at the ball ([tweaks] contest_own_ratings; offline matches only) (https://openswos.net/game/) | console: [gameplay] fire-hold lockout: off — fixed (an opponent's tackle no longer kills your shot charge) (https://openswos.net/game/) | console: emscripten_set_main_loop_timing: Cannot set timing mode for main loop since a main loop does not exist! Call emscripten_set_main_loop first to set one up. (https://openswos.net/game/) | pageerror: register_plugin is not defined (https://krishnassh.github.io/DrDriving-PC/mq_js_bundle.js:3:15606) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://midnightclub.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://midnightclub.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://midnightclub.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://midnightclub.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://midnightclub.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://midnightclub.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://midnightclub.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa15.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa15.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa15.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa15.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa15.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa15.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifastreet2012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifastreet2012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifastreet2012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifastreet2012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifastreet2012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifastreet2012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa14wc.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa14wc.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa14wc.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa14wc.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://fifa14wc.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://fifa14wc.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_MELEE?cadre=1) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_SM3?cadre=1) | console: Failed to load resource: the server responded with a status of 404 () (https://abacus.jasoncameron.dev/get/ghostgames-gfz/d-crash-team-racing) | console: Failed to load resource: the server responded with a status of 401 () (https://play.samp.directory/api/settings) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Failed to load resource: the server responded with a status of 404 () (https://play.samp.directory/game/radio/index) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | pageerror: Cannot assign to read only property 'getGamepads' of object '#<Navigator>' (https://linksarena.pages.dev/arena-ui.js?v=870be3451234:641:23) | console: Failed to load resource: the server responded with a status of 500 () (https://linksarena.pages.dev/api/lobby)
- Pause is measured on the frame comparison for the real cross-origin game; see pause_resume and each game runs.

## CI

- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157960582976) — job id **157960582976** · in_progress / pending · commit `079414319caa3b4c68796250ae76c89134a78c28`

## Evidence files

- `docs/console-phase7/browser-html5/REPORT.md`
- `docs/console-phase7/browser-html5/scores.json`
- `docs/console-phase7/browser-html5/runtime-audit.json`
- `docs/console-phase7/browser-html5/runtime-audit-desktop.json`
- `docs/console-phase7/browser-html5/runtime-audit-mobile.json`
- `docs/console-phase7/browser-html5/test-results/desktop.json`
- `docs/console-phase7/browser-html5/test-results/mobile.json`
- `docs/console-phase7/browser-html5/screenshots/`

