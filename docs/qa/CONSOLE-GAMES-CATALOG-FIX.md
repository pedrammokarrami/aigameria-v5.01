# Console & Games — Catalog Fix Report

Branch: `fix/console-games-catalog` — commits `61c9191` (merge), `f21f077`, `e50957e`.
CI: job `console-catalog` — **14 / 14 tests pass** (run 50616525043, job 156184466600).

## What changed

| Area | File(s) | Change |
| --- | --- | --- |
| One source | `console-themes/app.js`, `wall-search.js`, `wall-history.js`, `wall-favourites.js`, `wall.js` | read `game-library/catalog-source.js` (server `/api/v1/games`) instead of the local fixture library. Fixtures only with `?fixtures=1`. A console with no server games reports its honest empty state. |
| Platforms | `game-library/platforms.js` | native releases only; Xbox, Xbox 360, Xbox One, Xbox Series are four tokens; Bloodborne `ps4` only; GT7 `ps4/ps5`; Mario Kart 8 `switch`; Halo Infinite / Starfield / Avowed not PS5; VRChat `pc/ios/android`; Black Desert `pc/ps5/xboxseries`; Ghost of Tsushima `pc/ps4/ps5`; World of Tanks/Warships no longer mobile; Switch 2 only `SWITCH2_NATIVE`. |
| Duplicates | `game-library/catalog-integrity.js` | one canonical record per game (`dota2`, `kingdom-come-deliverance-2`, …); the canonical row's genre/realm/rating wins; every old id kept as an alias; `catalogProblems()` fails on any duplicate or misplaced game. |
| Categories | `game-library/genres.js` | store shelves and genre labels are the game's genre, never the coaching realm; no machine key is printed (`sports_football_us` → Sports Football (US)). |
| Store identity | `game-library/store-adapter.js`, `console-store/console-store.js`, `sega-legacy.js` | each store carries its own manufacturer's name; Atari and historical platforms no longer open a SEGA catalogue. |
| Makers | `console-catalog/makers.js` | MSX (ASCII), 3DO (Panasonic), WonderSwan (Bandai), GOG (CD Projekt), Epic (Epic Games), PC desktop (PC) are their own makers; every console belongs to exactly one maker. |
| Search | `console-themes/wall-search.js` | reads every console from the catalog source and lists the 12 mobile-only games in their own "Mobile (iOS / Android)" group, in no console. |
| Report | `scripts/console-catalog-report.mjs` | prints each store's count and, when empty, why. |

## The live answer (fixture `tests/fixtures/games-api.json`)

- 200 rows → **194 unique games** (6 duplicate rows merged).
- 12 mobile-only games: brawl-stars, clash-of-clans, clash-royale, cod-mobile, free-fire, honor-of-kings, mlbb, pubg-mobile, standoff-2, valorant-mobile, wild-rift, wz-mobile.
- **17 consoles hold games, 36 are honestly empty** (the server has no games for those platforms yet).

| games | console | store |
| ---: | --- | --- |
| 173 | steam, steambigpicture, steamdeck, pcdesktop, gog, epicgames | Steam Store |
| 125 | ps5 | PlayStation Store |
| 117 | xboxseries | Xbox Store |
| 85 | ps4 | PlayStation Store |
| 79 | xboxone | Xbox Store |
| 49 | switch | Nintendo eShop |
| 19 | switch2 | Nintendo eShop |
| 7 | xbox360 | Xbox Store |
| 6 | ps3 | PlayStation Store |
| 2 | 3ds, wiiu | Nintendo eShop |
| 2 | psvita | PlayStation Store |
| 0 | ps1, ps2, psp | PlayStation Store |
| 0 | xbox | Xbox Store |
| 0 | nes, snes, n64, gamecube, wii, gameboy, gbc, gba, ds | Nintendo eShop |
| 0 | sg1000, mastersystem, genesis, megadrive, gamegear, segacd, sega32x, saturn, dreamcast | SEGA |
| 0 | atari2600, atari5200, atari7800, lynx, jaguar | ATARI |
| 0 | c64, amiga | Commodore |
| 0 | msx | MSX |
| 0 | pcengine, turbografx16 | NEC |
| 0 | neogeo, neogeopocket | SNK |
| 0 | 3do | 3DO |
| 0 | wonderswan | Bandai |

## Server side (not deployed)

`Aipetros-Game-Coaching-Room`, branch `fix/games-catalog-integrity`, commit `b58c52c` (local: the remote is under another account and push returned 403):

- `app/catalog_integrity.py` — the same platform table for the 194 games, the canonical ids, and an idempotent `reconcile()` that merges duplicate rows (moving their topics/combos) and writes each game's platforms.
- `seed_sync.run_sync` calls `reconcile()` at every startup, so the database is corrected by the next deploy's own sync.
- `routes /api/v1/games` lists one record per game and filters on the row's real tokens.
- `tests/test_catalog_integrity.py` + workflow `.github/workflows/catalog-integrity.yml`.

## Still open

- **Not live**: `aigameria.com` still serves the previous build; nothing here is deployed and production was not re-verified after the fix.
- The server repository cannot be pushed from the signed-in account (403).
- 36 consoles have no games on the server: they show their own honest empty state; no games were invented for them.
- Platform facts are native-release based; a title's Switch 2 entry is listed only when it has a Switch 2 release (`SWITCH2_NATIVE`). Titles not in the table keep the server's own list.
- No Playwright browser run was made for the wall after this change; the checks are the Node suite (`tests/console-catalog.test.mjs`, 14 tests) and `node --check` on every changed module.
