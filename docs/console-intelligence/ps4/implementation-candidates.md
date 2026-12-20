# PlayStation 4 — implementation candidates

Research-only. Nothing was cloned, built or run for this mission.

## VERIFIED WORKING

| Repository | `d4v1-sudo/Ps4-UI` (https://github.com/d4v1-sudo/Ps4-UI), demo https://d4v1-sudo.github.io/Ps4-UI/ (S03, S04) |
|---|---|
| Licence | MIT for code (GitHub API 2026-12-16: `mit`; LICENSE read in phase 1) — **code only**: the SST font (`assets/font/sst.ttf`), ~1 MB game artwork, the mp3 console recordings and CodePen-derived parts are explicitly not covered (S24) |
| Framework | plain `index.html` + jQuery + GSAP + animate.css + Boxicons, no build step |
| Maintenance status | last push 2026-09-28, 30 stars, 12 forks, 0 open issues, default branch `master` (S03 API record) |
| Working demo availability | opened in a browser in phase 1: VERIFIED (boot gate "Press PS button or space", header, horizontal tile row, keyboard and gamepad navigation) |
| Screen coverage | boot gate, header, horizontal tile row, gamepad navigation; no What's New/Library/Notifications/Settings/Store/Profile in the reference (S24) |
| Navigation implementation | keyboard and gamepad (`navigator.getGamepads()`); the row is navigated left/right |
| Animation implementation | GSAP present; whether the row scroll/lift uses GSAP is not recorded |
| Controller support | gamepad wired; exact mapping not recorded here |
| Reusability | **read it, do not ship it**: MIT covers the code, not the font, artwork or sounds. Its CSS/HTML is jQuery-based, not a zero-build vanilla component |
| Integration difficulty | medium (jQuery/GSAP/Boxicons dependencies and unlicensed assets to replace) |
| Missing functionality | every non-reference panel; original timings; sounds |
| Verification note | the demo was verified in phase 1 (S04), not re-opened here; it is a **recreation**, not original Sony material |

## SOURCE-INSPECTED, UNTESTED

None for this mission. The recreation's `index.html`, `script.js` and
`LICENSE` were read in phase 1 (S24), not re-read here.

## UNVERIFIED / OUT OF SCOPE

| Candidate | State |
|---|---|
| `forzayt/PS5_Web_UI` | demo 404 (S21); not PS4 |
| PS4 emulators | emulators, not interfaces; this product ships no emulator or ROM runner |

**Notable fragility recorded in phase 1 (S24):** in the recreation the
unlock timer is duplicated and starts on load, so its gate opens by
itself after 15 s; focus is tracked by `offsetTop` arithmetic that
breaks on wrapping rows; viewport sizing is not handled. A future
implementation must not copy these behaviours.
