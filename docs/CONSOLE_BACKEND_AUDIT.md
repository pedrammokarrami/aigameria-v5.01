# Console backend audit

Does the store show real records from the AIGAMERIA backend, on the right
platform, with no invented data? This file answers that with the actual
response, not with a claim.

**Commit audited:** `e146a8c`. **Endpoint:** `https://aigameria.com/api/v1/games`.
**Recorded answer:** `tests/console/fixtures/games-api.json` (38 KB, captured
from the live endpoint on 2026-12-16 and committed so the contract can be
tested offline).

## What the API actually returns

`GET /api/v1/games` → `200`, `content-type: application/json`.

```
{ "success": true,
  "data": { "count": 200, "games": [ … 200 records … ] } }
```

Each record holds **exactly eight fields**:

| Field | Example | Used by the store? |
|---|---|---|
| `game_id` | `"7-days-to-die"` | yes — the tile's `data-game`, the detail route |
| `name` | `"7 Days to Die"` | yes — the title |
| `realm` | `"story"` | yes — the category tab |
| `genre` | `"survival"` | yes — the genre line |
| `platforms` | `["pc","ps5","xbox"]` | yes — the platform filter |
| `rating_label` | `"Skill Ceiling"` | yes — the detail card |
| `rating_value` | `9` | yes — the detail card |
| `accent_color` | `"#00F2FE"` | yes — the generated cover's palette |

### Platform distribution, measured

| Platform | Records |
|---|---|
| `pc` | 194 |
| `ps5` | 191 |
| `xbox` | 187 |
| `android` | 12 |
| `ios` | 12 |
| `switch` | 6 |
| `ps4` | 3 |

This is the fact that decides what each console's store can show. A console
whose platform is absent from this table has an empty store **by data, not by
bug** — and the store must say so.

## The finding that matters most

**The API returns no description, no publisher, no developer, no release
date, no price, no availability, no languages and no screenshots.** Measured
across all 200 records: 0 have a description, 0 have a price, 0 have
screenshots.

The adapter (`game-library/store-adapter.js`) maps only the fields that exist
and leaves the rest `undefined`, and the detail pages hide what is empty. So
the detail page shows title, genre, platform and rating — and correctly shows
nothing else. **This is the honest behaviour the brief asked for**, and it is
also the reason a detail page looks sparse: the data is sparse.

If richer detail pages are wanted, the fix is on the backend — add the fields
to the API — not in the store.

## Is the Xbox store's content real?

Yes, and this is checkable. The store filters the recorded answer by platform:

```js
const tokens = platformsOf(entry);          // xbox → ['xbox']
const picked = result.games.filter((game) =>
  Array.isArray(game.platforms) &&
  game.platforms.some((name) => tokens.includes(String(name).toLowerCase()))
);
```

- 187 of the 200 records carry `xbox`, so the Xbox store has 187 real games.
- The first twelve ids the store renders are `7-days-to-die`,
  `age-of-empires-4`, `alan-wake-2`, `among-us`, `apex`,
  `arena-breakout-infinite`, `ark`, `ark-survival-evolved`, `armored-core-6`,
  `assassins-creed`, `assetto-corsa`, `avowed` — all present in the recorded
  answer with `xbox` among their platforms.
- A PS5-only record cannot appear in the Xbox store, because the filter is a
  whitelist on the record's own `platforms` array.

`tests/console/tests/backend.spec.js` asserts exactly this: every id the store
renders must exist in the recorded answer for that platform, and no PS5-only
id may appear in the Xbox store.

## The 12 local Xbox games are fixtures, not production data

`apps/web/game-library/games.json` holds 12 Xbox-family titles
(`crimson-sector`, `rally-dust`, `dungeon-of-ash`, `zero-hour-squad`,
`titan-rise`, `forge-colony`, `night-circuit`, `echo-protocol`,
`vesper-hollow`, `apex-drift`, `hollow-signal`, `kingdom-of-glass`).

They are **not** shown in production. `loadStore()` returns the server's games
unless `fixturesEnabled()` is true, and that is true only when the address
carries `?fixtures=1` or `localStorage['aigameria.console.fixtures'] === 'on'`.
A test asserts none of those 12 ids can appear in a production store.

**Important consequence, and a correction to an earlier report:** the "12 Xbox
games" are development fixtures. The Xbox store in production shows **187**
server games. Any earlier statement implying the 12 were live was wrong.

## Cover images

There are no cover image URLs in the API. `cover-art.js` generates a 3:4 SVG
data URI per game from `accent_color` plus a motif chosen from the genre. So:

- No broken image is possible from a missing URL — the art is generated.
- The art is **original**, not a reproduction of retail cover art, which is
  what keeps this project clear of the asset-licensing problem documented in
  `docs/console-research/license-audit.md`.
- The trade-off is that no game shows its real box art. That is a product
  decision, not a defect, and it should be stated to visitors.

## Detail routes

There is no server-side route per game. The detail page is a client-side view
inside the store, opened from a tile and closed with Back, which returns to
the same tile. There is no URL to link to a specific game, so a game cannot be
shared or deep-linked. **Known limitation.**

## Availability, price and purchase

The API exposes none of these, and the store invents none. There is no
purchase flow, no download link and no "owned" state. The Play button launches
the mock player, which is what this project is. **No false commerce.**

## Error and empty states

| Situation | Behaviour | Verified |
|---|---|---|
| Platform has no games (e.g. 3DO, NES, SEGA) | the store shows an honest empty message | by test, `backend.spec.js` |
| The API fails or times out (7 s) | the store shows "The AIGAMERIA server could not be read (…)" and the console keeps working | by code path; the timeout branch was exercised in an earlier manual pass |
| The API returns a body with no `data.games` | treated as an error, not as an empty catalogue | by code path |
| A record has no `game_id` | dropped by `fromServer`, never rendered | by code path |

## What is not verified

1. **No live run against the deployed API in CI.** The suite replays the
   recorded answer, so it proves the *contract* and the *filtering*, not that
   the endpoint is up right now. A separate live check would need network
   access from the runner and would be flaky by nature.
2. **No load or pagination test.** The endpoint returns all 200 records in one
   answer; there is no pagination to test, and no test of what happens at 2,000.
3. **No authentication test.** The endpoint is public; there is no auth path to
   exercise.
4. **The recorded fixture will drift** from the live API. It is a snapshot, and
   a diff in it is how a backend change becomes visible.

## Verdict

The store's data path is **real and honest**: real records, correct platform
filtering, no invented fields, no fixture leakage, no false commerce, and a
clear empty state. Its weakness is not integrity but **richness** — the API
gives eight fields, so the detail pages are thin, and that is a backend gap
rather than a frontend one.

## Proposed metadata extension (design only — no server change made)

This is a design for the backend, not a change to it. Nothing was added to
the API, and no field was invented on the client; the adapter already reads
these names and hides any that are absent.

**Contract today** — `GET /api/v1/games` returns
`{ data: { games: [ { game_id, name, realm, genre, platforms, rating_label,
rating_value, accent_color } ] } }`, 200 records, 8 fields.

**Rule for the extension:** every new field is optional. A record without it
is valid and renders exactly as today; a missing field, `null` and `""` all
mean "not known" and are hidden — never shown as "N/A", "Free" or "0". A
client that never hears of the new fields keeps working.

| Field on a game record | Type | Shown as | Already read by the adapter |
|---|---|---|---|
| `developer` | string | Developer row on the store's detail page | yes (`fromServer`) |
| `publisher` | string | Publisher row | yes |
| `release_date` | `YYYY-MM-DD` string | Release date and the 4-digit year | yes |
| `description` | string, plain text | The detail page body | yes |
| `languages` | array of strings | Languages row | yes |
| `screenshots` | array of https image URLs | Screenshot strip in the detail page | yes |
| `price` | string, display form (`"£49.99"`) | Price row | yes |
| `availability` | string (`"available"`, `"delisted"`) | Availability row; `delisted` hides Play | yes |
| `cover_url` | https image URL, 3:4 | Replaces the generated cover art | **no — needs one line** |

**What the backend has to do:** add the columns, return them in the same
`data.games[]` objects, and keep the eight existing fields unchanged in
name and type. Nothing in the response shape moves. A client on the old
build reads the eight it knows and ignores the rest.

**What the client does when the fields arrive:** nothing beyond one change
— `fromServer` would read `cover_url` so real box art can replace the
generated art where it is licensed for the project to show it. The other
seven names are already mapped; today they are simply empty because the
server gives nothing.

**Rights before data:** `screenshots` and `cover_url` carry third-party
imagery. They should only be filled with images the project is allowed to
serve, per `docs/console-research/license-audit.md`; an unlicensed image is
left out, not substituted.

**How it would be verified:** the recorded fixture
(`tests/console/fixtures/games-api.json`) is a snapshot of the current
answer; when the API starts returning new fields, re-record the fixture,
let the backend suite see the new shape, and the existing assertions
(only server ids, no fixture leakage, honest empty) keep holding because
they check ids and presence, not field counts.
