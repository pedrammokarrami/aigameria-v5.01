# Phase 7 — Real console experience validation

Generated: 2026-12-21T08:42:55.748Z · Commit: `cf564088e358e104b937d5e1f91af6d08d97b775` · Run: 50760570025

Overall: **BLOCKED**

Phase 7 does not redesign any console. It validates the Phase 6 homes, the archive data and, for every game that Console TV claims plays in AIGAMERIA, real execution in Chromium with screenshots. A missing evidence file is reported, never assumed to pass. The Browser (HTML5) card is an archive-only extra (where Chrome Dino lives), not one of the nine Phase 6 consoles or the C64 benchmark.

## Console-by-console result

| Console | Phase 7 | Phase 7 criteria | Phase 6 AAA / Auth / FF | Claimed playable games | Report |
| --- | --- | --- | --- | --- | --- |
| Sega Genesis (`genesis`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/genesis/REPORT.md) |
| Commodore Amiga (`amiga`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.67 / 10 / 10 | none | [REPORT.md](console-phase7/amiga/REPORT.md) |
| Sega 32X (`sega32x`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.78 / 10 / 10 | none | [REPORT.md](console-phase7/sega32x/REPORT.md) |
| MSX (`msx`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.56 / 9.5 / 10 | none | [REPORT.md](console-phase7/msx/REPORT.md) |
| NEC PC Engine (`pcengine`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/pcengine/REPORT.md) |
| Nintendo Switch (`switch`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.78 / 10 / 10 | none | [REPORT.md](console-phase7/switch/REPORT.md) |
| Steam Desktop (`steam`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.67 / 10 / 10 | none | [REPORT.md](console-phase7/steam/REPORT.md) |
| Game Boy Color (`gbc`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/gbc/REPORT.md) |
| Mega Drive (`megadrive`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.89 / 10 / 10 | none | [REPORT.md](console-phase7/megadrive/REPORT.md) |
| Commodore 64 (`c64`) | **FAIL** | 6 passed, 1 partial, 8 failed | 9.89 / 10 / null | none | [REPORT.md](console-phase7/c64/REPORT.md) |
| Browser (HTML5) Native (`browser-html5`) | **FAIL** | 3 passed, 1 partial, 6 failed | n/a | none | [REPORT.md](console-phase7/browser-html5/REPORT.md) |

## Remaining blockers and honest limitations

- Sega Genesis: FAIL
- Sega Genesis — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Sega Genesis — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Sega Genesis — store_library: FAIL (The console Store opened with its own content and closed again.)
- Sega Genesis — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Sega Genesis — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Sega Genesis — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Sega Genesis — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Sega Genesis — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Sega Genesis — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Commodore Amiga: FAIL
- Commodore Amiga — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Commodore Amiga — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Commodore Amiga — store_library: FAIL (The console Store opened with its own content and closed again.)
- Commodore Amiga — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Commodore Amiga — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Commodore Amiga — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Commodore Amiga — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Commodore Amiga — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Commodore Amiga — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Sega 32X: FAIL
- Sega 32X — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Sega 32X — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Sega 32X — store_library: FAIL (The console Store opened with its own content and closed again.)
- Sega 32X — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Sega 32X — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Sega 32X — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Sega 32X — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Sega 32X — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Sega 32X — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- MSX: FAIL
- MSX — console_home_mounted: FAIL (No runtime audit was written for this console.)
- MSX — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- MSX — store_library: FAIL (The console Store opened with its own content and closed again.)
- MSX — search: FAIL (The shared search overlay opened, accepted input and closed.)
- MSX — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- MSX — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- MSX — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- MSX — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- MSX — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- NEC PC Engine: FAIL
- NEC PC Engine — console_home_mounted: FAIL (No runtime audit was written for this console.)
- NEC PC Engine — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- NEC PC Engine — store_library: FAIL (The console Store opened with its own content and closed again.)
- NEC PC Engine — search: FAIL (The shared search overlay opened, accepted input and closed.)
- NEC PC Engine — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- NEC PC Engine — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- NEC PC Engine — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- NEC PC Engine — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- NEC PC Engine — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Nintendo Switch: FAIL
- Nintendo Switch — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Nintendo Switch — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Nintendo Switch — store_library: FAIL (The console Store opened with its own content and closed again.)
- Nintendo Switch — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Nintendo Switch — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Nintendo Switch — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Nintendo Switch — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Nintendo Switch — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Nintendo Switch — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Steam Desktop: FAIL
- Steam Desktop — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Steam Desktop — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Steam Desktop — store_library: FAIL (The console Store opened with its own content and closed again.)
- Steam Desktop — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Steam Desktop — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Steam Desktop — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Steam Desktop — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Steam Desktop — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Steam Desktop — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Game Boy Color: FAIL
- Game Boy Color — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Game Boy Color — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Game Boy Color — store_library: FAIL (The console Store opened with its own content and closed again.)
- Game Boy Color — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Game Boy Color — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Game Boy Color — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Game Boy Color — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Game Boy Color — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Game Boy Color — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Mega Drive: FAIL
- Mega Drive — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Mega Drive — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Mega Drive — store_library: FAIL (The console Store opened with its own content and closed again.)
- Mega Drive — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Mega Drive — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Mega Drive — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Mega Drive — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Mega Drive — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Mega Drive — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)
- Commodore 64: FAIL
- Commodore 64 — console_home_mounted: FAIL (No runtime audit was written for this console.)
- Commodore 64 — honest_state_and_metadata: FAIL (Expected system text, its real archive count and its own game titles matched in the rendered home.)
- Commodore 64 — store_library: FAIL (The console Store opened with its own content and closed again.)
- Commodore 64 — search: FAIL (The shared search overlay opened, accepted input and closed.)
- Commodore 64 — audio: FAIL (The console sound manager loaded, unlocked on a real gesture and resolved/played its own cues.)
- Commodore 64 — back_and_exit: FAIL (Back returned to the wall and Esc returned from each launched game to the console home.)
- Commodore 64 — unverified_not_labeled_playable: FAIL (Every archive-PLAYABLE game that did not pass the inner-runtime probe keeps the Not Playable status.)
- Commodore 64 — gamepad_controller: PARTIAL (No physical gamepad is attached to the CI runner; pointer and keyboard input were exercised, gamepad input was not measured in this pass.)
- Commodore 64 — no_page_errors: FAIL (No console or page error was recorded in the desktop and mobile audits.)

## CI jobs of this run

- [Phase 6 existing Node regression](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638710600) — job id **156638710600** · completed / success
- [Phase 7 real game execution](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711123) — job id **156638711123** · completed / cancelled
- [Phase 6 regression (switch)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711222) — job id **156638711222** · completed / success
- [Phase 6 regression (steam)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711237) — job id **156638711237** · completed / success
- [Phase 6 regression (msx)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711241) — job id **156638711241** · completed / success
- [Phase 6 regression (sega32x)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711264) — job id **156638711264** · completed / success
- [Phase 6 regression (pcengine)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711365) — job id **156638711365** · completed / success
- [Phase 6 regression (gbc)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711369) — job id **156638711369** · completed / success
- [Phase 6 regression (megadrive)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711374) — job id **156638711374** · completed / success
- [Phase 6 regression (genesis)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711382) — job id **156638711382** · completed / success
- [Phase 6 regression (amiga)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711474) — job id **156638711474** · completed / success
- [Phase 6 regression (c64)](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156638711479) — job id **156638711479** · completed / success
- [Phase 7 evidence and job links](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50760570025/job/156645056375) — job id **156645056375** · in_progress / pending

## Evidence folders

- `docs/console-phase7/genesis/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/amiga/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/sega32x/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/msx/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/pcengine/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/switch/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/steam/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/gbc/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/megadrive/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/c64/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/
- `docs/console-phase7/browser-html5/` — REPORT.md, scores.json, runtime-audit.json, test-results/ and screenshots/

