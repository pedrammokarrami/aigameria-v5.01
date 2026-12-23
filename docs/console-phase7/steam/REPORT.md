# Steam Desktop — Phase 7 real console validation

Generated: 2026-12-22T19:23:08.413Z · Commit: `079414319caa3b4c68796250ae76c89134a78c28` · Run: 51132090999 · Console status: **FAIL**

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
| back_and_exit | FAIL | Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=FAIL; game exit checks are in game_execution). |
| game_execution | FAIL | 104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games. |
| pause_resume | FAIL | The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game. |
| asset_vault | PARTIAL | At least one claimed game declares asset requirements that this pass did not furnish. |
| unverified_not_labeled_playable | PASS | Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status. |
| gamepad_controller | PASS | desktop: Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner). mobile: Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner). Gamepad input was injected as a synthetic standard pad through navigator.getGamepads; the CI runner has no physical pad, while pointer and keyboard input were exercised directly. |
| no_page_errors | FAIL | Page-origin console/page errors recorded: desktop=1, mobile=1. Console messages logged by an embedded external game page are listed separately under known limitations. |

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
| gta-v | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://playgta5.com/ |
| gta-vice-city | native | FAIL | FAIL | held / held | none required | https://gta.rabisco.net/ |
| fnaf | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://fnaffree.io/ |
| cricket-07 | native | FAIL | PARTIAL | held / supported, frame moved | none required | https://cricket07.dhaiwat.com/ |
| hollow-knight | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/hollow-knight |
| need-for-speed-underground-2 | native | PARTIAL | PASS | supported, frame moved / held | none required | https://play.gamesportedtobrowser.com/p/need-for-speed-underground-2 |
| portal | native | FAIL | PASS | held / held | none required | https://yikes.pw/portal/ |
| no-one-lives-forever | native | PARTIAL | FAIL | supported, frame moved / supported, frame moved | none required | https://playnolf.com/play/ |
| crimsonland | native | PASS | PASS | held / held | none required | https://crimson.land/play/ |
| snail-mail | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://snail.banteg.xyz/ |
| harvest-massive-encounter | native | FAIL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://harvest.banteg.xyz/ |
| team-fortress-2 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/team-fortress-2 |
| halo-ce-mobile | native | PASS | PARTIAL | held / supported, frame moved | The game disc and files from the copy you own (INXANITY marks this port "Needs your disc"). | https://www.hcemobile.com/ |
| modern-warfare-2 | native | FAIL | FAIL | held / held | none required | https://iw4browse.iw4b.workers.dev/ |
| bo1-zombies | native | PASS | PASS | held / held | none required | https://vel.gg/bsz |
| cuphead | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://cup.lauta.site/ |
| hotline-miami | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/hotline-miami |
| stardew-valley | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/stardew-valley |
| among-us | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/amongus/index.html |
| lethal-company | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/lethal-company |
| peak | native | FAIL | FAIL | held / supported, frame moved | none required | https://wasm.rip/files/peak/PEAK.html |
| rimworld | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/rimworld/index.html |
| inscryption | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/inscryption |
| bendy | native | PASS | PASS | held / held | none required | https://funny-school.github.io/game/bendyandtheinkmachine/ |
| miside | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/miside/miside.html |
| oneshot | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/oneshot-wme/index.html |
| helltaker | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/helltaker |
| fez | native | FAIL | FAIL | held / supported, frame moved | none required | https://wasm.rip/files/FEZ/fez.html |
| brotato | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/bpac/index.html |
| ravenfield | native | PASS | PASS | held / held | none required | https://play.gamesportedtobrowser.com/p/ravenfield |
| lobotomy-corporation | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/lobotomy-corporation |
| scp-containment-breach | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/scp/index.html |
| baldis-birthday-bash | native | FAIL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/birthdaybash/index.html |
| boil-noodles-at-night | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/boilnoodles/index.html |
| dice-a-million | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/dice-a-million |
| man-from-the-window-2 | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/MFDW2/index.html |
| beatblock | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/beatblock/index.html |
| happy-room | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/happy-room/index.html |
| ages-of-conflict | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/ages-of-conflict |
| while-true-learn | native | FAIL | FAIL | held / supported, frame moved | none required | https://wasm.rip/files/wtl/index.html |
| crashout-crew | native | FAIL | FAIL | supported, frame moved / held | none required | https://wasm.rip/files/cc/index.html |
| message-from-deep-space | native | FAIL | FAIL | held / held | none required | https://dashiellbenton.github.io/ports/tmfds/ |
| dude-stop | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/dudestop/index.html |
| toasterball | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/toasterball/index.html |
| gta-2 | native | PASS | PASS | held / held | none required | https://m1stermo.github.io/gta2/ |
| lego-racers | native | FAIL | PASS | supported, frame moved / held | none required | https://steponit.online/ |
| sonic-mania-plus | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/sonic-mania-plus |
| unreal-tournament-2004 | native | PASS | PASS | held / held | none required | https://ut2004.dev/ |
| baldurs-gate-2 | native | FAIL | FAIL | held / held | none required | https://truffled.lol/games/baldurs-gate-2/index.html |
| clover-pit | native | PARTIAL | FAIL | supported, frame moved / held | none required | https://genizymath.github.io/games/clover-pit/ |
| cave-story | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/cave-story |
| vice-city-online | native | PASS | FAIL | held / unsupported | none required | https://vco.wtf/ |
| liberty-city-online | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.libertycityonline.co.uk/ |
| grand-theft-auto-1997 | native | PASS | FAIL | held / unsupported | none required | https://lanparty.lnq.to/gta |
| captain-claw | native | FAIL | FAIL | supported, frame moved / unsupported | none required | https://captainclawnet.github.io/Claw2/ |
| kkrieger | native | FAIL | FAIL | held / unsupported | none required | https://kznsq.github.io/kkrieger-web/ |
| age-of-empires-trial | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://berrry.wine/?app=aoe1 |
| need-for-speed-iii-hot-pursuit | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://nfs3.xyz/ |
| rugby-08 | native | FAIL | FAIL | held / unsupported | none required | https://mitchivin.github.io/rugby08/ |
| pes-2013 | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/pes-2013 |
| midnight-club-ii | native | PASS | FAIL | held / unsupported | none required | https://mcii.online/ |
| age-of-empires-2-hd-trial | native | FAIL | FAIL | held / unsupported | The game files from the copy you own; AIGAMERIA bundles none of them. | https://shellbear.me/aoe2/ |
| gta-san-andreas | native | FAIL | FAIL | held / unsupported | none required | https://gta.galavic.world/ |
| skyrim-special-edition | native | FAIL | FAIL | held / unsupported | none required | https://ps2.playtab.fun/R_SKR/ |
| spore | native | FAIL | FAIL | held / unsupported | none required | https://sp0re.site/ |
| dead-cells | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://dead-cells-webport.pages.dev/ |
| blasphemous | native | FAIL | FAIL | held / unsupported | none required | https://blasphomeus-webport.pages.dev/ |
| hello-neighbor | native | PASS | FAIL | held / unsupported | none required | https://hellowebassembly.pages.dev/ |
| the-escapists-2 | native | FAIL | FAIL | supported, frame moved / unsupported | none required | https://escapists2.riddy.workers.dev/ |
| octodad-dadliest-catch | native | FAIL | FAIL | held / unsupported | none required | https://octodad.zaddy.space/ |
| haste | native | FAIL | FAIL | held / unsupported | none required | https://hastewebport.pages.dev/ |
| dispatch | native | FAIL | FAIL | held / unsupported | none required | https://dispatch.zaddy.space/ |
| the-baby-in-yellow | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/the-baby-in-yellow |
| tcg-card-shop-simulator | native | PASS | FAIL | held / unsupported | none required | https://iordbeerus.github.io/TGC-CARD-GAME/ |
| mr-president | native | FAIL | FAIL | held / unsupported | none required | https://down1oads.github.io/mrport/ |
| a-game-about-digging-a-hole | native | FAIL | FAIL | held / unsupported | none required | https://gameaboutdigging.pages.dev/ |
| one-more-lawn | native | FAIL | FAIL | unsupported / unsupported | none required | https://oml.zaddy.space/ |
| machine-party | native | FAIL | FAIL | held / unsupported | none required | https://ps2.playtab.fun/mparty/ |
| fnaf-2 | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-2 |
| fnaf-3 | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-3 |
| fnaf-4 | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-4 |
| fnaf-4-halloween | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-4-halloween |
| fnaf-sister-location | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-sister-location |
| fnaf-ultimate-custom-night | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-ultimate-custom-night |
| fnaf-pizza-simulator | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-pizza-simulator |
| fnaf-frickbears-3 | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/fnaf-frickbears-3 |
| a-bite-at-freddys | native | PARTIAL | FAIL | supported, frame moved / unsupported | none required | https://play.gamesportedtobrowser.com/p/a-bite-at-freddys |
| doom-ii | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/doom-ii |
| half-life-opposing-force | native | FAIL | FAIL | unsupported / unsupported | none required | https://play.gamesportedtobrowser.com/p/half-life-opposing-force |
| max-payne | native | FAIL | FAIL | unsupported / unsupported | none required | https://maxpayne.cc/ |
| half-life-2 | native | FAIL | FAIL | unsupported / unsupported | none required | https://lucasigel.com/hl2 |
| need-for-speed-porsche-unleashed | native | FAIL | FAIL | unsupported / unsupported | none required | https://nfspu.com/ |
| prince-of-persia-1989 | native | FAIL | FAIL | unsupported / unsupported | none required | https://princejs.com/ |

## Real runtime checks

### desktop (1280×800)

- Status: **FAIL**
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":false}`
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
- Game quake-iii-arena: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":67907,"nonDarkShare":0.4247,"meanLuma":23.9,"colorBuckets":79},"inputChangedShare":0.0084,"pauseChangedShare":0.0072}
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
- Game need-for-speed-most-wanted: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":26232,"nonDarkShare":0.0338,"meanLuma":5.2,"colorBuckets":45},"inputChangedShare":0.0219,"pauseChangedShare":0.0229}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-after-pause.png`
- Game lego-island: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":190058,"nonDarkShare":0.103,"meanLuma":10.3,"colorBuckets":697},"inputChangedShare":0.1509,"pauseChangedShare":0.0412}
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
- Game the-binding-of-isaac-repentance-plus: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":7246,"nonDarkShare":0.0063,"meanLuma":1.1,"colorBuckets":20},"inputChangedShare":0.0031,"pauseChangedShare":0.0044}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-after-pause.png`
- Game gta-v: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":492156,"nonDarkShare":0.5778,"meanLuma":91.6,"colorBuckets":386},"inputChangedShare":0.087,"pauseChangedShare":0.1729}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-v/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/gta-v/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-v/desktop/steam-after-pause.png`
- Game gta-vice-city: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":false,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":13459,"nonDarkShare":0.0677,"meanLuma":1.8,"colorBuckets":162},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/desktop/steam-after-pause.png`
- Game fnaf: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":170516,"nonDarkShare":0.4428,"meanLuma":15.4,"colorBuckets":604},"inputChangedShare":0.4994,"pauseChangedShare":0.3552}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-after-pause.png`
- Game cricket-07: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":158066,"nonDarkShare":0.1591,"meanLuma":17.1,"colorBuckets":229},"inputChangedShare":0,"pauseChangedShare":0.0056}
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
- Game portal: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":16428,"nonDarkShare":0.0162,"meanLuma":12.8,"colorBuckets":104},"inputChangedShare":0.0006,"pauseChangedShare":0.0007}
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-after-pause.png`
- Game no-one-lives-forever: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":216339,"nonDarkShare":0.8712,"meanLuma":23.5,"colorBuckets":71},"inputChangedShare":0.8992,"pauseChangedShare":0.8542}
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
- Game snail-mail: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":243035,"nonDarkShare":0.6735,"meanLuma":28.2,"colorBuckets":719},"inputChangedShare":1,"pauseChangedShare":0.2577}
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-after-pause.png`
- Game harvest-massive-encounter: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":437054,"nonDarkShare":0.4212,"meanLuma":20.8,"colorBuckets":426},"inputChangedShare":0.0917,"pauseChangedShare":0.1569}
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/desktop/steam-after-pause.png`
- Game team-fortress-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":184087,"nonDarkShare":0.3855,"meanLuma":29.6,"colorBuckets":273},"inputChangedShare":0.4256,"pauseChangedShare":0.4256}
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/desktop/steam-after-pause.png`
- Game halo-ce-mobile: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":709680,"nonDarkShare":0.4171,"meanLuma":40.2,"colorBuckets":255},"inputChangedShare":0.2492,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/desktop/steam-after-pause.png`
- Game modern-warfare-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4371,"nonDarkShare":0.9999,"meanLuma":255,"colorBuckets":8},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-modern-warfare-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/modern-warfare-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-modern-warfare-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/modern-warfare-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-modern-warfare-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/modern-warfare-2/desktop/steam-after-pause.png`
- Game bo1-zombies: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":640571,"nonDarkShare":0.3558,"meanLuma":34.6,"colorBuckets":349},"inputChangedShare":0.0022,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-bo1-zombies-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/bo1-zombies/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bo1-zombies-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/bo1-zombies/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bo1-zombies-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/bo1-zombies/desktop/steam-after-pause.png`
- Game cuphead: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":130533,"nonDarkShare":0.1432,"meanLuma":15.9,"colorBuckets":99},"inputChangedShare":0.2102,"pauseChangedShare":0.0557}
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead/desktop/steam-after-pause.png`
- Game hotline-miami: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":136543,"nonDarkShare":0.2708,"meanLuma":27.8,"colorBuckets":243},"inputChangedShare":0.3536,"pauseChangedShare":0.3536}
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hotline-miami/desktop/steam-after-pause.png`
- Game stardew-valley: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":193649,"nonDarkShare":0.3807,"meanLuma":30.6,"colorBuckets":303},"inputChangedShare":0.4195,"pauseChangedShare":0.4195}
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/stardew-valley/desktop/steam-after-pause.png`
- Game among-us: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":376274,"nonDarkShare":0.2897,"meanLuma":33.5,"colorBuckets":1003},"inputChangedShare":0.6498,"pauseChangedShare":0.0625}
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/among-us/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/among-us/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/among-us/desktop/steam-after-pause.png`
- Game lethal-company: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":142467,"nonDarkShare":0.2819,"meanLuma":28.6,"colorBuckets":258},"inputChangedShare":0.3536,"pauseChangedShare":0.3536}
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/lethal-company/desktop/steam-after-pause.png`
- Game peak: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12618,"nonDarkShare":0.0041,"meanLuma":0.4,"colorBuckets":105},"inputChangedShare":0.0004,"pauseChangedShare":0.0035}
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/peak/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/peak/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/peak/desktop/steam-after-pause.png`
- Game rimworld: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":8164,"nonDarkShare":0.9999,"meanLuma":33.7,"colorBuckets":21},"inputChangedShare":0,"pauseChangedShare":0.0002}
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/rimworld/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/rimworld/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/rimworld/desktop/steam-after-pause.png`
- Game inscryption: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":132318,"nonDarkShare":0.2451,"meanLuma":27.8,"colorBuckets":262},"inputChangedShare":0.3157,"pauseChangedShare":0.3157}
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/inscryption/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/inscryption/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/inscryption/desktop/steam-after-pause.png`
- Game bendy: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":125014,"nonDarkShare":0.815,"meanLuma":33,"colorBuckets":525},"inputChangedShare":0.0032,"pauseChangedShare":0.0013}
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/bendy/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/bendy/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/bendy/desktop/steam-after-pause.png`
- Game miside: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4126,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0.9999,"pauseChangedShare":0.9998}
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/miside/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/miside/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/miside/desktop/steam-after-pause.png`
- Game oneshot: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12846,"nonDarkShare":0.0071,"meanLuma":10.5,"colorBuckets":121},"inputChangedShare":0.0004,"pauseChangedShare":0.0004}
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/oneshot/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/oneshot/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/oneshot/desktop/steam-after-pause.png`
- Game helltaker: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":153319,"nonDarkShare":0.3079,"meanLuma":28.1,"colorBuckets":269},"inputChangedShare":0.3258,"pauseChangedShare":0.3258}
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/helltaker/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/helltaker/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/helltaker/desktop/steam-after-pause.png`
- Game fez: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":7213,"nonDarkShare":0.0041,"meanLuma":0.5,"colorBuckets":66},"inputChangedShare":0.0046,"pauseChangedShare":0.0096}
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fez/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fez/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fez/desktop/steam-after-pause.png`
- Game brotato: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12945,"nonDarkShare":0.0037,"meanLuma":0.1,"colorBuckets":21},"inputChangedShare":0.0058,"pauseChangedShare":0.8943}
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/brotato/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/brotato/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/brotato/desktop/steam-after-pause.png`
- Game ravenfield: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":281533,"nonDarkShare":0.3131,"meanLuma":26.1,"colorBuckets":217},"inputChangedShare":0.3165,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/ravenfield/desktop/steam-after-pause.png`
- Game lobotomy-corporation: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":188012,"nonDarkShare":0.2893,"meanLuma":29.1,"colorBuckets":285},"inputChangedShare":0.3263,"pauseChangedShare":0.3263}
  - screenshot `docs/console-phase7/steam/screenshots/game-lobotomy-corporation-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/lobotomy-corporation/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lobotomy-corporation-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/lobotomy-corporation/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lobotomy-corporation-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/lobotomy-corporation/desktop/steam-after-pause.png`
- Game scp-containment-breach: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4126,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-scp-containment-breach-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/scp-containment-breach/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-scp-containment-breach-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/scp-containment-breach/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-scp-containment-breach-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/scp-containment-breach/desktop/steam-after-pause.png`
- Game baldis-birthday-bash: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":5921,"nonDarkShare":0.001,"meanLuma":0.2,"colorBuckets":40},"inputChangedShare":0.0577,"pauseChangedShare":0.0565}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/desktop/steam-after-pause.png`
- Game boil-noodles-at-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":20564,"nonDarkShare":0.3003,"meanLuma":75.3,"colorBuckets":88},"inputChangedShare":0.0052,"pauseChangedShare":0.1021}
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/desktop/steam-after-pause.png`
- Game dice-a-million: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":147420,"nonDarkShare":0.3297,"meanLuma":28.5,"colorBuckets":281},"inputChangedShare":0.369,"pauseChangedShare":0.369}
  - screenshot `docs/console-phase7/steam/screenshots/game-dice-a-million-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dice-a-million/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dice-a-million-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dice-a-million/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dice-a-million-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dice-a-million/desktop/steam-after-pause.png`
- Game man-from-the-window-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":8165,"nonDarkShare":0.9999,"meanLuma":33.7,"colorBuckets":21},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-man-from-the-window-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/man-from-the-window-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-man-from-the-window-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/man-from-the-window-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-man-from-the-window-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/man-from-the-window-2/desktop/steam-after-pause.png`
- Game beatblock: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":10053,"nonDarkShare":0.0075,"meanLuma":0.7,"colorBuckets":14},"inputChangedShare":0.0042,"pauseChangedShare":0.9486}
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/beatblock/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/beatblock/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/beatblock/desktop/steam-after-pause.png`
- Game happy-room: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":9118,"nonDarkShare":0.9999,"meanLuma":33.8,"colorBuckets":24},"inputChangedShare":0.9986,"pauseChangedShare":0.0376}
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/happy-room/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/happy-room/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/happy-room/desktop/steam-after-pause.png`
- Game ages-of-conflict: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":139055,"nonDarkShare":0.4368,"meanLuma":32.4,"colorBuckets":273},"inputChangedShare":0.488,"pauseChangedShare":0.488}
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/desktop/steam-after-pause.png`
- Game while-true-learn: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":10549,"nonDarkShare":0.0042,"meanLuma":17.2,"colorBuckets":62},"inputChangedShare":0,"pauseChangedShare":0.0028}
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/while-true-learn/desktop/steam-after-pause.png`
- Game crashout-crew: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4248,"nonDarkShare":0.0018,"meanLuma":0.2,"colorBuckets":5},"inputChangedShare":0.0008,"pauseChangedShare":0.9999}
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/crashout-crew/desktop/steam-after-pause.png`
- Game message-from-deep-space: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12321,"nonDarkShare":0.0044,"meanLuma":0.4,"colorBuckets":104},"inputChangedShare":0.001,"pauseChangedShare":0.0028}
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/desktop/steam-after-pause.png`
- Game dude-stop: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":17616,"nonDarkShare":0.0082,"meanLuma":0.8,"colorBuckets":28},"inputChangedShare":0.0063,"pauseChangedShare":0.0066}
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dude-stop/desktop/steam-after-pause.png`
- Game toasterball: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12140,"nonDarkShare":0.0039,"meanLuma":0.4,"colorBuckets":114},"inputChangedShare":0.0003,"pauseChangedShare":0.0029}
  - screenshot `docs/console-phase7/steam/screenshots/game-toasterball-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/toasterball/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-toasterball-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/toasterball/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-toasterball-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/toasterball/desktop/steam-after-pause.png`
- Game gta-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":91424,"nonDarkShare":0.7812,"meanLuma":31.6,"colorBuckets":483},"inputChangedShare":0.53,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/gta-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-2/desktop/steam-after-pause.png`
- Game lego-racers: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":707738,"nonDarkShare":0.873,"meanLuma":43.7,"colorBuckets":1345},"inputChangedShare":0.0073}
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/desktop/steam-after-input.png`
- Game sonic-mania-plus: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":198760,"nonDarkShare":0.4107,"meanLuma":29.5,"colorBuckets":371},"inputChangedShare":0.471,"pauseChangedShare":0.471}
  - screenshot `docs/console-phase7/steam/screenshots/game-sonic-mania-plus-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/sonic-mania-plus/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-sonic-mania-plus-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/sonic-mania-plus/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-sonic-mania-plus-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/sonic-mania-plus/desktop/steam-after-pause.png`
- Game unreal-tournament-2004: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":32898,"nonDarkShare":0.1611,"meanLuma":10.7,"colorBuckets":244},"inputChangedShare":0.0137,"pauseChangedShare":0.0024}
  - screenshot `docs/console-phase7/steam/screenshots/game-unreal-tournament-2004-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/unreal-tournament-2004/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-unreal-tournament-2004-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/unreal-tournament-2004/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-unreal-tournament-2004-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/unreal-tournament-2004/desktop/steam-after-pause.png`
- Game baldurs-gate-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4126,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0.0046,"pauseChangedShare":0.0047}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/desktop/steam-after-pause.png`
- Game clover-pit: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":13050,"nonDarkShare":0.493,"meanLuma":19.3,"colorBuckets":56},"inputChangedShare":0.003,"pauseChangedShare":0.0537}
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/clover-pit/desktop/steam-after-pause.png`
- Game cave-story: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":186907,"nonDarkShare":0.3895,"meanLuma":29,"colorBuckets":251},"inputChangedShare":0.3706,"pauseChangedShare":0.3706}
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cave-story/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cave-story/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cave-story/desktop/steam-after-pause.png`
- Game vice-city-online: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":728131,"nonDarkShare":0.7399,"meanLuma":43.7,"colorBuckets":1108},"inputChangedShare":0.2973,"pauseChangedShare":0.0004}
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/vice-city-online/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/vice-city-online/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/vice-city-online/desktop/steam-after-pause.png`
- Game liberty-city-online: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":555083,"nonDarkShare":0.8506,"meanLuma":60.1,"colorBuckets":272},"inputChangedShare":0.0078,"pauseChangedShare":0.0232}
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/desktop/steam-after-pause.png`
- Game grand-theft-auto-1997: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":213926,"nonDarkShare":0.9564,"meanLuma":35.5,"colorBuckets":541},"inputChangedShare":0.5696,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/desktop/steam-after-pause.png`
- Game captain-claw: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":23965,"nonDarkShare":0.0117,"meanLuma":1.5,"colorBuckets":128},"inputChangedShare":0.0065,"pauseChangedShare":0.0103}
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/captain-claw/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/captain-claw/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/captain-claw/desktop/steam-after-pause.png`
- Game kkrieger: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":20599,"nonDarkShare":0.012,"meanLuma":3.3,"colorBuckets":33},"inputChangedShare":0.0938,"pauseChangedShare":0.0014}
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/kkrieger/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/kkrieger/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/kkrieger/desktop/steam-after-pause.png`
- Game age-of-empires-trial: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":22272,"nonDarkShare":0.9947,"meanLuma":106.5,"colorBuckets":122},"inputChangedShare":0.9994,"pauseChangedShare":0.5634}
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/desktop/steam-after-pause.png`
- Game need-for-speed-iii-hot-pursuit: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":262817,"nonDarkShare":0.9913,"meanLuma":43.3,"colorBuckets":414},"inputChangedShare":0.6638,"pauseChangedShare":0.0597}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-iii-hot-pursuit-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-iii-hot-pursuit/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-iii-hot-pursuit-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-iii-hot-pursuit/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-iii-hot-pursuit-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-iii-hot-pursuit/desktop/steam-after-pause.png`
- Game rugby-08: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":13789,"nonDarkShare":0.6933,"meanLuma":14.8,"colorBuckets":156},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-rugby-08-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/rugby-08/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rugby-08-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/rugby-08/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rugby-08-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/rugby-08/desktop/steam-after-pause.png`
- Game pes-2013: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":197041,"nonDarkShare":0.4354,"meanLuma":30.9,"colorBuckets":275},"inputChangedShare":0.4365,"pauseChangedShare":0.4365}
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/pes-2013/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/pes-2013/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/pes-2013/desktop/steam-after-pause.png`
- Game midnight-club-ii: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":572333,"nonDarkShare":0.9979,"meanLuma":51.5,"colorBuckets":508},"inputChangedShare":0.7607,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-midnight-club-ii-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-ii/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-midnight-club-ii-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-ii/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-midnight-club-ii-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/midnight-club-ii/desktop/steam-after-pause.png`
- Game age-of-empires-2-hd-trial: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":316838,"nonDarkShare":0.9998,"meanLuma":23.4,"colorBuckets":301},"inputChangedShare":0,"pauseChangedShare":0.0084}
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-2-hd-trial-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-2-hd-trial/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-2-hd-trial-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-2-hd-trial/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-2-hd-trial-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/age-of-empires-2-hd-trial/desktop/steam-after-pause.png`
- Game gta-san-andreas: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":51575,"nonDarkShare":0.9999,"meanLuma":250.9,"colorBuckets":261},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-san-andreas-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-san-andreas-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-san-andreas-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas/desktop/steam-after-pause.png`
- Game skyrim-special-edition: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":148758,"nonDarkShare":0.1984,"meanLuma":16.3,"colorBuckets":294},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-skyrim-special-edition-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/skyrim-special-edition/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-skyrim-special-edition-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/skyrim-special-edition/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-skyrim-special-edition-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/skyrim-special-edition/desktop/steam-after-pause.png`
- Game spore: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":17829,"nonDarkShare":0.0074,"meanLuma":0.6,"colorBuckets":119},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-spore-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/spore/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-spore-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/spore/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-spore-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/spore/desktop/steam-after-pause.png`
- Game dead-cells: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":26780,"nonDarkShare":0.9964,"meanLuma":20.4,"colorBuckets":64},"inputChangedShare":0.0409,"pauseChangedShare":0.1543}
  - screenshot `docs/console-phase7/steam/screenshots/game-dead-cells-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dead-cells/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dead-cells-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dead-cells/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dead-cells-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dead-cells/desktop/steam-after-pause.png`
- Game blasphemous: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":8470,"nonDarkShare":0.0092,"meanLuma":2,"colorBuckets":15},"inputChangedShare":0.0169,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-blasphemous-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/blasphemous/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-blasphemous-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/blasphemous/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-blasphemous-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/blasphemous/desktop/steam-after-pause.png`
- Game hello-neighbor: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":657985,"nonDarkShare":0.8633,"meanLuma":41.4,"colorBuckets":251},"inputChangedShare":0.0017,"pauseChangedShare":0.0012}
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/desktop/steam-after-pause.png`
- Game the-escapists-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":17186,"nonDarkShare":0.0042,"meanLuma":17.3,"colorBuckets":127},"inputChangedShare":0.0002,"pauseChangedShare":1}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/desktop/steam-after-pause.png`
- Game octodad-dadliest-catch: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":6033,"nonDarkShare":0.0029,"meanLuma":0.2,"colorBuckets":42},"inputChangedShare":0.0036,"pauseChangedShare":0.0006}
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/desktop/steam-after-pause.png`
- Game haste: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":25852,"nonDarkShare":0.0135,"meanLuma":1.2,"colorBuckets":120},"inputChangedShare":0.0001,"pauseChangedShare":0.0088}
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/haste/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/haste/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/haste/desktop/steam-after-pause.png`
- Game dispatch: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":7230,"nonDarkShare":0.0023,"meanLuma":0.3,"colorBuckets":57},"inputChangedShare":0.0006,"pauseChangedShare":0.0017}
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dispatch/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dispatch/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dispatch/desktop/steam-after-pause.png`
- Game the-baby-in-yellow: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":171632,"nonDarkShare":0.3825,"meanLuma":30.2,"colorBuckets":274},"inputChangedShare":0.4339,"pauseChangedShare":0.4339}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/desktop/steam-after-pause.png`
- Game tcg-card-shop-simulator: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":231690,"nonDarkShare":0.4332,"meanLuma":18.8,"colorBuckets":134},"inputChangedShare":0.0054,"pauseChangedShare":0.0032}
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/desktop/steam-after-pause.png`
- Game mr-president: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":20029,"nonDarkShare":0.0095,"meanLuma":1,"colorBuckets":177},"inputChangedShare":0.0004,"pauseChangedShare":0.0015}
  - screenshot `docs/console-phase7/steam/screenshots/game-mr-president-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/mr-president/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-mr-president-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/mr-president/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-mr-president-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/mr-president/desktop/steam-after-pause.png`
- Game a-game-about-digging-a-hole: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":651522,"nonDarkShare":0.6044,"meanLuma":71.8,"colorBuckets":561},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-a-game-about-digging-a-hole-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/a-game-about-digging-a-hole/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-game-about-digging-a-hole-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/a-game-about-digging-a-hole/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-game-about-digging-a-hole-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/a-game-about-digging-a-hole/desktop/steam-after-pause.png`
- Game one-more-lawn: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game machine-party: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":384462,"nonDarkShare":0.9094,"meanLuma":44.8,"colorBuckets":502},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-machine-party-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/machine-party/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-machine-party-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/machine-party/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-machine-party-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/machine-party/desktop/steam-after-pause.png`
- Game fnaf-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":222745,"nonDarkShare":0.2481,"meanLuma":22.5,"colorBuckets":217},"inputChangedShare":0.025,"pauseChangedShare":0.1226}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-2/desktop/steam-after-pause.png`
- Game fnaf-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":220841,"nonDarkShare":0.2137,"meanLuma":21.8,"colorBuckets":194},"inputChangedShare":0.0249,"pauseChangedShare":0.1125}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-3/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-3/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-3/desktop/steam-after-pause.png`
- Game fnaf-4: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":176602,"nonDarkShare":0.2806,"meanLuma":23.5,"colorBuckets":193},"inputChangedShare":0.0246,"pauseChangedShare":0.1506}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-4/desktop/steam-after-pause.png`
- Game fnaf-4-halloween: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":171641,"nonDarkShare":0.2427,"meanLuma":23,"colorBuckets":172},"inputChangedShare":0.0289,"pauseChangedShare":0.1248}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/desktop/steam-after-pause.png`
- Game fnaf-sister-location: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":155814,"nonDarkShare":0.1827,"meanLuma":20.6,"colorBuckets":156},"inputChangedShare":0.0278,"pauseChangedShare":0.0987}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/desktop/steam-after-pause.png`
- Game fnaf-ultimate-custom-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":274803,"nonDarkShare":0.2049,"meanLuma":21.2,"colorBuckets":200},"inputChangedShare":0.0246,"pauseChangedShare":0.1095}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/desktop/steam-after-pause.png`
- Game fnaf-pizza-simulator: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":170622,"nonDarkShare":0.2283,"meanLuma":22,"colorBuckets":252},"inputChangedShare":0.0308,"pauseChangedShare":0.0753}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/desktop/steam-after-pause.png`
- Game fnaf-frickbears-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":195365,"nonDarkShare":0.2709,"meanLuma":23.9,"colorBuckets":171},"inputChangedShare":0.0253,"pauseChangedShare":0.1969}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/desktop/steam-after-pause.png`
- Game a-bite-at-freddys: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":242351,"nonDarkShare":0.2557,"meanLuma":22.3,"colorBuckets":201},"inputChangedShare":0.0232,"pauseChangedShare":0.1341}
  - screenshot `docs/console-phase7/steam/screenshots/game-a-bite-at-freddys-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/a-bite-at-freddys/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-bite-at-freddys-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/a-bite-at-freddys/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-bite-at-freddys-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/a-bite-at-freddys/desktop/steam-after-pause.png`
- Game doom-ii: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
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
- Game doom: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":139640,"nonDarkShare":0.471,"meanLuma":35.4,"colorBuckets":327},"inputChangedShare":0.2342,"pauseChangedShare":0.7976}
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
- Game quake-iii-arena: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":42117,"nonDarkShare":0.7086,"meanLuma":36.6,"colorBuckets":92},"inputChangedShare":0.0641,"pauseChangedShare":0.0158}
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
- Game need-for-speed-most-wanted: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":27376,"nonDarkShare":0.0816,"meanLuma":13.8,"colorBuckets":55},"inputChangedShare":0,"pauseChangedShare":0.0497}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-after-pause.png`
- Game lego-island: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":115222,"nonDarkShare":0.1816,"meanLuma":18.5,"colorBuckets":796},"inputChangedShare":0.2905,"pauseChangedShare":0.028}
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
- Game the-binding-of-isaac-repentance-plus: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":5500,"nonDarkShare":0.0118,"meanLuma":2,"colorBuckets":21},"inputChangedShare":0.0049,"pauseChangedShare":0.0053}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-after-pause.png`
- Game gta-v: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":85654,"nonDarkShare":0.1762,"meanLuma":27.5,"colorBuckets":301},"inputChangedShare":0.024,"pauseChangedShare":0.052}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/gta-v/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/gta-v/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-v-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-v/mobile/steam-after-pause.png`
- Game gta-vice-city: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":false,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":11800,"nonDarkShare":0.0965,"meanLuma":3,"colorBuckets":272},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-vice-city-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-vice-city/mobile/steam-after-pause.png`
- Game fnaf: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":32069,"nonDarkShare":0.3758,"meanLuma":11.6,"colorBuckets":293},"inputChangedShare":0.2116,"pauseChangedShare":0.1536}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf/mobile/steam-after-pause.png`
- Game cricket-07: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":46882,"nonDarkShare":0.1342,"meanLuma":16.2,"colorBuckets":221},"inputChangedShare":0.107,"pauseChangedShare":0.0126}
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cricket-07/mobile/steam-after-pause.png`
- Game hollow-knight: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":77917,"nonDarkShare":0.6302,"meanLuma":43,"colorBuckets":358},"inputChangedShare":0.006,"pauseChangedShare":0.38}
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hollow-knight/mobile/steam-after-pause.png`
- Game need-for-speed-underground-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":68110,"nonDarkShare":0.4938,"meanLuma":35.1,"colorBuckets":290},"inputChangedShare":0.4031,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/mobile/steam-after-pause.png`
- Game portal: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":14258,"nonDarkShare":0.0424,"meanLuma":15.3,"colorBuckets":141},"inputChangedShare":0.0018,"pauseChangedShare":0.0019}
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/portal/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/portal/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/portal/mobile/steam-after-pause.png`
- Game no-one-lives-forever: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":22737,"nonDarkShare":0.0711,"meanLuma":11.4,"colorBuckets":64},"inputChangedShare":0,"pauseChangedShare":0.8606}
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/mobile/steam-after-pause.png`
- Game crimsonland: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":25496,"nonDarkShare":0.0467,"meanLuma":12.7,"colorBuckets":159},"inputChangedShare":0.0036,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/crimsonland/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/crimsonland/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/crimsonland/mobile/steam-after-pause.png`
- Game snail-mail: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":76492,"nonDarkShare":0.3584,"meanLuma":15,"colorBuckets":540},"inputChangedShare":1,"pauseChangedShare":0.0919}
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/snail-mail/mobile/steam-after-pause.png`
- Game harvest-massive-encounter: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":202539,"nonDarkShare":0.3966,"meanLuma":23.7,"colorBuckets":238},"inputChangedShare":0.1701,"pauseChangedShare":0.2479}
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/mobile/steam-after-pause.png`
- Game team-fortress-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":92784,"nonDarkShare":0.6596,"meanLuma":45.7,"colorBuckets":384},"inputChangedShare":0.0059,"pauseChangedShare":0.4103}
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/mobile/steam-after-pause.png`
- Game halo-ce-mobile: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":250932,"nonDarkShare":0.7361,"meanLuma":73.8,"colorBuckets":268},"inputChangedShare":0.5935,"pauseChangedShare":0.2026}
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/mobile/steam-after-pause.png`
- Game modern-warfare-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":2853,"nonDarkShare":0.9997,"meanLuma":254.9,"colorBuckets":11},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-modern-warfare-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/modern-warfare-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-modern-warfare-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/modern-warfare-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-modern-warfare-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/modern-warfare-2/mobile/steam-after-pause.png`
- Game bo1-zombies: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":154396,"nonDarkShare":0.4758,"meanLuma":79.3,"colorBuckets":260},"inputChangedShare":0.2824,"pauseChangedShare":0.0062}
  - screenshot `docs/console-phase7/steam/screenshots/game-bo1-zombies-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/bo1-zombies/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bo1-zombies-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/bo1-zombies/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bo1-zombies-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/bo1-zombies/mobile/steam-after-pause.png`
- Game cuphead: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":49380,"nonDarkShare":0.1792,"meanLuma":27.3,"colorBuckets":112},"inputChangedShare":0.211,"pauseChangedShare":0.106}
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead/mobile/steam-after-pause.png`
- Game hotline-miami: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":66199,"nonDarkShare":0.4157,"meanLuma":41.5,"colorBuckets":349},"inputChangedShare":0.006,"pauseChangedShare":0.3042}
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hotline-miami/mobile/steam-after-pause.png`
- Game stardew-valley: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":98783,"nonDarkShare":0.6439,"meanLuma":47.5,"colorBuckets":394},"inputChangedShare":0.006,"pauseChangedShare":0.3834}
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/stardew-valley/mobile/steam-after-pause.png`
- Game among-us: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":137419,"nonDarkShare":0.2732,"meanLuma":32.2,"colorBuckets":893},"inputChangedShare":0.9654,"pauseChangedShare":0.1427}
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/among-us/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/among-us/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/among-us/mobile/steam-after-pause.png`
- Game lethal-company: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":65542,"nonDarkShare":0.4355,"meanLuma":42.6,"colorBuckets":345},"inputChangedShare":0.006,"pauseChangedShare":0.3789}
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/lethal-company/mobile/steam-after-pause.png`
- Game peak: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":10744,"nonDarkShare":0.0133,"meanLuma":1.4,"colorBuckets":185},"inputChangedShare":0.0015,"pauseChangedShare":0.0122}
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/peak/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/peak/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/peak/mobile/steam-after-pause.png`
- Game rimworld: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":6294,"nonDarkShare":0.9996,"meanLuma":37.3,"colorBuckets":23},"inputChangedShare":0.0002,"pauseChangedShare":0.0003}
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/rimworld/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/rimworld/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/rimworld/mobile/steam-after-pause.png`
- Game inscryption: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":84517,"nonDarkShare":0.4456,"meanLuma":43,"colorBuckets":384},"inputChangedShare":0.0059,"pauseChangedShare":0.3519}
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/inscryption/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/inscryption/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/inscryption/mobile/steam-after-pause.png`
- Game bendy: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":69916,"nonDarkShare":0.7209,"meanLuma":34.9,"colorBuckets":553},"inputChangedShare":0.0115,"pauseChangedShare":0.0026}
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/bendy/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/bendy/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/bendy/mobile/steam-after-pause.png`
- Game miside: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":2616,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0,"pauseChangedShare":0.9997}
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/miside/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/miside/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/miside/mobile/steam-after-pause.png`
- Game oneshot: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":11091,"nonDarkShare":0.0214,"meanLuma":11.6,"colorBuckets":170},"inputChangedShare":0.0012,"pauseChangedShare":0.0011}
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/oneshot/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/oneshot/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/oneshot/mobile/steam-after-pause.png`
- Game helltaker: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":81553,"nonDarkShare":0.5323,"meanLuma":42.4,"colorBuckets":371},"inputChangedShare":0.0063,"pauseChangedShare":0.4047}
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/helltaker/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/helltaker/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/helltaker/mobile/steam-after-pause.png`
- Game fez: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":5717,"nonDarkShare":0.012,"meanLuma":1.4,"colorBuckets":104},"inputChangedShare":0.0079,"pauseChangedShare":0.0275}
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fez/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fez/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fez/mobile/steam-after-pause.png`
- Game brotato: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":11667,"nonDarkShare":0.0108,"meanLuma":0.4,"colorBuckets":38},"inputChangedShare":0.0147,"pauseChangedShare":0.2863}
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/brotato/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/brotato/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/brotato/mobile/steam-after-pause.png`
- Game ravenfield: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":108324,"nonDarkShare":0.4421,"meanLuma":37.4,"colorBuckets":256},"inputChangedShare":0.3263,"pauseChangedShare":0.006}
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/ravenfield/mobile/steam-after-pause.png`
- Game lobotomy-corporation: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":102993,"nonDarkShare":0.5512,"meanLuma":44.2,"colorBuckets":376},"inputChangedShare":0.006,"pauseChangedShare":0.3659}
  - screenshot `docs/console-phase7/steam/screenshots/game-lobotomy-corporation-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/lobotomy-corporation/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lobotomy-corporation-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/lobotomy-corporation/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lobotomy-corporation-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/lobotomy-corporation/mobile/steam-after-pause.png`
- Game scp-containment-breach: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":2616,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-scp-containment-breach-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/scp-containment-breach/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-scp-containment-breach-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/scp-containment-breach/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-scp-containment-breach-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/scp-containment-breach/mobile/steam-after-pause.png`
- Game baldis-birthday-bash: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":7690,"nonDarkShare":0.0616,"meanLuma":4,"colorBuckets":10},"inputChangedShare":0.0634,"pauseChangedShare":0.0617}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/mobile/steam-after-pause.png`
- Game boil-noodles-at-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":11196,"nonDarkShare":0.2019,"meanLuma":50.5,"colorBuckets":17},"inputChangedShare":0.0166,"pauseChangedShare":0.1277}
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/mobile/steam-after-pause.png`
- Game dice-a-million: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":74100,"nonDarkShare":0.485,"meanLuma":40,"colorBuckets":369},"inputChangedShare":0.0061,"pauseChangedShare":0.3713}
  - screenshot `docs/console-phase7/steam/screenshots/game-dice-a-million-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dice-a-million/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dice-a-million-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dice-a-million/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dice-a-million-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dice-a-million/mobile/steam-after-pause.png`
- Game man-from-the-window-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":713,"bytes":6212,"nonDarkShare":0.9996,"meanLuma":37.4,"colorBuckets":24},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-man-from-the-window-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/man-from-the-window-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-man-from-the-window-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/man-from-the-window-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-man-from-the-window-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/man-from-the-window-2/mobile/steam-after-pause.png`
- Game beatblock: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":8214,"nonDarkShare":0.0225,"meanLuma":2.2,"colorBuckets":16},"inputChangedShare":0.0125,"pauseChangedShare":0.0121}
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/beatblock/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/beatblock/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/beatblock/mobile/steam-after-pause.png`
- Game happy-room: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":6091,"nonDarkShare":0.9996,"meanLuma":37.7,"colorBuckets":20},"inputChangedShare":0.9938,"pauseChangedShare":0.1213}
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/happy-room/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/happy-room/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/happy-room/mobile/steam-after-pause.png`
- Game ages-of-conflict: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":79941,"nonDarkShare":0.629,"meanLuma":45.5,"colorBuckets":365},"inputChangedShare":0.0059,"pauseChangedShare":0.3842}
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/mobile/steam-after-pause.png`
- Game while-true-learn: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":9180,"nonDarkShare":0.0129,"meanLuma":17.8,"colorBuckets":77},"inputChangedShare":0.0067,"pauseChangedShare":0.9989}
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/while-true-learn/mobile/steam-after-pause.png`
- Game crashout-crew: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":2732,"nonDarkShare":0.0053,"meanLuma":0.3,"colorBuckets":5},"inputChangedShare":0.0007,"pauseChangedShare":0.0023}
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/crashout-crew/mobile/steam-after-pause.png`
- Game message-from-deep-space: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":10490,"nonDarkShare":0.0159,"meanLuma":1.8,"colorBuckets":174},"inputChangedShare":0,"pauseChangedShare":0.005}
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/mobile/steam-after-pause.png`
- Game dude-stop: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":8797,"nonDarkShare":0.013,"meanLuma":1.5,"colorBuckets":115},"inputChangedShare":0.0017,"pauseChangedShare":0.0049}
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dude-stop/mobile/steam-after-pause.png`
- Game toasterball: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":6947,"nonDarkShare":0.0045,"meanLuma":0.4,"colorBuckets":122},"inputChangedShare":0.0107,"pauseChangedShare":0.002}
  - screenshot `docs/console-phase7/steam/screenshots/game-toasterball-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/toasterball/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-toasterball-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/toasterball/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-toasterball-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/toasterball/mobile/steam-after-pause.png`
- Game gta-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":59672,"nonDarkShare":0.8198,"meanLuma":41,"colorBuckets":507},"inputChangedShare":0.5108,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/gta-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/gta-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-2/mobile/steam-after-pause.png`
- Game lego-racers: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":237121,"nonDarkShare":0.9463,"meanLuma":37.1,"colorBuckets":1285},"inputChangedShare":0.004,"pauseChangedShare":0.0014}
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/lego-racers/mobile/steam-after-pause.png`
- Game sonic-mania-plus: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":102660,"nonDarkShare":0.618,"meanLuma":41.7,"colorBuckets":441},"inputChangedShare":0.006,"pauseChangedShare":0.3856}
  - screenshot `docs/console-phase7/steam/screenshots/game-sonic-mania-plus-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/sonic-mania-plus/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-sonic-mania-plus-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/sonic-mania-plus/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-sonic-mania-plus-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/sonic-mania-plus/mobile/steam-after-pause.png`
- Game unreal-tournament-2004: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":26270,"nonDarkShare":0.3408,"meanLuma":23.4,"colorBuckets":340},"inputChangedShare":0.0279,"pauseChangedShare":0.0065}
  - screenshot `docs/console-phase7/steam/screenshots/game-unreal-tournament-2004-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/unreal-tournament-2004/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-unreal-tournament-2004-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/unreal-tournament-2004/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-unreal-tournament-2004-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/unreal-tournament-2004/mobile/steam-after-pause.png`
- Game baldurs-gate-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":2632,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0.0079,"pauseChangedShare":0.0081}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/mobile/steam-after-pause.png`
- Game clover-pit: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":false} · measurements {"before":{"width":366,"height":738,"bytes":49414,"nonDarkShare":0.5389,"meanLuma":32.1,"colorBuckets":177},"inputChangedShare":0.006,"pauseChangedShare":0.0006}
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/clover-pit/mobile/steam-after-pause.png`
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

- back_and_exit: Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=FAIL; game exit checks are in game_execution).
- game_execution: 104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.
- pause_resume: The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.
- asset_vault: At least one claimed game declares asset requirements that this pass did not furnish.
- no_page_errors: Page-origin console/page errors recorded: desktop=1, mobile=1. Console messages logged by an embedded external game page are listed separately under known limitations.
- Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner).
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- A claimed playable game paused its input/picture but the cross-origin frame could not be proven fully frozen; measured pauseChangedShare is in gameExecutions.
- A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.
- An embedded external game page logged 161 console message(s), recorded apart from this console's own page errors: console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://combatskirmish.net/' violates the following Content Security Policy directive: "frame-ancestors 'none'". The request has been blocked.
 | console: Error: this page needs cross-origin isolation — serve it over https or localhost, with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp"
    at main (https://quake-srp.pages.dev/:2624:11) (https://quake-srp.pages.dev/) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 429 () (chrome-error://chromewebdata/) | console: Refused to display 'https://iw4browse.iw4b.workers.dev/' in a frame because it set 'X-Frame-Options' to 'sameorigin'. (chrome-error://chromewebdata/) | console: Failed to load resource: the server responded with a status of 404 () (https://www.inxanitylabs.com/assets/hosts/degloved.net.webp) | console: Failed to load resource: net::ERR_BLOCKED_BY_RESPONSE.NotSameOrigin (https://universal.wgplayer.com/tag/?lh=funny-school.github.io&wp=/game/bendyandtheinkmachine/&ws=) | console: Permissions policy violation: unload is not allowed in this document. (https://funny-school.github.io/assets/js/plugins/nice-select.js) | console: Failed to load resource: the server responded with a status of 404 () (https://funny-school.github.io/b/bendy/undefined/pages/home.html) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/28824a92-208f-41cc-aa6b-afdc1c032388.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/cf27ea21-6dbc-47fd-b790-257464a1366e.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/835e39e4-623c-4fba-a4eb-3a192164fa13.count) | console: COOP/COEP Service Worker failed to register: SecurityError: Failed to register a ServiceWorker: The origin of the provided scriptURL ('https://cdn.jsdelivr.net') does not match the current origin ('https://wasm.rip'). (https://cdn.jsdelivr.net/gh/gzuidhof/coi-serviceworker@latest/coi-serviceworker.min.js) | console: ERROR: CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:775) - CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: WARNING: Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:789) - Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: ProgressData: Could not read user://user/settings.json. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: Access to fetch at 'https://announcements.blobfishgames.com/items/announcement?fields[]=*.*&filter={%22status%22:{%22_eq%22:%22published%22},%22platforms%22:{%22platform_name%22:{%22_eq%22:%22local%22}}}' from origin 'https://wasm.rip' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wasm.rip/files/bpac/index.html) | console: Failed to load resource: net::ERR_FAILED (https://announcements.blobfishgames.com/items/announcement?fields[]=*.*&filter={%22status%22:{%22_eq%22:%22published%22},%22platforms%22:{%22platform_name%22:{%22_eq%22:%22local%22}}}) | console: TypeError: Failed to fetch
    at window.fetch (https://wasm.rip/files/bpac/index.html:79:12)
    at Object.create (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js:8:226950)
    at _godot_js_fetch_create (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js:8:227975)
    at HTTPClient::make_request(HTTPClient::Method, String const&, Vector<String> const&, unsigned char const*, int) (wasm://wasm/063c7732:wasm-function[4228]:0x28de92)
    at HTTPClient::request_raw(HTTPClient::Method, String const&, Vector<String> const&, PoolVector<unsigned char> const&) (wasm://wasm/063c7732:wasm-function[13165]:0xa93715)
    at HTTPRequest::_notification(int) (wasm://wasm/063c7732:wasm-function[13162]:0xa91a72)
    at HTTPRequest::_notificationv(int, bool) (wasm://wasm/063c7732:wasm-function[35737]:0x13347cc)
    at SceneTree::_notify_group_pause(StringName const&, int) (wasm://wasm/063c7732:wasm-function[4917]:0x309bb3)
    at SceneTree::idle(float) (wasm://wasm/063c7732:wasm-function[22375]:0xff5a3a)
    at main_loop_callback() (wasm://wasm/063c7732:wasm-function[8729]:0x5979d8) (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/woahhcrackers/BirthdayBashWeb@main/Build/BirthdayBashWeb.data) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/woahhcrackers/BirthdayBashWeb@main/Build/BirthdayBashWeb.data.003) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://cdn.jsdelivr.net/gh/SomeRandomFella/portsandrips@master/boilnoodles/Build/WebGLBuild.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://cdn.jsdelivr.net/gh/SomeRandomFella/portsandrips@master/boilnoodles/Build/WebGLBuild.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://raw.githack.com/degloved-net/happy-room/main/Build/happy-room-web.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://raw.githack.com/degloved-net/happy-room/main/Build/happy-room-web.framework.js) | console: BankLoadException: [FMOD] Could not load bank 'https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/StreamingAssets/Master Bank.strings.bank' : ERR_UNSUPPORTED : A command issued was not supported by this object.  Possibly a plugin without certain callbacks specified.
  at FMODUnity.RuntimeManager.RegisterLoadedBank (FMODUnity.RuntimeManager+LoadedBank loadedBank, System.String bankPath, System.String bankName, System.Boolean loadSamples, FMOD.RESULT loadResult) [0x00000] in <00000000000000000000000000000000>:0 

 (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.framework.js) | console: warning: 2 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/6ca6f38f-1d5d-419a-89c4-9753a9f00e18) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/6ca6f38f-1d5d-419a-89c4-9753a9f00e18) | console: [Steamworks.NET] SteamAPI_Init() failed. Refer to Valve's documentation or the comment above this line for more information.
 
(Filename: /Users/builduser/buildslave/unity/build/artifacts/generated/WebGL/runtime/DebugBindings.gen.cpp Line: 51)

 (blob:https://wasm.rip/6ca6f38f-1d5d-419a-89c4-9753a9f00e18) | console: Failed to load resource: the server responded with a status of 404 () (https://m1stermo.github.io/gta2/img/downtown.png) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://steponit.online/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Could not find platform independent libraries <prefix> (https://truffled.lol/games/baldurs-gate-2/index.html) | console: Could not find platform dependent libraries <exec_prefix> (https://truffled.lol/games/baldurs-gate-2/index.html) | console: Consider setting $PYTHONHOME to <prefix>[:<exec_prefix>] (https://truffled.lol/games/baldurs-gate-2/index.html) | console: Failed to load resource: the server responded with a status of 404 () (https://genizymath.github.io/javascript/script.js) | console: wasm streaming compile failed: TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'. (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: falling back to ArrayBuffer instantiation (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: Controller not supported! If game breaks, disconnect controller + restart game!
Object reference not set to an instance of an object.
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material - Main Menu' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/StreamingAssets/Panik%20Arcade%20Horror%20Intro%2060FPS_WEBM.webm) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/StreamingAssets/logo_FF_anim_cloverpit_60fps_B_WEBM.webm) | console: Material 'FontMain Material - Main Menu' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.vco.wtf/d-de46c1f750a454ee3f6ee32b/online/tips.json) | console: Failed to load resource: the server responded with a status of 404 () (https://berrry.wine/__bundle?f=fonts%2FSystem.fon&f=fonts%2FMSSansSerif.fon&f=fonts%2FFixedsys.fon&f=fonts%2FCourier.fon&f=fonts%2FTerminal.fon) | console: rugby08 load: Error: Browser isolation could not start. Reload this page or check browser privacy settings.
    at https://mitchivin.github.io/rugby08/pages-loader.js:18:29 (https://mitchivin.github.io/rugby08/pages-loader.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 429 () (https://gta.galavic.world/) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_SKR?cadre=1) | console: [interp] initializing 16580 constants (https://dead-cells-webport.pages.dev/interp.js) | console: [callbacks] toString=1115 cast=7 compare=2 (https://dead-cells-webport.pages.dev/interp.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://escapists2.riddy.workers.dev/d1a44397-8900-4270-93de-6fcc6570d66c) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://escapists2.riddy.workers.dev/d1a44397-8900-4270-93de-6fcc6570d66c) | console: WwiseUnity: Looking for SoundBanks in https://pub-d8d2fb9193424cea935b4b5ce4124854.r2.dev/StreamingAssets/Audio/GeneratedSoundBanks/Mac/
 (blob:https://escapists2.riddy.workers.dev/d1a44397-8900-4270-93de-6fcc6570d66c) | console: WwiseUnity: Could not locate the SoundBanks. Did you make sure to copy them to the StreamingAssets folder?
 (blob:https://escapists2.riddy.workers.dev/d1a44397-8900-4270-93de-6fcc6570d66c) | console: Permissions policy violation: xr-spatial-tracking is not allowed in this document. (https://oml.zaddy.space/src/vr.js) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/mparty?cadre=1) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.

- An embedded external game page logged 146 console message(s), recorded apart from this console's own page errors: console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://combatskirmish.net/' violates the following Content Security Policy directive: "frame-ancestors 'none'". The request has been blocked.
 | console: Error: this page needs cross-origin isolation — serve it over https or localhost, with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp"
    at main (https://quake-srp.pages.dev/:2624:11) (https://quake-srp.pages.dev/) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 429 () (chrome-error://chromewebdata/) | console: Refused to display 'https://iw4browse.iw4b.workers.dev/' in a frame because it set 'X-Frame-Options' to 'sameorigin'. (chrome-error://chromewebdata/) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://www.inxanitylabs.com/assets/hosts/degloved.net.webp) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/c1f93974-dcbe-4488-9494-56378dd92af8) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/c1f93974-dcbe-4488-9494-56378dd92af8) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: net::ERR_BLOCKED_BY_RESPONSE.NotSameOrigin (https://universal.wgplayer.com/tag/?lh=funny-school.github.io&wp=/game/bendyandtheinkmachine/&ws=) | console: Permissions policy violation: unload is not allowed in this document. (https://funny-school.github.io/assets/js/plugins/nice-select.js) | console: Failed to load resource: the server responded with a status of 404 () (https://funny-school.github.io/b/bendy/undefined/pages/home.html) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/33ef906b-0109-4ff9-a279-61174eabb221.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/b4bc820d-4a09-4543-b90b-ab4842ebd13f.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/737e9d40-8594-4d9c-9857-572ec5777b06.count) | console: COOP/COEP Service Worker failed to register: SecurityError: Failed to register a ServiceWorker: The origin of the provided scriptURL ('https://cdn.jsdelivr.net') does not match the current origin ('https://wasm.rip'). (https://cdn.jsdelivr.net/gh/gzuidhof/coi-serviceworker@latest/coi-serviceworker.min.js) | console: ERROR: CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:775) - CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: WARNING: Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:789) - Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: ProgressData: Could not read user://user/settings.json. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/woahhcrackers/BirthdayBashWeb@main/Build/BirthdayBashWeb.data) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/woahhcrackers/BirthdayBashWeb@main/Build/BirthdayBashWeb.data.003) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://cdn.jsdelivr.net/gh/SomeRandomFella/portsandrips@master/boilnoodles/Build/WebGLBuild.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://cdn.jsdelivr.net/gh/SomeRandomFella/portsandrips@master/boilnoodles/Build/WebGLBuild.framework.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: accelerometer is not allowed in this document. (https://raw.githack.com/degloved-net/happy-room/main/Build/happy-room-web.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://raw.githack.com/degloved-net/happy-room/main/Build/happy-room-web.framework.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/d2b1a126-80d7-4920-ba34-ef48d32b7b4b) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/d2b1a126-80d7-4920-ba34-ef48d32b7b4b) | console: [Steamworks.NET] SteamAPI_Init() failed. Refer to Valve's documentation or the comment above this line for more information.
 
(Filename: /Users/builduser/buildslave/unity/build/artifacts/generated/WebGL/runtime/DebugBindings.gen.cpp Line: 51)

 (blob:https://wasm.rip/d2b1a126-80d7-4920-ba34-ef48d32b7b4b) | console: Failed to load resource: the server responded with a status of 404 () (https://m1stermo.github.io/gta2/img/downtown.png) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://steponit.online/) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Could not find platform independent libraries <prefix> (https://truffled.lol/games/baldurs-gate-2/index.html) | console: Could not find platform dependent libraries <exec_prefix> (https://truffled.lol/games/baldurs-gate-2/index.html) | console: Consider setting $PYTHONHOME to <prefix>[:<exec_prefix>] (https://truffled.lol/games/baldurs-gate-2/index.html) | console: Failed to load resource: the server responded with a status of 404 () (https://genizymath.github.io/javascript/script.js) | console: wasm streaming compile failed: TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'. (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: falling back to ArrayBuffer instantiation (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: Controller not supported! If game breaks, disconnect controller + restart game!
Object reference not set to an instance of an object.
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material - Main Menu' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Material 'FontMain Material' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/StreamingAssets/Panik%20Arcade%20Horror%20Intro%2060FPS_WEBM.webm) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/StreamingAssets/logo_FF_anim_cloverpit_60fps_B_WEBM.webm) | console: Material 'FontMain Material - Main Menu' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js)
- Pause is measured on the frame comparison for the real cross-origin game; see pause_resume and each game runs.

## CI

- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218100) — job id **157905218100** · completed / success · commit `079414319caa3b4c68796250ae76c89134a78c28`
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157960582976) — job id **157960582976** · in_progress / pending · commit `079414319caa3b4c68796250ae76c89134a78c28`

## Evidence files

- `docs/console-phase7/steam/REPORT.md`
- `docs/console-phase7/steam/scores.json`
- `docs/console-phase7/steam/runtime-audit.json`
- `docs/console-phase7/steam/runtime-audit-desktop.json`
- `docs/console-phase7/steam/runtime-audit-mobile.json`
- `docs/console-phase7/steam/test-results/desktop.json`
- `docs/console-phase7/steam/test-results/mobile.json`
- `docs/console-phase7/steam/screenshots/`

