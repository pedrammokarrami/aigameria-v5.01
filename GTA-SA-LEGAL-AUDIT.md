# GTA SA — Phase 3.1 legal audit

Branch `feat/gta-sa-webgl-spike`, 2026-12-21. Audit only: no legal advice and no publication decision. No asset or code with an unclear licence is put in a published bundle until it is reviewed.

| component | pinned commit | licence found | audit note |
|---|---|---|---|
| SanAndreasUnity | `f685c437f48721afc0787f27d22c85d96e8684c7` | MIT | `LICENSE`, copyright 2015 James King |
| MirrorLite | `98787809637f08a8dd4aa39163340f0faf29cd6a` | MIT | `Mirror/LICENSE` exists: copyright 2015 Unity Technologies; 2019 vis2k, Paul and contributors. The Phase 3 audit said "no licence file", which was wrong because it looked only at the repository root. |
| NetworkDiscoveryUnity | `b961d7b8b387cb53255078dcaad480286817d7ab` | MIT | repository licence |
| UnityStandardAssets | `c5d2f860cad8fbe1f535261d305578ef25fe1a67` | none at the pinned commit | no `LICENSE`, `LICENSE.txt` or `LICENSE.md` at the pinned commit; must be reviewed before distribution |
| NavMeshes | `5d677c959befb9789e5610451a61eea52542f142` | none at the pinned commit | no licence file at the pinned commit; must be reviewed before distribution |
| UGameCoreUtilities | `f2ed4500c5bd1ecbe89dc3d3998d660b6b010af1` | none at the pinned commit | no licence file at the pinned commit; must be reviewed before distribution |

## Game-derived files in the SanAndreasUnity repository

`Assets/Resources/ALSF1.txt` (58 164 B), `ALSF2.txt` (75 532 B), `CALVERT1.txt` (44 596 B), `CALVERT2.txt` (72 911 B), `SALS.txt` (29 474 B), `TDZ.txt` (56 175 B) and `Data/auxanimgrp.txt` (2 337 B) look extracted from the game. They are in the SanAndreasUnity repository and would be embedded in a Unity build; the clean-room runtime in `apps/web/game-player/gta-sa-runtime.js` does not ship them. They must be audited, replaced or handled before any publication; the project's MIT licence does not settle their content licence.

## Clean-room runtime

The readers in `apps/web/game-player/gta-sa-rw-formats.js` and the player in `gta-sa-runtime.js` were written from the public GTMods documentation (CC BY 4.0), per `GTA-SA-RUNTIME-ADR.md`. They ship no game code and no game data. The visitor's own files are read in the browser from IndexedDB and are never uploaded; no game file is committed to this repository.

No legal decision, DMCA analysis or publication decision is made in this phase.
