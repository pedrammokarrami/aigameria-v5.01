# AIGAMERIA — Reproducible Bugs

Reproduction steps for every confirmed defect, with the evidence captured in this audit.
Screenshots are in this chat's scratchpad; the DOM values are as read in the live page.

Severity: **P0** critical product/security failure · **P1** major feature or journey
broken · **P2** significant UX or functional defect · **P3** minor visual or usability.

---

## BUG-01 — P1 — Global search: the console and Game Sub results are invisible and clipped

**Expected** — after typing a query, every group of suggestions shows its cards and the
sheet scrolls to the last one.

**Actual** — the Petros AI card paints; the "Console — platforms and generations · 5
items" and "Game Sub — translate and subtitle · 1 item" groups show only their headings,
with an empty block underneath. The sheet cannot be scrolled.

**Steps**

1. Open `https://aigameria.com/` at 394×669 (phone) or 1280×800.
2. Type `station` in the header search field.
3. Press Enter.
4. Look at the sheet under the search field.

**Evidence**

- Text of the sheet: `Petros AI — guidance and tips · 1 item` → one card; `Console —
  platforms and generations · 5 items` → nothing; `Game Sub — translate and subtitle ·
  1 item` → nothing.
- Measurement: `.agc-type-console .agc-card` → `opacity: 0`, `display: block`, no
  animation; `.agc-type-gamesub .agc-card` → `opacity: 0`, no animation. The Petros AI
  card → `opacity: 1`, `agcIntroEnter` finished at 450 ms.
- The served `/css/agc.css?v=7` contains `.agc-type-intro/.agc-type-tutorial/
  .agc-type-social/.agc-type-arena .agc-card { animation: … forwards }` and **no rule
  for `-console` or `-gamesub`**. Base `.agc-card { opacity: 0 }`. The repo's
  `site/hub/agc.css` lines 245–263 have both rules — the deployed file is stale.
- `#agc-sheet`: `position: fixed; overflow: hidden; top: 78; bottom: 520; height: 442;
  clientHeight 440; scrollHeight 440`, while the sections run `144–325`, `353–537`,
  `565–726`.
- `agc.css` has **no** `prefers-reduced-motion` rule, so with Reduce Motion on no card
  would paint at all.

**Screenshot**: `hub-global-search-results-for-station.jpg`

**Fix** — deploy the current `agc.css`; make the sheet scroll; add a reduced-motion rule
that shows the cards.

**Test** — `tests/site/qa-regression.live.spec.js` → "every suggestion card in the
header search is actually visible".

---

## BUG-02 — P2 — The hub boots behind an opaque splash for 2.2 s and never leaves without JS

**Expected** — the page content is visible as soon as it renders.

**Actual** — a full-screen opaque layer with "AIGAMERIA / ONE WORLD OF WORKING ROOMS"
covers the ready page for a fixed 2.2 s. If `app.js` does not run, it covers it forever.

**Steps**

1. Open `https://aigameria.com/` at 430×932 (or 1280×800).
2. Take a screenshot as soon as the page has loaded.

**Evidence**

- Screenshot shows the splash only, while the page's text is already in the DOM
  ("Your world.", 9 rooms, 200 games).
- `site/hub/hub.css` `.boot { position: fixed; inset: 0; z-index: 200; display: flex;
  background: var(--void); transition: opacity .35s ease, visibility .35s ease }` and
  `.boot.is-done { opacity: 0; visibility: hidden; pointer-events: none }`.
- `site/hub/app.js`: `setTimeout(doneBoot, 2200)` and
  `window.addEventListener('load', () => setTimeout(doneBoot, 350))` — the only two ways
  `is-done` is ever added.
- `site/hub/index.html` adds `no-reveal` after 2500 ms if `reveal-active` is missing,
  but **no CSS rule anywhere matches `.no-reveal`** (one match in the whole project, the
  inline script itself): the fallback does nothing.

**Screenshots**: `home-page-top-at-phone-viewport.jpg`,
`home-as-rendered-after-load-phone.jpg`, `hub-home-at-desktop-1280x800.jpg`

**Fix** — dismiss on first paint or after ≤ 400 ms; add `.no-reveal .boot { display:
none }` (or a `<noscript>` style) so the page survives a blocked script.

**Test** — `qa-regression.live.spec.js` → "the homepage boot line is gone once the page
has loaded".

---

## BUG-03 — P2 — The game archive holds duplicate titles

**Expected** — each game appears once.

**Actual** — 200 entries contain 5 titles repeated (6 extra rows).

**Steps**

1. Open `https://aigameria.com/api/v1/games` (or any store: `/ai/console.html` →
   Xbox 360 → Open the store).
2. Search the page for "Crusader Kings III", "Dota 2", "Hearts of Iron IV", "Kingdom
   Come: Deliverance II", "Total War".

**Evidence** (live response)

| Title | Ids |
|---|---|
| Crusader Kings III | `crusader-kings-3`, `crusader-kings-iii` |
| Dota 2 | `dota-2`, `dota2` |
| Hearts of Iron IV | `hearts-of-iron-4`, `hearts-of-iron-iv` |
| Kingdom Come: Deliverance II | `kingdom-come-2`, `kingdom-come-deliverance-2`, `kingdom-come-deliverance-ii` |
| Total War: WARHAMMER III | `total-war-warhammer-3`, `total-war-warhammer-iii` |
| Call of Duty (HQ) | `cod` — the title carries an import label |

**Screenshot**: `xbox-360-store-opened-from-the-blades-dashboard.jpg` (the store lists
"Hearts of Iron IV" twice in the visible area; the full list shows all five).

**Fix** — merge on the normalised title in the seed; one canonical id per game.

**Test** — `qa-regression.live.spec.js` → "the game archive holds no duplicate game
titles".

---

## BUG-04 — P2 — Every game claims all three platforms, so every store shows every game

**Expected** — a console's store shows the games made for that console, or an honest
empty state naming it.

**Actual** — every console store lists the full 200-game catalog.

**Steps**

1. Open `https://aigameria.com/ai/console.html`.
2. Choose **Xbox → Xbox 360**, wait for the boot, then **Open the store**.
3. Read the list: *7 Days to Die*, *Age of Empires IV*, *Alan Wake 2*, *Among Us*,
   *Apex Legends*, *Bloodborne*, *The Last of Us Part II*, …

**Evidence**

- Live API: 194 of 200 entries carry `"platforms":["pc","ps5","xbox"]`.
- `game-library/store-adapter.js` → `platformsOf(entry)` filters on those values, so
  `xbox360 → ['xbox']` matches every one of them.
- The game's own detail page prints `PLATFORM — Xbox 360` for a game whose record says
  pc/ps5/xbox.

**Screenshots**: `xbox-360-store-opened-from-the-blades-dashboard.jpg`,
`xbox-360-store-game-detail-page.jpg`

**Fix** — the platform list has to come from the data; the filter already works.

---

## BUG-05 — P3 — "XBOX SERIES X|S" is cut to "XB… SERIES X|S"

**Steps**

1. Open `https://aigameria.com/ai/console.html` at 1280×800.
2. ArrowRight to **Xbox**, press Enter.
3. Read the fourth product mark.

**Evidence** — screenshot shows `XB… SERIES X|S`. Source: `console-themes/logos.css`
`.logo-word { overflow: hidden; text-overflow: ellipsis }` and
`wall-products.css` `.wall-products .product-mark { max-width: 130px }`; the mark is a
word plus a `.logo-badge`.

**Screenshot**: `xbox-product-line-after-choosing-the-maker.jpg`

**Fix** — let the word wrap, or put the badge on its own line.

**Test** — `qa-regression.live.spec.js` → "no console product mark is cut with an
ellipsis".

---

## BUG-06 — P2 — The notifications bell opens the lounge list, and there is no notification system

**Steps**

1. Open `https://aigameria.com/` at 1280×800.
2. Click the bell (top right).
3. Read: "Lounges · 15 open" — a lounge list. No notification is shown.
4. In the Social app, tap **Alerts** in the bottom tab bar.
5. Read: "Nobody follows you yet: speak in a lounge and they will." The bottom tab bar
   highlights **Home**, not Alerts.

**Evidence**

- `site/hub/index.html` line 62: `<a class="hdr-icon" href="/social/" aria-label="Notifications">`.
- `site/social/app.js` ~line 649: the Alerts view reads `out.data.followers`, titles
  the screen "Alerts" and shows the followers empty sentence.
- No `Notification`, `pushManager` or `new Notification` in `Aigameria-v5.01/site/**`;
  only `site/hub/app.js` registers a service worker (`/sw.js`).

**Screenshots**: `social-alerts-tab.jpg`

**Fix** — link the bell to the alerts view, then build the alert record (see
`AIGAMERIA-NOTIFICATION-AUDIT.md` §6).

**Test** — `qa-regression.live.spec.js` → "the header bell opens the alerts view, not
the lounge list".

---

## BUG-07 — P3 — The arena's Modules header says "Type to filter" with nothing to type into

**Steps**

1. Open `https://aigameria.com/arena/` at 430×932.
2. Scroll to **Modules → Command modules**.
3. Read "TYPE TO FILTER".

**Evidence** — the section contains four module buttons and **no `input`, `select` or
editable element**; the page has only two inputs in total: the `sr-only` upload and the
main search `#aigameria-search`.

**Screenshot**: `arena-page-at-phone-viewport.jpg` (taken at the top; the section was
measured after scrolling to the bottom).

**Fix** — add the filter input, or drop the label.

**Test** — `qa-regression.live.spec.js` → "the arena modules section has the filter its
label promises".

---

## BUG-08 — P3 — The player's pause is a button labelled "B"

**Steps**

1. Open `https://aigameria.com/ai/console.html` → Atari 5200 → "Grand Prix 52" → Play.
2. Look at the bottom-right of the player.

**Evidence** — two round buttons, whose visible text is **"B"** and **"A"**, while their
accessible names are **"Pause"** and **"Action"**. Measured: `lab: "Pause", text: "B",
l 1146 t 658, 46×46`; `lab: "Action", text: "A", l 1204 t 652, 58×58`. The touch pad
also shows on a 1280×800 desktop viewport.

**Screenshot**: `mock-player-with-the-screen-on-atari-5200-grand-prix-52.jpg`

**Fix** — use a pause glyph and one word a touch user understands in place of the
gamepad letters, or hide the touch pad where there is no touch.

---

## BUG-09 — P3 — The coach room's select overlaps its genre chips on a phone

**Steps**

1. Open `https://aigameria.com/coach/` at 430×932.
2. Look at the top bar: the lesson `select` and the chip row below it.

**Evidence** — the `select` spans x 183–418, y 47–75; the chip group starts at y 71
and "Sport" sits at x 199–262 — a 4 px overlap, visible as the select border cutting
the chip row. The document title is "AI Petros — Voice & 3D Hologram Assistant".

**Screenshot**: `coach-page-at-phone-viewport.jpg`

**Fix** — stack the select above the chips with a gap, or shave the select's height;
give the coaching room its own title.

---

## BUG-10 — P3 — The console wall's search panel is invisible until a 0.22 s animation runs

**Steps**

1. Open `https://aigameria.com/ai/console.html`.
2. Press `S` (or the Search button).

**Evidence** — `.wall-search-panel { animation: ws-pop 0.22s cubic-bezier(0.2,0.8,0.2,1)
both }` with `ws-pop { from { opacity: 0; transform: translateY(10px) scale(0.985) } }`.
Whenever the animation does not paint (the browser reported the page painted without a
screen), the panel is fully live in the DOM — the field is focused and 247 rows are
rendered — and nothing is visible: the screenshot shows only the wall behind it. With
the screen on it renders as designed.

**Screenshots**: `console-wall-search-overlay-opened-with-s.jpg` (background paint) and
`console-wall-search-overlay-with-the-screen-on.jpg` (screen on).

**Fix** — start the panel at `opacity: 1` and animate only the transform.

---

## BUG-11 — P3 — Two catalogs, two clocks and a direct `/account/` that is the homepage

**Steps**

1. Open `https://aigameria.com/ai/console.html` → search `S` → read
   "246 GAMES ON 53 CONSOLES".
2. Open `https://aigameria.com/` → read "THE ARCHIVE — 200 games".
3. Open a console, mark a game ★; open the same console's store: the starred game is
   not in it.
4. Post a message in `/social/` at local time 12:16 → read "08:46 AM".
5. Open `https://aigameria.com/account/` → read "Your world." (the hub).

**Evidence** — the wall search lists 246 games from `game-library/games.json` (fixture
ids such as `astral-drift`); the stores and the hub read the server's 200.
`aigameria.console.favourites` = `[{"platform":"ps5","gameId":"astral-drift"}]`.
The posted message read "08:46 AM" while the hub read "12:16" and the wall's world clock
read LON 08:48 = UTC. `/account/` returns the hub's document (title "AIGAMERIA — One
World of Working Rooms"); the profile is only ever the `[data-ag-profile]` sheet.

**Screenshots**: `social-lounges-at-desktop-1280x800.jpg`,
`opened-the-tester-squad-lounge-at-desktop.jpg`,
`account-page-at-phone.jpg`, `console-wall-search-overlay-with-the-screen-on.jpg`

**Fix** — use the server's catalog when it answers and one id space for favourites;
format lounge times in the visitor's own time zone; route `/account/` to the account
sheet or remove the address.

---

## Could not be reproduced here (limits of this audit)

| What | Why |
|---|---|
| Push delivery, permission states, PWA install | no push and no permission API exist; nothing to observe |
| Audio cues, console sounds, ambience, player mute | no audio device or channel to check from here |
| WebGL: the Petros AI core, any per-console 3D scene | the in-app browser has no WebGL output report; the page itself said its core is WebGL and it was not captured |
| Mobile Safari / Firefox / Chromium rendering | only the in-app WebKit-based browser was available on this device |
| 3DS/Game Boy touch targets, safe areas, orientation change | not performed; no orientation change was driven |
| Screen-reader pass and axe contrast scan | no screen reader and no shell to run a scan here; only structural checks (names, keyboard paths, titles) were made |
| Rate limiting / load | deliberately no load was generated |
