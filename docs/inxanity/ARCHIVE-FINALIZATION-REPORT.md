# INXANITY Games acquisition finalization report

- Status: **PASS on the Archive side**; live Console TV acceptance runs on the Aigameria branch.
- Mission branch: `mission/inxanity-archive-finalization` (Aigameria) and `inxanity/game-acquisition-import` (Archive).
- Independent Archive PR: [#12](https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/pull/12) — merged into `main` as `d1814ea` after the pull-request `verify` check passed (`validate`, `validate:links`, `build:catalog`, real Playwright probes; job 157491806529).
- Archive backup branch: `backup/archive-before-inxanity-acquisition-2026-12-21` (from Archive `main` before the import).

## 1. Registered INXANITY games in the independent Archive

| metric | count |
|---|---:|
| INXANITY titles registered in the real Archive | **306 / 306** |
| New Archive game records | 284 |
| Existing Archive games merged into (not replaced) | 22 |
| Archive games after the import | **332** |
| Archive platforms after the import | **40** (38 preserved + `nintendo-gamecube`, `nintendo-wii`) |
| Archive genres after the import | **35** (25 preserved + 10 new) |
| Archive sources after the import | **16** (15 preserved + `inxanity-games` with `license_status: "UNCLEAR"`) |
| Archive web ports after the import | **466** |
| Duplicate game ids | **0** |
| Duplicate game candidates / duplicate web-port candidates | **0 / 0** |

Evidence: `validation/inxanity-import.json` on the Archive branch/main contains the full 306-title index; `docs/INXANITY-IMPORT.md` records the counts and merge table; the real Archive `main` API returns `"count": 332` and the Archive `verify` check passed before the merge.

## 2. Playable, broken, tested and errors

### Playable

- **INXANITY titles that are playable** (evidence `PLAYABLE` or `PARTIALLY_PLAYABLE`, exact probed URL): **214** = **69 `PLAYABLE` + 145 `PARTIALLY_PLAYABLE`**.
- **Archive games with a playable web port after the import**: **220** = 75 `PLAYABLE` + 145 `PARTIALLY_PLAYABLE`; the six pre-existing Archive playable titles (A Dark Room, Hextris, Astray, Chrome Dino, Battle City, River Raid) stay playable as before.
- **Web ports by status in the real Archive (466 total)**: `PLAYABLE` 75, `PARTIALLY_PLAYABLE` 145, `EXTERNAL_ONLY` 208, `NEEDS_ASSETS` 11, `BROKEN` 4, `UNVERIFIED` 6, `UNAVAILABLE` 17.
- The six INXANITY `PLAYABLE` rows on the 22 merged titles were applied to their exact existing archive ports where the URL matched; 9 existing archive ports in total received evidence updates only for their exact probed URL.

### Broken and unavailable

- **INXANITY `BROKEN` games**: **2** — `spore-origins` (HTTP 429) and `darkwood` (HTTP 404); their test reports point to the real Chromium evidence.
- **Archive web ports now `BROKEN`**: **4** (the two INXANITY broken ports plus the pre-existing HexGL and OpenLara ports); by best-status, **3 games** are `BROKEN` (HexGL, Spore Origins, Darkwood).
- **INXANITY `EXTERNAL_ONLY`**: **74**; **`UNAVAILABLE`**: **16** (no live launch URL was listed by INXANITY).

### Tested

- **290 of the 306 INXANITY evidence rows have a real probed URL**, and every one of those 290 URLs was matched to an exact Archive web port with its measured status and the public test report URL.
- **214** of those rows are `PLAYABLE`/`PARTIALLY_PLAYABLE`; `test_report` on every tested port points at:
  `https://github.com/pedrammokarrami/aigameria-v5.01/blob/main/apps/web/game-library/inxanity/evidence.json`
- Mobile probes recorded in the evidence: 82 tested, 81 `PLAYABLE`/`PARTIALLY_PLAYABLE`; screenshots 290 desktop + 82 mobile.
- **Archive CI (`verify`)**: 6 pre-existing Archive Playwright probes passed on the PR head; catalog validation, external-link validation and static API build passed.

### Errors and warnings

- **Archive `npm run validate`**: **PASS, 0 errors**; 9 near-duplicate title candidates are reported only (not failing); 2 shared-launcher exceptions are approved (WebXash + Lemon Web, the latter added for the four distinct games on the same Lemon Web page).
- **Warnings**: 16 `UNAVAILABLE` ports have no `last_verified` date (the same 16 INXANITY games with no live source URL; treated as warnings, not errors).
- **No ROM, ISO, BIOS or game asset** is bundled, and no existing archive game was replaced; every added port keeps `license: "UNVERIFIED"` and `legal_status: "UNVERIFIED"`, and every new game keeps `legal_status: "UNVERIFIED"`.

## 3. Console TV reads the real Archive

- `scripts/serve-web.mjs` now supports `ARCHIVE_LIVE=1`: it syncs the snapshot from the real Archive `main/api/v1` through `server/catalog/snapshot-store.js` (the same store production uses), instead of the fixture.
- A live Playwright spec (`tests/local/inxanity-live-archive.local.spec.js`) passed on **desktop, Pixel 7 (Android) and iPhone 13** (6 tests, 5s): the snapshot source is the real raw GitHub Archive base, counts are 332 games / 40 platforms / 220 playable / 35 genres, all 306 INXANITY titles exist as real Archive games, every probed URL has its measured status, added ports keep UNVERIFIED licences, and Console TV reaches all 332 games with GTA V playable.
- The full Console TV acceptance suite ran against the same live Archive in `.github/workflows/inxanity-live-archive.yml` on desktop, Pixel 7 and iPhone 13, and **passed** (job 157505197811, 5m 27s). For this run the outdated Steam row selector in the acceptance helper was updated to the current `.stm-row` / `.stm-row-name` UI, and the serial acceptance run used bounded retries for the slow phone boot.
- Current Status: **PASS** on both the Archive and the live Console TV acceptance.

## 4. Reference screenshots

- The controlled refresh workflow (`inxanity-reference-refresh.yml`) captured and compared all 53 Console TV console homes: **53 matched, 0 colour drift, 0 layout drift, 0 size mismatch, 0 missing reference, 0 capture failed of 53**; its check passed (job 157500869302) and committed the updated `tests/console-home/references` on the branch (commit `00f19d4`).

## 5. Files

- Archive repository: `scripts/inxanity-import.mjs`, `incoming/inxanity-payload.json`, `.github/workflows/inxanity-import.yml`, `scripts/deduplicate.mjs`, regenerated `catalog/` + `api/v1/`, `docs/INXANITY-IMPORT.md`, `validation/inxanity-import.json`.
- Aigameria repository: `scripts/serve-web.mjs` (ARCHIVE_LIVE), `tests/local/inxanity-live-archive.local.spec.js`, `tests/local/inxanity-acceptance.local.spec.js` (current Steam row selector), `.github/workflows/inxanity-live-archive.yml`, `.github/workflows/inxanity-reference-refresh.yml`, refreshed `tests/console-home/references/`.
