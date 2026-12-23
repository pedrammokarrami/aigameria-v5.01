# Steam Desktop — Phase 7 real console validation

Generated: 2026-12-23T13:53:26.155Z · Commit: `c1a50014ba4e07a0009f402f0e61ba945412b10f` · Run: 51337820686 · Console status: **FAIL**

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
| back_and_exit | FAIL | Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=PASS; game exit checks are in game_execution). |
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
| counter-strike-1-6 | native | FAIL | PASS | supported, frame moved / held | none required | https://combatskirmish.net/quickjoin |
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
| no-one-lives-forever | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://playnolf.com/play/ |
| crimsonland | native | PASS | PASS | held / held | none required | https://crimson.land/play/ |
| snail-mail | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://snail.banteg.xyz/ |
| harvest-massive-encounter | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://harvest.banteg.xyz/ |
| team-fortress-2 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/team-fortress-2 |
| halo-ce-mobile | native | PASS | PARTIAL | held / supported, frame moved | The game disc and files from the copy you own (INXANITY marks this port "Needs your disc"). | https://www.hcemobile.com/ |
| modern-warfare-2 | native | PASS | PASS | held / held | none required | https://iw4browse.iw4b.workers.dev/ |
| bo1-zombies | native | PASS | PASS | held / held | none required | https://vel.gg/bsz |
| cuphead | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://cup.lauta.site/ |
| hotline-miami | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/hotline-miami |
| stardew-valley | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/stardew-valley |
| among-us | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/amongus/index.html |
| lethal-company | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/lethal-company |
| peak | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/peak/PEAK.html |
| rimworld | native | FAIL | PASS | held / held | none required | https://wasm.rip/files/rimworld/index.html |
| inscryption | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/inscryption |
| bendy | native | PASS | PARTIAL | held / supported, frame moved | none required | https://funny-school.github.io/game/bendyandtheinkmachine/ |
| miside | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/miside/miside.html |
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
| beatblock | native | FAIL | FAIL | supported, frame moved / held | none required | https://wasm.rip/files/beatblock/index.html |
| happy-room | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/happy-room/index.html |
| ages-of-conflict | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/ages-of-conflict |
| while-true-learn | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/wtl/index.html |
| crashout-crew | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://wasm.rip/files/cc/index.html |
| message-from-deep-space | native | FAIL | FAIL | held / supported, frame moved | none required | https://dashiellbenton.github.io/ports/tmfds/ |
| dude-stop | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/dudestop/index.html |
| toasterball | native | FAIL | FAIL | held / held | none required | https://wasm.rip/files/toasterball/index.html |
| gta-2 | native | PASS | PASS | held / held | none required | https://m1stermo.github.io/gta2/ |
| lego-racers | native | FAIL | PASS | supported, frame moved / held | none required | https://steponit.online/ |
| sonic-mania-plus | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/sonic-mania-plus |
| unreal-tournament-2004 | native | PASS | PASS | held / held | none required | https://ut2004.dev/ |
| baldurs-gate-2 | native | FAIL | FAIL | supported, frame moved / held | none required | https://truffled.lol/games/baldurs-gate-2/index.html |
| clover-pit | native | PARTIAL | FAIL | supported, frame moved / supported, frame moved | none required | https://genizymath.github.io/games/clover-pit/ |
| cave-story | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/cave-story |
| vice-city-online | native | PARTIAL | PASS | supported, frame moved / held | none required | https://vco.wtf/ |
| liberty-city-online | native | PARTIAL | FAIL | supported, frame moved / supported, frame moved | none required | https://play.libertycityonline.co.uk/ |
| grand-theft-auto-1997 | native | PASS | PARTIAL | held / supported, frame moved | none required | https://lanparty.lnq.to/gta |
| captain-claw | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://captainclawnet.github.io/Claw2/ |
| kkrieger | native | FAIL | FAIL | held / held | none required | https://kznsq.github.io/kkrieger-web/ |
| age-of-empires-trial | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://berrry.wine/?app=aoe1 |
| need-for-speed-iii-hot-pursuit | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://nfs3.xyz/ |
| rugby-08 | native | FAIL | FAIL | held / held | none required | https://mitchivin.github.io/rugby08/ |
| pes-2013 | native | PARTIAL | PASS | supported, frame moved / held | none required | https://play.gamesportedtobrowser.com/p/pes-2013 |
| midnight-club-ii | native | PASS | PASS | held / held | none required | https://mcii.online/ |
| age-of-empires-2-hd-trial | native | FAIL | FAIL | held / supported, frame moved | The game files from the copy you own; AIGAMERIA bundles none of them. | https://shellbear.me/aoe2/ |
| gta-san-andreas | native | FAIL | FAIL | held / held | none required | https://gta.galavic.world/ |
| skyrim-special-edition | native | FAIL | FAIL | held / held | none required | https://ps2.playtab.fun/R_SKR/ |
| spore | native | FAIL | FAIL | held / held | none required | https://sp0re.site/ |
| dead-cells | native | PASS | PARTIAL | held / supported, frame moved | none required | https://dead-cells-webport.pages.dev/ |
| blasphemous | native | FAIL | PASS | held / held | none required | https://blasphomeus-webport.pages.dev/ |
| hello-neighbor | native | PASS | PASS | held / held | none required | https://hellowebassembly.pages.dev/ |
| the-escapists-2 | native | FAIL | FAIL | supported, frame moved / supported, frame moved | none required | https://escapists2.riddy.workers.dev/ |
| octodad-dadliest-catch | native | FAIL | FAIL | held / held | none required | https://octodad.zaddy.space/ |
| haste | native | FAIL | FAIL | held / supported, frame moved | none required | https://hastewebport.pages.dev/ |
| dispatch | native | FAIL | FAIL | held / held | none required | https://dispatch.zaddy.space/ |
| the-baby-in-yellow | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/the-baby-in-yellow |
| tcg-card-shop-simulator | native | PASS | PARTIAL | held / supported, frame moved | none required | https://iordbeerus.github.io/TGC-CARD-GAME/ |
| mr-president | native | FAIL | FAIL | held / held | none required | https://down1oads.github.io/mrport/ |
| a-game-about-digging-a-hole | native | FAIL | FAIL | held / held | none required | https://gameaboutdigging.pages.dev/ |
| one-more-lawn | native | FAIL | FAIL | unsupported / unsupported | none required | https://oml.zaddy.space/ |
| machine-party | native | FAIL | FAIL | held / held | none required | https://ps2.playtab.fun/mparty/ |
| fnaf-2 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-2 |
| fnaf-3 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-3 |
| fnaf-4 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-4 |
| fnaf-4-halloween | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-4-halloween |
| fnaf-sister-location | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-sister-location |
| fnaf-ultimate-custom-night | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-ultimate-custom-night |
| fnaf-pizza-simulator | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-pizza-simulator |
| fnaf-frickbears-3 | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/fnaf-frickbears-3 |
| a-bite-at-freddys | native | PARTIAL | PARTIAL | supported, frame moved / supported, frame moved | none required | https://play.gamesportedtobrowser.com/p/a-bite-at-freddys |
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
- Game doom: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":276078,"nonDarkShare":0.3145,"meanLuma":24.5,"colorBuckets":249},"inputChangedShare":0.0212,"pauseChangedShare":0.9104}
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
- Game counter-strike-1-6: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":676606,"nonDarkShare":0.9233,"meanLuma":51.3,"colorBuckets":170},"inputChangedShare":0.0003,"pauseChangedShare":0.9999}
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
- Game quake-iii-arena: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":67896,"nonDarkShare":0.4247,"meanLuma":23.9,"colorBuckets":79},"inputChangedShare":0.0084,"pauseChangedShare":0.0072}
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
- Game need-for-speed-most-wanted: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":26277,"nonDarkShare":0.0338,"meanLuma":5.2,"colorBuckets":45},"inputChangedShare":0.0219,"pauseChangedShare":0.0229}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/desktop/steam-after-pause.png`
- Game lego-island: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":188582,"nonDarkShare":0.1015,"meanLuma":10.2,"colorBuckets":694},"inputChangedShare":0.15,"pauseChangedShare":0.0412}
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
- Game minecraft-1-8-8: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":112533,"nonDarkShare":0.4471,"meanLuma":33.6,"colorBuckets":256},"inputChangedShare":0.4186,"pauseChangedShare":0.4186}
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/desktop/steam-after-pause.png`
- Game the-binding-of-isaac-repentance-plus: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":7246,"nonDarkShare":0.0063,"meanLuma":1.1,"colorBuckets":20},"inputChangedShare":0.0033,"pauseChangedShare":0.0039}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/desktop/steam-after-pause.png`
- Game gta-v: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":492490,"nonDarkShare":0.5776,"meanLuma":91.5,"colorBuckets":382},"inputChangedShare":0.0931,"pauseChangedShare":0.1739}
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
- Game fnaf: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":170570,"nonDarkShare":0.4428,"meanLuma":15.2,"colorBuckets":606},"inputChangedShare":0.5006,"pauseChangedShare":0.3712}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf/desktop/steam-after-pause.png`
- Game cricket-07: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":158181,"nonDarkShare":0.1586,"meanLuma":17.1,"colorBuckets":228},"inputChangedShare":0,"pauseChangedShare":0.0041}
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cricket-07/desktop/steam-after-pause.png`
- Game hollow-knight: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":153231,"nonDarkShare":0.4343,"meanLuma":28.9,"colorBuckets":259},"inputChangedShare":0.4521,"pauseChangedShare":0.4521}
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hollow-knight/desktop/steam-after-pause.png`
- Game need-for-speed-underground-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":126422,"nonDarkShare":0.3623,"meanLuma":29.6,"colorBuckets":262},"inputChangedShare":0.3034,"pauseChangedShare":0.3034}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/desktop/steam-after-pause.png`
- Game portal: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":16452,"nonDarkShare":0.0162,"meanLuma":12.8,"colorBuckets":100},"inputChangedShare":0.0006,"pauseChangedShare":0.0004}
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/portal/desktop/steam-after-pause.png`
- Game no-one-lives-forever: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":253727,"nonDarkShare":0.8938,"meanLuma":36.8,"colorBuckets":117},"inputChangedShare":0.8795,"pauseChangedShare":0.9229}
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
- Game snail-mail: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":243035,"nonDarkShare":0.6735,"meanLuma":28.2,"colorBuckets":719},"inputChangedShare":1,"pauseChangedShare":0.2601}
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/snail-mail/desktop/steam-after-pause.png`
- Game harvest-massive-encounter: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":436257,"nonDarkShare":0.4202,"meanLuma":20.8,"colorBuckets":430},"inputChangedShare":0.0785,"pauseChangedShare":0.1595}
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/desktop/steam-after-pause.png`
- Game team-fortress-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":185722,"nonDarkShare":0.3882,"meanLuma":29.7,"colorBuckets":276},"inputChangedShare":0.4153,"pauseChangedShare":0.4153}
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/desktop/steam-after-pause.png`
- Game halo-ce-mobile: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":709598,"nonDarkShare":0.4184,"meanLuma":40.3,"colorBuckets":258},"inputChangedShare":0.2502,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/desktop/steam-after-pause.png`
- Game modern-warfare-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":32777,"nonDarkShare":0.2718,"meanLuma":20,"colorBuckets":233},"inputChangedShare":0.0021,"pauseChangedShare":0.0021}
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
- Game cuphead: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":129653,"nonDarkShare":0.1432,"meanLuma":15.9,"colorBuckets":99},"inputChangedShare":0.2104,"pauseChangedShare":0.0557}
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead/desktop/steam-after-pause.png`
- Game hotline-miami: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":129836,"nonDarkShare":0.2744,"meanLuma":27.9,"colorBuckets":250},"inputChangedShare":0.3188,"pauseChangedShare":0.3188}
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hotline-miami/desktop/steam-after-pause.png`
- Game stardew-valley: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":195389,"nonDarkShare":0.3834,"meanLuma":30.7,"colorBuckets":306},"inputChangedShare":0.3908,"pauseChangedShare":0.3908}
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/stardew-valley/desktop/steam-after-pause.png`
- Game among-us: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":376273,"nonDarkShare":0.2897,"meanLuma":33.5,"colorBuckets":1003},"inputChangedShare":0.6498,"pauseChangedShare":0.0625}
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/among-us/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/among-us/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/among-us/desktop/steam-after-pause.png`
- Game lethal-company: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":144212,"nonDarkShare":0.2845,"meanLuma":28.7,"colorBuckets":262},"inputChangedShare":0.3222,"pauseChangedShare":0.3222}
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/lethal-company/desktop/steam-after-pause.png`
- Game peak: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12214,"nonDarkShare":0.0039,"meanLuma":0.4,"colorBuckets":102},"inputChangedShare":0.0002,"pauseChangedShare":0.0029}
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/peak/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/peak/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/peak/desktop/steam-after-pause.png`
- Game rimworld: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":8165,"nonDarkShare":0.9999,"meanLuma":33.8,"colorBuckets":21},"inputChangedShare":0.0001,"pauseChangedShare":0.0011}
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/rimworld/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/rimworld/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/rimworld/desktop/steam-after-pause.png`
- Game inscryption: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":134007,"nonDarkShare":0.2478,"meanLuma":28,"colorBuckets":265},"inputChangedShare":0.2834,"pauseChangedShare":0.2834}
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/inscryption/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/inscryption/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/inscryption/desktop/steam-after-pause.png`
- Game bendy: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":129291,"nonDarkShare":0.815,"meanLuma":33.2,"colorBuckets":515},"inputChangedShare":0.0116,"pauseChangedShare":0.003}
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/bendy/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/bendy/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/bendy/desktop/steam-after-pause.png`
- Game miside: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12192,"nonDarkShare":0.9999,"meanLuma":32.2,"colorBuckets":17},"inputChangedShare":0.0066,"pauseChangedShare":0.9998}
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/miside/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/miside/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/miside/desktop/steam-after-pause.png`
- Game oneshot: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12965,"nonDarkShare":0.0071,"meanLuma":10.5,"colorBuckets":122},"inputChangedShare":0.0018,"pauseChangedShare":0.0007}
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/oneshot/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/oneshot/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/oneshot/desktop/steam-after-pause.png`
- Game helltaker: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":155121,"nonDarkShare":0.3107,"meanLuma":28.2,"colorBuckets":273},"inputChangedShare":0.3033,"pauseChangedShare":0.3033}
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/helltaker/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/helltaker/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/helltaker/desktop/steam-after-pause.png`
- Game fez: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":11633,"nonDarkShare":0.006,"meanLuma":0.7,"colorBuckets":121},"inputChangedShare":0.0066,"pauseChangedShare":0.0024}
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fez/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fez/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fez/desktop/steam-after-pause.png`
- Game brotato: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":13058,"nonDarkShare":0.0037,"meanLuma":0.1,"colorBuckets":21},"inputChangedShare":0.0057,"pauseChangedShare":0.8943}
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/brotato/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/brotato/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/brotato/desktop/steam-after-pause.png`
- Game ravenfield: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":283241,"nonDarkShare":0.3158,"meanLuma":26.3,"colorBuckets":221},"inputChangedShare":0.3124,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/ravenfield/desktop/steam-after-pause.png`
- Game lobotomy-corporation: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":189796,"nonDarkShare":0.2919,"meanLuma":29.2,"colorBuckets":288},"inputChangedShare":0.3031,"pauseChangedShare":0.3031}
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
- Game baldis-birthday-bash: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":5921,"nonDarkShare":0.001,"meanLuma":0.2,"colorBuckets":40},"inputChangedShare":0,"pauseChangedShare":0.0576}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/desktop/steam-after-pause.png`
- Game boil-noodles-at-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":21083,"nonDarkShare":0.3005,"meanLuma":75.5,"colorBuckets":88},"inputChangedShare":0.0055,"pauseChangedShare":0.7036}
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/desktop/steam-after-pause.png`
- Game dice-a-million: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":149140,"nonDarkShare":0.3323,"meanLuma":28.7,"colorBuckets":285},"inputChangedShare":0.3526,"pauseChangedShare":0.3526}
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
- Game beatblock: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":9665,"nonDarkShare":0.0075,"meanLuma":0.7,"colorBuckets":15},"inputChangedShare":0.0043,"pauseChangedShare":0.9487}
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/beatblock/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/beatblock/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/beatblock/desktop/steam-after-pause.png`
- Game happy-room: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":37315,"nonDarkShare":0.0349,"meanLuma":2.6,"colorBuckets":40},"inputChangedShare":0.0416,"pauseChangedShare":0.0403}
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/happy-room/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/happy-room/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/happy-room/desktop/steam-after-pause.png`
- Game ages-of-conflict: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":140757,"nonDarkShare":0.4395,"meanLuma":32.5,"colorBuckets":277},"inputChangedShare":0.4834,"pauseChangedShare":0.4834}
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/desktop/steam-after-pause.png`
- Game while-true-learn: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":10642,"nonDarkShare":0.0042,"meanLuma":17.3,"colorBuckets":62},"inputChangedShare":0.0025,"pauseChangedShare":0.0247}
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/while-true-learn/desktop/steam-after-pause.png`
- Game crashout-crew: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":4248,"nonDarkShare":0.0018,"meanLuma":0.3,"colorBuckets":5},"inputChangedShare":0.0006}
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/desktop/steam-after-input.png`
- Game message-from-deep-space: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12321,"nonDarkShare":0.0044,"meanLuma":0.4,"colorBuckets":104},"inputChangedShare":0,"pauseChangedShare":0.0028}
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/desktop/steam-after-pause.png`
- Game dude-stop: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":17633,"nonDarkShare":0.0083,"meanLuma":0.9,"colorBuckets":28},"inputChangedShare":0.0062,"pauseChangedShare":0.0065}
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dude-stop/desktop/steam-after-pause.png`
- Game toasterball: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12295,"nonDarkShare":0.004,"meanLuma":0.3,"colorBuckets":119},"inputChangedShare":0.0022,"pauseChangedShare":0}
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
- Game lego-racers: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":1256,"height":651,"bytes":708881,"nonDarkShare":0.874,"meanLuma":43.9,"colorBuckets":1347},"inputChangedShare":0.007}
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/desktop/steam-after-input.png`
- Game sonic-mania-plus: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":191145,"nonDarkShare":0.412,"meanLuma":29.7,"colorBuckets":368},"inputChangedShare":0.4499,"pauseChangedShare":0.4499}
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
- Game baldurs-gate-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":4282,"nonDarkShare":0.0092,"meanLuma":1.7,"colorBuckets":8},"inputChangedShare":0.0049,"pauseChangedShare":0.0138}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/desktop/steam-after-pause.png`
- Game clover-pit: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":12958,"nonDarkShare":0.4929,"meanLuma":19.2,"colorBuckets":56},"inputChangedShare":0.0029,"pauseChangedShare":0.061}
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/clover-pit/desktop/steam-after-pause.png`
- Game cave-story: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":188653,"nonDarkShare":0.3922,"meanLuma":29.2,"colorBuckets":255},"inputChangedShare":0.3728,"pauseChangedShare":0.3728}
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/cave-story/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/cave-story/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/cave-story/desktop/steam-after-pause.png`
- Game vice-city-online: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":645195,"nonDarkShare":0.6201,"meanLuma":38.4,"colorBuckets":1070},"inputChangedShare":0.3231,"pauseChangedShare":0.9948}
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/vice-city-online/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/vice-city-online/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/vice-city-online/desktop/steam-after-pause.png`
- Game liberty-city-online: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":554300,"nonDarkShare":0.8506,"meanLuma":60.1,"colorBuckets":273},"inputChangedShare":0.0097,"pauseChangedShare":0.0356}
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/desktop/steam-after-pause.png`
- Game grand-theft-auto-1997: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":213923,"nonDarkShare":0.9564,"meanLuma":35.5,"colorBuckets":541},"inputChangedShare":0.5696,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/desktop/steam-after-pause.png`
- Game captain-claw: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":25242,"nonDarkShare":0.0124,"meanLuma":1.5,"colorBuckets":135},"inputChangedShare":0.0127,"pauseChangedShare":0.0128}
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/captain-claw/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/captain-claw/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/captain-claw/desktop/steam-after-pause.png`
- Game kkrieger: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":20601,"nonDarkShare":0.012,"meanLuma":3.3,"colorBuckets":33},"inputChangedShare":0.0938,"pauseChangedShare":0.0014}
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/kkrieger/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/kkrieger/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/kkrieger/desktop/steam-after-pause.png`
- Game age-of-empires-trial: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":23138,"nonDarkShare":0.9939,"meanLuma":107.5,"colorBuckets":116},"inputChangedShare":0.0375,"pauseChangedShare":0.9994}
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/desktop/steam-after-pause.png`
- Game need-for-speed-iii-hot-pursuit: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":250231,"nonDarkShare":0.9912,"meanLuma":43,"colorBuckets":423},"inputChangedShare":0.6711,"pauseChangedShare":0.0566}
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
- Game pes-2013: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":194784,"nonDarkShare":0.4353,"meanLuma":30.8,"colorBuckets":276},"inputChangedShare":0.4206,"pauseChangedShare":0.4206}
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/pes-2013/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/pes-2013/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/pes-2013/desktop/steam-after-pause.png`
- Game midnight-club-ii: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":572329,"nonDarkShare":0.9979,"meanLuma":51.5,"colorBuckets":508},"inputChangedShare":0.7607,"pauseChangedShare":0}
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
- Game gta-san-andreas: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":51795,"nonDarkShare":0.9999,"meanLuma":250.9,"colorBuckets":259},"inputChangedShare":0,"pauseChangedShare":0}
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
- Game dead-cells: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":26780,"nonDarkShare":0.9964,"meanLuma":20.4,"colorBuckets":64},"inputChangedShare":0.1275,"pauseChangedShare":0.0015}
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
- Game hello-neighbor: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":657104,"nonDarkShare":0.8635,"meanLuma":41.3,"colorBuckets":243},"inputChangedShare":0.0019,"pauseChangedShare":0.0014}
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/desktop/steam-after-pause.png`
- Game the-escapists-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":17330,"nonDarkShare":0.0042,"meanLuma":17.3,"colorBuckets":130},"inputChangedShare":0.0002,"pauseChangedShare":1}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/desktop/steam-after-pause.png`
- Game octodad-dadliest-catch: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":6661,"nonDarkShare":0.0032,"meanLuma":0.3,"colorBuckets":42},"inputChangedShare":0,"pauseChangedShare":0.0039}
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/desktop/steam-after-pause.png`
- Game haste: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":25852,"nonDarkShare":0.0135,"meanLuma":1.2,"colorBuckets":120},"inputChangedShare":0.0003,"pauseChangedShare":0.0076}
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/haste/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/haste/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/haste/desktop/steam-after-pause.png`
- Game dispatch: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":7419,"nonDarkShare":0.0024,"meanLuma":0.3,"colorBuckets":61},"inputChangedShare":0.0016,"pauseChangedShare":0.0016}
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/dispatch/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/dispatch/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/dispatch/desktop/steam-after-pause.png`
- Game the-baby-in-yellow: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":165636,"nonDarkShare":0.3366,"meanLuma":28.6,"colorBuckets":271},"inputChangedShare":0.4653,"pauseChangedShare":0.4028}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/desktop/steam-after-pause.png`
- Game tcg-card-shop-simulator: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":228999,"nonDarkShare":0.4326,"meanLuma":18.8,"colorBuckets":132},"inputChangedShare":0.0097,"pauseChangedShare":0.0089}
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/desktop/steam-after-pause.png`
- Game mr-president: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":19838,"nonDarkShare":0.0096,"meanLuma":1.1,"colorBuckets":175},"inputChangedShare":0.0009,"pauseChangedShare":0.0012}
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
- Game fnaf-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":224273,"nonDarkShare":0.2507,"meanLuma":22.7,"colorBuckets":221},"inputChangedShare":0.0249,"pauseChangedShare":0.2108}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-2/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-2/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-2/desktop/steam-after-pause.png`
- Game fnaf-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":222480,"nonDarkShare":0.2164,"meanLuma":21.9,"colorBuckets":198},"inputChangedShare":0.0244,"pauseChangedShare":0.1984}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-3/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-3/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-3/desktop/steam-after-pause.png`
- Game fnaf-4: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":178319,"nonDarkShare":0.2833,"meanLuma":23.6,"colorBuckets":198},"inputChangedShare":0.0241,"pauseChangedShare":0.1502}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-4/desktop/steam-after-pause.png`
- Game fnaf-4-halloween: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":166628,"nonDarkShare":0.1933,"meanLuma":21.3,"colorBuckets":172},"inputChangedShare":0.0285,"pauseChangedShare":0.3153}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/desktop/steam-after-pause.png`
- Game fnaf-sister-location: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":151860,"nonDarkShare":0.1334,"meanLuma":18.9,"colorBuckets":156},"inputChangedShare":0.0274,"pauseChangedShare":0.2729}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/desktop/steam-after-pause.png`
- Game fnaf-ultimate-custom-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":271567,"nonDarkShare":0.1559,"meanLuma":19.5,"colorBuckets":200},"inputChangedShare":0.0245,"pauseChangedShare":0.2978}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/desktop/steam-after-pause.png`
- Game fnaf-pizza-simulator: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":166726,"nonDarkShare":0.1802,"meanLuma":20.4,"colorBuckets":255},"inputChangedShare":0.0937,"pauseChangedShare":0.112}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/desktop/steam-after-pause.png`
- Game fnaf-frickbears-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":190203,"nonDarkShare":0.2226,"meanLuma":22.2,"colorBuckets":173},"inputChangedShare":0.0248,"pauseChangedShare":0.2499}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-desktop-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/desktop/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-desktop-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/desktop/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-desktop-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/desktop/steam-after-pause.png`
- Game a-bite-at-freddys: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":1256,"height":651,"bytes":238366,"nonDarkShare":0.2064,"meanLuma":20.6,"colorBuckets":200},"inputChangedShare":0.0228,"pauseChangedShare":0.2763}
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
- Checks: `{"console_home_mounted":true,"honest_expected_text":true,"archive_counts_match":true,"real_metadata_shown":true,"store_opens":true,"store_has_content":true,"store_closes":true,"search_opens":true,"search_input":true,"search_closes":true,"sound_manager_ready":true,"sound_cues_played":true,"back_returns_to_wall":true,"no_page_errors":false}`
- Archive and console game counts: {"platforms":40,"games":332,"webPorts":466,"consoleGames":148,"archiveError":"","storeError":""}
- Store measurement: {"opened":true,"content":true,"closed":true,"note":"SteamStore\n\n✕\nAll\nStrategy\nFirst Person Shooter\nPlatformer\nReal Time Strategy\nAdventure\nAction Adventure\nRacing\nRole Playing\nSandbox\nAction\nOpen World\nHorror\nSports\nMetroidvania\nPu"}
- Search measurement: {"opened":true,"input":true,"closed":true,"note":""}
- Sound measurement: {"present":true,"ready":true,"unlocked":true,"events":10,"consoles":53,"playing":1,"recent":15,"error":""}
- Gamepad: {"connected":true,"pressed":true,"note":"Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner)."}
- Game doom: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":138729,"nonDarkShare":0.4735,"meanLuma":35.1,"colorBuckets":326},"inputChangedShare":0.2342,"pauseChangedShare":0.7835}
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
- Game counter-strike-1-6: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":238464,"nonDarkShare":0.8928,"meanLuma":48.9,"colorBuckets":96},"inputChangedShare":0.9998,"pauseChangedShare":0}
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
- Game quake-iii-arena: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":42153,"nonDarkShare":0.7086,"meanLuma":37.1,"colorBuckets":79},"inputChangedShare":0.019,"pauseChangedShare":0.0158}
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
- Game need-for-speed-most-wanted: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":27438,"nonDarkShare":0.0816,"meanLuma":13.8,"colorBuckets":55},"inputChangedShare":0,"pauseChangedShare":0.0497}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-most-wanted-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-most-wanted/mobile/steam-after-pause.png`
- Game lego-island: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":116352,"nonDarkShare":0.1829,"meanLuma":18.7,"colorBuckets":801},"inputChangedShare":0.2925,"pauseChangedShare":0.028}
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
- Game minecraft-1-8-8: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":65283,"nonDarkShare":0.645,"meanLuma":47.4,"colorBuckets":299},"inputChangedShare":0.4914,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-minecraft-1-8-8-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/minecraft-1-8-8/mobile/steam-after-pause.png`
- Game the-binding-of-isaac-repentance-plus: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":5503,"nonDarkShare":0.0121,"meanLuma":2,"colorBuckets":21},"inputChangedShare":0.0042,"pauseChangedShare":0.0056}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-binding-of-isaac-repentance-plus-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/the-binding-of-isaac-repentance-plus/mobile/steam-after-pause.png`
- Game gta-v: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":85571,"nonDarkShare":0.1763,"meanLuma":27.5,"colorBuckets":299},"inputChangedShare":0.0243,"pauseChangedShare":0.0517}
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
- Game fnaf: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":31828,"nonDarkShare":0.3758,"meanLuma":11.6,"colorBuckets":291},"inputChangedShare":0.2107,"pauseChangedShare":0.1546}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf/mobile/steam-after-pause.png`
- Game cricket-07: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":47216,"nonDarkShare":0.1343,"meanLuma":16.2,"colorBuckets":222},"inputChangedShare":0.107,"pauseChangedShare":0.0126}
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cricket-07/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cricket-07-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cricket-07/mobile/steam-after-pause.png`
- Game hollow-knight: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":76832,"nonDarkShare":0.6326,"meanLuma":42.6,"colorBuckets":374},"inputChangedShare":0.006,"pauseChangedShare":0.3365}
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hollow-knight/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hollow-knight-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hollow-knight/mobile/steam-after-pause.png`
- Game need-for-speed-underground-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":68491,"nonDarkShare":0.4946,"meanLuma":34.9,"colorBuckets":327},"inputChangedShare":0.3752,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-underground-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-underground-2/mobile/steam-after-pause.png`
- Game portal: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":14276,"nonDarkShare":0.0423,"meanLuma":15.3,"colorBuckets":140},"inputChangedShare":0.0019,"pauseChangedShare":0.0018}
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/portal/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/portal/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-portal-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/portal/mobile/steam-after-pause.png`
- Game no-one-lives-forever: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":29923,"nonDarkShare":0.0711,"meanLuma":12.1,"colorBuckets":64},"inputChangedShare":0.0039,"pauseChangedShare":0.7873}
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-no-one-lives-forever-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/no-one-lives-forever/mobile/steam-after-pause.png`
- Game crimsonland: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":25661,"nonDarkShare":0.0467,"meanLuma":12.8,"colorBuckets":164},"inputChangedShare":0.0036,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/crimsonland/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/crimsonland/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crimsonland-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/crimsonland/mobile/steam-after-pause.png`
- Game snail-mail: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":76492,"nonDarkShare":0.3584,"meanLuma":15,"colorBuckets":540},"inputChangedShare":1,"pauseChangedShare":0.0896}
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/snail-mail/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-snail-mail-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/snail-mail/mobile/steam-after-pause.png`
- Game harvest-massive-encounter: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":220851,"nonDarkShare":0.4208,"meanLuma":27.9,"colorBuckets":545},"inputChangedShare":0.2978,"pauseChangedShare":0.075}
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-harvest-massive-encounter-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/harvest-massive-encounter/mobile/steam-after-pause.png`
- Game team-fortress-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":91910,"nonDarkShare":0.6621,"meanLuma":45.3,"colorBuckets":397},"inputChangedShare":0.0059,"pauseChangedShare":0.3436}
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-team-fortress-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/team-fortress-2/mobile/steam-after-pause.png`
- Game halo-ce-mobile: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":255224,"nonDarkShare":0.7408,"meanLuma":73.1,"colorBuckets":286},"inputChangedShare":0.5487,"pauseChangedShare":0.074}
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-halo-ce-mobile-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/halo-ce-mobile/mobile/steam-after-pause.png`
- Game modern-warfare-2: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":33737,"nonDarkShare":0.7372,"meanLuma":31.8,"colorBuckets":333},"inputChangedShare":0.0049,"pauseChangedShare":0.0049}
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
- Game cuphead: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":49445,"nonDarkShare":0.1792,"meanLuma":27.3,"colorBuckets":112},"inputChangedShare":0.2112,"pauseChangedShare":0.106}
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cuphead/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cuphead/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cuphead-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cuphead/mobile/steam-after-pause.png`
- Game hotline-miami: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":65481,"nonDarkShare":0.4086,"meanLuma":41,"colorBuckets":368},"inputChangedShare":0.006,"pauseChangedShare":0.3412}
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hotline-miami/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hotline-miami-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hotline-miami/mobile/steam-after-pause.png`
- Game stardew-valley: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":97894,"nonDarkShare":0.6464,"meanLuma":47.2,"colorBuckets":409},"inputChangedShare":0.006,"pauseChangedShare":0.3751}
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/stardew-valley/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-stardew-valley-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/stardew-valley/mobile/steam-after-pause.png`
- Game among-us: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":137419,"nonDarkShare":0.2732,"meanLuma":32.2,"colorBuckets":893},"inputChangedShare":0.9653,"pauseChangedShare":0.1712}
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/among-us/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/among-us/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-among-us-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/among-us/mobile/steam-after-pause.png`
- Game lethal-company: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":64657,"nonDarkShare":0.4379,"meanLuma":42.2,"colorBuckets":361},"inputChangedShare":0.006,"pauseChangedShare":0.2963}
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/lethal-company/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lethal-company-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/lethal-company/mobile/steam-after-pause.png`
- Game peak: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":10448,"nonDarkShare":0.0114,"meanLuma":1.1,"colorBuckets":188},"inputChangedShare":0.0006,"pauseChangedShare":0.0083}
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/peak/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/peak/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-peak-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/peak/mobile/steam-after-pause.png`
- Game rimworld: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":6293,"nonDarkShare":0.9996,"meanLuma":37.5,"colorBuckets":23},"inputChangedShare":0.0007,"pauseChangedShare":0.0035}
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/rimworld/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/rimworld/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rimworld-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/rimworld/mobile/steam-after-pause.png`
- Game inscryption: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":83659,"nonDarkShare":0.448,"meanLuma":42.6,"colorBuckets":396},"inputChangedShare":0.0059,"pauseChangedShare":0.2903}
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/inscryption/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/inscryption/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-inscryption-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/inscryption/mobile/steam-after-pause.png`
- Game bendy: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":73485,"nonDarkShare":0.721,"meanLuma":35.3,"colorBuckets":550},"inputChangedShare":0.0236,"pauseChangedShare":0.0158}
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/bendy/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/bendy/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-bendy-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/bendy/mobile/steam-after-pause.png`
- Game miside: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":6730,"nonDarkShare":0.9996,"meanLuma":32.1,"colorBuckets":11},"inputChangedShare":0.0075,"pauseChangedShare":0.9993}
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/miside/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/miside/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-miside-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/miside/mobile/steam-after-pause.png`
- Game oneshot: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":11126,"nonDarkShare":0.0216,"meanLuma":11.6,"colorBuckets":171},"inputChangedShare":0.0011,"pauseChangedShare":0.0005}
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/oneshot/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/oneshot/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-oneshot-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/oneshot/mobile/steam-after-pause.png`
- Game helltaker: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":80833,"nonDarkShare":0.5347,"meanLuma":42.1,"colorBuckets":386},"inputChangedShare":0.0063,"pauseChangedShare":0.3435}
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/helltaker/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/helltaker/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-helltaker-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/helltaker/mobile/steam-after-pause.png`
- Game fez: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":5717,"nonDarkShare":0.012,"meanLuma":1.4,"colorBuckets":104},"inputChangedShare":0.0079,"pauseChangedShare":0.0277}
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fez/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fez/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fez-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fez/mobile/steam-after-pause.png`
- Game brotato: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":11629,"nonDarkShare":0.0108,"meanLuma":0.4,"colorBuckets":36},"inputChangedShare":0.0145,"pauseChangedShare":0.2863}
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/brotato/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/brotato/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-brotato-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/brotato/mobile/steam-after-pause.png`
- Game ravenfield: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":104965,"nonDarkShare":0.4207,"meanLuma":36.7,"colorBuckets":257},"inputChangedShare":0.3013,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/ravenfield/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ravenfield-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/ravenfield/mobile/steam-after-pause.png`
- Game lobotomy-corporation: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":102068,"nonDarkShare":0.5536,"meanLuma":43.8,"colorBuckets":393},"inputChangedShare":0.006,"pauseChangedShare":0.2946}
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
- Game baldis-birthday-bash: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":6785,"nonDarkShare":0.0606,"meanLuma":2.3,"colorBuckets":8},"inputChangedShare":0.0634,"pauseChangedShare":0.0625}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldis-birthday-bash-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/baldis-birthday-bash/mobile/steam-after-pause.png`
- Game boil-noodles-at-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":11185,"nonDarkShare":0.202,"meanLuma":50.5,"colorBuckets":17},"inputChangedShare":0.0165,"pauseChangedShare":0.8103}
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-boil-noodles-at-night-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/boil-noodles-at-night/mobile/steam-after-pause.png`
- Game dice-a-million: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":73219,"nonDarkShare":0.4875,"meanLuma":39.7,"colorBuckets":382},"inputChangedShare":0.0061,"pauseChangedShare":0.3739}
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
- Game beatblock: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":7967,"nonDarkShare":0.0224,"meanLuma":2.2,"colorBuckets":16},"inputChangedShare":0.9469,"pauseChangedShare":0.008}
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/beatblock/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/beatblock/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-beatblock-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/beatblock/mobile/steam-after-pause.png`
- Game happy-room: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":28870,"nonDarkShare":0.1149,"meanLuma":6,"colorBuckets":25},"inputChangedShare":0.1341,"pauseChangedShare":0.1295}
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/happy-room/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/happy-room/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-happy-room-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/happy-room/mobile/steam-after-pause.png`
- Game ages-of-conflict: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":79072,"nonDarkShare":0.6315,"meanLuma":45.1,"colorBuckets":381},"inputChangedShare":0.0059,"pauseChangedShare":0.3533}
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-ages-of-conflict-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/ages-of-conflict/mobile/steam-after-pause.png`
- Game while-true-learn: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":6542,"nonDarkShare":0.009,"meanLuma":18.2,"colorBuckets":68},"inputChangedShare":0.9987,"pauseChangedShare":0.0261}
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/while-true-learn/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-while-true-learn-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/while-true-learn/mobile/steam-after-pause.png`
- Game crashout-crew: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":2730,"nonDarkShare":0.0053,"meanLuma":1.2,"colorBuckets":5},"inputChangedShare":0.9992,"pauseChangedShare":0.9997}
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/crashout-crew/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-crashout-crew-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/crashout-crew/mobile/steam-after-pause.png`
- Game message-from-deep-space: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":10490,"nonDarkShare":0.0159,"meanLuma":1.8,"colorBuckets":174},"inputChangedShare":0,"pauseChangedShare":0.0153}
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-message-from-deep-space-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/message-from-deep-space/mobile/steam-after-pause.png`
- Game dude-stop: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":10112,"nonDarkShare":0.0141,"meanLuma":1.6,"colorBuckets":115},"inputChangedShare":0.0051,"pauseChangedShare":0.003}
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dude-stop/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dude-stop-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dude-stop/mobile/steam-after-pause.png`
- Game toasterball: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":10582,"nonDarkShare":0.0219,"meanLuma":2.9,"colorBuckets":186},"inputChangedShare":0.0023,"pauseChangedShare":0.0073}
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
- Game lego-racers: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":237264,"nonDarkShare":0.9465,"meanLuma":37.1,"colorBuckets":1286},"inputChangedShare":0.0039,"pauseChangedShare":0.0028}
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/lego-racers/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-lego-racers-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/lego-racers/mobile/steam-after-pause.png`
- Game sonic-mania-plus: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":101825,"nonDarkShare":0.6211,"meanLuma":41.4,"colorBuckets":459},"inputChangedShare":0.006,"pauseChangedShare":0.3781}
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
- Game baldurs-gate-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":2632,"nonDarkShare":0,"meanLuma":0,"colorBuckets":1},"inputChangedShare":0.0079,"pauseChangedShare":0.0079}
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-baldurs-gate-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/baldurs-gate-2/mobile/steam-after-pause.png`
- Game clover-pit: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":366,"height":738,"bytes":49507,"nonDarkShare":0.5389,"meanLuma":32.1,"colorBuckets":177},"inputChangedShare":0.006,"pauseChangedShare":0.0333}
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/clover-pit/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-clover-pit-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/clover-pit/mobile/steam-after-pause.png`
- Game cave-story: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":100221,"nonDarkShare":0.6144,"meanLuma":43.9,"colorBuckets":382},"inputChangedShare":0.0059,"pauseChangedShare":0.3716}
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/cave-story/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/cave-story/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-cave-story-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/cave-story/mobile/steam-after-pause.png`
- Game vice-city-online: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":328546,"nonDarkShare":0.7587,"meanLuma":46.6,"colorBuckets":1281},"inputChangedShare":0.3395,"pauseChangedShare":0.0013}
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/vice-city-online/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/vice-city-online/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-vice-city-online-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/vice-city-online/mobile/steam-after-pause.png`
- Game liberty-city-online: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":false} · measurements {"before":{"width":366,"height":746,"bytes":221377,"nonDarkShare":0.8219,"meanLuma":59.8,"colorBuckets":233},"inputChangedShare":0.0014,"pauseChangedShare":0.0244}
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-liberty-city-online-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/liberty-city-online/mobile/steam-after-pause.png`
- Game grand-theft-auto-1997: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":155405,"nonDarkShare":0.8752,"meanLuma":35.9,"colorBuckets":556},"inputChangedShare":0.6471,"pauseChangedShare":0.0318}
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-grand-theft-auto-1997-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/grand-theft-auto-1997/mobile/steam-after-pause.png`
- Game captain-claw: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":12767,"nonDarkShare":0.0123,"meanLuma":1.5,"colorBuckets":161},"inputChangedShare":0.0122,"pauseChangedShare":0.0136}
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/captain-claw/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/captain-claw/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-captain-claw-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/captain-claw/mobile/steam-after-pause.png`
- Game kkrieger: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":26425,"nonDarkShare":0.0456,"meanLuma":11.1,"colorBuckets":155},"inputChangedShare":0.0001,"pauseChangedShare":0.0012}
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/kkrieger/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/kkrieger/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-kkrieger-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/kkrieger/mobile/steam-after-pause.png`
- Game age-of-empires-trial: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":19771,"nonDarkShare":0.9887,"meanLuma":118.5,"colorBuckets":215},"inputChangedShare":0.1054,"pauseChangedShare":0.999}
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-trial-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/age-of-empires-trial/mobile/steam-after-pause.png`
- Game need-for-speed-iii-hot-pursuit: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":161778,"nonDarkShare":0.9911,"meanLuma":38.2,"colorBuckets":366},"inputChangedShare":0.7294,"pauseChangedShare":0.032}
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-iii-hot-pursuit-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-iii-hot-pursuit/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-iii-hot-pursuit-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/need-for-speed-iii-hot-pursuit/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-need-for-speed-iii-hot-pursuit-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/need-for-speed-iii-hot-pursuit/mobile/steam-after-pause.png`
- Game rugby-08: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":9490,"nonDarkShare":0.378,"meanLuma":10.1,"colorBuckets":206},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-rugby-08-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/rugby-08/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rugby-08-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/rugby-08/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-rugby-08-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/rugby-08/mobile/steam-after-pause.png`
- Game pes-2013: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":85498,"nonDarkShare":0.6535,"meanLuma":45.1,"colorBuckets":401},"inputChangedShare":0.4303,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/pes-2013/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/pes-2013/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-pes-2013-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/pes-2013/mobile/steam-after-pause.png`
- Game midnight-club-ii: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":223678,"nonDarkShare":0.9988,"meanLuma":58,"colorBuckets":591},"inputChangedShare":0.7812,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-midnight-club-ii-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-ii/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-midnight-club-ii-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/midnight-club-ii/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-midnight-club-ii-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/midnight-club-ii/mobile/steam-after-pause.png`
- Game age-of-empires-2-hd-trial: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":163573,"nonDarkShare":0.9995,"meanLuma":28.4,"colorBuckets":381},"inputChangedShare":0,"pauseChangedShare":0.025}
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-2-hd-trial-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-2-hd-trial/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-2-hd-trial-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/age-of-empires-2-hd-trial/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-age-of-empires-2-hd-trial-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/age-of-empires-2-hd-trial/mobile/steam-after-pause.png`
- Game gta-san-andreas: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":45102,"nonDarkShare":0.9998,"meanLuma":246,"colorBuckets":368},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-san-andreas-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-san-andreas-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-gta-san-andreas-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/gta-san-andreas/mobile/steam-after-pause.png`
- Game skyrim-special-edition: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":45891,"nonDarkShare":0.1371,"meanLuma":17.5,"colorBuckets":262},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-skyrim-special-edition-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/skyrim-special-edition/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-skyrim-special-edition-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/skyrim-special-edition/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-skyrim-special-edition-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/skyrim-special-edition/mobile/steam-after-pause.png`
- Game spore: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":14729,"nonDarkShare":0.0226,"meanLuma":1.9,"colorBuckets":164},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-spore-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/spore/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-spore-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/spore/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-spore-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/spore/mobile/steam-after-pause.png`
- Game dead-cells: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":11856,"nonDarkShare":0.9975,"meanLuma":20.4,"colorBuckets":64},"inputChangedShare":0.0398,"pauseChangedShare":0.1268}
  - screenshot `docs/console-phase7/steam/screenshots/game-dead-cells-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dead-cells/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dead-cells-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dead-cells/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dead-cells-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dead-cells/mobile/steam-after-pause.png`
- Game blasphemous: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":6585,"nonDarkShare":0.074,"meanLuma":17.9,"colorBuckets":17},"inputChangedShare":0.04,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-blasphemous-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/blasphemous/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-blasphemous-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/blasphemous/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-blasphemous-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/blasphemous/mobile/steam-after-pause.png`
- Game hello-neighbor: **PASS** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":81339,"nonDarkShare":0.2559,"meanLuma":29.7,"colorBuckets":308},"inputChangedShare":0.2575,"pauseChangedShare":0.0003}
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-hello-neighbor-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/hello-neighbor/mobile/steam-after-pause.png`
- Game the-escapists-2: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":15157,"nonDarkShare":0.0125,"meanLuma":17.9,"colorBuckets":237},"inputChangedShare":0.0005,"pauseChangedShare":1}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-escapists-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/the-escapists-2/mobile/steam-after-pause.png`
- Game octodad-dadliest-catch: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":3927,"nonDarkShare":0.005,"meanLuma":0.4,"colorBuckets":45},"inputChangedShare":0.0047,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-octodad-dadliest-catch-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/octodad-dadliest-catch/mobile/steam-after-pause.png`
- Game haste: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":14206,"nonDarkShare":0.0191,"meanLuma":2,"colorBuckets":108},"inputChangedShare":0.0004,"pauseChangedShare":0.0123}
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/haste/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/haste/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-haste-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/haste/mobile/steam-after-pause.png`
- Game dispatch: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":4753,"nonDarkShare":0.0053,"meanLuma":0.5,"colorBuckets":76},"inputChangedShare":0.0047,"pauseChangedShare":0.0037}
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/dispatch/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/dispatch/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-dispatch-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/dispatch/mobile/steam-after-pause.png`
- Game the-baby-in-yellow: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":89447,"nonDarkShare":0.5427,"meanLuma":43.2,"colorBuckets":410},"inputChangedShare":0.0106,"pauseChangedShare":0.5605}
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-the-baby-in-yellow-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/the-baby-in-yellow/mobile/steam-after-pause.png`
- Game tcg-card-shop-simulator: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":743,"bytes":100708,"nonDarkShare":0.4236,"meanLuma":22.9,"colorBuckets":223},"inputChangedShare":0.0236,"pauseChangedShare":0.0225}
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-tcg-card-shop-simulator-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/tcg-card-shop-simulator/mobile/steam-after-pause.png`
- Game mr-president: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":746,"bytes":17663,"nonDarkShare":0.0263,"meanLuma":3,"colorBuckets":284},"inputChangedShare":0.0026,"pauseChangedShare":0.0027}
  - screenshot `docs/console-phase7/steam/screenshots/game-mr-president-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/mr-president/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-mr-president-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/mr-president/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-mr-president-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/mr-president/mobile/steam-after-pause.png`
- Game a-game-about-digging-a-hole: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":97116,"nonDarkShare":0.18,"meanLuma":21.2,"colorBuckets":585},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-a-game-about-digging-a-hole-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/a-game-about-digging-a-hole/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-game-about-digging-a-hole-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/a-game-about-digging-a-hole/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-game-about-digging-a-hole-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/a-game-about-digging-a-hole/mobile/steam-after-pause.png`
- Game one-more-lawn: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game machine-party: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":false,"pause_supported":true,"pause_held_picture":true,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":89801,"nonDarkShare":0.8723,"meanLuma":42.1,"colorBuckets":251},"inputChangedShare":0,"pauseChangedShare":0}
  - screenshot `docs/console-phase7/steam/screenshots/game-machine-party-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/machine-party/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-machine-party-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/machine-party/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-machine-party-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/machine-party/mobile/steam-after-pause.png`
- Game fnaf-2: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":101032,"nonDarkShare":0.3719,"meanLuma":31.6,"colorBuckets":282},"inputChangedShare":0.2182,"pauseChangedShare":0.1498}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-2/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-2/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-2-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-2/mobile/steam-after-pause.png`
- Game fnaf-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":106337,"nonDarkShare":0.367,"meanLuma":32.2,"colorBuckets":278},"inputChangedShare":0.1881,"pauseChangedShare":0.1334}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-3/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-3/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-3/mobile/steam-after-pause.png`
- Game fnaf-4: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":125300,"nonDarkShare":0.3157,"meanLuma":31.9,"colorBuckets":290},"inputChangedShare":0.4305,"pauseChangedShare":0.3483}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-4/mobile/steam-after-pause.png`
- Game fnaf-4-halloween: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":713,"bytes":122577,"nonDarkShare":0.2978,"meanLuma":34.7,"colorBuckets":271},"inputChangedShare":0.3557,"pauseChangedShare":0.4433}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-4-halloween-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-4-halloween/mobile/steam-after-pause.png`
- Game fnaf-sister-location: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":96537,"nonDarkShare":0.1705,"meanLuma":27.8,"colorBuckets":253},"inputChangedShare":0.235,"pauseChangedShare":0.5958}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-sister-location-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-sister-location/mobile/steam-after-pause.png`
- Game fnaf-ultimate-custom-night: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":139298,"nonDarkShare":0.2013,"meanLuma":28,"colorBuckets":299},"inputChangedShare":0.3619,"pauseChangedShare":0.2135}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-ultimate-custom-night-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-ultimate-custom-night/mobile/steam-after-pause.png`
- Game fnaf-pizza-simulator: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":728,"bytes":92234,"nonDarkShare":0.2149,"meanLuma":30.2,"colorBuckets":281},"inputChangedShare":0.3246,"pauseChangedShare":0.3567}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-pizza-simulator-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-pizza-simulator/mobile/steam-after-pause.png`
- Game fnaf-frickbears-3: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":139725,"nonDarkShare":0.2726,"meanLuma":31.5,"colorBuckets":278},"inputChangedShare":0.3907,"pauseChangedShare":0.4593}
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-fnaf-frickbears-3-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/fnaf-frickbears-3/mobile/steam-after-pause.png`
- Game a-bite-at-freddys: **PARTIAL** · runtime native · checks {"menu_selected":true,"detail_opened":true,"play_opened":true,"runtime_kind":true,"frame_mounted":true,"frame_loaded":true,"rendered_picture":true,"input_changed_picture":true,"pause_supported":true,"pause_held_picture":false,"exit_returned_home":true} · measurements {"before":{"width":366,"height":738,"bytes":127483,"nonDarkShare":0.286,"meanLuma":29,"colorBuckets":328},"inputChangedShare":0.4108,"pauseChangedShare":0.2128}
  - screenshot `docs/console-phase7/steam/screenshots/game-a-bite-at-freddys-mobile-before-input.png`
  - screenshot `docs/console-phase7/games/a-bite-at-freddys/mobile/steam-before-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-bite-at-freddys-mobile-after-input.png`
  - screenshot `docs/console-phase7/games/a-bite-at-freddys/mobile/steam-after-input.png`
  - screenshot `docs/console-phase7/steam/screenshots/game-a-bite-at-freddys-mobile-after-pause.png`
  - screenshot `docs/console-phase7/games/a-bite-at-freddys/mobile/steam-after-pause.png`
- Game doom-ii: **FAIL** · runtime native · checks {"menu_selected":true,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game half-life-opposing-force: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game max-payne: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game half-life-2: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game need-for-speed-porsche-unleashed: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}
- Game prince-of-persia-1989: **FAIL** · runtime native · checks {"menu_selected":false,"detail_opened":false,"play_opened":false,"runtime_kind":false,"frame_mounted":false,"frame_loaded":false,"rendered_picture":false,"input_changed_picture":false,"pause_supported":false,"pause_held_picture":false,"exit_returned_home":false} · measurements {}

## Known limitations and remaining blockers

- back_and_exit: Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=PASS; game exit checks are in game_execution).
- game_execution: 104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.
- pause_resume: The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.
- asset_vault: At least one claimed game declares asset requirements that this pass did not furnish.
- no_page_errors: Page-origin console/page errors recorded: desktop=1, mobile=1. Console messages logged by an embedded external game page are listed separately under known limitations.
- Synthetic gamepad RB opened the console Store through the real gamepad navigation code (no physical pad is attached to the CI runner).
- Audible speaker output is not observable in headless Chromium; the real sound manager, decoded cues, mute and volume state were measured.
- A claimed playable game paused its input/picture but the cross-origin frame could not be proven fully frozen; measured pauseChangedShare is in gameExecutions.
- A claimed playable game failed real execution (frame load, rendered picture or input change); see its gameExecutions entry.
- An embedded external game page logged 160 console message(s), recorded apart from this console's own page errors: console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://combatskirmish.net/' violates the following Content Security Policy directive: "frame-ancestors 'none'". The request has been blocked.
 | console: Error: this page needs cross-origin isolation — serve it over https or localhost, with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp"
    at main (https://quake-srp.pages.dev/:2624:11) (https://quake-srp.pages.dev/) | console: Failed to load resource: the server responded with a status of 404 () (https://www.inxanitylabs.com/assets/hosts/mcraft.fun.webp) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://www.inxanitylabs.com/assets/hosts/degloved.net.webp) | console: Failed to load resource: net::ERR_BLOCKED_BY_RESPONSE.NotSameOrigin (https://universal.wgplayer.com/tag/?lh=funny-school.github.io&wp=/game/bendyandtheinkmachine/&ws=) | console: Permissions policy violation: unload is not allowed in this document. (https://funny-school.github.io/assets/js/plugins/nice-select.js) | console: Failed to load resource: the server responded with a status of 404 () (https://funny-school.github.io/b/bendy/undefined/pages/home.html) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/614d40c0-9d14-4ca9-a028-0bcbe17e6e6d.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/45fee46b-644c-4f96-838d-d505fa6a17d7.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/0eed22e8-db29-4b1a-a757-e3c8423a94a8.count) | console: COOP/COEP Service Worker failed to register: SecurityError: Failed to register a ServiceWorker: The origin of the provided scriptURL ('https://cdn.jsdelivr.net') does not match the current origin ('https://wasm.rip'). (https://cdn.jsdelivr.net/gh/gzuidhof/coi-serviceworker@latest/coi-serviceworker.min.js) | console: ERROR: CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:775) - CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: WARNING: Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:789) - Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: ProgressData: Could not read user://user/settings.json. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: Access to fetch at 'https://announcements.blobfishgames.com/items/announcement?fields[]=*.*&filter={%22status%22:{%22_eq%22:%22published%22},%22platforms%22:{%22platform_name%22:{%22_eq%22:%22local%22}}}' from origin 'https://wasm.rip' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource. (https://wasm.rip/files/bpac/index.html) | console: Failed to load resource: net::ERR_FAILED (https://announcements.blobfishgames.com/items/announcement?fields[]=*.*&filter={%22status%22:{%22_eq%22:%22published%22},%22platforms%22:{%22platform_name%22:{%22_eq%22:%22local%22}}}) | console: TypeError: Failed to fetch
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

 (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.framework.js) | console: warning: 2 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: [Steamworks.NET] Could not load [lib]steam_api.dll/so/dylib. It's likely not in the correct location. Refer to the README for more details.
System.DllNotFoundException: Unable to load DLL 'steam_api64'. Tried the load the following dynamic libraries: 
 (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.framework.js) | console: warning: 2 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: warning: 3 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/34558ebd-fa93-4d11-ae0d-228f7d13d33b) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/34558ebd-fa93-4d11-ae0d-228f7d13d33b) | console: [Steamworks.NET] SteamAPI_Init() failed. Refer to Valve's documentation or the comment above this line for more information.
 
(Filename: /Users/builduser/buildslave/unity/build/artifacts/generated/WebGL/runtime/DebugBindings.gen.cpp Line: 51)

 (blob:https://wasm.rip/34558ebd-fa93-4d11-ae0d-228f7d13d33b) | console: Failed to load resource: the server responded with a status of 404 () (https://m1stermo.github.io/gta2/img/downtown.png) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://steponit.online/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Failed to load resource: the server responded with a status of 404 () (https://genizymath.github.io/javascript/script.js) | console: wasm streaming compile failed: TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'. (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: falling back to ArrayBuffer instantiation (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: Controller not supported! If game breaks, disconnect controller + restart game!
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
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/StreamingAssets/logo_FF_anim_cloverpit_60fps_B_WEBM.webm) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/StreamingAssets/Panik%20Arcade%20Horror%20Intro%2060FPS_WEBM.webm) | console: Material 'FontMain Material - Main Menu' with Shader 'NPA/NPA Text Fix' doesn't have a float or range property '_CullMode'
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.vco.wtf/d-de46c1f750a454ee3f6ee32b/online/tips.json) | console: Failed to load resource: the server responded with a status of 404 () (https://berrry.wine/__bundle?f=fonts%2FSystem.fon&f=fonts%2FMSSansSerif.fon&f=fonts%2FFixedsys.fon&f=fonts%2FCourier.fon&f=fonts%2FTerminal.fon) | console: rugby08 load: Error: Browser isolation could not start. Reload this page or check browser privacy settings.
    at https://mitchivin.github.io/rugby08/pages-loader.js:18:29 (https://mitchivin.github.io/rugby08/pages-loader.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 429 () (https://gta.galavic.world/) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_SKR?cadre=1) | console: [interp] initializing 16580 constants (https://dead-cells-webport.pages.dev/interp.js) | console: [callbacks] toString=1115 cast=7 compare=2 (https://dead-cells-webport.pages.dev/interp.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://escapists2.riddy.workers.dev/16d0bbec-1180-48f9-9079-9a07045d021d) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://escapists2.riddy.workers.dev/16d0bbec-1180-48f9-9079-9a07045d021d) | console: WwiseUnity: Looking for SoundBanks in https://pub-d8d2fb9193424cea935b4b5ce4124854.r2.dev/StreamingAssets/Audio/GeneratedSoundBanks/Mac/
 (blob:https://escapists2.riddy.workers.dev/16d0bbec-1180-48f9-9079-9a07045d021d) | console: WwiseUnity: Could not locate the SoundBanks. Did you make sure to copy them to the StreamingAssets folder?
 (blob:https://escapists2.riddy.workers.dev/16d0bbec-1180-48f9-9079-9a07045d021d) | console: Permissions policy violation: xr-spatial-tracking is not allowed in this document. (https://oml.zaddy.space/src/vr.js) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/mparty?cadre=1) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.

- An embedded external game page logged 175 console message(s), recorded apart from this console's own page errors: console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://combatskirmish.net/' violates the following Content Security Policy directive: "frame-ancestors 'none'". The request has been blocked.
 | console: Error: this page needs cross-origin isolation — serve it over https or localhost, with the headers "Cross-Origin-Opener-Policy: same-origin" and "Cross-Origin-Embedder-Policy: require-corp"
    at main (https://quake-srp.pages.dev/:2624:11) (https://quake-srp.pages.dev/) | console: Failed to load resource: the server responded with a status of 404 () (https://www.inxanitylabs.com/assets/hosts/mcraft.fun.webp) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: wasm streaming compile failed: TypeError: WebAssembly compilation aborted: Network error: Response body loading was aborted (https://yikes.pw/portal/hl2_launcher.js) | console: falling back to ArrayBuffer instantiation (https://yikes.pw/portal/hl2_launcher.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://www.inxanitylabs.com/assets/hosts/degloved.net.webp) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/fbbf3c76-43ec-420e-bfca-1ac7d854e59a) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/fbbf3c76-43ec-420e-bfca-1ac7d854e59a) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: net::ERR_BLOCKED_BY_RESPONSE.NotSameOrigin (https://universal.wgplayer.com/tag/?lh=funny-school.github.io&wp=/game/bendyandtheinkmachine/&ws=) | console: Permissions policy violation: unload is not allowed in this document. (https://funny-school.github.io/assets/js/plugins/nice-select.js) | console: Failed to load resource: the server responded with a status of 404 () (https://funny-school.github.io/b/bendy/undefined/pages/home.html) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/c2fb995f-7fd4-4801-9b6a-976a3b1b981e.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/069a1806-2388-4194-a501-0ef212ae1d4c.count) | console: Failed to load resource: net::ERR_FILE_NOT_FOUND (blob:https://wasm.rip/5b357bee-f18d-4d66-a180-70bd515b0e29.count) | console: COOP/COEP Service Worker failed to register: SecurityError: Failed to register a ServiceWorker: The origin of the provided scriptURL ('https://cdn.jsdelivr.net') does not match the current origin ('https://wasm.rip'). (https://cdn.jsdelivr.net/gh/gzuidhof/coi-serviceworker@latest/coi-serviceworker.min.js) | console: ERROR: CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:775) - CrashReporter: Failed to collect logs in /userfs/logs (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: WARNING: Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: call (modules/gdscript/gdscript_functions.cpp:789) - Can't open unpacked mods folder res://mods-unpacked/. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _rotate_log_file (res://addons/mod_loader/api/log.gdc:526) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: SCRIPT ERROR: Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console:    at: _write_to_log_file (res://addons/mod_loader/api/log.gdc:494) - Assertion failed: Could not open log file, error code: 7 (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: ProgressData: Could not read user://user/settings.json. (https://cdn.jsdelivr.net/gh/shayderrr/newports@49e46a50c1dbf11f78c7c9ee2659218d534ace63/index.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/woahhcrackers/BirthdayBashWeb@main/Build/BirthdayBashWeb.data) | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.jsdelivr.net/gh/woahhcrackers/BirthdayBashWeb@main/Build/BirthdayBashWeb.data.003) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://cdn.jsdelivr.net/gh/SomeRandomFella/portsandrips@master/boilnoodles/Build/WebGLBuild.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://cdn.jsdelivr.net/gh/SomeRandomFella/portsandrips@master/boilnoodles/Build/WebGLBuild.framework.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: accelerometer is not allowed in this document. (https://raw.githack.com/degloved-net/happy-room/main/Build/happy-room-web.framework.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (https://raw.githack.com/degloved-net/happy-room/main/Build/happy-room-web.framework.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: BankLoadException: [FMOD] Could not load bank 'https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/StreamingAssets/Master Bank.strings.bank' : ERR_UNSUPPORTED : A command issued was not supported by this object.  Possibly a plugin without certain callbacks specified.
  at FMODUnity.RuntimeManager.RegisterLoadedBank (FMODUnity.RuntimeManager+LoadedBank loadedBank, System.String bankPath, System.String bankName, System.Boolean loadSamples, FMOD.RESULT loadResult) [0x00000] in <00000000000000000000000000000000>:0 

 (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.framework.js) | console: warning: 2 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: [Steamworks.NET] Could not load [lib]steam_api.dll/so/dylib. It's likely not in the correct location. Refer to the README for more details.
System.DllNotFoundException: Unable to load DLL 'steam_api64'. Tried the load the following dynamic libraries: 
 (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.framework.js) | console: warning: 2 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: warning: 3 FS.syncfs operations in flight at once, probably just doing extra work (https://raw.githack.com/larpinguser/dotripports/main/CrashoutCrew-WebGL/WebGL/Build/WebGL.loader.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/096ee3cd-d16c-4aeb-88c2-0bec6b38cbf1) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://wasm.rip/096ee3cd-d16c-4aeb-88c2-0bec6b38cbf1) | console: [Steamworks.NET] SteamAPI_Init() failed. Refer to Valve's documentation or the comment above this line for more information.
 
(Filename: /Users/builduser/buildslave/unity/build/artifacts/generated/WebGL/runtime/DebugBindings.gen.cpp Line: 51)

 (blob:https://wasm.rip/096ee3cd-d16c-4aeb-88c2-0bec6b38cbf1) | console: Failed to load resource: the server responded with a status of 404 () (https://m1stermo.github.io/gta2/img/downtown.png) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://steponit.online/) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Blocked autofocusing on a <button> element in a cross-origin subframe. (https://ut2004.dev/) | console: Failed to load resource: the server responded with a status of 404 () (https://genizymath.github.io/javascript/script.js) | console: wasm streaming compile failed: TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'. (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: falling back to ArrayBuffer instantiation (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.loader.js) | console: Controller not supported! If game breaks, disconnect controller + restart game!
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
 (https://cdn.jsdelivr.net/gh/web-ports/clover-pit@main/Build/CloverPit.framework.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 404 () (https://cdn.vco.wtf/d-de46c1f750a454ee3f6ee32b/online/tips.json) | console: Failed to load resource: the server responded with a status of 404 () (https://play.libertycityonline.co.uk/data/audio/sfx.raw.head.bin) | console: Failed to load resource: the server responded with a status of 404 () (https://berrry.wine/__bundle?f=fonts%2FSystem.fon&f=fonts%2FMSSansSerif.fon&f=fonts%2FFixedsys.fon&f=fonts%2FCourier.fon&f=fonts%2FTerminal.fon) | console: rugby08 load: Error: Browser isolation could not start. Reload this page or check browser privacy settings.
    at https://mitchivin.github.io/rugby08/pages-loader.js:18:29 (https://mitchivin.github.io/rugby08/pages-loader.js) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Failed to load resource: the server responded with a status of 429 () (https://gta.galavic.world/) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/R_SKR?cadre=1) | console: [interp] initializing 16580 constants (https://dead-cells-webport.pages.dev/interp.js) | console: [callbacks] toString=1115 cast=7 compare=2 (https://dead-cells-webport.pages.dev/interp.js) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://escapists2.riddy.workers.dev/d7603257-94d0-497a-a1fc-1c2abebf537e) | console: Permissions policy violation: accelerometer is not allowed in this document. (blob:https://escapists2.riddy.workers.dev/d7603257-94d0-497a-a1fc-1c2abebf537e) | console: WwiseUnity: Looking for SoundBanks in https://pub-d8d2fb9193424cea935b4b5ce4124854.r2.dev/StreamingAssets/Audio/GeneratedSoundBanks/Mac/
 (blob:https://escapists2.riddy.workers.dev/d7603257-94d0-497a-a1fc-1c2abebf537e) | console: WwiseUnity: Could not locate the SoundBanks. Did you make sure to copy them to the StreamingAssets folder?
 (blob:https://escapists2.riddy.workers.dev/d7603257-94d0-497a-a1fc-1c2abebf537e) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Permissions policy violation: xr-spatial-tracking is not allowed in this document. (https://oml.zaddy.space/src/vr.js) | console: Loading the script 'https://static.cloudflareinsights.com/beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092' violates the following Content Security Policy directive: "default-src 'none'". Note that 'script-src-elem' was not explicitly set, so 'default-src' is used as a fallback. The action has been blocked. (https://bigpicture.playtab.fun/ps2/mparty?cadre=1) | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.
 | console: Framing 'https://play.gamesportedtobrowser.com/' violates the following Content Security Policy directive: "frame-ancestors https://inxanitylabs.com https://www.inxanitylabs.com https://*.meandrey44.workers.dev". The request has been blocked.

- Pause is measured on the frame comparison for the real cross-origin game; see pause_resume and each game runs.

## CI

- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51337820686/job/158601163353) — job id **158601163353** · completed / success · commit `c1a50014ba4e07a0009f402f0e61ba945412b10f`
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51337820686/job/158638304646) — job id **158638304646** · in_progress / pending · commit `c1a50014ba4e07a0009f402f0e61ba945412b10f`

## Evidence files

- `docs/console-phase7/steam/REPORT.md`
- `docs/console-phase7/steam/scores.json`
- `docs/console-phase7/steam/runtime-audit.json`
- `docs/console-phase7/steam/runtime-audit-desktop.json`
- `docs/console-phase7/steam/runtime-audit-mobile.json`
- `docs/console-phase7/steam/test-results/desktop.json`
- `docs/console-phase7/steam/test-results/mobile.json`
- `docs/console-phase7/steam/screenshots/`

