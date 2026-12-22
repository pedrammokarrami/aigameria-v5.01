# Browser (HTML5) Native — Phase 7 real console validation

Generated: 2026-12-22T17:23:00.509Z · Commit: `d219de762fefa12c173314d6dc53048f46fcade4` · Run: 51111830237 · Console status: **FAIL**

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
| back_and_exit | FAIL | Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=FAIL, mobile=FAIL; game exit checks are in game_execution). |
| game_execution | FAIL | 44 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games. |
| pause_resume | FAIL | The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game. |
| asset_vault | PASS | No external game asset is required by the claimed playable builds; no unverified build is labeled playable. |
| unverified_not_labeled_playable | PASS | Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status. |
| gamepad_controller | PASS | desktop: Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB. mobile: Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB. Gamepad input was injected as a synthetic standard pad through navigator.getGamepads; the CI runner has no physical pad, while pointer and keyboard input were exercised directly. |
| no_page_errors | FAIL | Page-origin console/page errors recorded: desktop=1, mobile=4. Console messages logged by an embedded external game page are listed separately under known limitations. |

## Phase 6 baseline carried forward

- No Phase 6 score file exists for this console (archive-only card).

## Claimed playable games — real execution

| Game | Runtime | Desktop | Mobile | Pause/resume | Assets | Launch URL |
| --- | --- | --- | --- | --- | --- | --- |
| chrome-dino | native | PASS | PASS | held / held | none required | https://chromedino.com/ |
| pokemon-redstone | native | PASS | PASS | held / held | none required | https://pokemon-redstone.pages.dev/ |
| redcoats | native | PASS | PASS | held / held | none required | https://redcoats.io/app/ |
| salty-seas | native | PASS | PARTIAL | held / supported, frame moved | none required | https://saltyseas.io/app/ |
| sandstorm | native | PARTIAL | FAIL | supported, frame moved / held | none required | https://sandstorm.ink/play.html |
| guitar-hero-3 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://gh3.thediaryofchris.net/index.html |
| cuphead-wally-warbles | native | PASS | PASS | held / held | none required | https://turbowarp.org/178944041/embed |
| city-chase | native | PARTIAL | PASS | supported, frame moved / held | none required | https://playgama.com/export/game/city-chase-escape-police?clid=p_a1e62e06-8452-4b40-8f90-5af6adddadc6 |
| tweetcraft | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://tweetcraft.jai.vin/ |
| skate-3 | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://skate.aaddpp.lol/ |
| surfd | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://surfd.net/ |
| plague-inc | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/plauge/index.html |
| granny-3 | native | PASS | PASS | held / held | none required | https://wasm.rip/files/granny/granny3.html |
| hill-climb-racing | native | FAIL | FAIL | held / supported, frame moved | none required | https://wasm.rip/files/hcr/index.html |
| airtime | native | FAIL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://playairtime.com/ |
| angry-birds-2 | native | FAIL | PASS | unsupported / held | none required | https://naotomori1.github.io/AngryBirds2Port/ |
| meat-boy | native | FAIL | PARTIAL | unsupported / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/meat-boy |
| super-mario-kart | native | FAIL | FAIL | unsupported / supported, frame moved | none required | https://burnedpopcorn.github.io/SM-Kart-ZX-Web-Port/index.html |
| conkers-bad-fur-day-multiplayer | native | FAIL | PASS | unsupported / held | none required | https://conker.wtf/ |
| sandspiel | native | FAIL | PASS | unsupported / held | none required | https://sandspiel.club/ |
| tekken-6 | native | FAIL | FAIL | unsupported / held | none required | https://tekken6.gamingretro.online/ |
| wwe-2k14 | native | FAIL | FAIL | unsupported / held | none required | https://wwe2k14.gamingretro.online/ |
| f1-2012 | native | FAIL | FAIL | unsupported / held | none required | https://f12012.gamingretro.online/ |
| forza-horizon-2 | native | FAIL | FAIL | unsupported / held | none required | https://forzahorizon2.gamingretro.online/ |
| virtua-cop-2 | native | FAIL | FAIL | unsupported / held | none required | https://vcop2.lol/ |
| sensible-world-of-soccer | native | FAIL | FAIL | unsupported / held | none required | https://openswos.net/game/ |
| dr-driving | native | FAIL | PASS | unsupported / held | none required | https://krishnassh.github.io/DrDriving-PC/ |
| pinball-dreams | native | FAIL | PASS | unsupported / held | none required | https://bjornharrtell.github.io/pinballdreams/ |
| road-rash | native | FAIL | PASS | unsupported / held | none required | https://roadrash.fun/ |
| paw-society | native | FAIL | FAIL | unsupported / held | none required | https://game.pawsociety.app/ |
| midnight-club-los-angeles | native | FAIL | FAIL | unsupported / unsupported | none required | https://midnightclub.gamingretro.online/ |
| fifa-15 | native | FAIL | FAIL | unsupported / unsupported | none required | https://fifa15.gamingretro.online/ |
| fifa-street-2012 | native | FAIL | FAIL | unsupported / unsupported | none required | https://fifastreet2012.gamingretro.online/ |
| 2014-fifa-world-cup-brazil | native | FAIL | FAIL | unsupported / unsupported | none required | https://fifa14wc.gamingretro.online/ |
| tsukihime-remake | native | FAIL | FAIL | unsupported / unsupported | none required | https://arcueid.date/ |
| super-smash-bros-melee-online | native | FAIL | FAIL | unsupported / unsupported | none required | https://ps2.playtab.fun/R_MELEE/ |
| spider-man-3-xbox | native | FAIL | FAIL | unsupported / unsupported | none required | https://ps2.playtab.fun/R_SM3/ |
| crash-team-racing | native | FAIL | FAIL | unsupported / unsupported | none required | https://ghostgames.app/ghostgames/g/crash-team-racing/ |
| gta-san-andreas-multiplayer | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.samp.directory/ |
| cluster-rush | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/cluster-rush |
| nazi-zombies-portable | native | FAIL | FAIL | unsupported / unsupported | none required | https://nzp.gay/ |
| zelda-links-arena | native | FAIL | FAIL | unsupported / unsupported | none required | https://linksarena.pages.dev/ |
| minecraft-classic | native | FAIL | FAIL | unsupported / unsupported | none required | https://classic.minecraft.net/ |
| f1-championship-edition | native | FAIL | FAIL | unsupported / unsupported | none required | https://f1champs.cc/ |

## Real runtime checks

### desktop (1280×800)

- Status: **FAIL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":false,"no_page_errors":false}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":68,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":24382,"nonDarkShare":0.9999,"meanLuma":245.2,"colorBuckets":229},"inputChangedShare":0.0018,"pauseChangedShare":0.0022}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-pause.png`
- Game pokemon-redstone: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":83465,"nonDarkShare":0.8338,"meanLuma":26.5,"colorBuckets":401},"inputChangedShare":0.0093,"pauseChangedShare":0.005}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/desktop/browser-html5-after-pause.png`
- Game redcoats: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":353283,"nonDarkShare":0.9999,"meanLuma":32.8,"colorBuckets":159},"inputChangedShare":0.0264,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/redcoats/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/redcoats/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/redcoats/desktop/browser-html5-after-pause.png`
- Game salty-seas: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":353676,"nonDarkShare":0.9999,"meanLuma":32.6,"colorBuckets":154},"inputChangedShare":0.001,"pauseChangedShare":0.0038}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/salty-seas/desktop/browser-html5-after-pause.png`
- Game sandstorm: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":445284,"nonDarkShare":0.9309,"meanLuma":39.9,"colorBuckets":168},"inputChangedShare":0.8814,"pauseChangedShare":0.1681}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/sandstorm/desktop/browser-html5-after-pause.png`
- Game guitar-hero-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":295444,"nonDarkShare":0.7162,"meanLuma":54,"colorBuckets":209},"inputChangedShare":0.8927,"pauseChangedShare":0.0187}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/desktop/browser-html5-after-pause.png`
- Game cuphead-wally-warbles: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":13134,"nonDarkShare":0.9999,"meanLuma":115.1,"colorBuckets":68},"inputChangedShare":0.9999,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/desktop/browser-html5-after-pause.png`
- Game city-chase: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":616708,"nonDarkShare":0.6872,"meanLuma":45.9,"colorBuckets":1605},"inputChangedShare":0.9797,"pauseChangedShare":0.0101}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/city-chase/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/city-chase/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/city-chase/desktop/browser-html5-after-pause.png`
- Game tweetcraft: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":599282,"nonDarkShare":0.9998,"meanLuma":120,"colorBuckets":431},"inputChangedShare":0.966,"pauseChangedShare":0.1274}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/tweetcraft/desktop/browser-html5-after-pause.png`
- Game skate-3: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":18254,"nonDarkShare":0.0226,"meanLuma":3.5,"colorBuckets":170},"inputChangedShare":0.006,"pauseChangedShare":0.0804}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/skate-3/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/skate-3/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/skate-3/desktop/browser-html5-after-pause.png`
- Game surfd: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":764653,"nonDarkShare":0.9963,"meanLuma":80,"colorBuckets":160},"inputChangedShare":0.1907,"pauseChangedShare":0.3153}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/surfd/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/surfd/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/surfd/desktop/browser-html5-after-pause.png`
- Game plague-inc: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":6972,"nonDarkShare":0.0123,"meanLuma":12,"colorBuckets":66},"inputChangedShare":0.0058,"pauseChangedShare":0.9999}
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
- Game hill-climb-racing: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":10158,"nonDarkShare":0.0091,"meanLuma":1.4,"colorBuckets":98},"inputChangedShare":0.0014,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/desktop/browser-html5-after-pause.png`
- Game airtime: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":535285,"nonDarkShare":0.4659,"meanLuma":23.4,"colorBuckets":354},"inputChangedShare":0.0987,"pauseChangedShare":0.7023}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/airtime/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/airtime/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/airtime/desktop/browser-html5-after-pause.png`
- Game angry-birds-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game meat-boy: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game super-mario-kart: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game conkers-bad-fur-day-multiplayer: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game sandspiel: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game tekken-6: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game wwe-2k14: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game f1-2012: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game forza-horizon-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game virtua-cop-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game sensible-world-of-soccer: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dr-driving: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game pinball-dreams: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game road-rash: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game paw-society: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game midnight-club-los-angeles: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fifa-15: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fifa-street-2012: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game 2014-fifa-world-cup-brazil: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game tsukihime-remake: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game super-smash-bros-melee-online: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game spider-man-3-xbox: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game crash-team-racing: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-san-andreas-multiplayer: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cluster-rush: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game nazi-zombies-portable: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game zelda-links-arena: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game minecraft-classic: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game f1-championship-edition: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
### mobile (390×844)

- Status: **FAIL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":false,"no_page_errors":false}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":68,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":160833,"nonDarkShare":0.9761,"meanLuma":210,"colorBuckets":1785},"inputChangedShare":0.0056,"pauseChangedShare":0.0063}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/mobile/browser-html5-after-pause.png`
- Game pokemon-redstone: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":64470,"nonDarkShare":0.854,"meanLuma":28.5,"colorBuckets":492},"inputChangedShare":0.0075,"pauseChangedShare":0.0039}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-pokemon-redstone-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/pokemon-redstone/mobile/browser-html5-after-pause.png`
- Game redcoats: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":128533,"nonDarkShare":0.9997,"meanLuma":34.9,"colorBuckets":239},"inputChangedShare":0.0577,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/redcoats/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/redcoats/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-redcoats-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/redcoats/mobile/browser-html5-after-pause.png`
- Game salty-seas: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":130536,"nonDarkShare":0.9997,"meanLuma":34.5,"colorBuckets":243},"inputChangedShare":0.0014,"pauseChangedShare":0.0702}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/salty-seas/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-salty-seas-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/salty-seas/mobile/browser-html5-after-pause.png`
- Game sandstorm: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":26861,"nonDarkShare":0.5048,"meanLuma":24.4,"colorBuckets":87},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/sandstorm/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandstorm-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/sandstorm/mobile/browser-html5-after-pause.png`
- Game guitar-hero-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":53773,"nonDarkShare":0.2252,"meanLuma":17,"colorBuckets":166},"inputChangedShare":0.2884,"pauseChangedShare":0.0155}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-guitar-hero-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/guitar-hero-3/mobile/browser-html5-after-pause.png`
- Game cuphead-wally-warbles: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":698,"bytes":11326,"nonDarkShare":0.9997,"meanLuma":117.3,"colorBuckets":79},"inputChangedShare":0.9848,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-cuphead-wally-warbles-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead-wally-warbles/mobile/browser-html5-after-pause.png`
- Game city-chase: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":273294,"nonDarkShare":0.9237,"meanLuma":64.9,"colorBuckets":1738},"inputChangedShare":0.9838,"pauseChangedShare":0.0097}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/city-chase/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/city-chase/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-city-chase-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/city-chase/mobile/browser-html5-after-pause.png`
- Game tweetcraft: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":267642,"nonDarkShare":0.9996,"meanLuma":126.6,"colorBuckets":407},"inputChangedShare":0.4314,"pauseChangedShare":0.4299}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/tweetcraft/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tweetcraft-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/tweetcraft/mobile/browser-html5-after-pause.png`
- Game skate-3: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":6625,"nonDarkShare":0.0151,"meanLuma":2.3,"colorBuckets":144},"inputChangedShare":0.0023,"pauseChangedShare":0.0202}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/skate-3/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/skate-3/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-skate-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/skate-3/mobile/browser-html5-after-pause.png`
- Game surfd: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":296809,"nonDarkShare":0.9754,"meanLuma":67.8,"colorBuckets":173},"inputChangedShare":0.4204,"pauseChangedShare":0.4428}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/surfd/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/surfd/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-surfd-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/surfd/mobile/browser-html5-after-pause.png`
- Game plague-inc: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":4985,"nonDarkShare":0.0134,"meanLuma":12,"colorBuckets":102},"inputChangedShare":0.0065,"pauseChangedShare":0.9996}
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
- Game hill-climb-racing: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":8551,"nonDarkShare":0.0249,"meanLuma":3.7,"colorBuckets":171},"inputChangedShare":0.0018,"pauseChangedShare":0.041}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-hill-climb-racing-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hill-climb-racing/mobile/browser-html5-after-pause.png`
- Game airtime: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":164503,"nonDarkShare":0.3315,"meanLuma":21.4,"colorBuckets":353},"inputChangedShare":0.5565,"pauseChangedShare":0.0451}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/airtime/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/airtime/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-airtime-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/airtime/mobile/browser-html5-after-pause.png`
- Game angry-birds-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":52496,"nonDarkShare":0.5305,"meanLuma":35.6,"colorBuckets":163},"inputChangedShare":0.3537,"pauseChangedShare":0}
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
- Game conkers-bad-fur-day-multiplayer: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":255365,"nonDarkShare":0.8554,"meanLuma":66.1,"colorBuckets":606},"inputChangedShare":0.9177,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-conkers-bad-fur-day-multiplayer-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/conkers-bad-fur-day-multiplayer/mobile/browser-html5-after-pause.png`
- Game sandspiel: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":87002,"nonDarkShare":0.9927,"meanLuma":227.4,"colorBuckets":434},"inputChangedShare":0.0311,"pauseChangedShare":0.0067}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/sandspiel/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/sandspiel/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-sandspiel-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/sandspiel/mobile/browser-html5-after-pause.png`
- Game tekken-6: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":80647,"nonDarkShare":0.4444,"meanLuma":28.3,"colorBuckets":139},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/tekken-6/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/tekken-6/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-tekken-6-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/tekken-6/mobile/browser-html5-after-pause.png`
- Game wwe-2k14: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":88228,"nonDarkShare":0.4071,"meanLuma":28.8,"colorBuckets":243},"inputChangedShare":0,"pauseChangedShare":0}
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
- Game virtua-cop-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":233520,"nonDarkShare":0.7363,"meanLuma":44.4,"colorBuckets":911},"inputChangedShare":0,"pauseChangedShare":0}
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
- Game dr-driving: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":712,"bytes":11208,"nonDarkShare":0.388,"meanLuma":96,"colorBuckets":134},"inputChangedShare":0.3869,"pauseChangedShare":0.0004}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dr-driving/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dr-driving/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-dr-driving-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dr-driving/mobile/browser-html5-after-pause.png`
- Game pinball-dreams: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":725,"bytes":30946,"nonDarkShare":0.2416,"meanLuma":12.9,"colorBuckets":89},"inputChangedShare":0.2416,"pauseChangedShare":0.0028}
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
- Game paw-society: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":false} · measurements {"before":{"width":366,"height":713,"bytes":85388,"nonDarkShare":0.9951,"meanLuma":176.1,"colorBuckets":466},"inputChangedShare":0.0014,"pauseChangedShare":0.0062}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/paw-society/mobile/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/paw-society/mobile/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-paw-society-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/paw-society/mobile/browser-html5-after-pause.png`
- Game midnight-club-los-angeles: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fifa-15: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fifa-street-2012: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game 2014-fifa-world-cup-brazil: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game tsukihime-remake: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game super-smash-bros-melee-online: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game spider-man-3-xbox: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game crash-team-racing: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-san-andreas-multiplayer: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cluster-rush: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game nazi-zombies-portable: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game zelda-links-arena: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game minecraft-classic: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game f1-championship-edition: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}

## Known limitations and remaining blockers

- back_and_exit: Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=FAIL, mobile=FAIL; game exit checks are in game_execution).
- game_execution: 44 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.
- pause_resume: The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.
- no_page_errors: Page-origin console/page errors recorded: desktop=1, mobile=4. Console messages logged by an embedded external game page are listed separately under known limitations.
- Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB.
- This archive-only console has no environment module of its own; its store and per-console search are not present, so those checks are not applicable.
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- A claimed playable game paused its input/picture but the cross-origin frame could not be proven fully frozen; measured pauseChangedShare is in gameExecutions.
- A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.
- An embedded external game page logged 42 console message(s), recorded apart from this console's own page errors: console: Permissions policy violation: unload is not allowed in this document. (https://chromedino.com/js/jquery.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16589/sync.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16576/sync.min.js) | console: Access to XMLHttpRequest at 'https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06' from origin 'https://redcoats.io' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://redcoats.io/app/) | console: Failed to load resource: net::ERR_FAILED (https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06) | console: Failed to load resource: the server responded with a status of 404 () (https://sandstorm.ink/sdk/v1.js) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/zhzoh/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/zhzoh/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/zhzoh/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/zhzoh/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1552441101050675201%2F4gccNvTs_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2117223100077232129%2FNK8C1Tin_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2103599015057408000%2FMIhylhz7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2106867639788175362%2F7a2R5qo7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2100891231953817600%2F_qvBolNo_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1865889895555747840%2FPhcDDb1X_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2061402645185839104%2Fyc68SLHl_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2092117035744366593%2FJGFjwXdI_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1899816696551981056%2F7upLAhmh_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2117223100077232129%2FNK8C1Tin_400x400.png) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1865889895555747840%2FPhcDDb1X_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2106867639788175362%2F7a2R5qo7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2103599015057408000%2FMIhylhz7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2061402645185839104%2Fyc68SLHl_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2100891231953817600%2F_qvBolNo_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2092117035744366593%2FJGFjwXdI_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1899816696551981056%2F7upLAhmh_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1552441101050675201%2F4gccNvTs_400x400.png) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1552441101050675201%2F4gccNvTs_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1899816696551981056%2F7upLAhmh_normal.jpg) | console: Failed to load resource: the server responded with a status of 413 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F1865889895555747840%2FPhcDDb1X_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2061402645185839104%2Fyc68SLHl_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2100891231953817600%2F_qvBolNo_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2103599015057408000%2FMIhylhz7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2117223100077232129%2FNK8C1Tin_400x400.png) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2106867639788175362%2F7a2R5qo7_normal.jpg) | console: Failed to load resource: the server responded with a status of 502 () (https://tweetcraft.jai.vin/api/pfp?u=https%3A%2F%2Fpbs.twimg.com%2Fprofile_images%2F2092117035744366593%2FJGFjwXdI_normal.jpg) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/gameplay.json) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/player.json) | console: SecurityError: Failed to set a named property '__hcrLoaderAssets' on 'Window': Blocked a frame with origin "https://wasm.rip" from accessing a cross-origin frame. (https://wasm.rip/files/hcr/index.html)
- An embedded external game page logged 53 console message(s), recorded apart from this console's own page errors: console: Permissions policy violation: unload is not allowed in this document. (https://chromedino.com/js/jquery.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16589/sync.min.js) | console: SYNC.JS: There was a problem while setting up the TCF IFRAME LOCATOR API: SecurityError: Failed to read a named property '__tcfapiLocator' from 'Window': Blocked a frame with origin "https://redcoats.io" from accessing a cross-origin frame. (https://tags.crwdcntrl.net/lt/c/16576/sync.min.js) | console: Access to XMLHttpRequest at 'https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06' from origin 'https://redcoats.io' has been blocked by CORS policy: Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://redcoats.io/app/) | console: Failed to load resource: net::ERR_FAILED (https://id.hadronid.net/v1/hadron.json?_it=amazon&partner_id=403&sync=0&domain=redcoats.io&url=https://redcoats.io/app/&v=06) | console: Failed to load resource: the server responded with a status of 400 () (https://googleads.g.doubleclick.net/pagead/ads?client=ca-pub-6115441201186904&output=html&h=250&slotname=0000000003&adk=2333807328&adf=3206556955&pi=t.ma~as.0000000003&abgtt=6&w=300&lmt=1797860397&format=300x250&url=https%3A%2F%2Fsandstorm.ink%2Fplay.html&aiof=14&asro=0&aimartd=4&aieuf=1&aicrs=1&uach=WyJMaW51eCIsIiIsIng4NiIsIiIsIjE2MS4wLjgyMTkuNCIsbnVsbCwwLG51bGwsIjY0IixbWyJIZWFkbGVzc0Nocm9tZSIsIjE2MS4wLjgyMTkuNCJdLFsiQ2hyb21pdW0iLCIxNjEuMC44MjE5LjQiXSxbIk5vdDtBPUJyYW5kIiwiMjQuMC4wLjAiXV0sMF0.&dt=1797959789297&bpp=1&bdt=130&idt=36&shv=r20261217&mjsv=m202612100101&ptt=9&saldr=aa&cookie_enabled=1&eoidce=1&prev_fmts=0x0&nras=1&correlator=2402989962799&frm=6&ife=1&pv=1&nhd=1&u_tz=0&u_his=2&u_h=844&u_w=390&u_ah=844&u_aw=390&u_cd=24&u_sd=1&dmc=16&adx=-12245933&ady=-12245933&biw=-12245933&bih=-12245933&isw=366&ish=725&ifk=1674123841&scr_x=-12245933&scr_y=-12245933&eid=95413097%2C95413371%2C95413381%2C95413958%2C95414150%2C95414176%2C95414186&oid=2&pvsid=3443161099649191&tmod=1387149500&uas=0&nvt=1&xatf=1&top=http%3A%2F%2F127.0.0.1%3A4199&brdim=0%2C0%2C0%2C0%2C390%2C0%2C390%2C844%2C366%2C725&vis=1&rsz=%7Cm%7CfoeE%7C&abl=NF&pfx=0&fu=0&bc=31&bz=1&ifi=2&uci=2.ldqchse95bk8&fsb=1&dtd=47) | console: Failed to load resource: the server responded with a status of 404 () (https://sandstorm.ink/sdk/v1.js) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: Permissions policy violation: hid is not allowed in this document. (https://gh3.thediaryofchris.net/index.html) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/bt1eo/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%d font-size:0;color:transparent NaN (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/bt1eo/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/bt1eo/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: %c%o font-size:0;color:transparent {} (https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/f/av0/rch/bt1eo/0x4AAAAAAFVyl_iETlkZaJBs/auto/fbE/new/normal?lang=auto) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/gameplay.json) | console: Failed to load resource: the server responded with a status of 404 () (https://skate.aaddpp.lol/settings/player.json) | console: SecurityError: Failed to set a named property '__hcrLoaderAssets' on 'Window': Blocked a frame with origin "https://wasm.rip" from accessing a cross-origin frame. (https://wasm.rip/files/hcr/index.html) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://naotomori1.github.io/09cbcec2-3fbe-4bf2-8f29-0dc1ff619132) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://naotomori1.github.io/09cbcec2-3fbe-4bf2-8f29-0dc1ff619132) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://sandspiel.club/86.f9e2667f2667a099e149.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://sandspiel.club/728.9f96bdc52b5e36a5d122.js) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://tekken6.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://tekken6.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://tekken6.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://wwe2k14.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wwe2k14.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://wwe2k14.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://f12012.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://f12012.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Failed to load resource: the server responded with a status of 404 () (https://f12012.gamingretro.online/site/bg.jpg) | console: Failed to load resource: the server responded with a status of 404 () (https://forzahorizon2.gamingretro.online/site/bg.jpg) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: Access to fetch at 'https://ukankingwithea.com/' from origin 'https://forzahorizon2.gamingretro.online' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://forzahorizon2.gamingretro.online/) | console: Failed to load resource: net::ERR_FAILED (https://ukankingwithea.com/) | console: [settings] SWOS.ini: ./SWOS.ini (not found, using defaults) (https://openswos.net/game/) | console: [gameplay] AMIGA (the shipped default) (https://openswos.net/game/) | console: [gameplay] contested ball: each side rated by the man at the ball ([tweaks] contest_own_ratings; offline matches only) (https://openswos.net/game/) | console: [gameplay] fire-hold lockout: off — fixed (an opponent's tackle no longer kills your shot charge) (https://openswos.net/game/) | console: emscripten_set_main_loop_timing: Cannot set timing mode for main loop since a main loop does not exist! Call emscripten_set_main_loop first to set one up. (https://openswos.net/game/)
- Pause is measured on the frame comparison for the real cross-origin game; see pause_resume and each game runs.

## CI

- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157869469314) — job id **157869469314** · in_progress / pending · commit `d219de762fefa12c173314d6dc53048f46fcade4`

## Evidence files

- `docs/console-phase7/browser-html5/REPORT.md`
- `docs/console-phase7/browser-html5/scores.json`
- `docs/console-phase7/browser-html5/runtime-audit.json`
- `docs/console-phase7/browser-html5/runtime-audit-desktop.json`
- `docs/console-phase7/browser-html5/runtime-audit-mobile.json`
- `docs/console-phase7/browser-html5/test-results/desktop.json`
- `docs/console-phase7/browser-html5/test-results/mobile.json`
- `docs/console-phase7/browser-html5/screenshots/`

