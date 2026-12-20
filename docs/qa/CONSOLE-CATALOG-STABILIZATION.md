# Console Catalog Stabilization — Execution Report

Status: implementation on branch `feat/console-catalog-stabilization` of
`Aigameria-v5.01` (based on `origin/main` `2543719`). Nothing was merged,
deployed or changed in production. The backend repository
`Aipetros-Game-Coaching-Room` was not modified (its push still needs the
documented Write access for `@pedrammokarrami`; local commit `b58c52c` stays
as it is).

## 1. What was built

### 1.1 Game Archive as the single catalog of record, on AIGAMERIA's own side

- `server/catalog/snapshot-store.js`
  - Owns the only network read of the Archive's four files
    (`platforms.json`, `games.json`, `playable-games.json`, `genres.json`).
  - Validates every snapshot with the archive's own catalog rules
    (`validateDatasets`): unique ids, title, genre, platform references,
    port status vocabulary, PLAYABLE / PARTIALLY_PLAYABLE needs a launch URL,
    PLAYABLE needs a verification date and test report, EXTERNAL_ONLY needs a
    launch URL, NEEDS_ASSETS needs an asset requirement.
  - Writes snapshots atomically (`snapshots/<sha256>.json` + `history.json`),
    keeps the last 3 good snapshots, prunes older files.
  - A corrupt, tampered (sha256 mismatch), miscounted or invalid snapshot is
    skipped/rejected and the previous good snapshot answers; the rejection is
    recorded in `health().rejected`.
  - A GitHub failure, HTTP error or 8s timeout keeps the last-known-good
    snapshot and marks it `stale`; with no snapshot at all the answer is an
    honest `503` with the error and no games.
  - `GET` answer support: `ETag` (`"<sha256>"`), `304`, `Cache-Control`,
    `x-snapshot-sha256`, `x-snapshot-fetched-at`, `x-snapshot-age-ms`,
    `x-snapshot-stale`, plus `health()` (`ok` / `degraded` / `down`).

### 1.2 Unified Game Identity Layer

- `server/catalog/identity.js` + `server/catalog/identity-map.json`
  - One identity per game: 48 archive identities (`identity_id =
    archive:<archive_game_id>`, `archive_game_id` set) and 194 legacy
    identities (`identity_id = legacy:<canonical_legacy_id>`,
    `archive_game_id = null`).
  - `legacy_merges` (explicit, human-written) join the 5 duplicate titles /
    6 duplicate rows: `dota-2 → dota2`, `crusader-kings-iii →
    crusader-kings-3`, `hearts-of-iron-iv → hearts-of-iron-4`,
    `kingdom-come-2` / `kingdom-come-deliverance-ii →
    kingdom-come-deliverance-2`, `total-war-warhammer-iii →
    total-war-warhammer-3`. All legacy aliases stay resolvable and every
    topic/combos row is kept (Dota 2's 2 topics stay on `legacy:dota2`).
  - `archive_links` is empty: nothing is mapped by title similarity. The 8
    similar-name review candidates (`diablo-4`, `god-of-war`, `gta-v`,
    `gta-vi`, `minecraft`, `need-for-speed-unbound`, `tekken-8`,
    `the-binding-of-isaac-rebirth`) stay unmatched and listed for a human
    decision. A link requires `reviewed_by`; a missing reviewer or a
    duplicate target is reported as a conflict and not applied.
  - 30 legacy titles carry 33 coaching topic rows (27 titles × 1 + cs2,
    dota2, warzone × 2) and 2 seed combos (`cs2`, `fc27`); every row is
    accounted for and none is attached to an archive game without a link.
  - `buildIdentities` returns a `Match / Unmatched / Duplicate / Conflict`
    report (`report.matched`, `report.unmatched`, `report.duplicates`,
    `report.conflicts`, `report.counts`).
  - A game is playable only when the archive's own port is `PLAYABLE` or
    `PARTIALLY_PLAYABLE` and has a launch URL (`archivePlayable`, exactly
    the 6 probed games: `a-dark-room`, `astray`, `battle-city`,
    `chrome-dino`, `hextris`, `river-raid`).

### 1.3 Migration dry-run on temporary SQLite (`node:sqlite`)

- `server/catalog/migration.js`
  - Creates a temporary SQLite database under `os.tmpdir()` (never the
    backend database, never production).
  - Seeds the legacy `games` (200 rows), `topics` (33 rows) and `combos`
    (2 rows) tables from the fixtures.
  - Copies the database to `catalog.pre-migration.sqlite` before writing.
  - Migrates into `game_identity`, `coach_game`, `coach_topic`,
    `coach_combo`, `archive_snapshot` in one transaction.
  - Verifies: legacy tables unchanged (row hashes before/after equal), all
    33 topics and 2 combos preserved byte for byte (payload check), every
    topic points at the right identity (`dota2`'s topics on `legacy:dota2`),
    no coaching identity has `archive_game_id`, no merged alias keeps its
    own identity row, archive links match the map.
  - Runs the migration a second time and requires 0 changed rows.
  - Restores the backup, re-opens the database and requires the pre-state
    fingerprint to match and the new tables to be gone.
  - The fixture `tests/fixtures/coaching/legacy-coaching.json` is a
    structural fixture: its 30 titles / 33 topic rows / 2 combos match the
    published live counts, and its topic titles/language are explicitly
    placeholders (not production prose).

### 1.4 Unified API for Console TV and Coaching

- `server/catalog/api.js` + `server/catalog/service.js`
  - `GET /api/catalog/archive` — snapshot (ETag / 304, 503 with error when
    none).
  - `GET /api/catalog/health` — snapshot age, staleness, last error,
    rejected snapshots, identity counts; 503 when no snapshot.
  - `GET /api/coach/games` — the 30 coaching games with topic/combos counts
    and their legacy aliases; no archive link unless explicitly mapped.
  - `GET /api/game/:id` — resolves a legacy id, a merged alias, an archive
    id or an identity id; answers the joined view with `archive` and
    `playable: false` for any game without a probed launch URL.
  - `server/catalog/service.js` serves the same handler over a real
    `node:http` socket (tested with real `fetch` requests).

### 1.5 Frontend source chain

- `apps/web/game-library/archive-source.js`
  - Reads `/api/catalog/archive` first (same origin, no GitHub call).
  - Keeps the last-known-good snapshot in `localStorage` under
    `aigameria.archive.snapshot.v1`; a corrupt answer never overwrites it.
  - When the endpoint fails, the device snapshot answers and is marked
    stale (`source: 'local-snapshot'`, `stale: true`), without an error
    screen.
  - Only when there is no device snapshot does it read the archive's four
    static files on GitHub (`source: 'archive-live'`), and it stores that
    answer as the next last-known-good snapshot.
  - When everything fails the TV shows the honest empty screen with the
    error. All existing exports (`loadArchive`, `buildArchive`,
    `fromArchive`, `archiveConsoleCatalog`, `archiveEveryConsole`, …) are
    unchanged.
- `scripts/serve-web.mjs` now also serves the same `/api/*` routes from
  `tests/fixtures/archive` on the same origin, so local tests run against
  the snapshot path.
- `tests/site/console-tv.live.spec.js` accepts either the same-origin
  snapshot response or the archive's `games.json` response (production
  falls back to GitHub until the snapshot service is deployed), so the live
  27-test suite stays valid before and after deployment.

## 2. How it was verified

All tests run on GitHub Actions (the device has no shell):

- Job `catalog-core` in `.github/workflows/catalog-stabilization.yml`:
  `node --test` for snapshot store, identity layer, migration dry-run,
  API/HTTP service, frontend fallback chain, and the existing
  `tests/console-catalog.test.mjs`.
- Job `catalog-browser`: Playwright on `desktop`, `pixel-7` and
  `iphone-13`, running `tests/local/catalog-campaign.local.spec.js`
  (network proof, console journeys, stale fallback, playability) and the
  existing `tests/local/console-runtime.local.spec.js`.
- Evidence (run id, job results, commit SHA) is recorded in section 4 once
  the branch is pushed and the checks finish.

## 3. Out of scope / not changed

- No merge, no production deploy, no production API or database change.
- Backend repository `Aipetros-Game-Coaching-Room` unchanged; push 403 still
  needs Write access for `@pedrammokarrami` (or the owner pushes, or
  approves FreeMilk's GitHub App). Local commit `b58c52c` untouched.
- The production site does not yet host `/api/catalog/archive`; until it
  does, the frontend falls back to the archive's GitHub API exactly as
  today (no regression).

## 4. Evidence

_To be filled from the real GitHub Actions run._
