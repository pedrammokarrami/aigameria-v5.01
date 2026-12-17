# Console TV — research matrix (9 manufacturers, 53 consoles)

Sources and confidence are what this repository already recorded in
`docs/console-intelligence/` (per-console overview, navigation map, screen
inventory, controller mapping, audio spec) and the project's own `console-catalog`.
Open-source console UI candidates and their licences are in
`docs/console-intelligence/phase2/usable-repos.md`, `source-by-source-report.md`
and `source-inspection-log.json`; this matrix does not re-copy them.

| Manufacturer | Consoles in catalog | Own environment module | Intro film asset | Notes |
|---|---|---|---|---|
| Sony | ps1, ps2, ps3, ps4, ps5, psp, psvita | `console-os/playstation/*` (7) | none | PS3 XMB, PS5 home, PS2 browser, PSP XMB, PS Vita LiveArea are separate modules |
| Microsoft Xbox | xbox, xbox360, xboxone, xboxseries | `console-os/xbox/*` (4) | none | Xbox 360 has Blades/NXE/Metro dashboards; each generation its own module |
| SEGA | sg1000, mastersystem, genesis, megadrive, segacd, sega32x, saturn, gamegear, dreamcast | `console-os/sega/*` (9) | none | Dreamcast spiral module separate from the others |
| Nintendo | nes, snes, n64, gamecube, wii, wiiu, switch, switch2, gameboy, gbc, gba, ds, 3ds | `console-os/nintendo/*` (13) | none | Wii channel grid, 3DS dual screen, Switch tile home |
| Atari | atari2600, atari5200, atari7800, lynx, jaguar | `console-os/atari/*` (5) | none | cartridge-style menus per era |
| Valve / Steam | steam, steambigpicture, steamdeck, gog, epicgames, pcdesktop | `console-os/pc/*` (6) | none | Steam, Big Picture and Deck gaming mode are separate modules |
| NEC | pcengine, turbografx16 | `console-os/other/*` | none | no conventional dashboard invented |
| SNK | neogeo, neogeopocket | `console-os/other/*` | none | no conventional dashboard invented |
| Commodore / others | c64, amiga, msx, 3do, wonderswan | `console-os/other/*` | none | no conventional dashboard invented |

## Intro films

- No verified, licensed intro film exists in this repository (`console-boot/videos/manifest.json` is empty).
- The two sources tried (the Drive link in the earlier report; open footage) were not accessible or not licensed for capture from this environment.
- Policy now enforced in code: a film plays only when it is listed in the manifest with `verified: true`, its own `src`, and audio flag; a console without one never plays another console's film.
- Every console therefore keeps the honest fallback message and opens its own interface; film status is BLOCKED, not faked.

## Reused implementations

- Each console's interface is the existing `console-os/<console>` module mounted by id (no shared generic dashboard).
- Game data comes from the existing `game-library/catalog-source.js` → `store-adapter.js` → `/api/v1/games` (server), fixtures only with `?fixtures=1`.
- The mock player is the existing `game-player/player.js`.
- The CRT power switch is the Screenery reference component (MIT), embedded unchanged in behaviour.
