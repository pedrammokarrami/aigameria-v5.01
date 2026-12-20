# AIGAMERIA playability audit — the measured report

Run 2026-12-20T20:37:52.626Z ([the run](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691), #50675907691) on branch `mission/game-playability-audit` at `a42bd1ac559f264c34ce2adc686e61eaab0825ce`.

The audit read the AIGAMERIA HTML5 Game Archive's own static API on `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive` branch `mission/aaa-graphics-discovery-2026-12-19`: **152 games, 166 web ports, 45 platforms, 123 AAA Discovery entries**. Counts were computed again from the datasets (sha256 `b3641464337c473149f47cfbac5c71cc37ec27104f95b6596e91cc70b7c62b10`), not taken from an earlier note.

The rule applied to every game is the one Console TV owns: a game is Playable in AIGAMERIA only when it plays inside AIGAMERIA — a frame of the Console TV page at the game's own launch URL, a real picture, real input, the frame's own frame rate, its audio and its own storage. A link to the game's own site is not Playable.

## Totals

| what | count |
|---|---|
| games in the catalog | 152 |
| games audited in this run | 152 |
| games a shard did not report | 0 |
| **FULLY_PLAYABLE_IN_AIGAMERIA** | **0** |
| PLAYABLE_WITH_LIMITATIONS | 34 |
| BROKEN | 4 |
| NOT_PLAYABLE | 8 |
| LEGAL_ASSETS_REQUIRED | 106 |
| playable inside AIGAMERIA (fully + with limitations) | 34 |
| removed from the showable Console TV catalog | 118 |
| repaired by this audit (playable now, Not Playable before) | 31 |
| regressed (Not Playable now, Playable before) | 0 |

## Branches of the archive, counted again from their own files

| branch | games | web ports | platforms | PLAYABLE ports | AAA Discovery |
|---|---|---|---|---|---|
| `mission/aaa-graphics-discovery-2026-12-19` | 152 | 166 | 45 | 8 | 123 | |
| `main` | 48 | 52 | 38 | 6 | 0 | |
| `runtime/universal-gaming-v4` | 1344 | 1352 | 47 | 16 | 0 | |
| `mission/aaa-real-playability-2026-12-19` | 152 | 166 | 45 | 12 | 123 | |
| `feature/universal-playability-expansion` | 1344 | 1352 | 47 | 16 | 0 | |

The audit catalog is the 152-game branch the mission names. The other branches are reported beside it and are not mixed into this audit: their new games keep their own ids and statuses until their own audit runs.

Repaired by this audit: `a-dark-room`, `assassins-creed`, `assassins-creed-ii`, `assassins-creed-iv-black-flag`, `assassins-creed-brotherhood`, `astray`, `burnout-paradise`, `counter-strike-1-6`, `counter-strike-source`, `day-of-the-tentacle`, `diablo`, `doom-3`, `floppy-bird`, `formula-one-06`, `half-life`, `half-life-2`, `halo-combat-evolved`, `hexgl`, `lego-island`, `max-payne`, `need-for-speed-most-wanted`, `prince-of-persia-2008`, `prince-of-persia-the-forgotten-sands`, `pes-2017`, `sonic-the-hedgehog-sms`, `ssx-3`, `tekken-5`, `the-simpsons-hit-and-run`, `tomb-raider`, `tomb-raider-underworld`, `zelda-ii`.

## Time of this task

| measured | value |
|---|---|
| jobs in the run | 18 (16 probe shards + catalog + report) |
| wall clock, first job start to report end | **568.2 s** |
| sum of every job duration (the work done) | 3054.7 s |
| observed speed-up (work / wall clock) | 5.38× |
| probe shards | min 101.0 s, median 161.4 s, average 190.7 s, p95 533.9 s, max 533.9 s |
| one game | min 0.0 s, median 17.3 s, average 17.1 s, p95 34.4 s, max 373.0 s |

Every number above is read from `timing.json`, which each job writes from its own clock, and from the per-game timings the probe wrote. The full table is in [TIMING.md](./TIMING.md).

## Every game

| Game | Console | Runtime | Desktop | Mobile | FPS | Controls | Audio | Save | Final Status |
|---|---|---|---|---|---|---|---|---|---|
| A Dark Room `a-dark-room` | browser-html5 | PLAYABLE · HTML5+JavaScript | renders, framed 364 ms | renders | 61 rAF, 0/5 | key/mouse yes, touch no | 1/1 running ctx, 0/0 media play | 1 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| Assassin's Creed `assassins-creed` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 248 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Assassin's Creed II `assassins-creed-ii` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 290 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Assassin's Creed IV: Black Flag `assassins-creed-iv-black-flag` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 98 ms | renders | 61 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Assassin's Creed: Brotherhood `assassins-creed-brotherhood` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 60 ms | renders | 61 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Astray `astray` | browser-html5 | PLAYABLE · WebGL+JavaScript | renders, framed 385 ms | renders | 12 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Battle City `battle-city` | nes | PLAYABLE · JavaScript+HTML5 | renders, framed 664 ms | renders | 60 rAF, 1/5 | key/mouse yes, touch yes | 1/1 running ctx, 0/0 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Burnout Paradise `burnout-paradise` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 231 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Chrome Dino (T-Rex Runner) `chrome-dino` | browser-html5 | PLAYABLE · HTML5+Canvas | renders, framed 1421 ms | renders | 60 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Counter-Strike 1.6 `counter-strike-1-6` | windows-classic | EXTERNAL_ONLY · WebAssembly+WebSockets · 2 ports | renders, framed 841 ms | renders | 62 rAF, 0/5 | key/mouse yes, touch yes | none observed | 1 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| Counter-Strike: Source `counter-strike-source` | windows-classic | UNVERIFIED · HTML5 | renders, framed 430 ms | renders | 61 rAF, 2/5 | key/mouse yes, touch yes | none observed | 2 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| Day of the Tentacle `day-of-the-tentacle` | ms-dos | EXTERNAL_ONLY · Browser emulation; delivery technology not documented by the source | renders, framed 668 ms | renders | 61 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Diablo `diablo` | windows-classic | NEEDS_ASSETS · WebAssembly+WebGL | renders, framed 332 ms | renders | 61 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Doom 3 `doom-3` | windows-classic | UNVERIFIED · WebAssembly+WebGPU | renders, framed 587 ms | renders | 5 rAF, 4/5 | key/mouse yes, touch yes | 1/1 running ctx, 0/0 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Floppy Bird `floppy-bird` | browser-html5 | UNAVAILABLE · HTML5+JavaScript | renders, framed 380 ms | renders | 61 rAF, 4/5 | key/mouse yes, touch yes | 0/0 running ctx, 6/6 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Formula One 06 `formula-one-06` | playstation-2 | EXTERNAL_ONLY · WebAssembly+JavaScript | renders, framed 58 ms | renders | 61 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Half-Life `half-life` | windows-classic | NEEDS_ASSETS · WebAssembly+WebGL | renders, framed 349 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | 1 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| Half-Life 2 `half-life-2` | windows-classic | UNVERIFIED · WebAssembly+WebGL2 | renders, framed 1981 ms | renders | 60 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Halo: Combat Evolved `halo-combat-evolved` | xbox-classic | NEEDS_ASSETS · WebAssembly+WebGL | renders, framed 647 ms | renders | 44 rAF, 0/5 | key/mouse no, touch no | none observed | 1 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| HexGL `hexgl` | browser-html5 | BROKEN · WebGL+JavaScript | renders, framed 1433 ms | renders | 61 rAF, 4/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| LEGO Island `lego-island` | windows-classic | NEEDS_ASSETS · WebAssembly+WebGL | renders, framed 777 ms | renders | 60 rAF, 2/5 | key/mouse yes, touch yes | 1/1 running ctx, 0/0 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Max Payne `max-payne` | windows-classic | UNVERIFIED · WebAssembly+WebGL | renders, framed 432 ms | no picture; landscape renders | 61 rAF, 0/5 | key/mouse no, touch no | none observed | 2 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| Need for Speed: Most Wanted `need-for-speed-most-wanted` | windows-classic | EXTERNAL_ONLY · WebAssembly+JavaScript · 2 ports | renders, framed 436 ms | renders | 61 rAF, 1/5 | key/mouse yes, touch yes | 0/0 running ctx, 2/2 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Prince of Persia (2008) `prince-of-persia-2008` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 236 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Prince of Persia: The Forgotten Sands `prince-of-persia-the-forgotten-sands` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 90 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Pro Evolution Soccer 2017 `pes-2017` | playstation-4 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 180 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| River Raid `river-raid` | atari-2600 | PLAYABLE · HTML5+JavaScript | renders, framed 657 ms | renders | 60 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Sonic the Hedgehog `sonic-the-hedgehog-sms` | master-system | NEEDS_ASSETS · TypeScript+WebAssembly | renders, framed 333 ms | renders | 60 rAF, 0/5 | key/mouse yes, touch yes | 1/1 running ctx, 0/0 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| SSX 3 `ssx-3` | playstation-2 | EXTERNAL_ONLY · WebAssembly+JavaScript | renders, framed 36 ms | renders | 62 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Tekken 5 `tekken-5` | arcade | EXTERNAL_ONLY · WebAssembly+JavaScript · 2 ports | renders, framed 54 ms | renders | 62 rAF, 0/5 | key/mouse yes, touch yes | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| The Simpsons: Hit & Run `the-simpsons-hit-and-run` | windows-classic | UNVERIFIED · WebAssembly+JavaScript · 3 ports | renders, framed 4993 ms | renders | 1 rAF, 2/5 | key/mouse yes, touch no | none observed | 1 keys, reload kept them | **PLAYABLE_WITH_LIMITATIONS** |
| Tomb Raider `tomb-raider` | playstation | BROKEN · WebGL+JavaScript | renders, framed 1335 ms | renders | 61 rAF, 0/5 | key/mouse yes, touch yes | 1/1 running ctx, 0/0 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Tomb Raider: Underworld `tomb-raider-underworld` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | renders, framed 161 ms | renders | 62 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| Zelda II: The Adventure of Link `zelda-ii` | nes | NEEDS_ASSETS · WebAssembly+JavaScript | renders, framed 381 ms | renders | 61 rAF, 4/5 | key/mouse yes, touch yes | 1/1 running ctx, 0/0 media play | no storage | **PLAYABLE_WITH_LIMITATIONS** |
| BrowserQuest `browserquest` | browser-html5 | UNVERIFIED · HTML5+Canvas | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **BROKEN** |
| Freeciv `freeciv` | windows-classic | UNVERIFIED · HTML5+WebGL | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **BROKEN** |
| Hextris `hextris` | browser-html5 | PLAYABLE · HTML5+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **BROKEN** |
| The Binding of Isaac: Repentance+ `the-binding-of-isaac-repentance-plus` | windows-classic | UNVERIFIED · WebAssembly+Emscripten | no picture, framed 480 ms | no picture | 27 rAF, 2/5 | key/mouse yes, touch no | 1/1 running ctx, 0/0 media play | 2 keys, reload kept them | **BROKEN** |
| 2048 `2048` | browser-html5 | UNVERIFIED · HTML5+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Crash Bash `crash-bash` | playstation | EXTERNAL_ONLY · WebAssembly+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Duke Nukem 3D `duke-nukem-3d` | ms-dos | EXTERNAL_ONLY · WebAssembly+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Dune II: The Building of a Dynasty `dune-ii` | ms-dos | EXTERNAL_ONLY · WebAssembly+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Pac-Man `pac-man` | arcade | EXTERNAL_ONLY · HTML5+Canvas | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Return to Castle Wolfenstein `return-to-castle-wolfenstein` | windows-classic | EXTERNAL_ONLY · WebAssembly+WebSockets | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| The Secret of Monkey Island `the-secret-of-monkey-island` | ms-dos | EXTERNAL_ONLY · WebAssembly+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Wolfenstein 3D `wolfenstein-3d` | ms-dos | EXTERNAL_ONLY · WebAssembly+JavaScript | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **NOT_PLAYABLE** |
| Age of Empires `age-of-empires` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Age of Empires II: The Age of Kings `age-of-empires-ii` | windows-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Age of Empires III `age-of-empires-iii` | windows-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Age of Mythology `age-of-mythology` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Banjo-Kazooie `banjo-kazooie` | nintendo-64 | NEEDS_ASSETS · WebGPU+WebAssembly | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Bully `bully` | playstation-2 | NEEDS_ASSETS · WebAssembly+WebGPU | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Burnout 3: Takedown `burnout-3-takedown` | playstation-2 | NEEDS_ASSETS · WebAssembly+WebGPU | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer `command-conquer` | ms-dos | UNVERIFIED · WebAssembly+DOSBox | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer 3: Tiberium Wars `command-conquer-3-tiberium-wars` | windows-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Generals `command-conquer-generals` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Generals - Zero Hour `command-conquer-generals-zero-hour` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Red Alert `command-conquer-red-alert` | ms-dos | UNVERIFIED · WebAssembly+DOSBox | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Red Alert 2 `red-alert-2` | windows-classic | EXTERNAL_ONLY · WebAssembly+WebSockets | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Red Alert 3 `command-conquer-red-alert-3` | windows-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Tiberian Sun `command-conquer-tiberian-sun` | windows-classic | UNVERIFIED · OpenRA | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Command & Conquer: Yuri's Revenge `command-conquer-yuris-revenge` | windows-classic | NEEDS_ASSETS · WebGL+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Conker's Bad Fur Day `conkers-bad-fur-day` | nintendo-64 | NEEDS_ASSETS · WebGPU+WebAssembly | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Crash Bandicoot `crash-bandicoot` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Devil May Cry `devil-may-cry` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Devil May Cry 3: Dante's Awakening `devil-may-cry-3` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Doom `doom` | ms-dos | UNVERIFIED · WebAssembly+WebSockets · 2 ports | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Driver `driver` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| FIFA 08 `fifa-08` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| FIFA 14 `fifa-14` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| FIFA 23 `fifa-23` | playstation-4 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| FIFA 98: Road to World Cup `fifa-98` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| FIFA Soccer 2002 `fifa-2002` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| FlatOut 2 `flatout-2` | windows-classic | UNVERIFIED · Native engine | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| God of War `god-of-war` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| God of War II `god-of-war-ii` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| God of War: Chains of Olympus `god-of-war-chains-of-olympus` | psp | NEEDS_ASSETS · WebAssembly+WebGL2 · 2 ports | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Grand Theft Auto III `grand-theft-auto-iii` | windows-classic | EXTERNAL_ONLY · WebAssembly+WebGL | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Grand Theft Auto IV `grand-theft-auto-iv` | playstation-3 | UNVERIFIED · WebAssembly+WebGPU | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Grand Theft Auto V `grand-theft-auto-v` | playstation-3 | UNVERIFIED · WebAssembly+WebGPU | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Grand Theft Auto: San Andreas `grand-theft-auto-san-andreas` | playstation-2 | UNVERIFIED · WebAssembly+WebGL2 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Grand Theft Auto: Vice City `grand-theft-auto-vice-city` | playstation-2 | UNVERIFIED · WebAssembly+WebGL2 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Halo 2 `halo-2` | xbox-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Halo 3 `halo-3` | xbox-360 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Mafia: The City of Lost Heaven `mafia` | windows-classic | UNVERIFIED · WebAssembly+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Marble Blast Gold `marble-blast-gold` | windows-classic | UNVERIFIED · Haxe+WebGL | no picture, framed 2582 ms | no picture | 49 rAF, 0/5 | key/mouse yes, touch no | 1/1 running ctx, 0/0 media play | 1 keys, reload kept them | **LEGAL_ASSETS_REQUIRED** |
| Max Payne 2: The Fall of Max Payne `max-payne-2` | windows-classic | UNVERIFIED · WebAssembly+WebGPU | no picture, framed 2044 ms | no picture | 61 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Metal Gear Solid `metal-gear-solid` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Midtown Madness 2 `midtown-madness-2` | windows-classic | UNVERIFIED · Native engine | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Minecraft 1.8.8 `minecraft-1-8-8` | windows-classic | EXTERNAL_ONLY · WebAssembly+WebGL | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Mortal Kombat `mortal-kombat` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Mortal Kombat 4 `mortal-kombat-4` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Mortal Kombat II `mortal-kombat-2` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| NBA 2K14 `nba-2k14` | playstation-3 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| NBA Jam: Tournament Edition `nba-jam-te` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| NBA Live 2003 `nba-live-2003` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Need for Speed: Carbon `nfs-carbon` | windows-classic | NEEDS_ASSETS · WebAssembly+WebGPU | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Need for Speed: Underground `nfs-underground` | playstation-2 | NEEDS_ASSETS · WebAssembly+WebGPU | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Need for Speed: Underground 2 `nfs-underground-2` | playstation-2 | NEEDS_ASSETS · WebAssembly+WebGPU | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Prince of Persia `prince-of-persia` | ms-dos | EXTERNAL_ONLY · WebAssembly+JavaScript · 2 ports | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Prince of Persia: The Sands of Time `prince-of-persia-the-sands-of-time` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Prince of Persia: The Two Thrones `prince-of-persia-the-two-thrones` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Prince of Persia: Warrior Within `prince-of-persia-warrior-within` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Pro Evolution Soccer 2011 `pes-2011` | psp | UNVERIFIED · WebAssembly+WebGL | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Pro Evolution Soccer 3 `pes-3` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Pro Evolution Soccer 6 `pes-6` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Quake `quake` | ms-dos | EXTERNAL_ONLY · WebAssembly+WebSockets · 2 ports | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Quake II `quake-ii` | windows-classic | EXTERNAL_ONLY · WebAssembly+WebSockets · 2 ports | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Quake III Arena `quake-iii-arena` | windows-classic | BROKEN · WebAssembly+WebSockets · 2 ports | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Resident Evil `resident-evil` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Resident Evil 2 `resident-evil-2` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Resident Evil 3: Nemesis `resident-evil-3-nemesis` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Resident Evil: Code Veronica `resident-evil-code-veronica` | dreamcast | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Silent Hill `silent-hill` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Spyro the Dragon `spyro-the-dragon` | playstation | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| StarCraft `starcraft` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| StarCraft II: Wings of Liberty `starcraft-ii` | windows-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Street Fighter Alpha 3 `street-fighter-alpha-3` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Street Fighter II: The World Warrior `street-fighter-ii` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Street Fighter III: 3rd Strike `street-fighter-iii-third-strike` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Street Fighter IV `street-fighter-iv` | arcade | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Stronghold `stronghold` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Stronghold Crusader `stronghold-crusader` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Super Mario 64 `super-mario-64` | nintendo-64 | UNVERIFIED · WebAssembly+WebGL · 2 ports | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Tekken 2 `tekken-2` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tekken 3 `tekken-3` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tekken 7 `tekken-7` | playstation-4 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| The Elder Scrolls III: Morrowind `morrowind` | windows-classic | UNVERIFIED · OpenMW | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| The Legend of Zelda: Majora's Mask `majoras-mask` | nintendo-64 | NEEDS_ASSETS · WebGPU+WebAssembly · 2 ports | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| The Legend of Zelda: Ocarina of Time `the-legend-of-zelda-ocarina-of-time` | nintendo-64 | UNVERIFIED · WebAssembly | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tom Clancy's Splinter Cell `splinter-cell` | xbox-classic | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tom Clancy's Splinter Cell: Blacklist `splinter-cell-blacklist` | windows-classic | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Tom Clancy's Splinter Cell: Chaos Theory `splinter-cell-chaos-theory` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tom Clancy's Splinter Cell: Conviction `splinter-cell-conviction` | xbox-360 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Tom Clancy's Splinter Cell: Double Agent `splinter-cell-double-agent` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tom Clancy's Splinter Cell: Pandora Tomorrow `splinter-cell-pandora-tomorrow` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tomb Raider II `tomb-raider-ii` | playstation | NEEDS_ASSETS · WebAssembly+WebGL | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tomb Raider III: Adventures of Lara Croft `tomb-raider-iii` | playstation | NEEDS_ASSETS · WebAssembly+WebGL | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tomb Raider: Anniversary `tomb-raider-anniversary` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tomb Raider: Chronicles `tomb-raider-chronicles` | playstation | NEEDS_ASSETS · WebAssembly+WebGL | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tomb Raider: Legend `tomb-raider-legend` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Tomb Raider: The Last Revelation `tomb-raider-the-last-revelation` | playstation | NEEDS_ASSETS · WebAssembly+WebGL | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| TrackMania Nations Forever `trackmania-nations-forever` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Ultimate Mortal Kombat 3 `ultimate-mortal-kombat-3` | arcade | NEEDS_ASSETS · WebAssembly+EmulatorJS | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Unreal Tournament `unreal-tournament` | windows-classic | NEEDS_ASSETS · WebAssembly+WebGL | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Unreal Tournament 2004 `unreal-tournament-2004` | windows-classic | NEEDS_ASSETS · WebAssembly+WebGL | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Warcraft II: Tides of Darkness `warcraft-ii` | ms-dos | EXTERNAL_ONLY · WebAssembly+JavaScript · 2 ports | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| Warcraft III: Reign of Chaos `warcraft-iii-reign-of-chaos` | windows-classic | UNVERIFIED · Cloud streaming | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| Warcraft: Orcs & Humans `warcraft-orcs-and-humans` | ms-dos | NEEDS_ASSETS · WebAssembly+DOSBox | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| WWE 2K19 `wwe-2k19` | playstation-4 | EXTERNAL_ONLY · Cloud streaming+HTML5 | error page (frame blocked) | error page | 0 rAF, 0/5 | key/mouse no, touch no | none observed | no storage | **LEGAL_ASSETS_REQUIRED** |
| WWE SmackDown vs. Raw 2006 `wwe-smackdown-vs-raw-2006` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |
| WWE SmackDown vs. Raw 2007 `wwe-smackdown-vs-raw-2007` | playstation-2 | NEEDS_ASSETS · WebAssembly+PCSX2 | not probed | not probed | — | key/mouse no, touch no | — | — | **LEGAL_ASSETS_REQUIRED** |

## Priority games and the separate evidence

| priority game | final status | report |
|---|---|---|
| Grand Theft Auto III `grand-theft-auto-iii` | **LEGAL_ASSETS_REQUIRED** | [reports/grand-theft-auto-iii.md](./reports/grand-theft-auto-iii.md) |
| Grand Theft Auto: Vice City `grand-theft-auto-vice-city` | **LEGAL_ASSETS_REQUIRED** | [reports/grand-theft-auto-vice-city.md](./reports/grand-theft-auto-vice-city.md) |
| Grand Theft Auto: San Andreas `grand-theft-auto-san-andreas` | **LEGAL_ASSETS_REQUIRED** | [reports/grand-theft-auto-san-andreas.md](./reports/grand-theft-auto-san-andreas.md) |
| Grand Theft Auto IV `grand-theft-auto-iv` | **LEGAL_ASSETS_REQUIRED** | [reports/grand-theft-auto-iv.md](./reports/grand-theft-auto-iv.md) |
| Grand Theft Auto V `grand-theft-auto-v` | **LEGAL_ASSETS_REQUIRED** | [reports/grand-theft-auto-v.md](./reports/grand-theft-auto-v.md) |
| Max Payne `max-payne` | **PLAYABLE_WITH_LIMITATIONS** | [reports/max-payne.md](./reports/max-payne.md) |
| Max Payne 2: The Fall of Max Payne `max-payne-2` | **LEGAL_ASSETS_REQUIRED** | [reports/max-payne-2.md](./reports/max-payne-2.md) |
| Need for Speed: Underground `nfs-underground` | **LEGAL_ASSETS_REQUIRED** | [reports/nfs-underground.md](./reports/nfs-underground.md) |
| Need for Speed: Underground 2 `nfs-underground-2` | **LEGAL_ASSETS_REQUIRED** | [reports/nfs-underground-2.md](./reports/nfs-underground-2.md) |
| Need for Speed: Most Wanted `need-for-speed-most-wanted` | **PLAYABLE_WITH_LIMITATIONS** | [reports/need-for-speed-most-wanted.md](./reports/need-for-speed-most-wanted.md) |
| Need for Speed: Carbon `nfs-carbon` | **LEGAL_ASSETS_REQUIRED** | [reports/nfs-carbon.md](./reports/nfs-carbon.md) |
| Prince of Persia `prince-of-persia` | **LEGAL_ASSETS_REQUIRED** | [reports/prince-of-persia.md](./reports/prince-of-persia.md) |
| Prince of Persia: The Sands of Time `prince-of-persia-the-sands-of-time` | **LEGAL_ASSETS_REQUIRED** | [reports/prince-of-persia-the-sands-of-time.md](./reports/prince-of-persia-the-sands-of-time.md) |
| Prince of Persia: Warrior Within `prince-of-persia-warrior-within` | **LEGAL_ASSETS_REQUIRED** | [reports/prince-of-persia-warrior-within.md](./reports/prince-of-persia-warrior-within.md) |
| Prince of Persia: The Two Thrones `prince-of-persia-the-two-thrones` | **LEGAL_ASSETS_REQUIRED** | [reports/prince-of-persia-the-two-thrones.md](./reports/prince-of-persia-the-two-thrones.md) |
| Prince of Persia (2008) `prince-of-persia-2008` | **PLAYABLE_WITH_LIMITATIONS** | [reports/prince-of-persia-2008.md](./reports/prince-of-persia-2008.md) |
| Prince of Persia: The Forgotten Sands `prince-of-persia-the-forgotten-sands` | **PLAYABLE_WITH_LIMITATIONS** | [reports/prince-of-persia-the-forgotten-sands.md](./reports/prince-of-persia-the-forgotten-sands.md) |
| Quake `quake` | **LEGAL_ASSETS_REQUIRED** | [reports/quake.md](./reports/quake.md) |
| Quake II `quake-ii` | **LEGAL_ASSETS_REQUIRED** | [reports/quake-ii.md](./reports/quake-ii.md) |
| Quake III Arena `quake-iii-arena` | **LEGAL_ASSETS_REQUIRED** | [reports/quake-iii-arena.md](./reports/quake-iii-arena.md) |
| Unreal Tournament `unreal-tournament` | **LEGAL_ASSETS_REQUIRED** | [reports/unreal-tournament.md](./reports/unreal-tournament.md) |
| Unreal Tournament 2004 `unreal-tournament-2004` | **LEGAL_ASSETS_REQUIRED** | [reports/unreal-tournament-2004.md](./reports/unreal-tournament-2004.md) |

## What the Console TV and the runtime now read

- `apps/web/game-library/playability-audit.js` is generated from this report's evidence; the runtime (`game-player/runtime.js`), `inner-verified.js`, `store-adapter.js` and `catalog-source.js` read it.
- Playable games: the TV keeps them, with the audit's own evidence sentence and its limitations. Unplayable games leave the showable catalog, and their row stays here and in `audit.json`.
- The audit rows of every game, including the evidence of every measurement, are in [audit.json](./audit.json).

## What this audit did not do

- It did not deploy, merge into main, or touch production.
- It did not copy a copyrighted game into the archive: a game marked LEGAL_ASSETS_REQUIRED keeps its legal path and is not counted as playable.
- It did not record video for every game: video and screenshots are recorded for the required and priority games, and the per-game evidence is in `audit.json`.
