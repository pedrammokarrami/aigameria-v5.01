# Phase 7 — Real console experience validation

Generated: 2026-12-22T17:23:00.513Z · Commit: `d219de762fefa12c173314d6dc53048f46fcade4` · Run: 51111830237

Overall: **BLOCKED**

Phase 7 does not redesign any console. It validates the Phase 6 homes, the archive data and, for every game that Console TV claims plays in AIGAMERIA, real execution in Chromium with screenshots. A missing evidence file is reported, never assumed to pass. The Browser (HTML5) card is an archive-only extra (where Chrome Dino lives), not one of the nine Phase 6 consoles or the C64 benchmark.

## Console-by-console result

| Console | Phase 7 | Phase 7 criteria | Phase 6 AAA / Auth / FF | Claimed playable games | Report |
| --- | --- | --- | --- | --- | --- |
| Sega Genesis (`genesis`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/genesis/REPORT.md) |
| Commodore Amiga (`amiga`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.67 / 10 / 10 | none | [REPORT.md](console-phase7/amiga/REPORT.md) |
| Sega 32X (`sega32x`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.78 / 10 / 10 | none | [REPORT.md](console-phase7/sega32x/REPORT.md) |
| MSX (`msx`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.56 / 9.5 / 10 | none | [REPORT.md](console-phase7/msx/REPORT.md) |
| NEC PC Engine (`pcengine`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/pcengine/REPORT.md) |
| Nintendo Switch (`switch`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.78 / 10 / 10 | none | [REPORT.md](console-phase7/switch/REPORT.md) |
| Steam Desktop (`steam`) | **FAIL** | 10 passed, 1 partial, 4 failed | 9.67 / 10 / 10 | doom (PARTIAL), half-life (FAIL), counter-strike-1-6 (FAIL), quake (FAIL), quake-iii-arena (PARTIAL), the-simpsons-hit-and-run (FAIL), need-for-speed-most-wanted (FAIL), lego-island (PARTIAL), diablo (PARTIAL), minecraft-1-8-8 (PARTIAL), the-binding-of-isaac-repentance-plus (FAIL), gta-v (FAIL), gta-vice-city (FAIL), fnaf (FAIL), cricket-07 (FAIL), hollow-knight (FAIL), need-for-speed-underground-2 (FAIL), portal (FAIL), no-one-lives-forever (FAIL), crimsonland (FAIL), snail-mail (FAIL), harvest-massive-encounter (FAIL), team-fortress-2 (FAIL), halo-ce-mobile (FAIL), modern-warfare-2 (FAIL), bo1-zombies (FAIL), cuphead (FAIL), hotline-miami (FAIL), stardew-valley (FAIL), among-us (FAIL), lethal-company (FAIL), peak (FAIL), rimworld (FAIL), inscryption (FAIL), bendy (FAIL), miside (FAIL), oneshot (FAIL), helltaker (FAIL), fez (FAIL), brotato (FAIL), ravenfield (FAIL), lobotomy-corporation (FAIL), scp-containment-breach (FAIL), baldis-birthday-bash (FAIL), boil-noodles-at-night (FAIL), dice-a-million (FAIL), man-from-the-window-2 (FAIL), beatblock (FAIL), happy-room (FAIL), ages-of-conflict (FAIL), while-true-learn (FAIL), crashout-crew (FAIL), message-from-deep-space (FAIL), dude-stop (FAIL), toasterball (FAIL), gta-2 (FAIL), lego-racers (FAIL), sonic-mania-plus (FAIL), unreal-tournament-2004 (FAIL), baldurs-gate-2 (FAIL), clover-pit (FAIL), cave-story (FAIL), vice-city-online (FAIL), liberty-city-online (FAIL), grand-theft-auto-1997 (FAIL), captain-claw (FAIL), kkrieger (FAIL), age-of-empires-trial (FAIL), need-for-speed-iii-hot-pursuit (FAIL), rugby-08 (FAIL), pes-2013 (FAIL), midnight-club-ii (FAIL), age-of-empires-2-hd-trial (FAIL), gta-san-andreas (FAIL), skyrim-special-edition (FAIL), spore (FAIL), dead-cells (FAIL), blasphemous (FAIL), hello-neighbor (FAIL), the-escapists-2 (FAIL), octodad-dadliest-catch (FAIL), haste (FAIL), dispatch (FAIL), the-baby-in-yellow (FAIL), tcg-card-shop-simulator (FAIL), mr-president (FAIL), a-game-about-digging-a-hole (FAIL), one-more-lawn (FAIL), machine-party (FAIL), fnaf-2 (FAIL), fnaf-3 (FAIL), fnaf-4 (FAIL), fnaf-4-halloween (FAIL), fnaf-sister-location (FAIL), fnaf-ultimate-custom-night (FAIL), fnaf-pizza-simulator (FAIL), fnaf-frickbears-3 (FAIL), a-bite-at-freddys (FAIL), doom-ii (FAIL), half-life-opposing-force (FAIL), max-payne (FAIL), half-life-2 (FAIL), need-for-speed-porsche-unleashed (FAIL), prince-of-persia-1989 (FAIL) | [REPORT.md](console-phase7/steam/REPORT.md) |
| Game Boy Color (`gbc`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/gbc/REPORT.md) |
| Mega Drive (`megadrive`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/megadrive/REPORT.md) |
| Commodore 64 (`c64`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / null | none | [REPORT.md](console-phase7/c64/REPORT.md) |
| Browser (HTML5) Native (`browser-html5`) | **FAIL** | 6 passed, 0 partial, 4 failed | n/a | chrome-dino (PASS), pokemon-redstone (PASS), redcoats (PASS), salty-seas (PARTIAL), sandstorm (FAIL), guitar-hero-3 (PARTIAL), cuphead-wally-warbles (PASS), city-chase (PARTIAL), tweetcraft (PARTIAL), skate-3 (FAIL), surfd (PARTIAL), plague-inc (FAIL), granny-3 (PASS), hill-climb-racing (FAIL), airtime (FAIL), angry-birds-2 (FAIL), meat-boy (FAIL), super-mario-kart (FAIL), conkers-bad-fur-day-multiplayer (FAIL), sandspiel (FAIL), tekken-6 (FAIL), wwe-2k14 (FAIL), f1-2012 (FAIL), forza-horizon-2 (FAIL), virtua-cop-2 (FAIL), sensible-world-of-soccer (FAIL), dr-driving (FAIL), pinball-dreams (FAIL), road-rash (FAIL), paw-society (FAIL), midnight-club-los-angeles (FAIL), fifa-15 (FAIL), fifa-street-2012 (FAIL), 2014-fifa-world-cup-brazil (FAIL), tsukihime-remake (FAIL), super-smash-bros-melee-online (FAIL), spider-man-3-xbox (FAIL), crash-team-racing (FAIL), gta-san-andreas-multiplayer (FAIL), cluster-rush (FAIL), nazi-zombies-portable (FAIL), zelda-links-arena (FAIL), minecraft-classic (FAIL), f1-championship-edition (FAIL) | [REPORT.md](console-phase7/browser-html5/REPORT.md) |

## Remaining blockers and honest limitations

- Steam Desktop: FAIL
- Steam Desktop — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=FAIL, mobile=FAIL; game exit checks are in game_execution).)
- Steam Desktop — game_execution: FAIL (104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.)
- Steam Desktop — pause_resume: FAIL (The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.)
- Steam Desktop — asset_vault: PARTIAL (At least one claimed game declares asset requirements that this pass did not furnish.)
- Steam Desktop — no_page_errors: FAIL (Page-origin console/page errors recorded: desktop=3, mobile=2. Console messages logged by an embedded external game page are listed separately under known limitations.)

## CI jobs of this run

- [Phase 6 existing Node regression](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833924472) — job id **157833924472** · completed / success
- [Phase 7 real game execution](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925199) — job id **157833925199** · completed / failure
- [Phase 6 regression (sega32x)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925288) — job id **157833925288** · completed / success
- [Phase 6 regression (genesis)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925524) — job id **157833925524** · completed / success
- [Phase 6 regression (pcengine)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925640) — job id **157833925640** · completed / success
- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925692) — job id **157833925692** · completed / success
- [Phase 6 regression (msx)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925715) — job id **157833925715** · completed / success
- [Phase 6 regression (amiga)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925789) — job id **157833925789** · completed / success
- [Phase 6 regression (c64)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925861) — job id **157833925861** · completed / success
- [Phase 6 regression (switch)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925869) — job id **157833925869** · completed / success
- [Phase 6 regression (gbc)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925916) — job id **157833925916** · completed / success
- [Phase 6 regression (megadrive)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157833925933) — job id **157833925933** · completed / success
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51111830237/job/157869469314) — job id **157869469314** · in_progress / pending

## Evidence folders

- `docs/console-phase7/genesis/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/amiga/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/sega32x/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/msx/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/pcengine/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/switch/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/steam/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/gbc/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/megadrive/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/c64/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/browser-html5/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/

