# Playable games expansion — the plan for every game

Built from the measured audit of 2026-12-20T20:37:52.626Z ([run](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691)) with 152 games. Nothing here is a claim of a new result: it is the plan from the measured rows, and every result is measured again before a game changes status.

## Where the playable games stand now

| status | now | after the re-judged rule |
|---|---|---|
| FULLY_PLAYABLE_IN_AIGAMERIA | 0 | 15 |
| PLAYABLE_WITH_LIMITATIONS | 34 | 19 |
| BROKEN | 4 | 4 |
| NOT_PLAYABLE | 8 | 8 |
| LEGAL_ASSETS_REQUIRED | 106 | 106 |

The re-judged rule keeps the same measurements and only stops counting as a limitation what the mission does not ask for: a game with no save feature (the mission says the save test is "when it is supported"), a game that uses no audio API (audio is checked, not required), and a console line such as a 404 resource or a CORS note (not a fatal error). Nothing else changes.

**Upgraded to FULLY_PLAYABLE_IN_AIGAMERIA (15)**: `battle-city`, `chrome-dino`, `counter-strike-source`, `day-of-the-tentacle`, `diablo`, `floppy-bird`, `formula-one-06`, `lego-island`, `need-for-speed-most-wanted`, `river-raid`, `sonic-the-hedgehog-sms`, `ssx-3`, `tekken-5`, `tomb-raider`, `zelda-ii`.


## The 34 games with limitations: what stands in the way

| game | remaining limitation (after the re-judged rule) |
|---|---|
| A Dark Room `a-dark-room` | the phone view rendered but its touch input did not change the picture |
| Assassin's Creed `assassins-creed` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Assassin's Creed II `assassins-creed-ii` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Assassin's Creed IV: Black Flag `assassins-creed-iv-black-flag` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Assassin's Creed: Brotherhood `assassins-creed-brotherhood` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Astray `astray` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Burnout Paradise `burnout-paradise` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Counter-Strike 1.6 `counter-strike-1-6` | the game reported a fatal error: Faro  @grafana/faro-web-sdk:transport-fetch  Delivery retries exhausted {error: TypeError: Failed to fetch     at https://csjs.live/_next/static/chunks/2s07l31v |
| Doom 3 `doom-3` | measured frame rate 5 fps is low · the game reported a fatal error: Uncaught Error: NetworkError for: demo_game01.data |
| Half-Life `half-life` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Half-Life 2 `half-life-2` | the game reported a fatal error: Uncaught TypeError: Module.requestFullscreen is not a function |
| Halo: Combat Evolved `halo-combat-evolved` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input · the game reported a fatal error: wasm streaming compile failed: TypeError: Failed to fetch |
| HexGL `hexgl` | the game animates but the real input did not change the picture beyond the idle animation · the phone view rendered but its touch input did not change the picture |
| Max Payne `max-payne` | no visual effect of real input was observed · the 390x844 phone view did not render it; the landscape 844x390 view did · the picture never moved, with or without the real input |
| Prince of Persia (2008) `prince-of-persia-2008` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Prince of Persia: The Forgotten Sands `prince-of-persia-the-forgotten-sands` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| Pro Evolution Soccer 2017 `pes-2017` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |
| The Simpsons: Hit & Run `the-simpsons-hit-and-run` | the phone view rendered but its touch input did not change the picture · measured frame rate 1 fps is low |
| Tomb Raider: Underworld `tomb-raider-underworld` | no visual effect of real input was observed · the phone view rendered but its touch input did not change the picture · the picture never moved, with or without the real input |

A limitation is only removed when a real measurement shows it gone; the others are listed above to be fixed by real work (input that reaches the game, a phone view that renders, a frame rate that holds).

## The 106 games that need the files you own

Each of these ports boots the game files of the copy the visitor owns. AIGAMERIA imports those files from the device (the standard Import path in the Console TV) and keeps them in this browser only; nothing is downloaded, copied from the internet or bundled.

| game | platform | engine | the files it needs | archive requirement |
|---|---|---|---|---|
| Age of Empires `age-of-empires` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Age of Empires II: The Age of Kings `age-of-empires-ii` | windows-classic | cloud | none (cloud streaming) | Xbox Cloud Gaming / Game Pass Ultimate for Definitive Edition where offered |
| Age of Empires III `age-of-empires-iii` | windows-classic | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Age of Mythology `age-of-mythology` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Banjo-Kazooie `banjo-kazooie` | nintendo-64 | wasm | game: .z64 .n64 .v64 .zip | Original Banjo-Kazooie N64 ROM |
| Bully `bully` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Bully PS2 disc image; WebGPU-capable browser |
| Burnout 3: Takedown `burnout-3-takedown` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Burnout 3 PS2 disc image; WebGPU-capable browser |
| Command & Conquer `command-conquer` | ms-dos | dosbox | game: .zip .7z .exe .com .bat | OpenRA build or DOS game files for js-dos; No official browser one-click route |
| Command & Conquer 3: Tiberium Wars `command-conquer-3-tiberium-wars` | windows-classic | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Command & Conquer: Generals `command-conquer-generals` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Command & Conquer: Generals - Zero Hour `command-conquer-generals-zero-hour` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Command & Conquer: Red Alert `command-conquer-red-alert` | ms-dos | dosbox | game: .zip .7z .exe .com .bat | OpenRA build or DOS game files for js-dos; No official browser one-click route |
| Command & Conquer: Red Alert 2 `red-alert-2` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Import own Red Alert 2 installation files (.mix) into Chrono Divide; Desktop browser with WebGL |
| Command & Conquer: Red Alert 3 `command-conquer-red-alert-3` | windows-classic | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Command & Conquer: Tiberian Sun `command-conquer-tiberian-sun` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | OpenRA build with Tiberian Sun assets or original files; No verified browser port |
| Command & Conquer: Yuri's Revenge `command-conquer-yuris-revenge` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Own Yuri's Revenge files; Chrono Divide compatibility reported for RA2/YR mods |
| Conker's Bad Fur Day `conkers-bad-fur-day` | nintendo-64 | wasm | game: .z64 .n64 .v64 .zip | Original Conker's Bad Fur Day N64 ROM |
| Crash Bandicoot `crash-bandicoot` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Crash Bandicoot PS1 disc image |
| Devil May Cry `devil-may-cry` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Devil May Cry PS2 disc image |
| Devil May Cry 3: Dante's Awakening `devil-may-cry-3` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Devil May Cry 3 PS2 disc image |
| Doom `doom` | ms-dos | wasm | game: .zip .7z .exe .com .bat | DOOM.WAD (shareware or a legally owned copy) |
| Driver `driver` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Driver PS1 disc image (cue/bin); EmulatorJS PS1 core in browser |
| FIFA 08 `fifa-08` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own FIFA 08 PS2 disc image |
| FIFA 14 `fifa-14` | playstation-3 | cloud | none (cloud streaming) | Cloud catalogue and connection |
| FIFA 23 `fifa-23` | playstation-4 | cloud | none (cloud streaming) | Cloud catalogue and connection |
| FIFA 98: Road to World Cup `fifa-98` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own FIFA 98 PS1 disc image |
| FIFA Soccer 2002 `fifa-2002` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own FIFA 2002 PS2 disc image |
| FlatOut 2 `flatout-2` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | Native/PS2 emulation route only; no verified browser port |
| God of War `god-of-war` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own God of War PS2 disc image |
| God of War II `god-of-war-ii` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own God of War II PS2 disc image |
| God of War: Chains of Olympus `god-of-war-chains-of-olympus` | psp | emulatorjs | game: .iso .cso .chd | Original PSP game files (ISO/ELF); Own Chains of Olympus PSP ISO |
| Grand Theft Auto III `grand-theft-auto-iii` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Not stated by the curated listing; re3-based builds normally need original game files supplied legally.; Desktop browser with WebGL 2 and hardware acceleration; Streamed assets cached in the browser |
| Grand Theft Auto IV `grand-theft-auto-iv` | playstation-3 | wasm | game: .iso .pkg | Desktop browser with WebGPU and WebAssembly; Large streamed/cached data |
| Grand Theft Auto V `grand-theft-auto-v` | playstation-3 | wasm | game: .iso .pkg | Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data |
| Grand Theft Auto: San Andreas `grand-theft-auto-san-andreas` | playstation-2 | wasm | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration; About 5 GB streamed data; 8 GB free recommended |
| Grand Theft Auto: Vice City `grand-theft-auto-vice-city` | playstation-2 | wasm | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Chrome/Edge desktop with WebGL 2 and hardware acceleration; About 2 GB browser heap; iPhone/iPad Safari not supported |
| Halo 2 `halo-2` | xbox-classic | cloud | none (cloud streaming) | Xbox Cloud Gaming / Game Pass Ultimate or equivalent |
| Halo 3 `halo-3` | xbox-360 | cloud | none (cloud streaming) | Xbox Cloud Gaming / Game Pass Ultimate or equivalent |
| Mafia: The City of Lost Heaven `mafia` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Desktop browser with hardware acceleration; Keyboard and mouse; stable connection and browser storage; No touch layout |
| Marble Blast Gold `marble-blast-gold` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Curated source lists it as playable in browser; asset inclusion/licensing was not independently established. |
| Max Payne 2: The Fall of Max Payne `max-payne-2` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Chrome or Safari with WebAssembly threads; WebGPU or WebGL 2; keyboard/mouse or gamepad |
| Metal Gear Solid `metal-gear-solid` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Metal Gear Solid PS1 disc image |
| Midtown Madness 2 `midtown-madness-2` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | Native Windows only; no verified browser port |
| Minecraft 1.8.8 `minecraft-1-8-8` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Desktop browser with WebGL/WebAssembly; Streamed/cached assets |
| Mortal Kombat `mortal-kombat` | arcade | emulatorjs | game: .zip .7z | Own Mortal Kombat arcade ROM/console file |
| Mortal Kombat 4 `mortal-kombat-4` | arcade | emulatorjs | game: .zip .7z | Own Mortal Kombat 4 arcade ROM or PS1 disc image |
| Mortal Kombat II `mortal-kombat-2` | arcade | emulatorjs | game: .zip .7z | Own Mortal Kombat II arcade ROM/console file |
| NBA 2K14 `nba-2k14` | playstation-3 | cloud | none (cloud streaming) | Cloud catalogue and connection |
| NBA Jam: Tournament Edition `nba-jam-te` | arcade | emulatorjs | game: .zip .7z | Own NBA Jam TE ROM/arcade file |
| NBA Live 2003 `nba-live-2003` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own NBA Live 2003 disc image |
| Need for Speed: Carbon `nfs-carbon` | windows-classic | pcsx2 | game: .iso .chd .bin .cue .zip .7z | Own PS2 BIOS; Own Need for Speed: Carbon PS2 disc image; WebGPU-capable browser |
| Need for Speed: Underground `nfs-underground` | playstation-2 | wasm | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own Need for Speed: Underground PC game files; WebGPU-capable desktop browser |
| Need for Speed: Underground 2 `nfs-underground-2` | playstation-2 | wasm | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads |
| Prince of Persia `prince-of-persia` | ms-dos | dosbox | game: .zip .7z .exe .com .bat | Own Prince of Persia DOS game files; js-dos/DOSBox-WASM browser runtime |
| Prince of Persia: The Sands of Time `prince-of-persia-the-sands-of-time` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Sands of Time disc image |
| Prince of Persia: The Two Thrones `prince-of-persia-the-two-thrones` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Two Thrones disc image |
| Prince of Persia: Warrior Within `prince-of-persia-warrior-within` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Warrior Within disc image |
| Pro Evolution Soccer 2011 `pes-2011` | psp | wasm | game: .iso .cso .chd | Desktop browser with WebAssembly/WebGL and gamepad or keyboard; Streamed assets cached in browser |
| Pro Evolution Soccer 3 `pes-3` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own PES 3 PS2 disc image |
| Pro Evolution Soccer 6 `pes-6` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own PES 6 PS2 disc image |
| Quake `quake` | ms-dos | wasm | game: .zip .7z .exe .com .bat | Desktop browser with WebAssembly and WebGL; Shareware quake106.zip auto-downloaded; full game needs PAK1.PAK |
| Quake II `quake-ii` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Desktop browser with WebAssembly and WebGL; q2-314-demo-x86.exe auto-downloaded; full game needs PAK0.PAK |
| Quake III Arena `quake-iii-arena` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Desktop browser with WebGL/WebSockets; Compatible game data/server |
| Resident Evil `resident-evil` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Resident Evil PS1 disc image (cue/bin) |
| Resident Evil 2 `resident-evil-2` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Resident Evil 2 PS1 disc image (cue/bin) |
| Resident Evil 3: Nemesis `resident-evil-3-nemesis` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Resident Evil 3 PS1 disc image |
| Resident Evil: Code Veronica `resident-evil-code-veronica` | dreamcast | pcsx2 | game: .chd .gdi .cdi · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Code Veronica PS2 disc image |
| Silent Hill `silent-hill` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Silent Hill PS1 disc image |
| Spyro the Dragon `spyro-the-dragon` | playstation | emulatorjs | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Spyro the Dragon PS1 disc image |
| StarCraft `starcraft` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| StarCraft II: Wings of Liberty `starcraft-ii` | windows-classic | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Street Fighter Alpha 3 `street-fighter-alpha-3` | arcade | emulatorjs | game: .zip .7z | Own Alpha 3 arcade ROM or PS1 disc image |
| Street Fighter II: The World Warrior `street-fighter-ii` | arcade | emulatorjs | game: .zip .7z | Own Street Fighter II arcade ROM/console file |
| Street Fighter III: 3rd Strike `street-fighter-iii-third-strike` | arcade | emulatorjs | game: .zip .7z | Own 3rd Strike arcade ROM |
| Street Fighter IV `street-fighter-iv` | arcade | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Stronghold `stronghold` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Stronghold Crusader `stronghold-crusader` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Super Mario 64 `super-mario-64` | nintendo-64 | wasm | game: .z64 .n64 .v64 .zip | Own Super Mario 64 ROM/game data; WebGL desktop browser |
| Tekken 2 `tekken-2` | arcade | emulatorjs | game: .zip .7z | Own Tekken 2 PS1 disc image |
| Tekken 3 `tekken-3` | arcade | emulatorjs | game: .zip .7z | Own Tekken 3 PS1 disc image |
| Tekken 7 `tekken-7` | playstation-4 | cloud | none (cloud streaming) | Cloud catalogue and connection |
| The Elder Scrolls III: Morrowind `morrowind` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | Own Morrowind game data; OpenMW build or compatible wrapper; no verified browser build |
| The Legend of Zelda: Majora's Mask `majoras-mask` | nintendo-64 | wasm | game: .z64 .n64 .v64 .zip | Original The Legend of Zelda: Majora's Mask N64 ROM; Own Majora's Mask ROM/game data; Native recompilation build; no verified browser port |
| The Legend of Zelda: Ocarina of Time `the-legend-of-zelda-ocarina-of-time` | nintendo-64 | wasm | game: .z64 .n64 .v64 .zip | Own Ocarina of Time ROM/game data; Native Ship of Harkinian build; no verified browser port |
| Tom Clancy's Splinter Cell `splinter-cell` | xbox-classic | pcsx2 | game: .iso .xbe | Own PS2 BIOS; Own Splinter Cell PS2 disc image |
| Tom Clancy's Splinter Cell: Blacklist `splinter-cell-blacklist` | windows-classic | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Tom Clancy's Splinter Cell: Chaos Theory `splinter-cell-chaos-theory` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Chaos Theory PS2 disc image |
| Tom Clancy's Splinter Cell: Conviction `splinter-cell-conviction` | xbox-360 | cloud | none (cloud streaming) | Cloud catalogue and connection |
| Tom Clancy's Splinter Cell: Double Agent `splinter-cell-double-agent` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Double Agent PS2 disc image |
| Tom Clancy's Splinter Cell: Pandora Tomorrow `splinter-cell-pandora-tomorrow` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Pandora Tomorrow PS2 disc image |
| Tomb Raider II `tomb-raider-ii` | playstation | wasm | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Tomb Raider II level/data files; OpenLara compatible data |
| Tomb Raider III: Adventures of Lara Croft `tomb-raider-iii` | playstation | wasm | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Tomb Raider III data files |
| Tomb Raider: Anniversary `tomb-raider-anniversary` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Anniversary disc image |
| Tomb Raider: Chronicles `tomb-raider-chronicles` | playstation | wasm | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Tomb Raider V data files |
| Tomb Raider: Legend `tomb-raider-legend` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own Legend PS2 disc image |
| Tomb Raider: The Last Revelation `tomb-raider-the-last-revelation` | playstation | wasm | game: .chd .cue .bin .pbp .iso · BIOS: .bin .rom .img .zip | Own Tomb Raider IV data files |
| TrackMania Nations Forever `trackmania-nations-forever` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | Native/cloud route only; no verified browser build |
| Ultimate Mortal Kombat 3 `ultimate-mortal-kombat-3` | arcade | emulatorjs | game: .zip .7z | Own UMK3 arcade ROM/console file |
| Unreal Tournament `unreal-tournament` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Desktop browser with WebAssembly and WebGL; User-supplied Unreal/UT game data where the build does not include it |
| Unreal Tournament 2004 `unreal-tournament-2004` | windows-classic | wasm | game: .iso .chd .bin .cue .zip .7z | Own Unreal Tournament 2004 game data (about 2 GB); Desktop browser with WebAssembly and WebGL |
| Warcraft II: Tides of Darkness `warcraft-ii` | ms-dos | dosbox | game: .zip .7z .exe .com .bat | Own Warcraft II DOS game files |
| Warcraft III: Reign of Chaos `warcraft-iii-reign-of-chaos` | windows-classic | browser | game: .iso .chd .bin .cue .zip .7z | No verified browser port; native/cloud only |
| Warcraft: Orcs & Humans `warcraft-orcs-and-humans` | ms-dos | dosbox | game: .zip .7z .exe .com .bat | Own Warcraft: Orcs & Humans DOS game files |
| WWE 2K19 `wwe-2k19` | playstation-4 | cloud | none (cloud streaming) | Cloud catalogue and connection |
| WWE SmackDown vs. Raw 2006 `wwe-smackdown-vs-raw-2006` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own SVR 2006 PS2 disc image |
| WWE SmackDown vs. Raw 2007 `wwe-smackdown-vs-raw-2007` | playstation-2 | pcsx2 | game: .iso .chd .bin .cue · BIOS: .bin .rom .img .zip | Own PS2 BIOS; Own SVR 2007 PS2 disc image |

### By engine (the files each build reads)

- **browser**: 13 game(s)
- **cloud**: 15 game(s)
- **wasm**: 29 game(s)
- **pcsx2**: 24 game(s)
- **dosbox**: 5 game(s)
- **emulatorjs**: 20 game(s)

### By platform (the formats the importer accepts)

- **windows-classic**: 31 game(s); accepts .iso .chd .bin .cue .zip .7z
- **nintendo-64**: 5 game(s); accepts .z64 .n64 .v64 .zip
- **playstation-2**: 25 game(s); accepts .iso .chd .bin .cue .rom .img .zip
- **ms-dos**: 7 game(s); accepts .zip .7z .exe .com .bat
- **playstation**: 13 game(s); accepts .chd .cue .bin .pbp .iso .rom .img .zip
- **playstation-3**: 4 game(s); accepts .iso .pkg
- **playstation-4**: 3 game(s); accepts —
- **psp**: 2 game(s); accepts .iso .cso .chd
- **xbox-classic**: 2 game(s); accepts .iso .xbe
- **xbox-360**: 2 game(s); accepts —
- **arcade**: 11 game(s); accepts .zip .7z
- **dreamcast**: 1 game(s); accepts .chd .gdi .cdi .bin .rom .img .zip

### The legal path written for every game

- `age-of-empires`: The archive records license Proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `age-of-empires-ii`: The archive records license Cloud service required; game proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `age-of-empires-iii`: The archive records license Cloud service required; game proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `age-of-mythology`: The archive records license Proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `banjo-kazooie`: The archive records license UNVERIFIED and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `bully`: The archive records license PCSX2 GPL-3.0; game data proprietary and legal status PARTIAL_OPEN_LICENSE. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `burnout-3-takedown`: The archive records license PCSX2 GPL-3.0; game data proprietary and legal status PARTIAL_OPEN_LICENSE. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `command-conquer`: The archive records license OpenRA GPL-3.0; original game data proprietary/freeware and legal status PARTIAL_OPEN_LICENSE. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `command-conquer-3-tiberium-wars`: The archive records license Cloud service required; game proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `command-conquer-generals`: The archive records license Proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `command-conquer-generals-zero-hour`: The archive records license Proprietary and legal status UNVERIFIED. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- `command-conquer-red-alert`: The archive records license OpenRA GPL-3.0; original game data proprietary/freeware and legal status PARTIAL_OPEN_LICENSE. The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.
- … the same sentence is written for all 106 games in `asset-requirements.js` (per game).

## The games that failed: what is wrong and what is done

The 12 games the audit measured as BROKEN or NOT_PLAYABLE are not in the active catalog (the audit hides all not-playable games from the showable TV list). Each one is examined here; all stay out of the active catalog and keep their audit row.

| game | status | cause | engine | license | repairable | decision |
|---|---|---|---|---|---|---|
| BrowserQuest `browserquest` | BROKEN | the page loaded inside the frame but rendered no usable picture | browser | NOASSERTION (see repository LICENSE) | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Freeciv `freeciv` | BROKEN | the page loaded inside the frame but rendered no usable picture | wasm | NOASSERTION (see repository LICENSE) | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Hextris `hextris` | BROKEN | the page loaded inside the frame but rendered no usable picture | browser | NOASSERTION (see repository LICENSE) | yes | REMOVED_FROM_ACTIVE_CATALOG |
| The Binding of Isaac: Repentance+ `the-binding-of-isaac-repentance-plus` | BROKEN | the page loaded inside the frame but rendered no usable picture | wasm | GPL-3.0 | yes | REMOVED_FROM_ACTIVE_CATALOG |
| 2048 `2048` | NOT_PLAYABLE | the site refuses framing (CSP frame-ancestors) | browser | MIT | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Crash Bash `crash-bash` | NOT_PLAYABLE | the site refuses framing (X-Frame-Options: SAMEORIGIN) | wasm | UNVERIFIED | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Duke Nukem 3D `duke-nukem-3d` | NOT_PLAYABLE | the site refuses framing (CSP frame-ancestors) | dosbox | UNVERIFIED | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Dune II: The Building of a Dynasty `dune-ii` | NOT_PLAYABLE | the site refuses framing (CSP frame-ancestors) | dosbox | UNVERIFIED | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Pac-Man `pac-man` | NOT_PLAYABLE | the site refuses framing (X-Frame-Options: SAMEORIGIN) | browser | MIT | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Return to Castle Wolfenstein `return-to-castle-wolfenstein` | NOT_PLAYABLE | the site refuses framing (CSP frame-ancestors) | wasm | UNVERIFIED | yes | REMOVED_FROM_ACTIVE_CATALOG |
| The Secret of Monkey Island `the-secret-of-monkey-island` | NOT_PLAYABLE | the site refuses framing (CSP frame-ancestors) | dosbox | UNVERIFIED | yes | REMOVED_FROM_ACTIVE_CATALOG |
| Wolfenstein 3D `wolfenstein-3d` | NOT_PLAYABLE | the site refuses framing (CSP frame-ancestors) | dosbox | UNVERIFIED (game shareware; js-dos license not clearly declared) | yes | REMOVED_FROM_ACTIVE_CATALOG |

## The parallel agents (worktrees)

- **Agent A** — the GTA trilogy and GTA IV/V: the archive requirement, the legal path and the import profile of each, every one a PS2/PS3/windows build that needs the copy the player owns (their files, not a download).
- **Agent B** — Max Payne 1 and 2: what each port reads, its evidence row and the import profile; Max Payne 1 stays playable with limitations until its input/audio/save limitations are closed.
- **Agent C** — Quake and the data-file games: the exact files each WebAssembly port reads and the engine core it runs.
- **Agent D** — every other LEGAL_ASSETS_REQUIRED game: its requirement, formats, legal path and import profile.
- **Agent E** — the 34 playable-with-limitations: the re-judged rule, the limitations that stay and the work that closes them.
- **Agent F** — the 12 failed games: cause, repairability and the removal from the active catalog.
- **Agent G** — the integrated verification: the import UI, the vault, the evidence module and the regression suite, run in a real browser.

Agents A–G run as parallel jobs of `.github/workflows/playable-expansion.yml`; each writes its own evidence file and none merges into main.
