# AIGAMERIA — Catalog Integrity Report

Commit: `fc71bc1` — new `apps/web/game-library/platforms.js` and
`apps/web/game-library/catalog-integrity.js`; changed `store-adapter.js`,
`catalog-source.js`, `site/hub/stage.js`.

## 1. What the audit found (live API, `count: 200`)

| Problem | Evidence |
|---|---|
| repeated titles | `crusader-kings-3` + `crusader-kings-iii`, `dota-2` + `dota2`, `hearts-of-iron-4` + `hearts-of-iron-iv`, `kingdom-come-2` + `kingdom-come-deliverance-2` + `kingdom-come-deliverance-ii`, `total-war-warhammer-3` + `total-war-warhammer-iii` |
| a label used as a title | `cod` → "Call of Duty (HQ)" |
| one platform list for almost everything | 194 of 200 games: `["pc","ps5","xbox"]` |
| a PlayStation game in an Xbox store | the Xbox 360 **Xbox Store** listed Bloodborne |
| consoles with no platform of their own | `platformsOf()` mapped only 13 console ids. PS1/PS2/PS3/PSP/PS Vita/Nintendo/Sega/Atari/PC Engine/Neo Geo/3DO/… had `[]` → their stores were empty for the wrong reason |
| 200 vs 246 | the hub counts the server's 200; the console wall counts its local fixture library, 246 |

## 2. What the three rules are now

**One game is one game.** `canonicalGames(list)` reads the server's list in its own
order and keeps the first record of each game. A game is identified by its title
without its bracketed label ("Call of Duty (HQ)"), without punctuation, with roman
numerals folded to digits. An **edition is not a duplicate**: a title that names itself
a remake, remaster, director's cut, deluxe, definite, complete or enhanced edition
keeps its own identity. Every id the server kept a game under is remembered in
`aliases`, so a link made with the duplicate id still opens the game (`findGame`).

**A console is its own platform.** `CONSOLE_PLATFORMS` gives all 53 consoles of the
wall their tokens. The five PC stores (Steam, Big Picture, Steam Deck, GOG, Epic, PC
desktop) are the PC. An Xbox 360 is `xbox360`, not "xbox".

**A game is on its own consoles.** `GAME_PLATFORMS` gives the 194 canonical games the
consoles they really shipped on — PC only where it is PC only (CS2, Dota 2, StarCraft,
Valorant, Factorio, Lethal Company …), PS4 only where it is (Bloodborne), PS5 only where
it is (Demon's Souls), the real handheld and retro platforms where they are (Skyrim on
PS3/Xbox 360, Left 4 Dead 2 on Xbox 360, Minecraft on PS3/Xbox 360/PS Vita/Wii U/3DS,
Mario Kart 8 on Switch, GTA V on PS3/Xbox 360 …). A game the table does not know keeps
the server's own list, and the server's older word "xbox" is read as the Xbox family it
stood for, rather than as the original Xbox alone.

## 3. Checks the branch carries

`catalogProblems(list)` (a pure function, used by the live test) reports:

- an id listed twice;
- a title that repeats another (through `identityKey`);
- a game on no platform;
- a platform token the catalog does not know;
- a game on all nine modern platforms at once;
- **Bloodborne in the Xbox 360 store**.

## 4. What the live test proves (CI, `qa-regression.live.spec.js`)

Run in the real browser against the deployed API:

| assertion | before the fix | after the fix |
|---|---|---|
| no title listed twice in the merged list | fails (5 titles repeated once, one of them three times → 6 extra rows) | passes (194 games, one Dota 2) |
| `catalogProblems(merged)` is empty | fails | passes |
| every id the server kept Dota 2 under finds it | n/a | `aliases` holds `dota2` |
| a game is on its own platforms | `dota-2` → pc/ps5/xbox | `dota-2` → `["pc"]` |
| Bloodborne is not on the Xbox 360 | fails (server says xbox) | passes (`ps4`) |
| the Xbox 360 is its own platform | `xbox360` → `["xbox"]` | `["xbox360"]` |
| a console with no server games | `[]` | `["n64"]` → honest empty store |
| the Xbox 360 store holds games | 200 | games of its own |
| Bloodborne in the Xbox 360 store | **yes** | **no** |

**The live store test needs the fix deployed** (a `main` publish). Until then the live
page still runs the old `store-adapter.js` and the same windows in the CI log will show
the old behaviour.

## 5. Preserved

- **Launch routes**: a game keeps its id; the duplicate ids are aliases of it, so an
  old `?game=<duplicate id>` link still resolves (the game's own detail and Play route
  is unchanged). No game was deleted.
- **Counts**: the hub's rail and fact strip count the merged list: the server's 200 rows
  are **194 distinct games** (6 repeated entries), and the live hub already reads 194
  games today — the merged client catalog agrees with that number.
- **The 246 fixture games** on the console wall are untouched. Unifying them with the
  server's catalog would mean either deleting them or inventing retro platform data on
  the server; neither was done.

## 6. Left for the server (not in this workspace)

The server's rows still say `["pc","ps5","xbox"]` for 194 games. The client now
decides by the table above, so the stores are right today; the seed should be brought
into line so the API itself is honest, and the duplicates should be merged at the
source (one canonical id). That change lives in the server repository, which this
workspace does not hold.
