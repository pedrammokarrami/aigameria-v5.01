# Phase 7 — Real console experience validation

Generated: 2026-12-22T19:23:08.445Z · Commit: `079414319caa3b4c68796250ae76c89134a78c28` · Run: 51132090999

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
| Steam Desktop (`steam`) | **FAIL** | 10 passed, 1 partial, 4 failed | 9.67 / 10 / 10 | doom (PARTIAL), half-life (FAIL), counter-strike-1-6 (FAIL), quake (FAIL), quake-iii-arena (PARTIAL), the-simpsons-hit-and-run (FAIL), need-for-speed-most-wanted (FAIL), lego-island (PARTIAL), diablo (PARTIAL), minecraft-1-8-8 (PARTIAL), the-binding-of-isaac-repentance-plus (FAIL), gta-v (PARTIAL), gta-vice-city (FAIL), fnaf (PARTIAL), cricket-07 (FAIL), hollow-knight (PARTIAL), need-for-speed-underground-2 (PARTIAL), portal (FAIL), no-one-lives-forever (FAIL), crimsonland (PASS), snail-mail (PARTIAL), harvest-massive-encounter (FAIL), team-fortress-2 (PARTIAL), halo-ce-mobile (PARTIAL), modern-warfare-2 (FAIL), bo1-zombies (PASS), cuphead (PARTIAL), hotline-miami (PARTIAL), stardew-valley (PARTIAL), among-us (PARTIAL), lethal-company (PARTIAL), peak (FAIL), rimworld (FAIL), inscryption (PARTIAL), bendy (PASS), miside (FAIL), oneshot (FAIL), helltaker (PARTIAL), fez (FAIL), brotato (FAIL), ravenfield (PASS), lobotomy-corporation (PARTIAL), scp-containment-breach (FAIL), baldis-birthday-bash (FAIL), boil-noodles-at-night (PARTIAL), dice-a-million (PARTIAL), man-from-the-window-2 (FAIL), beatblock (FAIL), happy-room (PARTIAL), ages-of-conflict (PARTIAL), while-true-learn (FAIL), crashout-crew (FAIL), message-from-deep-space (FAIL), dude-stop (FAIL), toasterball (FAIL), gta-2 (PASS), lego-racers (FAIL), sonic-mania-plus (PARTIAL), unreal-tournament-2004 (PASS), baldurs-gate-2 (FAIL), clover-pit (FAIL), cave-story (FAIL), vice-city-online (FAIL), liberty-city-online (FAIL), grand-theft-auto-1997 (FAIL), captain-claw (FAIL), kkrieger (FAIL), age-of-empires-trial (FAIL), need-for-speed-iii-hot-pursuit (FAIL), rugby-08 (FAIL), pes-2013 (FAIL), midnight-club-ii (FAIL), age-of-empires-2-hd-trial (FAIL), gta-san-andreas (FAIL), skyrim-special-edition (FAIL), spore (FAIL), dead-cells (FAIL), blasphemous (FAIL), hello-neighbor (FAIL), the-escapists-2 (FAIL), octodad-dadliest-catch (FAIL), haste (FAIL), dispatch (FAIL), the-baby-in-yellow (FAIL), tcg-card-shop-simulator (FAIL), mr-president (FAIL), a-game-about-digging-a-hole (FAIL), one-more-lawn (FAIL), machine-party (FAIL), fnaf-2 (FAIL), fnaf-3 (FAIL), fnaf-4 (FAIL), fnaf-4-halloween (FAIL), fnaf-sister-location (FAIL), fnaf-ultimate-custom-night (FAIL), fnaf-pizza-simulator (FAIL), fnaf-frickbears-3 (FAIL), a-bite-at-freddys (FAIL), doom-ii (FAIL), half-life-opposing-force (FAIL), max-payne (FAIL), half-life-2 (FAIL), need-for-speed-porsche-unleashed (FAIL), prince-of-persia-1989 (FAIL) | [REPORT.md](console-phase7/steam/REPORT.md) |
| Game Boy Color (`gbc`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/gbc/REPORT.md) |
| Mega Drive (`megadrive`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/megadrive/REPORT.md) |
| Commodore 64 (`c64`) | **PASS** | 15 passed, 0 partial, 0 failed | 9.89 / 10 / null | none | [REPORT.md](console-phase7/c64/REPORT.md) |
| Browser (HTML5) Native (`browser-html5`) | **FAIL** | 7 passed, 1 partial, 2 failed | n/a | chrome-dino (PASS), pokemon-redstone (PASS), redcoats (PASS), salty-seas (PASS), sandstorm (FAIL), guitar-hero-3 (PARTIAL), cuphead-wally-warbles (PASS), city-chase (PASS), tweetcraft (PARTIAL), skate-3 (FAIL), surfd (PARTIAL), plague-inc (FAIL), granny-3 (PASS), hill-climb-racing (FAIL), airtime (FAIL), angry-birds-2 (FAIL), meat-boy (PARTIAL), super-mario-kart (FAIL), conkers-bad-fur-day-multiplayer (PASS), sandspiel (PASS), tekken-6 (FAIL), wwe-2k14 (FAIL), f1-2012 (FAIL), forza-horizon-2 (FAIL), virtua-cop-2 (FAIL), sensible-world-of-soccer (FAIL), dr-driving (FAIL), pinball-dreams (PARTIAL), road-rash (PASS), paw-society (FAIL), midnight-club-los-angeles (FAIL), fifa-15 (FAIL), fifa-street-2012 (FAIL), 2014-fifa-world-cup-brazil (FAIL), tsukihime-remake (PASS), super-smash-bros-melee-online (FAIL), spider-man-3-xbox (FAIL), crash-team-racing (PARTIAL), gta-san-andreas-multiplayer (FAIL), cluster-rush (PARTIAL), nazi-zombies-portable (FAIL), zelda-links-arena (PARTIAL), minecraft-classic (FAIL), f1-championship-edition (FAIL) | [REPORT.md](console-phase7/browser-html5/REPORT.md) |

## Remaining blockers and honest limitations

- Steam Desktop: FAIL
- Steam Desktop — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to its console home (back to wall desktop=PASS, mobile=FAIL; game exit checks are in game_execution).)
- Steam Desktop — game_execution: FAIL (104 claimed playable game(s) were launched in the real runtime; their desktop/mobile results are in claimed_playable_games.)
- Steam Desktop — pause_resume: FAIL (The Pause control was exercised; the frame after Resume was compared with the frame before Pause for each game.)
- Steam Desktop — asset_vault: PARTIAL (At least one claimed game declares asset requirements that this pass did not furnish.)
- Steam Desktop — no_page_errors: FAIL (Page-origin console/page errors recorded: desktop=1, mobile=1. Console messages logged by an embedded external game page are listed separately under known limitations.)

## CI jobs of this run

- [Phase 7 real game execution](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905216831) — job id **157905216831** · completed / failure
- [Phase 6 existing Node regression](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905217391) — job id **157905217391** · completed / success
- [Phase 6 regression (pcengine)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905217511) — job id **157905217511** · completed / success
- [Phase 6 regression (msx)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905217923) — job id **157905217923** · completed / success
- [Phase 6 regression (amiga)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218026) — job id **157905218026** · completed / success
- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218100) — job id **157905218100** · completed / success
- [Phase 6 regression (c64)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218140) — job id **157905218140** · completed / success
- [Phase 6 regression (switch)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218200) — job id **157905218200** · completed / success
- [Phase 6 regression (sega32x)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218232) — job id **157905218232** · completed / success
- [Phase 6 regression (gbc)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218254) — job id **157905218254** · completed / success
- [Phase 6 regression (megadrive)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218298) — job id **157905218298** · completed / success
- [Phase 6 regression (genesis)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157905218359) — job id **157905218359** · completed / success
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/51132090999/job/157960582976) — job id **157960582976** · in_progress / pending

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

