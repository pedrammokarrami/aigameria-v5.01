# Xbox 360 — implementation candidates

Research-only. Nothing was cloned, built or run for this mission; no
source file of any candidate was inspected here. The three groups are kept
apart as the mission asks.

## VERIFIED WORKING

None with a licence. `tarmo1/360css` (S05/S06, MIT) rendered its parts
sheet in a browser in phase 1 — VERIFIED for what rendered (long/short
buttons with the Xbox green focus gradient, input, progress, popup,
slider, checkbox) — but it styles control chrome only: no dashboard, no
boot, no navigation, and it starts with a Google Fonts `@import` for Noto
Sans (S24).

## SOURCE-INSPECTED, UNTESTED

None for this mission. (Phase 1 read `tarmo1/360css`'s `styles.css` and
`LICENSE`; that read is recorded in S24 and was not repeated here.)

## UNVERIFIED CANDIDATES

| Repository | Licence | Framework | Maintenance | Demo | Screen coverage | Navigation / animation / controller | Reusability | Note |
|---|---|---|---|---|---|---|---|---|
| https://github.com/ZivvoZ/dashx360 (S08) | **none** (`license: null`) | C# / WPF desktop (Windows) | last push 2026-11-05; 628 stars; 40 forks; 48 open issues | no published demo (`has_pages: false`) | README claims Metro and Blades dashboard experiences | not inspected here | **no** — no licence, wrong platform | the largest Blades attempt found; not source-inspected, so nothing here claims it works |
| https://github.com/mfrafael/xenia-dashboard (S07) | MIT **code only** (its licence explicitly excludes `assets/nxe/` artwork, music, Xbox logo, game artwork) | JavaScript | last push 2026-11-01 | no published demo | models NXE | not inspected here | code ideas only; assets may never ship | its NXE structure could inform an implementation only after its source is read |
| https://github.com/gilbert-p/xbox_dashboard (S20) | none | web | as read in phase 2 | none recorded | a 2006 web recreation | unknown | no | not inspected |
| https://github.com/thedev0ps/Xbox-360-Dashboard-Archive (S24) | none | archive of original dashboard files | — | — | proprietary material | — | **no** — proprietary | never use |

## Missing functionality found

- Blades has **no licensed working implementation**; the MIT-code NXE
  model has no Blades coverage recorded; 360css has no dashboard at all.
- No candidate has evidenced controller support, Guide screen, memory
  screen or animation durations.

## Decision carried from the project record (S24)

Blades stays an original reconstruction; 360css is noted as an available
building block (not vendored here, and it would add a Google Fonts call);
the project's existing three-dashboard environment is kept.
