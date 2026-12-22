# Steam Desktop — Phase 7 real console validation

Generated: 2026-12-22T17:23:00.496Z · Commit: `d219de762fefa12c173314d6dc53048f46fcade4` · Run: 51111830237 · Console status: **FAIL**

Scope: this report is written from the real browser run of this branch. The Phase 6 screenshots, reports and stored references were preserved; no visual redesign was made in this pass.

## Phase 7 acceptance

| Criterion | Status | Measured evidence |
| --- | --- | --- |
| phase6_regression_desktop | PASS | Phase 6 regression test passed |
| phase6_regression_mobile | PASS | Phase 6 regression test passed |
| phase6_quality_preserved | PASS | Phase 6 evidence and its screenshots are preserved; both regression viewports pass. |
| console_home_mounted | PASS | Console TV opened the console home at desktop and mobile sizes. |
| honest_state_and_metadata | PASS | Rendered home checks — expected system text: desktop=PASS, mobile=PASS; archive count equals the console's games: desktop=PASS, mobile=PASS; real archive metadata: desktop=PASS, mobile=PASS. |
| store_library | PASS | The console Store opened with its own content and closed again (opens desktop=PASS, mobile=PASS; content desktop=PASS, mobile=PASS; closes desktop=PASS, mobile=PASS). |
| search | PASS | The shared search overlay opened, accepted input and closed (opens desktop=PASS, mobile=PASS; input desktop=PASS, mobile=PASS; closes desktop=PASS, mobile=PASS). |
| audio | PASS | Sound manager loaded, unlocked on a real gesture and recorded real cue activity (manager desktop=PASS, mobile=PASS; cues desktop=PASS, mobile=PASS). Audible speaker output is not observable in headless Chromium. |
| back_and_exit | FAIL | Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=FAIL, mobile=FAIL; game exit checks are in game_execution). |
| game_execution | FAIL | 104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games. |
| pause_resume | FAIL | The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game. |
| asset_vault | PARTIAL | At least one claimed game declares asset requirements that this pass did not furnish. |
| unverified_not_labeled_playable | PASS | Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status. |
| gamepad_controller | PASS | desktop: Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner). mobile: Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner). Gamepad input was injected as a synthetic standard pad through navigator.getGamepads; the CI runner has no physical pad, while pointer and keyboard input were exercised directly. |
| no_page_errors | FAIL | Page-origin console/page errors recorded: desktop=3, mobile=2. Console messages logged by an embedded external game page are listed separately under known limitations. |

## Phase 6 baseline carried forward

- Phase 6 AAA visual quality: **9.67/10**
- Phase 6 Authenticity: **10/10**
- Phase 6 Functional Fidelity: **10/10**
- Phase 6 closest console similarity: **0.6247**
- Phase 6 evidence: `docs/console-aaa-transformation/steam/scores.json`

## Claimed playable games — real execution

| Game | Runtime | Desktop | Mobile | Pause/resume | Assets | Launch URL |
| --- | --- | --- | --- | --- | --- | --- |
| doom | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/doom-classic |
| half-life | native | FAIL | FAIL | held / held | Original Half-Life game assets (owned copy); some curated listings also describe a free demo | https://x8bitrain.github.io/webXash/ |
| counter-strike-1-6 | native | FAIL | FAIL | held / held | none required | https://combatskirmish.net/quickjoin |
| quake | native | FAIL | FAIL | held / held | none required | https://quake-srp.pages.dev/ |
| quake-iii-arena | native | PASS | PARTIAL | held / supported, frame moved | none required | https://q3js.com/ |
| the-simpsons-hit-and-run | native | FAIL | FAIL | held / held | Not stated by the curated listing; original game assets may be required. | https://shar-wasm.cjoseph.workers.dev/?skipmovie |
| need-for-speed-most-wanted | native | PARTIAL | FAIL | supported, frame moved / supported, frame moved | none required | https://nfsmwested.lauta.site/ |
| lego-island | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | Original LEGO Island game files (expected by isle-portable; the curated page does not state this clearly) | https://isle.pizza/ |
| diablo | native | PASS | PARTIAL | held / supported, frame moved | none required | https://johnimril.github.io/diablo_web/ |
| minecraft-1-8-8 | native | PARTIAL | PASS | supported, frame moved / held | none required | https://play.gamesportedtobrowser.com/p/minecraft-pocket-edition |
| the-binding-of-isaac-repentance-plus | native | FAIL | FAIL | held / held | none required | https://tboi.online/ |
| gta-v | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://playgta5.com/ |
| gta-vice-city | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://gta.rabisco.net/ |
| fnaf | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://fnaffree.io/ |
| cricket-07 | native | FAIL | FAIL | held / unsupported | none required | https://cricket07.dhaiwat.com/ |
| hollow-knight | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/hollow-knight |
| need-for-speed-underground-2 | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/need-for-speed-underground-2 |
| portal | native | FAIL | FAIL | held / unsupported | none required | https://yikes.pw/portal/ |
| no-one-lives-forever | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://playnolf.com/play/ |
| crimsonland | native | PASS | FAIL | held / unsupported | none required | https://crimson.land/play/ |
| snail-mail | native | FAIL | FAIL | supported, frame moved / unsupported | none required | https://snail.banteg.xyz/ |
| harvest-massive-encounter | native | FAIL | FAIL | unsupported / unsupported | none required | https://harvest.banteg.xyz/ |
| team-fortress-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/team-fortress-2 |
| halo-ce-mobile | native | FAIL | FAIL | unsupported / unsupported | The game disc and files from the copy you own (INXANITY marks this port "Needs your disc"). | https://www.hcemobile.com/ |
| modern-warfare-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://iw4browse.iw4b.workers.dev/ |
| bo1-zombies | native | FAIL | FAIL | unsupported / unsupported | none required | https://vel.gg/bsz |
| cuphead | native | FAIL | FAIL | unsupported / unsupported | none required | https://cup.lauta.site/ |
| hotline-miami | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/hotline-miami |
| stardew-valley | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/stardew-valley |
| among-us | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/amongus/index.html |
| lethal-company | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/lethal-company |
| peak | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/peak/PEAK.html |
| rimworld | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/rimworld/index.html |
| inscryption | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/inscryption |
| bendy | native | FAIL | FAIL | unsupported / unsupported | none required | https://funny-school.github.io/game/bendyandtheinkmachine/ |
| miside | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/miside/miside.html |
| oneshot | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/oneshot-wme/index.html |
| helltaker | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/helltaker |
| fez | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/FEZ/fez.html |
| brotato | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/bpac/index.html |
| ravenfield | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/ravenfield |
| lobotomy-corporation | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/lobotomy-corporation |
| scp-containment-breach | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/scp/index.html |
| baldis-birthday-bash | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/birthdaybash/index.html |
| boil-noodles-at-night | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/boilnoodles/index.html |
| dice-a-million | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/dice-a-million |
| man-from-the-window-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/MFDW2/index.html |
| beatblock | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/beatblock/index.html |
| happy-room | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/happy-room/index.html |
| ages-of-conflict | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/ages-of-conflict |
| while-true-learn | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/wtl/index.html |
| crashout-crew | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/cc/index.html |
| message-from-deep-space | native | FAIL | FAIL | unsupported / unsupported | none required | https://dashiellbenton.github.io/ports/tmfds/ |
| dude-stop | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/dudestop/index.html |
| toasterball | native | FAIL | FAIL | unsupported / unsupported | none required | https://wasm.rip/files/toasterball/index.html |
| gta-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://m1stermo.github.io/gta2/ |
| lego-racers | native | FAIL | FAIL | unsupported / unsupported | none required | https://steponit.online/ |
| sonic-mania-plus | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/sonic-mania-plus |
| unreal-tournament-2004 | native | FAIL | FAIL | unsupported / unsupported | none required | https://ut2004.dev/ |
| baldurs-gate-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://truffled.lol/games/baldurs-gate-2/index.html |
| clover-pit | native | FAIL | FAIL | unsupported / unsupported | none required | https://genizymath.github.io/games/clover-pit/ |
| cave-story | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/cave-story |
| vice-city-online | native | FAIL | FAIL | unsupported / unsupported | none required | https://vco.wtf/ |
| liberty-city-online | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.libertycityonline.co.uk/ |
| grand-theft-auto-1997 | native | FAIL | FAIL | unsupported / unsupported | none required | https://lanparty.lnq.to/gta |
| captain-claw | native | FAIL | FAIL | unsupported / unsupported | none required | https://captainclawnet.github.io/Claw2/ |
| kkrieger | native | FAIL | FAIL | unsupported / unsupported | none required | https://kznsq.github.io/kkrieger-web/ |
| age-of-empires-trial | native | FAIL | FAIL | unsupported / unsupported | none required | https://berrry.wine/?app=aoe1 |
| need-for-speed-iii-hot-pursuit | native | FAIL | FAIL | unsupported / unsupported | none required | https://nfs3.xyz/ |
| rugby-08 | native | FAIL | FAIL | unsupported / unsupported | none required | https://mitchivin.github.io/rugby08/ |
| pes-2013 | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/pes-2013 |
| midnight-club-ii | native | FAIL | FAIL | unsupported / unsupported | none required | https://mcii.online/ |
| age-of-empires-2-hd-trial | native | FAIL | FAIL | unsupported / unsupported | The game files from the copy you own; AIGAMERIA bundles none of them. | https://shellbear.me/aoe2/ |
| gta-san-andreas | native | FAIL | FAIL | unsupported / unsupported | none required | https://gta.galavic.world/ |
| skyrim-special-edition | native | FAIL | FAIL | unsupported / unsupported | none required | https://ps2.playtab.fun/R_SKR/ |
| spore | native | FAIL | FAIL | unsupported / unsupported | none required | https://sp0re.site/ |
| dead-cells | native | FAIL | FAIL | unsupported / unsupported | none required | https://dead-cells-webport.pages.dev/ |
| blasphemous | native | FAIL | FAIL | unsupported / unsupported | none required | https://blasphomeus-webport.pages.dev/ |
| hello-neighbor | native | FAIL | FAIL | unsupported / unsupported | none required | https://hellowebassembly.pages.dev/ |
| the-escapists-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://escapists2.riddy.workers.dev/ |
| octodad-dadliest-catch | native | FAIL | FAIL | unsupported / unsupported | none required | https://octodad.zaddy.space/ |
| haste | native | FAIL | FAIL | unsupported / unsupported | none required | https://hastewebport.pages.dev/ |
| dispatch | native | FAIL | FAIL | unsupported / unsupported | none required | https://dispatch.zaddy.space/ |
| the-baby-in-yellow | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/the-baby-in-yellow |
| tcg-card-shop-simulator | native | FAIL | FAIL | unsupported / unsupported | none required | https://iordbeerus.github.io/TGC-CARD-GAME/ |
| mr-president | native | FAIL | FAIL | unsupported / unsupported | none required | https://down1oads.github.io/mrport/ |
| a-game-about-digging-a-hole | native | FAIL | FAIL | unsupported / unsupported | none required | https://gameaboutdigging.pages.dev/ |
| one-more-lawn | native | FAIL | FAIL | unsupported / unsupported | none required | https://oml.zaddy.space/ |
| machine-party | native | FAIL | FAIL | unsupported / unsupported | none required | https://ps2.playtab.fun/mparty/ |
| fnaf-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-2 |
| fnaf-3 | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-3 |
| fnaf-4 | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-4 |
| fnaf-4-halloween | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-4-halloween |
| fnaf-sister-location | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-sister-location |
| fnaf-ultimate-custom-night | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-ultimate-custom-night |
| fnaf-pizza-simulator | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-pizza-simulator |
| fnaf-frickbears-3 | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-frickbears-3 |
| a-bite-at-freddys | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/a-bite-at-freddys |
| doom-ii | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/doom-ii |
| half-life-opposing-force | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/half-life-opposing-force |
| max-payne | native | FAIL | FAIL | unsupported / unsupported | none required | https://maxpayne.cc/ |
| half-life-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://lucasigel.com/hl2 |
| need-for-speed-porsche-unleashed | native | FAIL | FAIL | unsupported / unsupported | none required | https://nfspu.com/ |
| prince-of-persia-1989 | native | FAIL | FAIL | unsupported / unsupported | none required | https://princejs.com/ |

## Real runtime checks

### desktop (1280×800)

- Status: **FAIL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":false,"no_page_errors":false}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":148,"archiveError":"","storeError":""}
- Store measurement: {"opened":true,"content":true,"closed":true,"note":"SteamStore\n\n✕\nAll\nStrategy\nFirst Person Shooter\nPlatformer\nReal Time Strategy\nAdventure\nAction Adventure\nRacing\nRole Playing\nSandbox\nAction\nOpen World\nHorror\nSports\nMetroidvania\nPu"}
- Search measurement: {"opened":true,"input":true,"closed":true,"note":""}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":1,"recent":15,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner)."}
- Game doom: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":274435,"nonDarkShare":0.3119,"meanLuma":24.4,"colorBuckets":245},"inputChangedShare":0.0212,"pauseChangedShare":0.9191}
  - screenshot `docs/console-phase7/steam/screenshots/game-doom-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/doom/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-doom-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/doom/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-doom-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/doom/desktop/steam-after-pause.png`
- Game half-life: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":57628,"nonDarkShare":0.2618,"meanLuma":18,"colorBuckets":316},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-half-life-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/half-life/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-half-life-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/half-life/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-half-life-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/half-life/desktop/steam-after-pause.png`
- Game counter-strike-1-6: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4371,"nonDarkShare":0.9999,"meanLuma":255,"colorBuckets":8},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-counter-strike-1-6-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/counter-strike-1-6/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-counter-strike-1-6-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/counter-strike-1-6/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-counter-strike-1-6-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/counter-strike-1-6/desktop/steam-after-pause.png`
- Game quake: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":30239,"nonDarkShare":0.0208,"meanLuma":5.7,"colorBuckets":192},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/quake/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/quake/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/quake/desktop/steam-after-pause.png`
- Game quake-iii-arena: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":67906,"nonDarkShare":0.4247,"meanLuma":23.9,"colorBuckets":79},"inputChangedShare":0.0084,"pauseChangedShare":0.0072}
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-iii-arena-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/quake-iii-arena/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-iii-arena-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/quake-iii-arena/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-iii-arena-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/quake-iii-arena/desktop/steam-after-pause.png`
- Game the-simpsons-hit-and-run: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":5146,"nonDarkShare":0.0009,"meanLuma":0.3,"colorBuckets":23},"inputChangedShare":0.9266,"pauseChangedShare":0.0006}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-simpsons-hit-and-run-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-simpsons-hit-and-run/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-simpsons-hit-and-run-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-simpsons-hit-and-run/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-simpsons-hit-and-run-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-simpsons-hit-and-run/desktop/steam-after-pause.png`
- Game need-for-speed-most-wanted: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":26253,"nonDarkShare":0.0338,"meanLuma":5.2,"colorBuckets":45},"inputChangedShare":0.0219,"pauseChangedShare":0.0219}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-after-pause.png`
- Game lego-island: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":188828,"nonDarkShare":0.1016,"meanLuma":10.2,"colorBuckets":696},"inputChangedShare":0.1502,"pauseChangedShare":0.0417}
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-island-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/lego-island/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-island-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/lego-island/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-island-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/lego-island/desktop/steam-after-pause.png`
- Game diablo: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":927959,"nonDarkShare":0.9226,"meanLuma":37,"colorBuckets":400},"inputChangedShare":0.127,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-diablo-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/diablo/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-diablo-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/diablo/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-diablo-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/diablo/desktop/steam-after-pause.png`
- Game minecraft-1-8-8: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":109309,"nonDarkShare":0.4444,"meanLuma":33.3,"colorBuckets":254},"inputChangedShare":0.4146,"pauseChangedShare":0.4146}
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/desktop/steam-after-pause.png`
- Game the-binding-of-isaac-repentance-plus: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":7246,"nonDarkShare":0.0063,"meanLuma":1.1,"colorBuckets":20},"inputChangedShare":0.0033,"pauseChangedShare":0.0045}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-after-pause.png`
- Game gta-v: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":492133,"nonDarkShare":0.5776,"meanLuma":91.6,"colorBuckets":383},"inputChangedShare":0.0816,"pauseChangedShare":0.1734}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-v/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/gta-v/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-v/desktop/steam-after-pause.png`
- Game gta-vice-city: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":745615,"nonDarkShare":0.9387,"meanLuma":105.6,"colorBuckets":595},"inputChangedShare":0.0261,"pauseChangedShare":0.3354}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/desktop/steam-after-pause.png`
- Game fnaf: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":275865,"nonDarkShare":0.4345,"meanLuma":22.7,"colorBuckets":1133},"inputChangedShare":0.4925,"pauseChangedShare":0.3398}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-after-pause.png`
- Game cricket-07: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":158194,"nonDarkShare":0.1584,"meanLuma":17.1,"colorBuckets":234},"inputChangedShare":0,"pauseChangedShare":0.0041}
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cricket-07/desktop/steam-after-pause.png`
- Game hollow-knight: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":151831,"nonDarkShare":0.4316,"meanLuma":28.7,"colorBuckets":255},"inputChangedShare":0.4504,"pauseChangedShare":0.4504}
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hollow-knight/desktop/steam-after-pause.png`
- Game need-for-speed-underground-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":126117,"nonDarkShare":0.3624,"meanLuma":29.8,"colorBuckets":258},"inputChangedShare":0.3023,"pauseChangedShare":0.3023}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/desktop/steam-after-pause.png`
- Game portal: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":16459,"nonDarkShare":0.0162,"meanLuma":12.8,"colorBuckets":104},"inputChangedShare":0.0006,"pauseChangedShare":0.0007}
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-after-pause.png`
- Game no-one-lives-forever: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":193685,"nonDarkShare":0.4336,"meanLuma":18.3,"colorBuckets":62},"inputChangedShare":0.8823,"pauseChangedShare":0.8556}
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/desktop/steam-after-pause.png`
- Game crimsonland: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":49187,"nonDarkShare":0.0347,"meanLuma":12.1,"colorBuckets":158},"inputChangedShare":0.0012,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/crimsonland/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/crimsonland/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/crimsonland/desktop/steam-after-pause.png`
- Game snail-mail: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":243035,"nonDarkShare":0.6735,"meanLuma":28.2,"colorBuckets":719},"inputChangedShare":1}
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-after-input.png`
- Game harvest-massive-encounter: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game team-fortress-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game halo-ce-mobile: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game modern-warfare-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game bo1-zombies: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cuphead: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game hotline-miami: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game stardew-valley: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game among-us: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game lethal-company: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game peak: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game rimworld: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game inscryption: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game bendy: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game miside: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game oneshot: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game helltaker: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fez: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game brotato: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game ravenfield: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game lobotomy-corporation: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game scp-containment-breach: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game baldis-birthday-bash: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game boil-noodles-at-night: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dice-a-million: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game man-from-the-window-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game beatblock: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game happy-room: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game ages-of-conflict: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game while-true-learn: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game crashout-crew: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game message-from-deep-space: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dude-stop: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game toasterball: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game lego-racers: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game sonic-mania-plus: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game unreal-tournament-2004: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game baldurs-gate-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game clover-pit: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cave-story: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game vice-city-online: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game liberty-city-online: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game grand-theft-auto-1997: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game captain-claw: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game kkrieger: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game age-of-empires-trial: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game need-for-speed-iii-hot-pursuit: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game rugby-08: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game pes-2013: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game midnight-club-ii: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game age-of-empires-2-hd-trial: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-san-andreas: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game skyrim-special-edition: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game spore: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dead-cells: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game blasphemous: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game hello-neighbor: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game the-escapists-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game octodad-dadliest-catch: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game haste: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dispatch: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game the-baby-in-yellow: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game tcg-card-shop-simulator: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game mr-president: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game a-game-about-digging-a-hole: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game one-more-lawn: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game machine-party: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-4: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-4-halloween: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-sister-location: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-ultimate-custom-night: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-pizza-simulator: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-frickbears-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game a-bite-at-freddys: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game doom-ii: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game half-life-opposing-force: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game max-payne: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game half-life-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game need-for-speed-porsche-unleashed: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game prince-of-persia-1989: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
### mobile (390×844)

- Status: **FAIL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":false,"no_page_errors":false}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":148,"archiveError":"","storeError":""}
- Store measurement: {"opened":true,"content":true,"closed":true,"note":"SteamStore\n\n✕\nAll\nStrategy\nFirst Person Shooter\nPlatformer\nReal Time Strategy\nAdventure\nAction Adventure\nRacing\nRole Playing\nSandbox\nAction\nOpen World\nHorror\nSports\nMetroidvania\nPu"}
- Search measurement: {"opened":true,"input":true,"closed":true,"note":""}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":1,"recent":15,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner)."}
- Game doom: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":139629,"nonDarkShare":0.471,"meanLuma":35.4,"colorBuckets":327},"inputChangedShare":0.2342,"pauseChangedShare":0.7976}
  - screenshot `docs/console-phase7/steam/screenshots/game-doom-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/doom/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-doom-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/doom/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-doom-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/doom/mobile/steam-after-pause.png`
- Game half-life: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":33584,"nonDarkShare":0.4368,"meanLuma":25.2,"colorBuckets":431},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-half-life-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/half-life/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-half-life-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/half-life/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-half-life-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/half-life/mobile/steam-after-pause.png`
- Game counter-strike-1-6: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":2853,"nonDarkShare":0.9997,"meanLuma":254.9,"colorBuckets":11},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-counter-strike-1-6-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/counter-strike-1-6/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-counter-strike-1-6-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/counter-strike-1-6/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-counter-strike-1-6-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/counter-strike-1-6/mobile/steam-after-pause.png`
- Game quake: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":25283,"nonDarkShare":0.0493,"meanLuma":10,"colorBuckets":255},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/quake/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/quake/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/quake/mobile/steam-after-pause.png`
- Game quake-iii-arena: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":42118,"nonDarkShare":0.7086,"meanLuma":36.6,"colorBuckets":92},"inputChangedShare":0.0641,"pauseChangedShare":0.0158}
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-iii-arena-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/quake-iii-arena/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-iii-arena-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/quake-iii-arena/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-quake-iii-arena-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/quake-iii-arena/mobile/steam-after-pause.png`
- Game the-simpsons-hit-and-run: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":3634,"nonDarkShare":0.0025,"meanLuma":0.7,"colorBuckets":42},"inputChangedShare":0.8732,"pauseChangedShare":0.0017}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-simpsons-hit-and-run-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/the-simpsons-hit-and-run/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-simpsons-hit-and-run-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/the-simpsons-hit-and-run/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-simpsons-hit-and-run-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/the-simpsons-hit-and-run/mobile/steam-after-pause.png`
- Game need-for-speed-most-wanted: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":29095,"nonDarkShare":0.0816,"meanLuma":13.8,"colorBuckets":58},"inputChangedShare":0,"pauseChangedShare":0.0497}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-after-pause.png`
- Game lego-island: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":117435,"nonDarkShare":0.1856,"meanLuma":18.9,"colorBuckets":798},"inputChangedShare":0.2949,"pauseChangedShare":0.028}
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-island-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/lego-island/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-island-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/lego-island/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-island-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/lego-island/mobile/steam-after-pause.png`
- Game diablo: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":273248,"nonDarkShare":0.9543,"meanLuma":36.6,"colorBuckets":396},"inputChangedShare":0.0982,"pauseChangedShare":0.0494}
  - screenshot `docs/console-phase7/steam/screenshots/game-diablo-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/diablo/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-diablo-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/diablo/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-diablo-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/diablo/mobile/steam-after-pause.png`
- Game minecraft-1-8-8: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":67735,"nonDarkShare":0.6402,"meanLuma":50.1,"colorBuckets":307},"inputChangedShare":0.4914,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/mobile/steam-after-pause.png`
- Game the-binding-of-isaac-repentance-plus: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":false} · measurements {"before":{"width":366,"height":738,"bytes":5553,"nonDarkShare":0.0122,"meanLuma":2,"colorBuckets":21},"inputChangedShare":0.0031,"pauseChangedShare":0.0069}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-after-pause.png`
- Game gta-v: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-vice-city: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cricket-07: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game hollow-knight: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game need-for-speed-underground-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game portal: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game no-one-lives-forever: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game crimsonland: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game snail-mail: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game harvest-massive-encounter: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game team-fortress-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game halo-ce-mobile: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game modern-warfare-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game bo1-zombies: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cuphead: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game hotline-miami: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game stardew-valley: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game among-us: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game lethal-company: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game peak: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game rimworld: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game inscryption: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game bendy: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game miside: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game oneshot: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game helltaker: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fez: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game brotato: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game ravenfield: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game lobotomy-corporation: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game scp-containment-breach: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game baldis-birthday-bash: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game boil-noodles-at-night: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dice-a-million: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game man-from-the-window-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game beatblock: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game happy-room: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game ages-of-conflict: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game while-true-learn: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game crashout-crew: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game message-from-deep-space: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dude-stop: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game toasterball: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game lego-racers: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game sonic-mania-plus: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game unreal-tournament-2004: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game baldurs-gate-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game clover-pit: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game cave-story: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game vice-city-online: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game liberty-city-online: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game grand-theft-auto-1997: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game captain-claw: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game kkrieger: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game age-of-empires-trial: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game need-for-speed-iii-hot-pursuit: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game rugby-08: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game pes-2013: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game midnight-club-ii: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game age-of-empires-2-hd-trial: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game gta-san-andreas: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game skyrim-special-edition: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game spore: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dead-cells: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game blasphemous: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game hello-neighbor: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game the-escapists-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game octodad-dadliest-catch: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game haste: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game dispatch: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game the-baby-in-yellow: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game tcg-card-shop-simulator: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game mr-president: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game a-game-about-digging-a-hole: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game one-more-lawn: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game machine-party: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-4: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-4-halloween: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-sister-location: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-ultimate-custom-night: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-pizza-simulator: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game fnaf-frickbears-3: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game a-bite-at-freddys: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game doom-ii: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game half-life-opposing-force: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game max-payne: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game half-life-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game need-for-speed-porsche-unleashed: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game prince-of-persia-1989: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}

## Known limitations and remaining blockers

- back_and_exit: Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=FAIL, mobile=FAIL; game exit checks are in game_execution).
- game_execution: 104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.
- pause_resume: The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.
- asset_vault: At least one claimed game declares asset requirements that this pass did not furnish.
- no_page_errors: Page-origin console/page errors recorded: desktop=3, mobile=2. Console messages logged by an embedded external game page are listed separately under known limitations.
- Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner).
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- A claimed playable game paused its input/picture but the cross-origin frame could not be proven fully frozen; measured pauseChangedShare is in gameExecutions.
- A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.
- An embedded external game page logged 4 console message(s), recorded apart from this console's own page errors: console: Error: this page needs cross-origin isolation — serve it over https or localhost, with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp"
    at main (https://quake-srp.pages.dev/:2624:11) (https://quake-srp.pages.dev/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://gta.rabisco.net/) | console: wasm streaming compile failed: TypeError: WebAssembly compilation aborted: Network error: Response body loading was aborted (https://yikes.pw/portal/hl2_launcher.js) | console: falling back to ArrayBuffer instantiation (https://yikes.pw/portal/hl2_launcher.js)
- An embedded external game page logged 1 console message(s), recorded apart from this console's own page errors: console: Error: this page needs cross-origin isolation — serve it over https or localhost, with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp"
    at main (https://quake-srp.pages.dev/:2624:11) (https://quake-srp.pages.dev/)
- Pause is measured on the frame comparison for the real cross-origin game; see pause_resume and each game runs.

## CI

- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925692) — job id **157833925692** · completed / success · commit `d219de762fefa12c173314d6dc53048f46fcade4`
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157869469314) — job id **157869469314** · in_progress / pending · commit `d219de762fefa12c173314d6dc53048f46fcade4`

## Evidence files

- `docs/console-phase7/steam/REPORT.md`
- `docs/console-phase7/steam/scores.json`
- `docs/console-phase7/steam/runtime-audit.json`
- `docs/console-phase7/steam/runtime-audit-desktop.json`
- `docs/console-phase7/steam/runtime-audit-mobile.json`
- `docs/console-phase7/steam/test-results/desktop.json`
- `docs/console-phase7/steam/test-results/mobile.json`
- `docs/console-phase7/steam/screenshots/`

