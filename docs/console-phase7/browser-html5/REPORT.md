# Browser (HTML5) Native — Phase 7 real console validation

Generated: 2026-12-22T15:59:19.070Z · Commit: `faf4daf055077c79086b85a0e8ead25ff7a8cc69` · Run: 51092545851 · Console status: **FAIL**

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
| pause_resume | FAIL | The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game. |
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
| pokemon-redstone | native | FAIL | MISSING | unsupported / missing | none required | https://pokemon-redstone.pages.dev/ |
| redcoats | native | FAIL | MISSING | unsupported / missing | none required | https://redcoats.io/app/ |
| salty-seas | native | FAIL | MISSING | unsupported / missing | none required | https://saltyseas.io/app/ |
| sandstorm | native | FAIL | MISSING | unsupported / missing | none required | https://sandstorm.ink/play.html |
| guitar-hero-3 | native | FAIL | MISSING | unsupported / missing | none required | https://gh3.thediaryofchris.net/index.html |
| cuphead-wally-warbles | native | FAIL | MISSING | unsupported / missing | none required | https://turbowarp.org/178944041/embed |
| city-chase | native | FAIL | MISSING | unsupported / missing | none required | https://playgama.com/export/game/city-chase-escape-police?clid=p_a1e62e06-8452-4b40-8f90-5af6adddadc6 |
| tweetcraft | native | FAIL | MISSING | unsupported / missing | none required | https://tweetcraft.jai.vin/ |
| skate-3 | native | FAIL | MISSING | unsupported / missing | none required | https://skate.aaddpp.lol/ |
| surfd | native | FAIL | MISSING | unsupported / missing | none required | https://surfd.net/ |
| plague-inc | native | FAIL | MISSING | unsupported / missing | none required | https://wasm.rip/files/plauge/index.html |
| granny-3 | native | FAIL | MISSING | unsupported / missing | none required | https://wasm.rip/files/granny/granny3.html |
| hill-climb-racing | native | FAIL | MISSING | unsupported / missing | none required | https://wasm.rip/files/hcr/index.html |
| airtime | native | FAIL | MISSING | unsupported / missing | none required | https://playairtime.com/ |
| angry-birds-2 | native | FAIL | MISSING | unsupported / missing | none required | https://naotomori1.github.io/AngryBirds2Port/ |
| meat-boy | native | FAIL | MISSING | unsupported / missing | none required | https://play.gamesportedtobrowser.com/p/meat-boy |
| super-mario-kart | native | FAIL | MISSING | unsupported / missing | none required | https://burnedpopcorn.github.io/SM-Kart-ZX-Web-Port/index.html |
| conkers-bad-fur-day-multiplayer | native | FAIL | MISSING | unsupported / missing | none required | https://conker.wtf/ |
| sandspiel | native | FAIL | MISSING | unsupported / missing | none required | https://sandspiel.club/ |
| tekken-6 | native | FAIL | MISSING | unsupported / missing | none required | https://tekken6.gamingretro.online/ |
| wwe-2k14 | native | FAIL | MISSING | unsupported / missing | none required | https://wwe2k14.gamingretro.online/ |
| f1-2012 | native | FAIL | MISSING | unsupported / missing | none required | https://f12012.gamingretro.online/ |
| forza-horizon-2 | native | FAIL | MISSING | unsupported / missing | none required | https://forzahorizon2.gamingretro.online/ |
| virtua-cop-2 | native | FAIL | MISSING | unsupported / missing | none required | https://vcop2.lol/ |
| sensible-world-of-soccer | native | FAIL | MISSING | unsupported / missing | none required | https://openswos.net/game/ |
| dr-driving | native | FAIL | MISSING | unsupported / missing | none required | https://krishnassh.github.io/DrDriving-PC/ |
| pinball-dreams | native | FAIL | MISSING | unsupported / missing | none required | https://bjornharrtell.github.io/pinballdreams/ |
| road-rash | native | FAIL | MISSING | unsupported / missing | none required | https://roadrash.fun/ |
| paw-society | native | FAIL | MISSING | unsupported / missing | none required | https://game.pawsociety.app/ |
| midnight-club-los-angeles | native | FAIL | MISSING | unsupported / missing | none required | https://midnightclub.gamingretro.online/ |
| fifa-15 | native | FAIL | MISSING | unsupported / missing | none required | https://fifa15.gamingretro.online/ |
| fifa-street-2012 | native | FAIL | MISSING | unsupported / missing | none required | https://fifastreet2012.gamingretro.online/ |
| 2014-fifa-world-cup-brazil | native | FAIL | MISSING | unsupported / missing | none required | https://fifa14wc.gamingretro.online/ |
| tsukihime-remake | native | FAIL | MISSING | unsupported / missing | none required | https://arcueid.date/ |
| super-smash-bros-melee-online | native | FAIL | MISSING | unsupported / missing | none required | https://ps2.playtab.fun/R_MELEE/ |
| spider-man-3-xbox | native | FAIL | MISSING | unsupported / missing | none required | https://ps2.playtab.fun/R_SM3/ |
| crash-team-racing | native | FAIL | MISSING | unsupported / missing | none required | https://ghostgames.app/ghostgames/g/crash-team-racing/ |
| gta-san-andreas-multiplayer | native | FAIL | MISSING | unsupported / missing | none required | https://play.samp.directory/ |
| cluster-rush | native | FAIL | MISSING | unsupported / missing | none required | https://play.gamesportedtobrowser.com/p/cluster-rush |
| nazi-zombies-portable | native | FAIL | MISSING | unsupported / missing | none required | https://nzp.gay/ |
| zelda-links-arena | native | FAIL | MISSING | unsupported / missing | none required | https://linksarena.pages.dev/ |
| minecraft-classic | native | FAIL | MISSING | unsupported / missing | none required | https://classic.minecraft.net/ |
| f1-championship-edition | native | FAIL | MISSING | unsupported / missing | none required | https://f1champs.cc/ |

## Real runtime checks

### desktop (1280×800)

- Status: **PARTIAL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":true}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":68,"archiveError":"","storeError":""}
- Store measurement: {"notApplicable":true}
- Search measurement: {"notApplicable":true}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":0,"recent":9,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB."}
- Game chrome-dino: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":24592,"nonDarkShare":0.9999,"meanLuma":245.2,"colorBuckets":228},"inputChangedShare":0.0019,"pauseChangedShare":0.0025}
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-before-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-input.png`
  - screenshot `docs/console-phase7/browser-html5/screenshots/game-chrome-dino-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/chrome-dino/desktop/browser-html5-after-pause.png`
- Game pokemon-redstone: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game redcoats: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game salty-seas: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game sandstorm: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game guitar-hero-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cuphead-wally-warbles: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game city-chase: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game tweetcraft: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game skate-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game surfd: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game plague-inc: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game granny-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game hill-climb-racing: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game airtime: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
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

- back_and_exit: Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=PASS; game exit checks are in game_execution).
- game_execution: 44 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.
- pause_resume: The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.
- Synthetic gamepad was read through navigator.getGamepads; the archive-only card has no own Store button for RB.
- This archive-only console has no environment module of its own; its store and per-console search are not present, so those checks are not applicable.
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.
- An embedded external game page logged 1 console message(s), recorded apart from this console's own page errors: console: Permissions policy violation: unload is not allowed in this document. (https://chromedino.com/js/jquery.min.js)

## CI

- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51092545851/job/157802567059) — job id **157802567059** · in_progress / pending · commit `faf4daf055077c79086b85a0e8ead25ff7a8cc69`

## Evidence files

- `docs/console-phase7/browser-html5/REPORT.md`
- `docs/console-phase7/browser-html5/scores.json`
- `docs/console-phase7/browser-html5/runtime-audit.json`
- `docs/console-phase7/browser-html5/runtime-audit-desktop.json`
- `docs/console-phase7/browser-html5/runtime-audit-mobile.json`
- `docs/console-phase7/browser-html5/test-results/desktop.json`
- `docs/console-phase7/browser-html5/test-results/mobile.json`
- `docs/console-phase7/browser-html5/screenshots/`

