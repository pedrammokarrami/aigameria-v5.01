# AIGAMERIA — Test Results

Everything in this file is a result from a real browser against the live site, or is
plainly marked as not run. No result is claimed for a test that did not run.

## 1. Environment

| Item | Value |
|---|---|
| Target | `https://aigameria.com` (production) |
| Browser | the FreeMilk in-app browser (WebKit-based) |
| Viewports | phone 430×932 and 394×669; desktop 1280×800, 1280×735 for the player canvas |
| Page state | the page was walked first in background ("static mode": no `requestAnimationFrame`/WebGL, slow timers) and every visual finding was re-checked with the app on screen (`full mode`) |
| Date | Sat 19 Dec, device clock 12:2x (UTC+3:30); the console wall's world clock agreed at UTC 08:48 |
| Account | the dedicated test account `tester.one.2026` (`usr_319e2e40c3d2`) |
| Data written | one test message in the "TESTER SQUAD" lounge (`QA probe: lounge persistence check`) |
| No production data was deleted, no payment was made, no load was generated |

## 2. Test run, step by step

| # | Step | Expected | Observed | Result |
|---|---|---|---|---|
| 1 | Open `/` at 430×932 | hub renders | splash, then 9 rooms, 200 games, local time, no overflow | pass (with QA-02) |
| 2 | Open `/` at 1280×800 | hub re-packs | 4-across rooms, 1387 pt page, no sideways scroll | pass |
| 3 | Read `#worldDoors`, `#worldServer`, `#worldClock` | 09 / `N games` / `HH:MM` | `09` / `200 games` / `11:55` | pass |
| 4 | Measure horizontal overflow on `/` | ≤ 1 px | 0 | pass |
| 5 | Open `/`'s `a.hdr-icon` (Notifications) | an alerts view | `/social/` → Lounges, 15 open | **fail — QA-07** |
| 6 | Type `station`, submit the header search | results for every room | sheet opens; Petros AI card visible; Console (5 items) and Game Sub (1) headings over empty space | **fail — QA-01** |
| 7 | Measure the suggestion cards | all visible | `.agc-type-console .agc-card` opacity 0, no animation; `.agc-type-gamesub .agc-card` opacity 0, no animation | **fail — QA-01** |
| 8 | Measure the sheet's clipping | scrollable | `overflow: hidden`, scrollHeight 440 = clientHeight 440; content to y=726 | **fail — QA-01** |
| 9 | Check the deployed stylesheet | console/gamesub rules present | `/css/agc.css?v=7` has no `.agc-type-console .agc-card` / `.agc-type-gamesub .agc-card` rule (the repo does) | **fail — QA-01** |
| 10 | Open `/ai/` at 430×932 | page + composer | composer, attach, speak, send (disabled); no failed request | pass (3D body is WebGL, not paintable here) |
| 11 | Open `/ai/console.html` at 1280×800 | the wall | 9 makers as marks, Sony focused, world clock (NYC/LON/TYO agree), no overflow | pass |
| 12 | ArrowRight on the wall | selection moves | Sony → Xbox | pass |
| 13 | Enter on Xbox | its product line | Xbox, Xbox 360, Xbox One, Xbox Series X\|S | pass |
| 14 | Read the product marks | every mark whole | "XB… SERIES X\|S" | **fail — QA-05** |
| 15 | Click "Xbox 360" | boot, then home | boot wordmark + "PRESS ANY KEY TO SKIP"; Blades home with 3 tabs, LIVE tile, 8 games | pass |
| 16 | Open the store from Blades | the platform's store | "Xbox Store" loads **200** games; featured row repeats the first grid tiles | **fail — QA-03** |
| 17 | Check the store's data (§§4) | one game per title, its platform | "Crusader Kings III" ×2, "Hearts of Iron IV" ×2, "Kingdom Come: Deliverance II" ×3, "Total War: WARHAMMER III" ×2; every game lists pc/ps5/xbox | **fail — QA-03, QA-04** |
| 18 | Open a game's detail | only the fields the data holds | "7 Days to Die": genre Survival, platform Xbox 360, rating Skill Ceiling 9; Play / Favourite / Back | pass |
| 19 | Play from the store detail | the mock player | player opened; canvas black while backgrounded, **painted when on screen** | pass |
| 20 | Open the wall search (`S`) | search panel | 247 result rows, search field focused | pass (QA-11 for the background paint) |
| 21 | Type `grand` in the wall search | filter live | `1 GAME ON 1 CONSOLE` → "Grand Prix 52 · 1983 · 5200" | pass |
| 22 | Enter on the result | its console, game focused | Atari 5200 boot, then home with "Grand Prix 52" outlined | pass |
| 23 | Enter on the focused game | its detail | "Grand Prix 52" detail: RACING, ORBIT WORKS · 1983, description, publisher, players, size, platform, 5 actions | pass |
| 24 | Play from the detail | the mock player | canvas painted (score, timer, D-pad, A/B, bottom bar) | pass |
| 25 | Read the player's controls | every control named | "Pause" renders the letter **B**; "Action" renders **A**; the touch pad shows on a desktop | **fail — QA-09** |
| 26 | Open `/social/` at 1280 | the community | 15 lounges, text-first cards | pass |
| 27 | Open "TESTER SQUAD" and post a message | saved and shown | posted, shown as TESTER ONE, 08:46 AM | pass |
| 28 | Reload `/social/` | the message persists | "TESTER SQUAD … QA probe: lounge persistence check · 1 message · 08:46 AM" | pass |
| 29 | Open Alerts | notifications | "Nobody follows you yet: speak in a lounge and they will."; the tab bar highlights Home | **fail — QA-07** |
| 30 | Open `/arena/` at 430 | the arena | 5 worlds, honest empty match feed and tournaments | pass |
| 31 | Scroll the arena to Modules | reachable | reachable (max scroll 297); the "Type to filter" hint has no input | **fail — QA-08** |
| 32 | Open `/coach/` at 430 | the room | genre chips + select; the select overlaps the chips (x 183–418, y 47–75 against chips from y 71) | **fail — QA-10** |
| 33 | Open `/coach/?game=minecraft` at 1280 | the game's room | "در حال خواندن درس‌ها از مربی…", then the Persian lesson after ~15 s (`/aigameria-ask/api/v1/ask` took 6.9 s) | pass (slow) |
| 34 | Open `/account/` | the account page | serves the hub homepage | **fail — QA-12** |
| 35 | Check every request walked | no failed request | 236 resources on the wall + 12 on the coach, 0 with status ≥ 400 | pass |
| 36 | Check page errors and console errors | none | none reported by the browser on any page walked | pass |

**36 steps run. 20 passed, 10 failed on a confirmed defect, 6 passed with a note.**

## 3. Declared dependency tests

| Module | Present | Works |
|---|---|---|
| `store-adapter.js` reads `/api/v1/games` | yes | yes — 200 entries, mapped into store games by `fromServer` |
| `?fixtures=1` / `aigameria.console.fixtures` leaves the server out | yes | not applied in this run (the store showed server data) |
| The server's `platforms` filter narrows a store | yes | no — every game claims pc/ps5/xbox (QA-04) |
| The coach's `/aigameria-ask/api/v1/ask` answers | yes | yes, 6.9 s |
| The social lounge POST persists | yes | yes, survived a reload |
| The arena's match API answers | — | no — the page's own sentence: "Arena feed is empty / appear here as soon as the API responds". Honest, not a claim of data |
| The hub's archive count comes from the server | yes | yes, "200 games" matches `count: 200` (but 246 in the wall's local catalog, QA-06) |

## 4. API results (live)

`GET https://aigameria.com/api/v1/games` → **HTTP 200**, `application/json`,
`{"success":true,"data":{"games":[… 200 …],"count":200}}`, 39 kB.

- 12 follow-up `GET /api/v1/games/<id>?lang=en` calls observed on the coach page (from
  the room's own list), all HTTP 200.
- The same `GET /api/v1/games` is polled from `store-adapter.js` with a 5-minute cache
  and a 7 s abort; no rate limit was hit with 12 calls.
- Every game carried `game_id`, `name`, `realm`, `genre`, `platforms`, `rating_label`,
  `rating_value`, `accent_color`. **No price, release date, publisher, developer,
  description, screenshots or languages** — which is why the store's detail page shows
  only the fields it does (correctly hidden, not invented).
- **Duplicates**: 5 titles repeated (6 extra entries) and one "Call of Duty (HQ)".

## 5. Automated tests

**Run in CI** (on `feat/one-living-world-homepage`, commit `b251316`): 2 passed.

| Job | Result | Time |
|---|---|---|
| `the homepage in a real browser` (runs `tests/site/homepage.live.spec.js`) | passed | 3m54s |
| `the coach's tests` | passed | 1m8s |

The existing suite does **not** cover: the suggestion-sheet card visibility (it checks
`.agc-section` count only, not that the cards paint — which is how QA-01 shipped green),
the bell's destination, the boot splash's end, the game archive's duplicates, or any
console-wall journey at all.

**Written in this audit, not executed**: `Aigameria-v5.01/tests/site/qa-regression.live.spec.js`
— six tests, one per confirmed defect (`QA-01` to `QA-05`, `QA-06`):

- every suggestion card in the header search is actually visible
- the homepage boot line is gone once the page has loaded
- the game archive holds no duplicate game titles
- the header bell opens the alerts view, not the lounge list
- no console product mark is cut with an ellipsis
- the arena modules section has the filter its label promises

They were written from the same helpers (`watch`, `openPage`, `assertClean`, `getJson`)
as the existing suite, so they run in the same job. They have **not** been run here:
this device has no shell. Expect the first four to fail on today's site.

**No Playwright video, trace or screenshot artefacts** were produced by this audit — the
browser here cannot record them. The screenshots that were taken are listed in
`AIGAMERIA-REPRODUCIBLE-BUGS.md`.
