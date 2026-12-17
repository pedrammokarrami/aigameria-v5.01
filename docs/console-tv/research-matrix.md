# Console TV — research matrix (9 manufacturers, 53 consoles)

## Existing server intro film — actually inspected

File: `/opt/aigameria/Aigameria-v5.01/console-boot/source/Consol-start.mp4`
(original untouched; copied byte-identical to the web path; no Google Drive download).

- Size: 53,158,552 bytes. SHA-256: `6d026fef2849f555aafde8f75b08058ae295f257f96333629ee54d0af26f58f6`.
- ffprobe: video h264 High, yuv420p, bt709, 1280×720, SAR 1:1, DAR 16:9, 60 fps, 36,402 frames, 562 kb/s.
- Audio: AAC LC stereo 44.1 kHz, 128 kb/s, duration 606.760635 s (10:06.76); format mp4 (isom), 700 kb/s.
- Web URL (HTTP 200, `content-type: video/mp4`, `accept-ranges: bytes`):
  `https://aigameria.com/ai/console-boot/source/Consol-start.mp4`.
- Content: Windows Expert **"Iconic Game Bootups Compilation (1975–2025)"** — a general compilation divided by generation cards, with a disclaimer that it is "just some snippets out of history", plus a WinExp intro (0–43 s), generation title cards, and a "Thanks for Watching" outro (596–607 s). It is **not** one film per console and the intro is not a console startup.
- Evidence: `docs/console-tv/frames/every-*.jpg` (20 s samples), `sheet-*.jpg` (4 s contact sheets), timeline screenshots with burned timestamps, `apps/web/console-boot/videos/manifest.json` (verified ranges per console).

## Verified startup segments (same original file, time ranges, no re-encode)

| Console id | Maker | Segment (s) | Evidence in film |
|---|---|---|---|
| atari2600 | Atari | 116.0–127.5 | striped ATARI logo (medium confidence: model not labelled) |
| mastersystem | SEGA | 105.0–116.0 | SEGA MASTER SYSTEM v1.3 © SEGA 1986 |
| turbografx16 | NEC | 127.5–132.0 | TURBOGRAFX CD ver. 2.00, NEC/HUDSON 1989 |
| snes | Nintendo | 135.0–147.5 | four-colour SNES logo + SUPER NINTENDO |
| genesis / megadrive | SEGA | 147.5–151.5 | blue SEGA logo on white |
| neogeo | SNK | 151.5–159.0 | NEO·GEO MAX 330 MEGA PRO-GEAR SPEC |
| segacd | SEGA | 158.5–166.0 | Sega CD console on blue |
| 3do | Commodore/other | 166.0–203.5 | Earth, "Welcome to the REAL World", REAL 3DO Panasonic |
| ps1 | Sony | 214.5–223.5 | PlayStation logo, SCEA 1994 |
| saturn | SEGA | 223.5–241.0 | SEGA SATURN © SEGA ENTERPRISES 1994 Ver. 1.00 |
| n64 | Nintendo | 241.0–259.0 | NINTENDO 64 3D N logo |
| dreamcast | SEGA | 259.5–279.5 | orange Dreamcast swirl + wordmark |
| ps2 | Sony | 282.5–295.0 | SCE blue particles, PlayStation 2 |
| gamecube | Nintendo | 294.5–303.2 | GameCube cube + NINTENDO GAMECUBE |
| xbox | Microsoft | 303.5–315.0 | green orb XBOX / Microsoft |
| xbox360 | Microsoft | 317.5–327.5 | green orb XBOX 360 |
| ps3 | Sony | 329.0–343.0 | PS3 XMB wave + category icons |
| wii | Nintendo | 343.0–355.0 | Health & Safety then Wii Menu channel grid |
| ds | Nintendo | 355.0–361.5 | NINTENDO DS logo |
| 3ds | Nintendo | 366.5–371.0 | NINTENDO 3DS logo |
| psvita | Sony | 371.0–390.0 | PS logo → SONY make.believe → SCE → PS VITA |
| wiiu | Nintendo | 390.5–403.0 | Wii U logo |
| ps4 | Sony | 403.5–427.0 | "Welcome Back to PlayStation / Press the PS button" |
| switch | Nintendo | 437.0–444.5 | red NINTENDO SWITCH logo |
| xboxone | Microsoft | 466.5–475.8 | Xbox chip then XBOX ONE green |
| ps5 | Sony | 481.0–494.8 | health line, glow, "Press the PS button" (PS5) |
| xboxseries | Microsoft | 495.5–506.5 | X logo + XBOX green glow |
| switch2 | Nintendo | 579.0–596.5 | NINTENDO SWITCH 2 logo + Switch 2 home |
| nes | Nintendo | 79.5–104.5 | **Famicom Disk System** "PLEASE SET DISK CARD" (NES family; PARTIAL only) |

**30 of 53** consoles have a verified matching startup segment. **23 of 53** have no footage in this film: psp, gameboy, gbc, gba, sg1000, sega32x, gamegear, atari5200, atari7800, lynx, jaguar, pcengine, neogeopocket, wonderswan, c64, amiga, msx, steam, steambigpicture, steamdeck, gog, epicgames, pcdesktop. They keep the honest no-film message and never play another console's range.

Also in the film but not catalog consoles: Magnavox Odyssey (43–58), Mattel Intellivision / B-17 Bomber (60–67), ColecoVision (67–71.5), Panic Playdate (519–578), Windows XP intro (0–16), PS4 home screen (448–466), PS5 home UI (507–511).

## Status per manufacturer (film now verified where listed above)

| Manufacturer | Catalog consoles | With verified film segment | Status |
|---|---|---|---|
| Sony | 7 | 6 (ps1, ps2, ps3, ps4, ps5, psvita) | PARTIAL (psp no footage) |
| Microsoft Xbox | 4 | 4 | PARTIAL (film verified; UI not reference-compared) |
| SEGA | 9 | 6 (mastersystem, genesis, megadrive, segacd, saturn, dreamcast) | PARTIAL |
| Nintendo | 13 | 10 (nes-FDS, snes, n64, gamecube, wii, wiiu, switch, switch2, ds, 3ds) | PARTIAL |
| Atari | 5 | 1 (atari2600, medium confidence) | PARTIAL |
| Valve / Steam | 6 | 0 | BLOCKED (no footage in film) |
| NEC | 2 | 1 (turbografx16) | PARTIAL |
| SNK | 2 | 1 (neogeo) | PARTIAL |
| Commodore / other | 5 | 1 (3do) | PARTIAL |

## Reused implementations

- Each console's interface is its existing `console-os/<console>` module, mounted by id via `console-os/environments.js` (not one shared dashboard).
- Game data: `game-library/catalog-source.js` → `store-adapter.js` → `/api/v1/games` (server); player: `game-player/player.js`.
- CRT power switch: Screenery reference component (MIT), embedded unchanged in behaviour.
