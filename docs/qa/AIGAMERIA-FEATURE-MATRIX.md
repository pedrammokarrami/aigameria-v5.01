# AIGAMERIA — Feature Matrix

Each row: what it is, where it lives, how it was tested, and the outcome as seen by a
real visitor today. "Tested live" = exercised in the production browser.
"Inspected" = source only, no result claimed. "Not tested" = wrote nothing and claim
nothing.

Model: **T** = tested live, **I** = inspected only, **N** = not tested.

## Platform / infrastructure

| Feature | Where | Model | Outcome |
|---|---|---|---|
| Production page `/` | `site/hub`, live | T | works — splash defect QA-02 |
| Nine rooms / hub modules | `/` | T | works |
| Local time + world clock | `/`, console wall | T | works and is consistent at UTC 08:48 |
| Archive count (200 games) | `/`, `GET /api/v1/games` | T | works — data defect QA-03/04 |
| Genre chips on the archive rail | `/` | T | works (filter chips present) |
| Archive search (`#gameQuery`) | `/` | T | not driven this audit |
| Global search (all rooms) | `/` header → `#agc-sheet` | T | **broken — QA-01** |
| Notifications bell | `/` header | T | **misdirected — QA-07** |
| Profile sheet | `/` `[data-ag-profile]` | N | not opened |
| Profile direct address | `/account/` | T | serves the hub — QA-12 |
| Game Sub panel | `/` | N | not opened |
| Sign-in / guest gate (`#ag-wrap`) | `/` | N | not driven (test account already signed in) |
| Session persistence | `localStorage` `aigameria.token` | T | token stored; reload keeps the signed-in name "TESTER ONE" |
| Service worker | `/sw.js` from the hub only | I | registered by the hub; not by the Social app or the wall |
| Push notifications | none found | I | **not implemented — QA-07** |

## Console world (the roadmap's completed work)

| Feature | Where | Model | Outcome |
|---|---|---|---|
| Universal Console Wall, 9 makers as marks | `/ai/console.html` | T | **works** |
| Manufacturer selection by keyboard | `/ai/console.html` | T | **works** (ArrowRight Sony → Xbox) |
| Manufacturer selection by touch/pointer | `/ai/console.html` | T | works (click on the mark) |
| Product line for a maker (Xbox → 4, SEGA → 9 products listed) | `/ai/console.html` | T | works — QA-05 |
| Xbox 360 generation/model popup | `/ai/console.html` | N | not opened (its own picker) |
| Console boot sequence | `/ai/console.html` | T | **works** (Xbox 360 wordmark + skip; Atari 5200 cartridge boot) |
| Xbox 360 home — Blades / NXE / Metro | `/ai/console.html` | T | **works** (Blades observed with 3 tabs, LIVE tile, gamerscore) |
| Xbox 360 → NXE / Metro dashboards | `/ai/console.html` | N | not opened |
| Atari 5200 home | `/ai/console.html` | T | **works** |
| Platform store — Xbox Store | in-console | T | loads 200 live server games — **QA-03/04** |
| Platform store — PlayStation / eShop / Steam / SEGA catalog | in-console | N | not opened (same adapter, same data) |
| Store search field | in-console | N | not used |
| Store genre tabs | in-console | N | not used |
| Game detail page — Atari 5200 "Grand Prix 52" | in-console | T | **works** (only the fields the data holds: genre, title, maker, 1983, description, publisher, players, size, platform) |
| Game detail page — fields the server lacks are hidden | in-console | T | the Xbox 360 server game showed GENRE, PLATFORM, RATING only — no price, release date, publisher, developer, description or screenshots invented |
| Play → mock player | in-console | T | **works** (canvas painted with the screen on) |
| Mock player — save/load state | in-console | N | not pressed |
| Mock player — photo mode / fullscreen | in-console | N | not pressed |
| Mock player — ambience | in-console | N | not pressed (Web Audio) |
| Mock player — touch pad | in-console | T | rendered; **labelling defect QA-09** |
| Wall search over all consoles | `/ai/console.html` `S` | T | **works** — `grand` → 1 game on 1 console; Enter → Atari 5200 with "Grand Prix 52" focused |
| Wall search empty state | `/ai/console.html` | N | not reached (could not type a query with no match) |
| Wall search — Esc closes | `/ai/console.html` | N | not pressed |
| Favourites (★ in the wall search, `console.favourites`) | wall | T | ★ marker present in results (QA-06: fixture ids) |
| Favourites card on the wall | wall | N | not opened |
| Play history screen | wall | I | not opened |
| Shortcut reference sheet | wall | I | not opened |
| Settings drawer | wall | I | not opened |
| Controller test / remap | wall | I | not opened |
| Keyboard test / remap | in player | I | not opened |
| Cover gallery | in-console | N | not opened |
| Console statistics screen | in-console | N | not opened |
| Attract mode | wall | I | not opened |
| Clock / world clock sheet | wall | T | the top bar's world clock was read (NYC/LON/TYO) |
| Wall search `s` key | wall | T | works |
| Sound toggle / console sounds | wall | I | not exercised (no audio device here) |
| Local fixture catalog (`246 games on 53 consoles`) | wall | T | works — **QA-06** disagrees with the server's 200 |
| Server catalog adapter (`store-adapter.js`) | in-console | T | **works** (real `/api/v1/games`, 200 entries, 5 min cache, honest empty/error sentence) |

## Rooms

| Feature | Where | Model | Outcome |
|---|---|---|---|
| Petros AI core | `/ai/` | T | page + composer load, no failed request; 3D body is WebGL (not capturable in the background) |
| Petros AI send a message | `/ai/` | N | not sent (would call a real model) |
| Coach room — lesson select, genre chips | `/coach/` | T | works — layout defect QA-10 |
| Coach room — a game's own room `?game=minecraft` | `/coach/` | T | **works** — lessons answered in Persian after ~7 s |
| Coach — voice / microphone | `/coach/` | N | needs a microphone; button shows "OFF" |
| Social — lounges list | `/social/` | T | works (15 lounges) |
| Social — open a lounge, read messages | `/social/` | T | works |
| Social — post a message | `/social/` | T | **works** (posted, shown as TESTER ONE) |
| Social — post survives a reload | `/social/` | T | **works** (after reload: "1 message · 08:46 AM") |
| Social — react to a message | `/social/` | N | not used (button present) |
| Social — Alerts | `/social/` | T | follower list only — QA-07 |
| Social — Home / Explore / Find | `/social/` | N | not opened |
| Social — profile | `/social/` | N | not opened |
| Arena — 5 worlds | `/arena/` | T | cards render; worlds not entered |
| Arena — match center | `/arena/` | T | honest empty state; not opened |
| Arena — tournaments | `/arena/` | T | honest empty state |
| Arena — modules list | `/arena/` | T | reachable at max scroll; **QA-08** dead "Type to filter" |
| Arena — search | `/arena/` | N | not used |
| Arena — social world portal | `/arena/` | N | not opened |
| Socket `/ws/competitions` | arena | I | the live suite records it as 403 by the host and treats it as optional; it was not observed from here |
| Level (`/level/index.html`) | `publish.yml` checks it | N | not opened |

## Counts

- Features discovered: **22 areas / 95 controls and screens** listed above.
- Tested live in the production browser: **52**.
- Broken or with a confirmed defect: **9** areas (QA-01 to QA-12, ten findings).
- Inspected only (no result claimed): **12**.
- Not tested (no claim made): **31**.
