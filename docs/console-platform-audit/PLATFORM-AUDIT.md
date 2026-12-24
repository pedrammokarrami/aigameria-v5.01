# Console Integration audit — all 40 platforms and every store

- Status: **PASS** (0 error(s))
- Run at: 2026-12-22T10:54:26.932Z
- Source: real Archive `main/api/v1` read by Console TV through `/api/catalog/archive` (`ARCHIVE_LIVE=1`).
- Projects: desktop, Pixel 7 (Android), iPhone 13.

## Summary

| metric | count |
|---|---:|
| Archive games | 332 |
| Archive platforms | 40 |
| Platforms mapped to Console TV consoles | 40 |
| Console TV consoles / stores audited | 61 / 61 |
| Archive games reachable from a console | 332 |
| Store games loaded from the real Archive | 1083 |

## Store kinds audited

| store kind | consoles |
|---|---:|
| atari | 5 |
| legacy | 17 |
| nintendo | 13 |
| playstation | 7 |
| sega | 9 |
| steam | 6 |
| xbox | 4 |

## Runtime labels (every game)

| runtime result | games |
|---|---:|
| external | 82 |
| not_playable | 33 |
| playable | 217 |

## Platform coverage (all 40)

| platform | name | consoles | games |
|---|---|---|---:|
| nintendo-arcade-classics | Nintendo Arcade / Classics | nintendo-arcade-classics | 0 |
| nes | Nintendo Entertainment System (NES) | nes | 2 |
| snes | Super Nintendo Entertainment System (SNES) | snes | 0 |
| game-boy | Game Boy | gameboy | 0 |
| game-boy-color | Game Boy Color | gbc | 0 |
| game-boy-advance | Game Boy Advance | gba | 1 |
| nintendo-64 | Nintendo 64 | n64 | 5 |
| nintendo-ds | Nintendo DS | ds | 2 |
| nintendo-3ds | Nintendo 3DS | 3ds | 0 |
| playstation | PlayStation (PS1) | ps1 | 3 |
| playstation-2 | PlayStation 2 | ps2 | 71 |
| psp | PlayStation Portable | psp | 32 |
| playstation-vita | PlayStation Vita | psvita | 0 |
| playstation-3 | PlayStation 3 | ps3 | 0 |
| playstation-4 | PlayStation 4 | ps4 | 0 |
| sg-1000 | SG-1000 | sg1000 | 0 |
| master-system | Master System | mastersystem | 1 |
| mega-drive | Mega Drive / Genesis | genesis, megadrive | 0 |
| sega-cd | Sega CD | segacd | 0 |
| game-gear | Game Gear | gamegear | 0 |
| sega-saturn | Sega Saturn | saturn | 1 |
| atari-2600 | Atari 2600 | atari2600 | 1 |
| atari-5200 | Atari 5200 | atari5200 | 0 |
| atari-7800 | Atari 7800 | atari7800 | 0 |
| atari-lynx | Atari Lynx | lynx | 0 |
| atari-jaguar | Atari Jaguar | jaguar | 0 |
| ms-dos | MS-DOS | pcdesktop, steam, gog, steambigpicture, epicgames, steamdeck | 10 |
| windows-classic | Windows Classic Games | pcdesktop, steam, gog, steambigpicture, epicgames, steamdeck | 139 |
| xbox-classic | Xbox (Classic) | xbox | 3 |
| xbox-360 | Xbox 360 | xbox360 | 1 |
| arcade | Arcade (Classic) | arcade | 2 |
| mame | MAME-Compatible Arcade Systems | mame | 0 |
| neo-geo | Neo Geo | neogeo | 0 |
| cps1 | Capcom Play System 1 (CPS1) | cps1 | 0 |
| cps2 | Capcom Play System 2 (CPS2) | cps2 | 0 |
| cps3 | Capcom Play System 3 (CPS3) | cps3 | 0 |
| arcade-other | Other Arcade Systems | arcade-other | 0 |
| browser-html5 | Browser (HTML5) Native | browser-html5 | 68 |
| nintendo-gamecube | Nintendo GameCube | gamecube | 1 |
| nintendo-wii | Nintendo Wii | wii | 1 |

## Project reports

- desktop: 332 accessible, 61 stores, 61 consoles, problems: 0
- pixel-7: 332 accessible, 61 stores, 61 consoles, problems: 0
- iphone-13: 332 accessible, 61 stores, 61 consoles, problems: 0

## Checks

- Every Archive platform maps to at least one Console TV console (40/40).
- Every Archive game is reachable from a console (332/332).
- Every Console TV store reads the real Archive API and holds exactly the games of its own platforms (or its honest empty message).
- Every game Play label matches its real probe evidence: an embedded game is exactly innerStatus-playable, and every other game says Not playable in AIGAMERIA.
- The launch test opens the real PES 6 probe URL through Console TV with its runtime card, loading element, fullscreen button, touch context on phones and Back.

## Errors

None.
