# IMPORT-REPORT — zero-authoring universal game archive

Generated 2026-12-22T08:58:26.159Z by `scripts/archive-finalize.mjs` from the measured data already in this repository. Nothing is typed by hand.

## Sources

- Discovery source: INXANITY Games (https://www.inxanitylabs.com/games), snapshot captured 2026-12-21.
- Catalog: `apps/web/game-library/inxanity/catalog.json` (the imported archive game records and their web ports).
- Probe evidence: `apps/web/game-library/inxanity/evidence.json` (real Chromium probes of each game inside a same-origin frame).
- Licence audit: `docs/inxanity/LICENSE-AUDIT.json`; security audit: `docs/inxanity/SECURITY-AUDIT.json`; archive validation: `docs/inxanity/ARCHIVE-VALIDATION.json`.

## Counts

| metric | count |
| --- | --- |
| games discovered and imported | 306 |
| VERIFIED (PLAYABLE) | 69 |
| TESTED but not PLAYABLE | 219 |
| FAILED (BROKEN or UNAVAILABLE) | 18 |
| real Chromium probes recorded | 290 |
| archive base games after merge | 332 |

## Verdicts

| verdict | games |
| --- | --- |
| PARTIALLY_PLAYABLE | 145 |
| EXTERNAL_ONLY | 74 |
| PLAYABLE | 69 |
| UNAVAILABLE | 16 |
| BROKEN | 2 |

## Pipeline status of a game

DISCOVERED → LICENSE_CHECKED → IMPORTED → BUILT → RUNNING → TESTED → VERIFIED.

- **DISCOVERED**: the game is in the INXANITY Games snapshot.
- **LICENSE_CHECKED**: the archive licence audit recorded a licence value for its web port (every value is UNVERIFIED).
- **IMPORTED**: the game has its own archive catalog record with a web port and launch URL.
- **BUILT**: the game's own hosted build (its launch URL) exists; the archive builds nothing and bundles no game file.
- **RUNNING**: the real Chromium probe opened that URL.
- **TESTED**: the probe recorded a verdict for it.
- **VERIFIED**: the verdict is PLAYABLE.

## Files

| file | what it holds |
| --- | --- |
| `docs/archive/discovered-games.json` | Every discovered game, its source, platforms and pipeline stage. |
| `docs/archive/imported-games.json` | Every game imported into the archive catalog with its web ports and verification status. |
| `docs/archive/runtime-compatibility.json` | Per runtime and per game: iframe support, measured verdict, mobile and the game's own requirements. |
| `docs/archive/licensing-audit.json` | Per game licence, legal status and requirements. |
| `docs/archive/verified-games.json` | Only the PLAYABLE games with their probe evidence and screenshot. |
| `docs/archive/failed-games.json` | Every game not PLAYABLE with its exact reason. |
| `docs/archive/IMPORT-REPORT.md` | This report. |

## Limitations

- INXANITY Games links to fan ports and web builds made and hosted by their creators. AIGAMERIA records the links only: it bundles no ROM, ISO, BIOS or game asset and no port license is stated by INXANITY, so every port is legal_status UNVERIFIED.
- A PLAYABLE verdict covers only the exact URL the probe opened; the probe evidence records the frame, the rendered surface and the real input that changed it.
- Mobile results come from Chromium phone profiles where the probe ran them; a game without a phone row is not called mobile-playable.
- The repo's own licensed security audit is carried forward as recorded (PASS); archive validation: PASS.

