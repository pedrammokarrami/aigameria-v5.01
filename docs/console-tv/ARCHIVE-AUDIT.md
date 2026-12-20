# Console TV × AIGAMERIA HTML5 Game Archive — game-by-game audit

Snapshot read from the archive's own `api/v1` files on 2026-12-20 (device clock
14:57–15:05). The same table is regenerated from `tests/fixtures/archive` by
`scripts/console-archive-audit.mjs` (the console-runtime workflow runs it and
keeps the output as `docs/console-tv/ARCHIVE-AUDIT.md` in its artifact).

## Totals

- platforms **38**, games **48**, web ports **52**, games with a probed browser build **6**
- web ports by how they run: **native 6**, **emulator 0**, **external 21**, **not playable 25**
- console cards on the TV: **61** (53 of the wall + 8 archive-only)
- validation problems: **0** — every game names a real platform, a real genre and an
  original platform; every game is reachable from at least one console; no playable
  claim lacks its launch URL, its verification date or its test report.

`native` = a browser-native build (HTML5/JavaScript/Canvas/WebGL, no WebAssembly,
no ROM files) that the archive probed as PLAYABLE; `external` = EXTERNAL_ONLY (plays
on its own site); `emulator` = PLAYABLE with WebAssembly/Emscripten or required game
files; `not playable` = UNVERIFIED, NEEDS_ASSETS, BROKEN or UNAVAILABLE.

## Games that play inside the TV (native, probed, launch URL)

| game | launch URL |
|---|---|
| a-dark-room | https://adarkroom.doublespeakgames.com/ |
| hextris | https://hextris.io/ |
| astray | https://wwwtyro.github.io/Astray/ |
| chrome-dino | https://chromedino.com/ |
| battle-city | https://battle-city.berrry.app/ |
| river-raid | https://plicerin.github.io/riverraid-rom-port/ |

The other 42 games keep the external launch: 21 EXTERNAL_ONLY ports open their own
site in a new tab, and the remaining ports have no verified browser build yet and
show the archive's own status card.

## Game by game

| game | platforms | genres | year | web port: status / kind / method / license |
|---|---|---|---|---|
| 2048 | browser-html5 | puzzle | 2014 | UNVERIFIED / not-playable / external / MIT |
| a-dark-room | browser-html5 | adventure, role-playing, survival, text-adventure | 2013 | PLAYABLE / native / external / MPL-2.0 |
| hextris | browser-html5 | puzzle, arcade | 2014 | PLAYABLE / native / external / NOASSERTION (see repository LICENSE) |
| hexgl | browser-html5 | racing | 2012 | BROKEN / not-playable / external / MIT |
| astray | browser-html5 | puzzle, maze | 2012 | PLAYABLE / native / external / Unlicense |
| floppy-bird | browser-html5 | arcade, casual | 2014 | UNAVAILABLE / not-playable / external / Apache-2.0 |
| chrome-dino | browser-html5 | endless-runner, arcade | 2014 | PLAYABLE / native / external / BSD-3-Clause (extracted source) |
| freeciv | windows-classic | strategy, turn-based-strategy, 4x | 1996 | UNVERIFIED / not-playable / external / NOASSERTION (see repository LICENSE) |
| browserquest | browser-html5 | role-playing, adventure | 2012 | UNVERIFIED / not-playable / external / NOASSERTION (see repository LICENSE) |
| wolfenstein-3d | ms-dos | first-person-shooter | 1992 | EXTERNAL_ONLY / external / external / UNVERIFIED (game shareware; js-dos license not clearly declared) |
| doom | ms-dos | first-person-shooter | 1993 | UNVERIFIED / not-playable / external / GPL-2.0 (Chocolate Doom engine); build source license not verified; second port NEEDS_ASSETS / not-playable / external / UNVERIFIED (no URL) |
| prince-of-persia | ms-dos | platformer, action | 1989 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| dune-ii | ms-dos | real-time-strategy | 1992 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| the-secret-of-monkey-island | ms-dos | adventure, point-and-click | 1990 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| day-of-the-tentacle | ms-dos | adventure, point-and-click | 1993 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| duke-nukem-3d | ms-dos | first-person-shooter | 1996 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| warcraft-ii | ms-dos | real-time-strategy | 1995 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| half-life | windows-classic | first-person-shooter | 1998 | NEEDS_ASSETS / not-playable / external / GPL-3.0 (Xash3D-FWGS engine); web build license not separately verified |
| counter-strike-1-6 | windows-classic | first-person-shooter | 2003 | EXTERNAL_ONLY / external / external / UNVERIFIED; second port NEEDS_ASSETS / not-playable / external / GPL-3.0 (Xash3D-FWGS engine) |
| quake | ms-dos, windows-classic | first-person-shooter | 1996 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| quake-ii | windows-classic | first-person-shooter | 1997 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| quake-iii-arena | windows-classic | first-person-shooter | 1999 | BROKEN / not-playable / external / GPL-3.0 (ioquake3 engine); game data rights not independently verified; second port EXTERNAL_ONLY / external / external / UNVERIFIED |
| return-to-castle-wolfenstein | windows-classic | first-person-shooter | 2001 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| red-alert-2 | windows-classic | real-time-strategy | 2000 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| grand-theft-auto-iii | windows-classic, playstation-2 | action-adventure | 2001 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| the-simpsons-hit-and-run | windows-classic, playstation-2, xbox-classic | action-adventure, racing | 2003 | UNVERIFIED / not-playable / external / UNVERIFIED; second port NEEDS_ASSETS / not-playable / external / UNVERIFIED |
| need-for-speed-most-wanted | windows-classic | racing | 2005 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| lego-island | windows-classic | adventure, action-adventure | 1997 | NEEDS_ASSETS / not-playable / external / UNVERIFIED |
| diablo | windows-classic | role-playing, action, roguelike | 1996 | NEEDS_ASSETS / not-playable / external / UNVERIFIED |
| minecraft-1-8-8 | windows-classic | sandbox, survival | 2009 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| marble-blast-gold | windows-classic | platformer, arcade | 2003 | UNVERIFIED / not-playable / external / MIT (MBHaxe repository); game asset rights separate |
| the-binding-of-isaac-repentance-plus | windows-classic | action, roguelike, role-playing | 2011 | UNVERIFIED / not-playable / external / GPL-3.0 |
| battle-city | nes | action, arcade | 1985 | PLAYABLE / native / external / UNVERIFIED (GitHub API reports no license) |
| zelda-ii | nes | action, role-playing, platformer | 1987 | NEEDS_ASSETS / not-playable / external / UNVERIFIED |
| super-mario-64 | nintendo-64 | platformer, action | 1996 | UNVERIFIED / not-playable / external / UNVERIFIED |
| majoras-mask | nintendo-64 | action-adventure | 2000 | NEEDS_ASSETS / not-playable / external / no URL |
| banjo-kazooie | nintendo-64 | platformer, action-adventure | 1998 | NEEDS_ASSETS / not-playable / external / no URL |
| conkers-bad-fur-day | nintendo-64 | platformer, action-adventure | 2001 | NEEDS_ASSETS / not-playable / external / no URL |
| tomb-raider | playstation, sega-saturn | action-adventure, platformer | 1996 | BROKEN / not-playable / external / BSD-2-Clause (OpenLara engine) |
| crash-bash | playstation | party, action | 2000 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| formula-one-06 | playstation-2 | racing, sports | 2006 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| tekken-5 | arcade, playstation-2 | fighting | 2004 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| ssx-3 | playstation-2 | sports, racing | 2003 | EXTERNAL_ONLY / external / external / UNVERIFIED |
| god-of-war-chains-of-olympus | psp | action, action-adventure | 2008 | NEEDS_ASSETS / not-playable / external / no URL / MIT |
| sonic-the-hedgehog-sms | master-system | platformer, action | 1991 | NEEDS_ASSETS / not-playable / external / MIT |
| river-raid | atari-2600 | shoot-em-up, action | 1982 | PLAYABLE / native / external / UNVERIFIED (GitHub API reports no license) |
| pac-man | arcade | arcade, maze | 1980 | EXTERNAL_ONLY / external / external / MIT |
| halo-combat-evolved | xbox-classic | first-person-shooter | 2001 | NEEDS_ASSETS / not-playable / external / UNVERIFIED |

## Problems found

- No structural problem in the archive's catalogue (0 of the checks failed).
- **Licensing is recorded but not always clear**: 3 of the 6 browser-native
  playable builds carry a clear open license (a-dark-room MPL-2.0, astray
  Unlicense, chrome-dino BSD-3-Clause for the extracted code); hextris is
  NOASSERTION, battle-city and river-raid are UNVERIFIED. Console TV only
  embeds the archive's own launch URL (it copies no code), so no licence is
  crossed, but a future offline copy must respect these notes.
- **No archive port declares `iframe_supported`** (all are `null`) and every
  playable port is `launch_method: external`. The TV therefore tries the frame
  for native builds and keeps "Open in a new tab" visible; if a site refuses
  framing the slow note after 9 s tells the visitor so.
- **Framing risk (not verified yet)**: a third-party site may send
  `X-Frame-Options` / CSP that blocks framing; the browser gives no error for
  it, which is why the slow note and the tab link exist.
- **44 of 61 console cards have no archive games yet** (e.g. PS5, Xbox 360,
  GameCube, Wii, Switch, Dreamcast): honest empty state, no invented games.
- **No emulator build exists in the archive** (0 web ports use WebAssembly, an
  emulator engine or ROM files); NEEDS_ASSETS ports (e.g. Doom, Super Mario 64,
  Halo) are reported as "Not verified / Needs the game files", never launched.
