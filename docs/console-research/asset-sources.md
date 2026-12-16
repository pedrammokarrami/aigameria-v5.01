# Asset sources

The rule: any file in this repository that did not originate here has a row
in this table. There are currently **no such files** — the table is empty
because the audit found nothing that could be shipped, and that is the fact
to record rather than a gap to paper over.

## Shipped material, and where it comes from

| Kind | Where it lives | Origin |
|---|---|---|
| Console, company and wordmark marks | `console-catalog/logos.js`, `console-themes/logos.css` | original line/SVG drawings made for this project |
| Console families, years, makers, models | `console-catalog/catalog.json`, `models.js`, `makers.js` | original catalogue data written for this project |
| Game records (development fixtures) | `game-library/games.json` | original fictional games written for this project; **not** shown in production |
| Game records (production) | the Aigameria server, `/api/v1/games` | this project's own backend |
| Cover art | `game-library/cover-art.js` | generated at runtime as an SVG data URI from palette + motif |
| Startup, menu and ambience sounds | `console-boot/sound.js`, `game-player/ambience.js` | synthesised at runtime with the Web Audio API |
| Fonts | CSS font stacks only | typefaces already present on the visitor's device |
| Background texture | `assets/holo-grid.svg` | original SVG |

## Vendored third-party files

| File | Repository | Commit | Licence | Attribution required |
|---|---|---|---|---|
| *(none)* | | | | |

## Material deliberately refused

| Material | From | Why refused |
|---|---|---|
| `assets/font/sst.ttf` | `d4v1-sudo/Ps4-UI` | Sony's typeface; the repo's MIT does not cover it |
| ~1 MB game key art | `d4v1-sudo/Ps4-UI` | publisher artwork |
| `navigate/startup/shutdown/reward.mp3` | `d4v1-sudo/Ps4-UI` | console recordings |
| `assets/nxe/**`, background music | `mfrafael/xenia-dashboard` | excluded by that project's own licence |
| Wii outline fonts, channel artwork | `Tomoeko/Wii_Menu_HTML` | its README keeps them under Nintendo's rights |
| Any WAD, NAND dump, BIOS or key file | any audit source | proprietary firmware; never redistributed |
| Google Fonts `@import` | `tarmo1/360css` | would add a network dependency to a page that has none |

## If a visual reference is used

A reference may inform proportions, ordering or motion; it may not be
traced, screenshotted or re-encoded as an asset. Where an environment was
built from a documented reference, the reference is named in that
environment's own source comment and in `implementation-matrix.md`, and the
drawing itself is original.
