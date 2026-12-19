# AIGAMERIA — Full QA & Real User Acceptance Report

Audit date: Sat 19 Dec (device local clock 12:2x, UTC+3:30).
Target: **https://aigameria.com** (the live production site — nothing was mocked).
Method: a real browser (WebKit-based in-app browser) at phone 394×669 / 430×932 and
desktop 1280×800, plus `web_fetch` against the live API, plus inspection of the
repositories under this project.

## 1. What was tested, and what could not be

| Kind | Where | Evidence |
|---|---|---|
| Live production pages | `/`, `/ai/`, `/ai/console.html`, `/social/`, `/arena/`, `/coach/`, `/coach/?game=minecraft`, `/account/` | open, read, screenshot, DOM measurement |
| Live production API | `GET /api/v1/games`, `GET /api/v1/games/<id>` (12 calls observed) | response bodies, HTTP 200 |
| Live user journeys | wall → maker → product → console boot → home → store → game detail → player; hub → search → suggestion; hub → notifications; social lounge post + reload | see §4 |
| Source inspection | `Aigameria-v5.01/site/**`, `apps/web/**` | used only to find the **cause** of an observed symptom, never as evidence that something works |
| Not run here | Playwright / `npm test` — this device has **no shell**. The two live suites that do run are the CI jobs below; the new `tests/site/qa-regression.live.spec.js` was written but has **not been executed** | `github_checks status` |

CI at commit `b251316` on `feat/one-living-world-homepage`: **2 checks passed**
(`the homepage in a real browser`, 3m54s; `the coach's tests`, 1m8s). The working
tree carries uncommitted console work (`console-os/playstation/ps5/ps5.js|css`,
`console-themes/entry.css`, plus untracked `console-selector.html`, `ps2.html`,
`ps2ui/`, `docs/console-intelligence/`, `index.html`) that CI has **not** built.

Blue-sky limits of this audit, stated up front:

- The in-app browser reports the page in **static mode** whenever FreeMilk is in the
  background: `requestAnimationFrame`/WebGL are not painted and timers run slowly.
  Everything recorded as "invisible with the screen off" was re-checked with the page
  on screen (`foreground`) before it was called a defect; the two that survived are
  marked as such.
- No notification, push, PWA install or service-worker delivery can be observed from
  here (§Phase 5 report), and none is claimed to work.
- Payment / real account sign-up flows were not exercised; one dedicated test
  account (`tester.one.2026`, `usr_319e2e40c3d2`) was used.

## 2. Feature inventory (discovered, then tested)

| # | Feature | Where | State | Result |
|---|---|---|---|---|
| 1 | Home hub — nine rooms, fact strip, usage ordering | `/` | implemented | **works** (9 rooms, 200 games, phone + desktop, no overflow) |
| 2 | Home archive rail (12 of 200 games, genre chips) | `/` | implemented | works — but see QA-03 |
| 3 | Global search (games, Petros AI, consoles, Game Sub) | `/` header | implemented | **broken — QA-01** |
| 4 | Notifications bell | `/` header | implemented | **misdirected — QA-07** |
| 5 | Profile / account door | `/` → sheet | implemented | not opened in this audit (`data-ag-profile`); `/account/` serves the hub — QA-12 |
| 6 | Game Sub panel | `/` | implemented | panel opens; content not inspected |
| 7 | Petros AI core | `/ai/` | implemented | page + composer load; the 3D body is WebGL (not paintable in the background). No failed request, no console error |
| 8 | Universal Console Wall — 9 makers as marks, keyboard/touch | `/ai/console.html` | implemented | **works** (ArrowRight moved the selection Sony → Xbox) |
| 9 | Console product line, generation/model popup | `/ai/console.html` | implemented | works — **UI defect QA-05** |
| 10 | Console boot sequence (per console) | `/ai/console.html` | implemented | works (Xbox 360, Atari 5200 boot observed: wordmark + "PRESS ANY KEY TO SKIP") |
| 11 | Console home — 53 consoles / 246 local games | `/ai/console.html` | implemented | works (Xbox 360 Blades, Atari 5200 homes) |
| 12 | Platform stores (PS / Xbox / eShop / Steam / SEGA) | in-console | implemented | loads real server data; **content defect QA-03/QA-04** |
| 13 | Game detail page (Play / Gallery / Stats / Favourite / Back) | in-console | implemented | works — Atari 5200 "Grand Prix 52" card renders all fields the data has |
| 14 | Mock player (canvas, touch pad, save/load, photo mode, fullscreen) | in-console | implemented | **works** — canvas game painted with the screen on; **labelling defect QA-09** |
| 15 | Wall search over all 53 consoles | `/ai/console.html` | implemented | **works** live (`grand` → 1 game on 1 console, Enter → Atari 5200 boot with the game focused) |
| 16 | Wall clock / world clock | `/ai/console.html` | implemented | **correct** (12:18 / NYC 03:48 / LON 08:48 / TYO 17:48 all agree at UTC 08:48 = local − 3:30) |
| 17 | Wall history, favourites, attract, settings, help, remap | `/ai/console.html` | implemented | not opened in this audit (wall search, stores, boots, player were prioritised) |
| 18 | Social — lounges, messages, post + reload, alerts | `/social/` | implemented | **post persisted across reload**; alerts = followers only — QA-07 |
| 19 | Arena — 5 worlds, match center, tournaments, modules | `/arena/` | implemented | **feed and tournaments are honest empty states**; **QA-08** |
| 20 | Coach room — game rooms, live lesson | `/coach/` | implemented | **works**, `/aigameria-ask/api/v1/ask` answers in ~7 s; **layout defect QA-10** |
| 21 | Console feel, sound, ambience, photo mode | in-console | implemented | not exercised (needs a foreground tab and an audio device) |
| 22 | Game library (`/api/v1/games`) | server | implemented | 200 games, `count: 200` — **duplicates QA-03** |

## 3. Confirmed defects

Every finding below was reproduced in the live browser unless marked. Severity:
P0 critical, P1 major, P2 significant, P3 minor.

### QA-01 — P1 — Global search: the console and Game Sub results are invisible

> **Correction (Phase 2, re-measured in production with the screen on)**: the sheet is
> **not** clipped. The sheet's own `scrollHeight` was measured, not its scroller's:
> `.agc-scroll` inside it is `overflow-y: auto` and scrolls (clientHeight 564,
> scrollHeight 618). The confirmed defect is the invisible cards alone. See
> `PHASE-2-FIX-REPORT.md` §0.

- **Where**: `/` → type `station` → Enter (`#agc-sheet`).
- **Expected**: every suggestion card is visible; the sheet scrolls to the last group.
- **Actual**: the sheet paints the Petros AI card ("Ask Petros AI “station”"), then the
  heading **"Console — platforms and generations · 5 items" with no cards under it**,
  then "Game Sub — translate and subtitle · 1 item" with nothing under it.
- **Evidence** (measured in the live page): `.agc-type-console .agc-card` and
  `.agc-type-gamesub .agc-card` compute to **`opacity: 0`** with **no animation
  attached** (`getAnimations()` → `[]`); the Petros AI card is `opacity: 1` with
  `agcIntroEnter` finished. The served `/css/agc.css?v=7` contains
  `.agc-type-intro/-tutorial/-social/-arena .agc-card { animation: … forwards }`
  and **no rule for `-console` or `-gamesub`** (the repo's
  `site/hub/agc.css` lines 245–263 do have them → the deployed stylesheet is stale).
  `.agc-card { opacity: 0 }` is the base state, so a card with no animation can
  never be painted.
  The sheet is also `position: fixed; overflow: hidden; clientHeight 440,
  scrollHeight 440`, while its sections run from y=144 to y=726 — so even once
  painted, the Console rows and the whole Game Sub group are cut off and unscrollable.
- **Recommended fix**: deploy the current `agc.css`; let the sheet scroll
  (`overflow-y: auto` on the track, or size the sheet to its content); add
  `@media (prefers-reduced-motion: reduce) { .agc-card { opacity: 1 } }` — `agc.css`
  has **no** reduced-motion rule at all, so a visitor with Reduce Motion on would see
  no card, ever.
- **Regression test**: `tests/site/qa-regression.live.spec.js` → "every suggestion
  card in the header search is actually visible".

### QA-02 — P2 — The homepage boots behind an opaque splash for 2.2 s, and never leaves without JS

- **Where**: `/` (phone and desktop).
- **Actual**: every load shows a full-screen black layer
  `.boot { position: fixed; inset: 0; z-index: 200; background: var(--void) }` with
  "AIGAMERIA / ONE WORLD OF WORKING ROOMS" over the already-rendered page. It is
  dismissed only by `app.js` (`setTimeout(doneBoot, 2200)` and a `load` listener with
  350 ms). Screenshots taken after load at both 430×932 and 1280×800 still showed only
  the splash.
- **Worse**: the inline fallback in `site/hub/index.html` adds the class
  `no-reveal` after 2500 ms when `reveal-active` is missing — but **no stylesheet
  uses `.no-reveal`** (one match in the whole project: the inline script itself). With
  `app.js` failing (a syntax error, a blocked module, JS disabled for the page) the
  visitor sees a permanent black screen with no text, no error and no retry.
- **Recommended fix**: drop the fixed 2.2 s; cap the splash at ~400 ms or dismiss on
  first paint; add `no-js` support so the splash is hidden when scripts do not run,
  and give `.no-reveal .boot { display: none }`.
- **Regression test**: `qa-regression.live.spec.js` → "the homepage boot line is gone
  once the page has loaded".

### QA-03 — P2 — The archive holds 200 entries with duplicate games

- **Where**: `GET /api/v1/games` (live), and therefore every screen that reads it.
- **Evidence** (live response, `count: 200`):
  - `crusader-kings-3` and `crusader-kings-iii` — both "Crusader Kings III"
  - `dota-2` and `dota2` — both "Dota 2"
  - `hearts-of-iron-4` and `hearts-of-iron-iv` — both "Hearts of Iron IV"
  - `kingdom-come-2`, `kingdom-come-deliverance-2`, `kingdom-come-deliverance-ii` —
    three "Kingdom Come: Deliverance II"
  - `total-war-warhammer-3` and `total-war-warhammer-iii` — both "Total War: WARHAMMER III"
  - `cod` is titled **"Call of Duty (HQ)"**, a label left in from a data import.
- **Seen by users**: the Xbox 360 store lists "Crusader Kings III" ×2, "Hearts of Iron
  IV" ×2, "Kingdom Come: Deliverance II" ×3, "Total War: WARHAMMER III" ×2; the hub's
  New & popular rail shows "Dota 2" twice and "Call of Duty (HQ)".
- **Recommended fix**: merge on the normalised title in the seed, and give every game one
  canonical id.
- **Regression test**: `qa-regression.live.spec.js` → "the game archive holds no
  duplicate game titles".

### QA-04 — P2 — Every game claims all three platforms, so no console store is a platform store

- **Where**: `GET /api/v1/games` → console stores and detail pages.
- **Evidence**: 194 of the 200 entries carry `"platforms":["pc","ps5","xbox"]`. The
  Xbox 360 "Xbox Store" therefore lists all 200 games, including PlayStation-only
  titles such as *Bloodborne*, *The Last of Us Part II* and *Uncharted 4*, and a game's
  own detail page prints `PLATFORM — Xbox 360` for a game whose server record says
  pc/ps5/xbox.
- **Expected**: a console's store shows the games made for that console (or an honest
  empty state naming it), and the detail page's platform line agrees with the record.
- **Recommended fix**: give each game its real platform list at the source, and let
  `store-adapter.js` keep filtering as it already does (`platformsOf(entry)`).

### QA-05 — P3 — "XBOX SERIES X|S" is cut to "XB… SERIES X|S"

- **Where**: `/ai/console.html` → Xbox → the product row.
- **Evidence**: `.logo-word` is `overflow: hidden; text-overflow: ellipsis; max-width:
  100%`, `.wall-products .product-mark` caps at `max-width: 130px`, and the Series X|S
  mark is a word plus a `.logo-badge`. Screenshot shows "XB… SERIES X|S".
- **Fix**: let the word wrap or drop the badge to a second line; the mark is the only
  place the visitor learns which console they are about to power on.

### QA-06 — P3 — Two catalogs disagree: 246 console games vs 200 server games

- **Where**: `/ai/console.html` ("246 GAMES ON 53 CONSOLES") vs `/` ("THE ARCHIVE —
  200 games") vs the stores.
- **Evidence**: the wall search lists 246 games (`246 GAMES ON 53 CONSOLES`), all from
  the local fixture catalog (`game-library/games.json`); the stores and the hub read the
  server's 200. The same console therefore has two libraries: the Xbox 360 library shows
  *Gears of Steel*, *City of Lights*, …, while the Xbox 360 Store shows *7 Days to Die*,
  *Age of Empires IV*, …. Favourites are stored against fixture ids
  (`aigameria.console.favourites` = `[{"platform":"ps5","gameId":"astral-drift"}]`), so a
  favourite ★ never appears in the store the same click opened.
- **Fix**: use the server's catalog when it answers (or say plainly that the library is
  the local set) and keep one id space for favourites.

### QA-07 — P2 — There is no notification system to receive anything

- **Where**: the bell in the hub header, and the Alerts tab in `/social/`.
- **Evidence**:
  - Clicking `a.hdr-icon[aria-label="Notifications"]` navigates to `/social/` and lands
    on **Lounges** ("15 open"), not on Alerts; the user has to find "Alerts" in the
    bottom tab bar.
  - The Alerts view is title "Alerts" with the empty sentence **"Nobody follows you
    yet: speak in a lounge and they will."** and, when it has data, a list of followers.
    It is a follower list, not notifications: no event, no actor, no read/unread state,
    no "mark all as read", no dismiss, no history, no link into the lounge or game the
    event came from.
  - There is **no `Notification` API, no `pushManager`, no `new Notification`** anywhere
    in `Aigameria-v5.01/site/**`; only the hub registers a service worker
    (`site/hub/app.js` → `navigator.serviceWorker.register('/sw.js')`). The Social app
    and the console wall register none, so nothing can arrive when the tab is closed.
  - The bottom tab bar highlights **Home** while Alerts is the screen on show.
- **Recommended fix**: route the bell to `/social/#alerts`; build the alert list from
  real events, with unread counts and a badge on the bell; register the service worker
  in every room if push is wanted, and ask for permission on a click, not on load.
- **Regression test**: `qa-regression.live.spec.js` → "the header bell opens the alerts
  view, not the lounge list".

### QA-08 — P3 — Arena: "Type to filter" over nothing

- **Where**: `/arena/` → Modules → Command modules.
- **Evidence**: the header renders the hint **"Type to filter"**; the section holds four
  module buttons and **no `input`, `select` or editable element** (the page has only two
  inputs: the `sr-only` upload and the main search). The label promises a control that
  does not exist.

### QA-09 — P3 — The player's touch pad hides its own action names

- **Where**: the mock player, `1280×800`.
- **Evidence**: the on-screen pad renders `▲ ◀ ▶ ▼` correctly, then two round buttons
  whose only visible text is **"B"** and **"A"**, while their accessible names are
  "Pause" and "Action". A touch user sees no pause icon or word. The touch overlay also
  shows on a desktop viewport, where there is no touch surface to use it on.

### QA-10 — P3 — The coach room's select overlaps its genre chips on a phone

- **Where**: `/coach/` at 394–430 px.
- **Evidence** (measured): the `select` spans x 183–418, y 47–75; the chip group starts
  at y 71 and "Sport" sits at x 199–262 — a 4 px vertical overlap, visible as the select
  border cutting across the chip row. The document title is also the AI page's
  ("AI Petros — Voice & 3D Hologram Assistant") rather than the coaching room's.

### QA-11 — P3 — The console wall's search panel is invisible until a 0.22 s animation runs

- **Where**: `/ai/console.html` → `S` or the Search button.
- **Evidence**: `.wall-search-panel { animation: ws-pop 0.22s … both }` and `ws-pop`
  starts at `opacity: 0`. Whenever the animation does not run or does not paint (the
  browser reported the page painted without a screen), the panel is fully interactive in
  the DOM — search field focused, 247 rows rendered — but **nothing is visible**: the
  screenshot showed only the wall behind. With the screen on it renders exactly as
  designed. Make the panel's resting state visible and animate only the transform.

### QA-12 — P3 — Room counts and times disagree between rooms

- **Room count**: the hub fact strip reads "ROOMS 09" while the Console room routes
  into a wall of **53 consoles** — the nine are the hub's modules, which is defensible
  but never explained.
- **Times**: the hub and the console wall print **local time** (12:16, with NYC/LON/TYO
  offsets consistent at UTC 08:46), but a message posted in the Social app at that same
  minute is stamped **"08:46 AM"** — raw UTC — and the lounge list stamps old messages
  the same way ("Dec 13 10:27 PM"). Two clocks, 3 h 30 m apart, on two screens.
- **`/account/`**: the address serves the hub homepage (title "AIGAMERIA — One World of
  Working Rooms"), not an account page; the profile is only ever a sheet
  (`[data-ag-profile]`). A shared or bookmarked `/account/` link lands on the hub.

## 4. User journeys walked, and their outcome

| # | Journey | Viewport | Result |
|---|---|---|---|
| J1 | First-time visitor lands on `/` | phone 430×932 | page renders, 9 rooms, 200 games; **splash blocks first 2.2 s (QA-02)** |
| J2 | Same at desktop | 1280×800 | no horizontal overflow; rooms 4-across |
| J3 | Search `station` from the header | phone 394×669 | **console + Game Sub results invisible (QA-01)** |
| J4 | Bell → notifications | desktop 1280 | lands on Lounges (QA-07) |
| J5 | Social → TESTER SQUAD lounge → post → reload | desktop 1280 | **message posted and survived the reload** ✅ |
| J6 | Social → Alerts | phone 430 | follower-only empty state (QA-07) |
| J7 | Wall → ArrowRight to Xbox → Enter → Xbox 360 → boot → Blades home | desktop 1280 | **full journey works** ✅ |
| J8 | Xbox 360 → Open the store → 200 games | desktop 1280 | loads live data ✅, duplicates + platform defects (QA-03/04) |
| J9 | Store → 7 Days to Die → Play → mock player | desktop 1280 | canvas game painted with the screen on ✅ |
| J10 | Wall → `S` → `grand` → Enter | desktop 1280 | **Atari 5200 boots with "Grand Prix 52" focused** ✅ |
| J11 | Atari 5200 → Enter → detail → Play | desktop 1280 | detail card and player both work ✅ |
| J12 | `/coach/?game=minecraft` (the link the hub prints) | desktop 1280 | lesson panel resolves after ~15 s, Persian answer present ✅ (slow) |
| J13 | `/arena/` → scroll to Modules | phone 430 | reachable at max scroll; last card clears the fixed bars by 16 px |
| J14 | `/account/` direct | phone 394 | serves the hub homepage (QA-12) |

## 5. Technical findings

- **Console/network**: no uncaught page error and no failed request on any of the six
  pages walked (236 resources on the wall, 0 with status ≥ 400).
- **Auth/session**: a signed token (`payload.signature`, HMAC, 2 parts) is held in
  `localStorage` under `aigameria.token` and sent as a bearer header; the payload is
  base64 JSON (`{"uid":"usr_319e2e40c3d2","iat":"2026-12-13T22:27:00.479770"}`) — not
  encrypted, which is normal for a bearer token but means any XSS in the site reads it.
  Every `localStorage` key is written on the shared origin (`aigameria.com`), which also
  hosts the coach, arena and Game Sub apps: a script in any of them can read the session.
- **Storage growth**: 48 keys after a handful of page visits — 30+ of them per-item
  caches (`aigameria.tr.<id>.<id>`, `aigameria.room.<id>.<id>`) with random suffixes,
  plus `aigameria_state_v2` (posts), `aigameria.ps5.installed`, `console.recent.*`,
  `console.played.*`, `console.model`, `console.resume`. No pruning path was found in
  the site sources: this grows with every game and lesson opened, and a full
  `localStorage` throws on the next write.
- **`/api/v1/games`**: 39 kB, 200 entries, served with `Accept: application/json`,
  HTTP 200, no rate limiting observed on 12 sequential calls.
- **Coach**: `/aigameria-ask/api/v1/ask` answered in **6.9 s**; the panel shows
  "reading lessons from the coach…" the whole time with no spinner, no timeout and no
  cancel — on a slow connection the visitor cannot tell a wait from a hang.

## 6. Performance

- Home: 236 same-origin resources, none over 1.5 s. The two heaviest requests are
  Google Fonts (Chakra Petch + Michroma) — render-blocking CSS on the critical path for
  a page whose text is in its own system font stack.
- Largest visible lags: the 2.2 s splash (QA-02) on the hub, the 0.22 s search
  entrance (QA-11), and the ~7 s lesson read in the coach room.
- No LCP/CLS measurement is claimed here: the in-app browser reports static mode in
  the background and has no trace to read. A Lighthouse run on a desktop browser is the
  next step for the numbers this audit cannot take.

## 7. Accessibility (WCAG 2.2 AA candidates)

- **1.4.13 / 2.3.3** — the hidden suggestion cards (QA-01) exist for the screen reader
  and for the keyboard while they are invisible: assistive tech announces results nobody
  can see.
- **2.4.7 focus** — focus rings exist on the wall (`.product-mark.is-selected` shows a
  glowing border) and the Atari home (focused cover outlined in orange): good.
- **1.4.11 / reading** — the wall's dimmed neighbour marks are pure colour shifts of
  the same white text; the only cue is opacity. No contrast ratio measured here.
- **Keyboard** — the wall, the wall search, the console homes and the player were all
  driven from the keyboard; `S`, `Enter`, `Escape` and the arrow keys all worked.
- **Titles** — `/ai/` is titled "Aigameria" (the brand alone, no "Petros AI"), and the
  coach room borrows the AI page's title — both fail the page-purpose check on a tab
  strip or a share card.
- **Duplicated search fields** — the hub header and the Games room rail both carry a
  field named "Search AIGAMERIA across games, Petros AI, social, arena, consoles and
  Game Sub": a screen-reader user meets the same name twice with different behaviour.
- No automated axe scan is claimed: no shell here to run one.

## 8. Security

No exploitation was attempted. Observations only:

- Session token in `localStorage` on a shared origin (above) — the main risk.
- Input handling: the search field and the lounge composer were driven with plain text
  and with an apostrophe (`Note: "station"`) with no error and no HTML executed; deeper
  XSS probing was not performed.
- No CSRF token was observed on the lounge post; the request was accepted with the
  bearer header alone (a POST from another origin would need CORS to pass).
- No secrets were found in the served files walked. Dependency vulnerability scanning
  was not run here.

## 9. Answer to the one question

**Can a real user visiting AIGAMERIA today use the whole product?**

**Partly — the core journeys work, the connective tissue does not.** The console
wall, a console's boot, its home, its store, a game's detail and the mock player all
work end to end, a lounge message persists, and the coach answers. But:

- the global search loses two of its four result groups (QA-01),
- the bell does not reach a notification that exists (QA-07),
- the homepage starts behind a 2.2 s black splash that never lifts without JS (QA-02),
- and every store shows a catalog with duplicate titles and a platform list that is not
  real (QA-03, QA-04).

No feature crashed and no request failed; a new visitor can find their way around, but a
returning user looking for a specific game, a favourite or an alert is let down by the
search, the store data and the bell.

## 10. Fixes

No fix was applied. The mission asks for a confirmed baseline on a dedicated branch
before anything is rewritten, and this device cannot run, test or branch the site's
build. Ready to go, in order:

1. **QA-01** — redeploy `site/hub/agc.css` (the missing `-console`/`-gamesub` rules and
   the reduced-motion rule are already written in the repo) and make `#agc-sheet`
   scrollable. This is a deploy, not a rewrite.
2. **QA-02** — shorten the splash and honour `no-reveal`.
3. **QA-07** — route the bell to `/social/#alerts` and build the alert list.
4. **QA-03 / QA-04** — fix the game seed data on the server.
5. **QA-05 / QA-08 / QA-09 / QA-10 / QA-12** — the small UI fixes.

A regression spec is in place at `tests/site/qa-regression.live.spec.js` (six tests, one
per confirmed defect); it has not been executed — no shell here.
