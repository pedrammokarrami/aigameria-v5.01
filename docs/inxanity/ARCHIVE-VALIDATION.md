# Archive integration validation

Archive read from https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/main/api/v1/ (live main) on 2026-12-21.

**Status: FAIL** — 2 error(s), 16 warning(s).

## What was checked

- The Archive catalog was read (games, platforms, genres); the payload was applied in memory only.
- Existing game fields are never overwritten: a merge only appends aliases, web_ports and notes; every other field is compared before and after.
- New game ids, platforms and genres never collide with the Archive.
- Every game passes the Archive's own validation rules (id, title, aliases, year, genre vocabulary, original platform, release lines, legal status, arrays, web port fields, PLAYABLE last_verified/test_report, EXTERNAL_ONLY launch URL, NEEDS_ASSETS asset requirements).
- The Archive deduplicator rules run on the merged catalog: same normalized title/alias on overlapping platform sets, and the same launch/source URL on two different games (its WebXash shared launcher exception is allowed).
- The payload is byte-for-byte the same data as the console manifest (`apps/web/game-library/inxanity/catalog.json`).

## Counts

| metric | count |
|---|---:|
| Archive platforms before | 38 |
| Archive games before | 48 |
| Platform additions | 2 |
| Genre additions | 10 |
| New game records | 284 |
| Merged existing games | 22 |
| Archive platforms after | 40 |
| Archive genres after | 35 |
| Archive games after | 332 |
| Archive web ports after | 466 |

## Duplicate checks

- Duplicate game candidates: **0**
- Duplicate launch/source URL candidates: **1**
- Approved shared launcher exceptions: **1** (WebXash: Half-Life + Counter-Strike 1.6)
- Near-duplicate title candidates reported (not failing): **9**

| shared URL | games |
|---|---|
| https://www.lemon-web.net/applications/lemon-web-games | minecraft-1-8-8, resident-evil-1996, resident-evil-2, resident-evil-3-nemesis |

| shared launcher URL | games | exception |
|---|---|---|
| https://x8bitrain.github.io/webxash | counter-strike-1-6, half-life | WebXash is a shared GoldSrc browser launcher used by Half-Life and Counter-Strike 1.6. |

## Collisions pruned in the payload

- `metal-gear-solid-portable-ops-plus`: dropped aliases "Portable Ops +", "MGSPO+" (they normalize into Metal Gear Solid: Portable Ops aliases on the same PSP platform).
- `halo-ce-mobile`: dropped duplicate port "https://halo.exenu.co.uk/" (Halo: Combat Evolved owns exenu; the mobile game keeps hcemobile.com).

## Merge report (existing archive games kept, only ports/aliases added)

| archive game | INXANITY entry | added aliases | added ports |
|---|---|---:|---:|
| counter-strike-1-6 | counter-strike | 0 | 2 |
| lego-island | lego-island | 0 | 0 |
| grand-theft-auto-iii | gta-3 | 0 | 1 |
| halo-combat-evolved | halo-ce | 0 | 1 |
| need-for-speed-most-wanted | nfs-most-wanted | 2 | 5 |
| quake | quake | 0 | 1 |
| the-binding-of-isaac-repentance-plus | binding-of-isaac | 0 | 0 |
| quake-iii-arena | quake-3 | 2 | 0 |
| quake-ii | quake-2 | 0 | 0 |
| return-to-castle-wolfenstein | rtcw | 1 | 0 |
| diablo | diablo | 0 | 1 |
| half-life | half-life | 0 | 2 |
| the-simpsons-hit-and-run | simpsons-hit-and-run | 0 | 1 |
| minecraft-1-8-8 | minecraft | 0 | 7 |
| crash-bash | crash-bash | 0 | 0 |
| ssx-3 | ssx-3 | 0 | 1 |
| formula-one-06 | f1-06 | 0 | 1 |
| tomb-raider | tomb-raider | 3 | 1 |
| warcraft-ii | warcraft-2 | 3 | 1 |
| god-of-war-chains-of-olympus | god-of-war-chains-of-olympus | 0 | 2 |
| tekken-5 | tekken-5 | 2 | 1 |
| doom | doom-classic | 5 | 1 |

## Errors and warnings

- ERROR: game seedbed: invalid original_release_year
- ERROR: the same URL https://www.lemon-web.net/applications/lemon-web-games is attached to minecraft-1-8-8 and resident-evil-1996 and resident-evil-2 and resident-evil-3-nemesis
- warning: game cyberpunk-2077 web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game mario-kart-8 web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game fortnite-og web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game moon-zombies web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game kino-der-toten web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game cheese-cube web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game black-ops-2 web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game clustertruck web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game trombone-champ web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game how-to-fish web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game fifa-12 web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game terraria web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game mortal-kombat-armageddon web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game gta-paris-online web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game mortal-kombat-9 web_ports[0]: UNAVAILABLE has no last_verified date
- warning: game wangan-midnight-maximum-tune-3dx web_ports[0]: UNAVAILABLE has no last_verified date

## Archive pull request

Apply `docs/inxanity/ARCHIVE-PAYLOAD.json` to the Archive repository in an independent branch (never on main) and run its own `npm run validate`, `npm run build:catalog` and Playwright workflows. The device clone prompt for the Archive repository was not answered in this session, so this payload and validation report are the ready branch content for that PR.

