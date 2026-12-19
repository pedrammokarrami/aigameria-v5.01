# AIGAMERIA — Production Verification

Read from the live site and its own files, in a real browser, without changing any
production data. **Nothing was deployed**, so this verifies two things honestly:

1. what production serves today (still the audited code — the fixes are not live yet);
2. what must be true the moment a `main` publish runs, and how the deploy itself
   proves it.

## 1. Production today (`https://aigameria.com`, 13:09–13:12 local)

| check | how | result |
|---|---|---|
| `/css/agc.css` is the fixed one | fetched with a cache-buster and searched | **no** — 200 `text/css`, but **no `.agc-type-console .agc-card` and no `.agc-type-gamesub .agc-card` rule**: the stale stylesheet is still served |
| the hub's bell goes to the alerts | read `a.hdr-icon`'s `href` | still `/social/` (the fix is in `site/hub/index.html` on the branch) |
| the bell has a count | looked for `#notifBadge` | absent |
| `/social/notifications.js` | fetched | 200 **`text/html`** — the server's fallback page, not the module: **not live** |
| `/account/` | fetched | 200 `text/html`, the hub document — the fix is in the branch; the address is a soft fallback today |
| the archive count | read `#gameCount` and `#worldServer` | **194 games** (was 200 at the audit: the server list still has 200 rows with 6 duplicate entries, and the hub now counts the 194 distinct titles) |
| the hub renders | read, DOM | boots, 9 rooms, the scene and the rails are on the page |
| the deployed API | `GET /api/v1/games` | 200, `count: 200`; the duplicates are all still there and every game still claims `pc/ps5/xbox` |

**Conclusion for today**: the P1 the visitor reported (the invisible console and Game Sub
cards) is still live, because the stylesheet reaches the server only through a publish
from `main`. This is a **deployment gap, not a code gap**: the stylesheet in the
repository has the missing rules and `publish.yml` now sends it.

## 2. What the next publish proves, by itself

`publish.yml` sends the fixed files and then reads them back; a mismatch fails the run:

```
send site/hub/agc.css "$T/css/agc.css" "$T/css"      # the file that was never sent
send site/social/notifications.js "$T/social/notifications.js" "$T/social"
send site/account/index.html "$T/account/index.html" "$T/account"
...
live "https://aigameria.com/css/agc.css" '.agc-type-gamesub .agc-card' 'the suggestions stylesheet is not the one on disk'
live "https://aigameria.com/social/notifications.js" 'AIGAMERIA_NOTIFY'   'the notification centre is not served'
live "https://aigameria.com/" 'notifBadge'                                  'the hub has no notification bell count'
```

`front-page-live.yml` (the promotion to `main`) now carries the three files it lacked
(`site/social/app.js`, `site/social/notifications.js`, `site/account/index.html`) beside
the ones it already carried.

## 3. Cache invalidation

- every changed hub asset has a new version mark: `agc.css?v=8`, `hub.css?v=16`,
  `app.js?v=8`, `social/app.css?v=5`, `social/app.js?v=4`, `notifications.js?v=1`;
- `sw.js` moves to `CACHE_NAME = 'aigameria-v34'` with the new marks in `ASSETS`, so an
  installed visitor drops the old stylesheet and old script on the next visit;
- the site acceptance workflow waits live for the service worker's own `CACHE_NAME`
  before it runs, so a run that starts too early fails on the old cache, never passes on it.

## 4. What is **not** verified in production, and why

- **The fixes themselves** — nothing was merged or published (no approval). The live
  checks above are the pre-publish state, recorded on purpose.
- **The arena's module filter** — `Aigameria-matches` is built and deployed on its own;
  the change is in its source (`src/App.tsx`). It goes live with that app's build.
- **The coach's overlap (QA-10)** — not fixed. That app's bundle is built outside this
  repository and this device cannot run its build.
- **A real push** — needs the server's push key and subscriptions (see
  `NOTIFICATION-IMPLEMENTATION-REPORT.md` §4). No push was claimed and none was faked.
- **Server-side catalog rows** — the seed is not in this workspace.

## 5. Isolation of what was written

Nothing in production was written by this phase. The one write of the whole audit (a
message in the "TESTER SQUAD" lounge, `QA probe: lounge persistence check`) was made
during the audit with the dedicated account and is still there. The regression run's
writes to the notification store and to `aigameria.user` happen inside the test's own
browser profile and are removed at the end of the test.
