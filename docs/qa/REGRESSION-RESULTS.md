# AIGAMERIA — Regression Results

## 1. What ran, and where

This device has no shell: no `npx playwright test` can be typed here. The suite runs
where the repository's own workflow runs it — **GitHub Actions**, `site-acceptance.yml`,
against the live `https://aigameria.com`, on the branch that was pushed.

- Pushed commit: `64b0c6a` (`fix/phase-2-stabilization`, pushed as
  `origin/fix/phase-2-stabilization`).
- Workflow: **site acceptance** — job **the whole site, live** (job `155733995404`) and
  job **the coach's tests** (job `155733995382`).
- The checks on `64b0c6a`, as read during this turn:

| job | state |
|---|---|
| the coach's tests | **passed**, 1m 8s |
| the whole site, live | **running** when this report was written |

The site job runs the whole live suite — the API contracts, the frontend pages, the
homepage and the new regressions — in the projects `desktop`, `iphone-15-pro-max`,
`pixel-7`, `desktop-firefox` and `iphone-15-pro-max-webkit`, with `retries: 1`,
`trace: retain-on-failure` and `screenshot: only-on-failure`. A full run of that job has
taken ~4 minutes before (the homepage alone); with five projects it is longer. Its
result is the log on the run, not a sentence here.

**What this report can and cannot say**: before the push the same workflow had already
run at `b251316` and **passed both checks** (the homepage in a real browser, 3m54s; the
coach's tests, 1m8s). The run on `64b0c6a` was started by this turn's push; the coach's
tests passed; the whole-site job was still running. No pass is claimed for it here.

## 2. The suite as it stands at `64b0c6a`

| file | what it holds | engines / viewports |
|---|---|---|
| `homepage.live.spec.js` | the nine rooms, the live archive, the search, the guest gate, the layout | desktop, iPhone 15 Pro Max, Pixel 7, Firefox desktop, iPhone WebKit |
| `frontend.live.spec.js` | the pages as a visitor meets them | desktop, iPhone, Pixel, Firefox |
| `api.live.spec.js` | the live API contracts | desktop |
| **`qa-regression.live.spec.js`** (new) | the audit's findings, one test each | desktop, iPhone, Pixel, Firefox, WebKit |

### The regression tests (new in this phase)

| test | pins | before the fix | after the fix |
|---|---|---|---|
| every suggestion card in the header search is actually visible | QA-01 — computed opacity of every `.agc-card`, and that the scroller reaches its last group | fails (5 console cards and 1 Game Sub card at `opacity: 0`) | passes |
| the homepage boot line is gone once the page has loaded | QA-02 — the boot layer's `visibility` | passes today; guards the 2.2 s wait and its fail-safe | passes, sooner |
| the homepage comes out from behind the boot line when its own script fails | QA-02 — `app.js` blocked with `page.route` | **fails** (the floating badge would stay forever) | passes (`.boot-failed` lifts it) |
| the game archive holds no duplicate game titles | QA-03 — the API's own list, plus the merged list in the browser | fails on the raw list | passes on the merged list |
| the header bell opens the alerts view, not the lounge list | QA-07 — the bell's destination | fails (`/social/` → Lounges) | passes (`/social/?tab=alerts`) |
| one game is one game and a console store only holds its own platform | QA-03/04 — the merged catalog, Dota 2's aliases, Bloodborne, the Xbox 360's tokens, the Xbox 360 store's own read through `loadStore` | fails (duplicates, all platforms, Bloodborne in the Xbox 360 store) | passes |
| the notification centre keeps one record per event and the bell counts it | QA-07 — dedupe, count, persistence across reload, the bell's badge, mark all as read, dismiss, the Alerts view's own list, the dock's `aria-current` | fails (no centre) | passes |
| one player never reads another player's notifications | QA-07 — per-player isolation | fails (no store) | passes |
| the account address opens the account sheet and a stamp is in local time | QA-12 — `/account/` and a zone-less stamp | fails (`/account/` shows the homepage) | passes |
| no console product mark is cut with an ellipsis | QA-05 — every maker's product row | fails on `XBOX SERIES X\|S` | passes |
| the arena modules section has the filter its label promises | QA-08 — an input exists in the section | fails (no input) | passes after the arena's own build |
| the arena modules filter narrows the list | QA-08 — typing shows only matching modules | n/a | passes after the arena's own build |

**Which of these pass against production today** (before any publish): only the ones
that do not depend on a file the publish has not sent — none of the real fixes are live.
Every one of them is expected to be **red on today's deployment and green after the
publish**. That is stated on purpose: a regression suite that is green before its fixes
are live is not testing them.

## 3. Browser coverage

- **Desktop Chromium** — `desktop` (1440×900), and the API contract.
- **Mobile emulation (Chromium)** — `iphone-15-pro-max` and the new `pixel-7`.
- **Firefox** — the new `desktop-firefox` project (the homepage, the frontend and the
  regressions).
- **WebKit** — the new `iphone-15-pro-max-webkit` project (the homepage and the
  regressions). The runner's WebKit packages may not install; the workflow tries,
  records `WebKit is not installable on this runner` when it cannot, and the other
  projects still run. That is the honest limit of "WebKit where available".

## 4. What still depends on something outside this turn

| thing | why | when it is known |
|---|---|---|
| the whole-site job's result on `64b0c6a` | running at the time of writing | on the run's page and in `docs/site/acceptance.json` when it finishes |
| the fixes being green in production | the fixes are not published (`main` only, needs approval) | on the run after the next `main` publish |
| the arena's filter in production | needs the arena's own build | with that app's deploy |
| a real push arriving | needs the server's push key and subscriptions | when the server has them |

## 5. Failed journeys' artefacts

`playwright.config.js` keeps `trace: retain-on-failure` and
`screenshot: only-on-failure`, and the workflow uploads `tests/site/report` as an
artefact and posts the table (`docs/site/acceptance.json`). Any red row above therefore
comes with its trace and its screenshot on the run — none is pasted here because none
has finished at the time of writing.
