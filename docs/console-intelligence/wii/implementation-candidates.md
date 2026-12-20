# Nintendo Wii — implementation candidates

Research-only. Nothing was cloned, built or run for this mission; no
source file of any candidate was inspected here. The three groups are
kept apart as the mission asks.

## VERIFIED WORKING

None with a licence. `zuvv/WiiMenu` (S09/S10) rendered in a browser in
phase 2: a glossy channel grid, Photo/Forecast/News/Wii Shop channels,
a live clock and a news ticker — VERIFIED for what rendered only. It has
**no licence** (`license: null`), so nothing may be copied.

## SOURCE-INSPECTED, UNTESTED

None for this mission. (Phase 1/2 merely read repository metadata and
opened the demo, as recorded in S24; no source file was read.)

## UNVERIFIED CANDIDATES

| Repository | Licence | Framework | Maintenance | Demo | Screen coverage | Navigation / animation / controller | Reusability | Note |
|---|---|---|---|---|---|---|---|---|
| https://github.com/zuvv/WiiMenu (S09) | **none** | React + TypeScript + Vite | last push 2026-12-16 | https://zuvv.github.io/WiiMenu/ — rendered (phase 2) | channel grid, clock, ticker; channels Photo, Forecast, News, Wii Shop | not recorded here | **no** — no licence, build step | source not inspected |
| https://github.com/Tomoeko/Wii_Menu_HTML (S11) | CC0-1.0 for authored source; README states Nintendo software, artwork, fonts, WADs and NAND data are not included | canvas menu + Node 20+/Python 3.10+ tooling | last push 2026-09-25 | cannot render without a user-supplied System Menu WAD | imports a System Menu WAD | unknown | **reference only** — a product may not depend on a user-supplied console WAD | a real implementation cannot require the WAD |
| https://github.com/andrewplus/Wii.JS (S18) | GPL-3.0 | HTML/CSS/JS | last push 2019 | — | — | — | **no** — copyleft, and its README says desktop only | not inspected |
| https://github.com/MauroProto/wii-tv (S19) | Other (NOASSERTION); its optional channel pack's original faces, icons and sounds are not covered | Java | — | — | draws Miis in code | unknown | **reference only**; assets not ours | its asset pack must never be used |
| https://github.com/billyx86/wii-home-menu (S24) | none | — | — | — | — | — | **no** | not inspected |

## Missing functionality across candidates

- No candidate gives an evidenced controller mapping, pointer model,
  transitions or sound (all UNKNOWN).
- Mii Channel, Photo Channel, Message Board, Wii Settings and Data
  Management screens: no candidate source was inspected, so they remain
  UNKNOWN.

## Decision carried from the project record (S24)

The Wii environment stays this project's own original channel grid. No
third-party code, faces, icons or sounds are vendored.
