# Every console UI in AIGAMERIA

All 53 consoles in `console-catalog/catalog.json`. Each has its own module
under `apps/web/console-os/`, its own boot under `console-boot/` and its own
home layout — no console shares another's dashboard. Live preview:
https://aigameria-v5-01-gv5z--preview.freemilk.app (Run). The wall's
selector is at `/ai/console.html` (or `apps/web/console.html`).

Legend: **kit** = home drawn by the console's module on the shared
`console-kit` details/search/launch layer; **bespoke** = its own home,
details and launch layers, sharing nothing with the kit.

## Sony PlayStation (7)

| Console | Home layout | Module |
|---|---|---|
| PS1 | bespoke. Navy grid; `MAIN MENU` column (CD player, Memory card) beside the disc panel; reversed selection; sharp 1px borders | `playstation/ps1/` |
| PS2 | bespoke. Drifting translucent cubes; crystal icon row (Browser, System Configuration) above a two-column disc card grid; System Configuration and Memory Card screens; simulated, labelled | `playstation/ps2/` |
| PS3 | bespoke. XMB: horizontal category row, falling item column, animated three-ribbon wave, month hue, honest submenu panel, local profile name, search | `playstation/ps3/` |
| PS4 | bespoke. Profile + clock top bar; one centred row of square tiles, selected raised; bottom info strip with title, meta, Details and Play | `playstation/ps4/` |
| PS5 | bespoke. Boot then cinematic horizontal home: large game tiles, search, cover art, details, recent row, launch screen | `playstation/ps5/` |
| PSP | bespoke. Handheld XMB: horizontal rail of large category icons over a blue wave, compact item column beneath | `playstation/psp/` |
| PS Vita | bespoke. Bubble home: rounded bubble tiles on its own palette | `playstation/psvita/` |

## Microsoft Xbox (4)

| Console | Home layout | Module |
|---|---|---|
| Xbox (2001) | kit. Black field, green radial glow, top bar with orb mark, MEMORY list and hero card | `xbox/xbox/` |
| Xbox 360 | bespoke. Blades home (five vertical blades, the open one holding the list), plus switchable NXE and Metro dashboards; Tab/Y switches | `xbox/xbox360/` |
| Xbox One | kit. Large pinned hero, recent list, bottom pin strip | `xbox/xboxone/` |
| Xbox Series X\|S | kit. Backdrop, large headline, one tile shelf | `xbox/xboxseries/` |

## Nintendo (13)

| Console | Home layout | Module |
|---|---|---|
| NES | kit. Cartridge list beside a grey cartridge shell carrying the game label | `nintendo/nes/` |
| SNES | kit. Cartridge-style menu | `nintendo/snes/` |
| Nintendo 64 | kit. Home with its own layout | `nintendo/n64/` |
| GameCube | kit. Home with its own layout | `nintendo/gamecube/` |
| Wii | bespoke. 4×3 channel grid on a pale checkered ground, Disc Channel first, clock and date, Mii, glove hand pointer, wrench Options, Message Board | `nintendo/wii/` |
| Wii U | kit. Home inside a GamePad bezel, tile grid | `nintendo/wiiu/` |
| Switch | kit. Game-tile home | `nintendo/switch/` |
| Switch 2 | kit. Game-tile home (its own palette) | `nintendo/switch2/` |
| Game Boy | kit. Handheld screen home | `nintendo/gameboy/` |
| Game Boy Color | kit. Handheld screen home | `nintendo/gbc/` |
| Game Boy Advance | kit. Handheld screen home | `nintendo/gba/` |
| Nintendo DS | kit. Dual-screen home | `nintendo/ds/` |
| Nintendo 3DS | kit. Dual-screen home menu: widescreen top with banner, bottom touch tile grid | `nintendo/3ds/` |

## SEGA (9)

| Console | Home layout | Module |
|---|---|---|
| SG-1000 | kit. Cartridge list beside a white-and-red cartridge card, dark navy | `sega/sg1000/` |
| Master System | kit. Sega blue field, two white-bordered panels: game menu and preview | `sega/mastersystem/` |
| Genesis | kit. Genesis grid | `sega/genesis/` |
| Mega Drive | kit. Mega Drive home | `sega/megadrive/` |
| Sega CD | kit. Home with its own layout | `sega/segacd/` |
| Sega 32X | kit. Home with its own layout | `sega/sega32x/` |
| Saturn | kit. Saturn rings home | `sega/saturn/` |
| Game Gear | kit. Handheld screen home | `sega/gamegear/` |
| Dreamcast | bespoke. Orange spiral: swirl, spinning disc, own menu | `sega/dreamcast/` |

## Atari, NEC, SNK, Commodore and other historical consoles (14)

| Console | Home layout | Module |
|---|---|---|
| Atari 2600 | kit | `atari/atari2600/` |
| Atari 5200 | kit | `atari/atari5200/` |
| Atari 7800 | kit | `atari/atari7800/` |
| Atari Lynx | kit (handheld) | `atari/lynx/` |
| Atari Jaguar | kit | `atari/jaguar/` |
| NEC PC Engine | kit. Off-white field, horizontal row of HuCard cartridges, red accents | `other/pcengine/` |
| TurboGrafx-16 | kit | `other/turbografx16/` |
| SNK Neo Geo | kit | `other/neogeo/` |
| Neo Geo Pocket | kit (handheld) | `other/neogeopocket/` |
| Panasonic 3DO | kit | `other/3do/` |
| WonderSwan | kit (handheld) | `other/wonderswan/` |
| Commodore 64 | kit | `other/c64/` |
| Amiga | kit | `other/amiga/` |
| MSX | kit | `other/msx/` |

## Steam, Deck and PC (6)

| Console | Home layout | Module |
|---|---|---|
| Steam Desktop | kit. Library navigation with game count | `pc/steam/` |
| Steam Big Picture | kit. Full-screen Big Picture navigation | `pc/steambigpicture/` |
| Steam Deck Gaming Mode | kit. Deck library and quick access | `pc/steamdeck/` |
| Epic Games Store | kit | `pc/epicgames/` |
| GOG Galaxy | kit. "DRM-free games" shelf | `pc/gog/` |
| PC Gaming Desktop | kit. Desktop window with its own taskbar | `pc/pcdesktop/` |

(Panasonic 3DO, WonderSwan, Commodore 64, Amiga and MSX are counted in the
"others" table: 14 entries there — 5 Atari, 5 NEC/SNK, 4 Commodore and 3DO —
so the five groups hold 7 + 4 + 13 + 9 + 14 + 6 = 53.)

## What every home has

- Focus with arrows / d-pad / stick, Enter or A opens, Esc or B goes back;
  mouse and touch too.
- A Store item in its top bar (or footer on the PC desktop) opening that
  platform's own store; details pages with only the fields the server gives.
- Gallery (G / Y), Stats (S / LB), search (/ or S), Favourite, its own
  launch screen into the mock player.
- Its own synthesised boot chime; all boots are reconstructed animations
  (no original boot video is in the repository).
- An honest empty home when the server has no games for that console, with
  Try again.

Not yet built for most consoles: PlayStation-style media/settings rows,
profiles and save management (PS2 has a local Memory Card screen and PS3 a
local profile name; see the roadmap). Full per-console definitions are in
`docs/console-authenticity/*.md` and the audits in `docs/CONSOLE_*.md`.
