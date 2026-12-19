# AIGAMERIA — Phase 2 Fix Report

Branch: `fix/phase-2-stabilization`
Backup at the pre-change commit: `backup/pre-stabilization-2026-12-19` (`9c91593`)
Code fix: `fc71bc1`
Tests and reports: `9352307`
Merge of the branch's own later work into the fix branch: `64b0c6a`
Pushed: `origin/fix/phase-2-stabilization` at `64b0c6a` (nothing of this was merged into
`main` and nothing was deployed).

The three files that were already modified in the working tree before this phase
(`apps/web/console-os/playstation/ps5/ps5.css`, `ps5.js`, `console-themes/entry.css`) and
the untracked console files (`console-selector.html`, `ps2.html`, `ps2selector` work,
`docs/console-intelligence/`, `ps2ui/`, `index.html`) are **untouched and uncommitted**:
they belong to the console work in progress, not to this phase.

## 0. One correction to the audit before anything else

QA-01 said the suggestion sheet was also **clipped** (measuring `#agc-sheet`'s own
`scrollHeight`). That was a mis-measurement of the sheet, not of its scroller. Read again
in production with the screen on:

```
.agc-scroll  → clientHeight 564, scrollHeight 618, overflow-y: auto   (it scrolls)
.agc-card (Petros AI)   → opacity 1
.agc-card (Console ×5)  → opacity 0   ← the real defect
.agc-card (Game Sub)    → opacity 0
```

So the sheet scrolls correctly and the **one** confirmed defect in the sheet is that
every console and Game Sub card is transparent. The regression test was corrected to
check the scroller reaches its last group instead of the sheet's own height.

## 1. QA-01 — P1 — the console and Game Sub cards (fixed)

**Cause**, found in the repository rather than guessed: `publish.yml` sent
`index.html, app.js, stage.js, agc.js, hub.css, stage.css, sw.js, coach-room.*,
account.js, social/*` to the server and **never sent `site/hub/agc.css`**. The file on
the server at `/css/agc.css` was older than the repository's: it held the `-intro`,
`-tutorial`, `-social` and `-arena` card rules and **none for `-console` or
`-gamesub`**. `.agc-card` starts at `opacity: 0` and only a type-specific animation
with `forwards` lifted it, so a card with no animation could never be painted.

**Changed**
- `.github/workflows/publish.yml` — sends `site/hub/agc.css` to `$T/css/agc.css`, and
  reads back `/css/agc.css` for `.agc-type-gamesub .agc-card` after every publish so a
  stale stylesheet stops a deploy instead of shipping.
- `site/hub/index.html` — `agc.css?v=8`, `hub.css?v=16`, `app.js?v=8`.
- `site/hub/sw.js` — `CACHE_NAME = 'aigameria-v34'` and the new asset versions in
  `ASSETS`, so an installed visitor drops the old cached stylesheet.
- `site/hub/agc.css` — a card is now visible in its resting state (`opacity: 1`); the
  entrance animations are additive motion only; and a `prefers-reduced-motion` block
  shows every card with no animation at all (there was none in the file).
- `tests/site/qa-regression.live.spec.js` — the test asserts **computed visibility of
  every card** and that the scroller reaches the last group.

**Result**: the fix is in the repository and on the branch. It is **not live yet**: the
stylesheet only reaches `https://aigameria.com/css/agc.css` when a `main` publish runs.

## 2. QA-02 — P2 — the boot line and its ineffective fail-safe (fixed)

**Changed** — `site/hub/app.js`, `site/hub/hub.css`, `site/hub/index.html`:
- the fixed `setTimeout(doneBoot, 2200)` is gone. The boot line now leaves when the
  engine has packed the rooms (`#stage .mod`), on the next frame, with a 900 ms ceiling
  if the stage never packs;
- `load`, `error` and `unhandledrejection` all let the page out;
- the inline fail-safe now sets **`boot-failed`** after 2.5 s and the stylesheet acts on
  it: `.boot-failed .boot { display: none }` and the stage and entrance content are
  shown. The old `no-reveal` class was set by the page and matched by **no CSS rule in
  the whole project** (verified by search) — the fail-safe did nothing;
- a test blocks `js/app.js` with `page.route` and proves the page still comes out.

## 3. QA-03 / QA-04 — the catalog (fixed in the repository)

See `CATALOG-INTEGRITY-REPORT.md` for the whole table and the evidence.
- `apps/web/game-library/platforms.js` (new): 53 consoles → their own platforms;
  194 merged games → the consoles they really shipped on; no game on every platform;
  Bloodborne is `ps4` only.
- `apps/web/game-library/catalog-integrity.js` (new): one game is one game (merges
  `dota-2`/`dota2`, `hearts-of-iron-4`/`-iv`, `crusader-kings-3`/`-iii`,
  `kingdom-come-2`/`-deliverance-2`/`-deliverance-ii`, `total-war-warhammer-3`/`-iii` and
  the `(HQ)` label), keeps every id as an alias, and reports a problem list a test can
  fail on.
- `store-adapter.js` reads the merged list, filters by the console's own platform and
  passes the platforms to the detail page; `catalog-source.js` finds a game by any id
  the server kept it under; `site/hub/stage.js` reads one Dota 2 and one count.
- The paired 53 consoles (Sony handhelds, Nintendo handhelds, historical, PC) now have
  engines of their own: `n64`, `ps3`, `wii`, `nes` … were previously unmapped, so their
  stores were empty for the wrong reason.

**Not done here (server)**: the server's own `/api/v1/games` rows still carry
`["pc","ps5","xbox"]`. The seed lives in the server repository, which is not in this
workspace. The client now decides by its own table; the server seed should be made to
match it.

## 4. QA-07 — P2 — the notification centre (built)

See `NOTIFICATION-IMPLEMENTATION-REPORT.md`.

## 5. QA-05 … QA-12 — the smaller findings

| id | what changed | files | state |
|---|---|---|---|
| QA-05 | a console's name is never cut: the product wall lets the word and its badge wrap | `console-themes/wall-products.css` | fixed in source |
| QA-06 | the archive rail merges duplicates and its count is the merged count; the wall's own count still comes from its local fixture library (documented) | `site/hub/stage.js` | partly fixed (documented below) |
| QA-07 | notification centre, bell → `/social/?tab=alerts`, unread badge on the bell, read state, dismiss, history, preferences | `site/social/notifications.js`, `app.js`, `index.html`, `app.css`, `site/hub/index.html`, `hub.css`, `app.js`, `sw.js` | built |
| QA-08 | the arena's Modules header has the filter it names; it narrows the modules and says when nothing matches | `Aigameria-matches/src/App.tsx` | fixed in source, **needs the arena's build to go live** |
| QA-09 | the touch pause button shows a pause glyph; the pad stays out of a desktop viewport without a touch screen (the setting still opens it) | `game-player/player.js` | fixed in source |
| QA-10 | the coach select/chips overlap and the coach's title are in the coach app's own built bundle | — | **not fixed**: that app is built outside this repo and this device cannot run its build |
| QA-11 | the console wall's search panel: animation unchanged (`ws-pop` starts at opacity 0); with the screen off it cannot be captured, with the screen on it renders. Left as observed | — | documented |
| QA-12 | `/account/` now opens the hub's account sheet (`/?account=1`); a zone-less server stamp is read as UTC so a lounge's hour matches the hub's clock | `site/account/index.html` (new), `site/hub/app.js`, `site/social/app.js`, `publish.yml`, `front-page-live.yml` | fixed in source |

QA-06 note: unifying the 246-game local fixture library with the server's 195 merged
games would mean either deleting fixture games (forbidden by the brief) or inventing
retro platform data on the server. The rail (what the hub shows) now reads 195 unique
titles. The console wall's own counter still counts its local library.

## 6. Deployment of the fixes

Every change is in the working files of `fix/phase-2-stabilization` and committed. A
publish only happens from `main` through `publish.yml`:

1. `front-page-live.yml` now promotes the new files it needs — `site/social/app.js`,
   `site/social/notifications.js`, `site/account/index.html` — beside the ones it
   already promoted (`site/hub/agc.css` was already in its list).
2. After the promotion and the publish, `publish.yml` reads back
   `/css/agc.css` (`.agc-type-gamesub .agc-card`), `/social/notifications.js`
   (`AIGAMERIA_NOTIFY`) and `/` (`notifBadge`), so a stale asset fails the deploy.

None of this was merged into `main` and nothing was published: that needs approval.

## 7. What was not done, and why

- **The arena and the coach apps are built bundles outside this repository's publish
  path.** The arena fix is a source change in `Aigameria-matches`; it goes live when
  that app is built and deployed. The coach overlap (QA-10) needs the coach's own build;
  it was not built here.
- **No server change**: the catalog seed, the push endpoints and the social API are not
  in this workspace.
- **No merge and no deploy.**
