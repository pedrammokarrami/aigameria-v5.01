# GTA SA Runtime — gap audit (Completion Phase 2)

Branch `feat/gta-sa-webgl-spike` (now carried on `feat/gta-sa-runtime-p2`), baseline `c917214`.
Audited against the code in `apps/web/game-player/gta-sa-rw-formats.js` and `gta-sa-runtime.js`.

## What CI proved on baseline `c917214` (job 156634222368, run at 08:22 UTC)

Real evidence from `docs/game-playability/gta-sa-phase3/runtime-evidence.json`:

- desktop Chromium 161, Pixel 7 profile (emulated Android Chrome) and the iPhone 13 profile
  (emulated WebKit): WebGL2 context OK, boot `BOOTED` (1 definition, 1 placement, 2 IMG entries),
  but **no model was ever drawn**: all three timed out waiting for `modelsLoaded > 0 && drawn > 0`
  after 45 s, with no console or page error.
- The cause was a reader bug, not a browser one: `parseDff` looked for the Geometry chunks
  among the Clump's direct children, while RenderWare 3.4+ (every GTA SA DFF) keeps them inside
  the Geometry List. The geometry list came back empty, the model had no mesh, nothing drew.
  Fixed in this branch. The real-files boot stayed `BLOCKED` (no `GTA_SA_RUNTIME_FILES_DIR`).

## The thirteen items

| item | status | what exists / what is missing |
|---|---|---|
| RenderWare geometry | **Partial** | IMG VER2/VER3, DFF clump/frame/geometry/atomic/material, positions/normals (computed when absent)/UVs/prelit colours. Missing: tristrip and native-data geometry, BinMesh strip indexing. |
| Collision | **Missing** | No COL2/COL3 reader and no collision in the movement: the camera flies and clips through the world. First P0 item. |
| Skinning and animation | **Missing** | Skin PLG and IFP are not read; bones render in bind pose only. |
| Vehicle rendering | **Partial** | Vehicle DFF/TXD entries can be read through the same IMG path and IDE `cars` lines are parsed, but nothing spawns a vehicle and no placement places one. |
| Vehicle physics | **Missing** | No handling.cfg reader, no simulation. |
| Character controller | **Partial** | Free camera with WASD / arrows / stick, mouse, touch and gamepad look; no gravity, no collision, no character model, no walk/run animation. |
| NPC | **Missing** | No ped spawning or behaviour. |
| Lighting and shadows | **Partial** | One directional sun term and distance fog in the fragment shader; no night lighting, no time cycle, no shadow maps. |
| Water | **Missing** | No water map or water rendering. |
| Weather and time cycle | **Missing** | No timecyc.dat reader. |
| Audio | **Missing** | No audio at all: no SFX/streams reader and no Web Audio. |
| Mission scripting | **Missing** | No SCM interpreter; missions, peds and pickups do not exist. |
| Save system | **Partial** | The camera position and angles save to IndexedDB and load after a reload; no game progress, vehicle or player state. |

## Implementation order

**P0** — collision mesh (COL2/COL3 reader and a ground/box collision for the walker);
terrain and world streaming (the placement grid with a per-frame model budget already
streams; add ground clamping and a load radius that survives a phone); texture and material
fidelity (the DXT1/3/5 and uncompressed Pc reader exists; add mip levels and night vertex
colours); camera and character movement (add a walker with gravity and collision, keep the
fly camera as a mode); state saving (player position, mode, vehicle and slot).

**P1** — animation and skinning; vehicle model and physics; lighting and water.

**P2** — NPC, audio, mission scripting.

## Test levels and evidence

| level | needs | current |
|---|---|---|
| A. World Viewer | the visitor's real files chosen in the browser (or `GTA_SA_RUNTIME_FILES_DIR` in CI) | **BLOCKED** in CI: no legal folder supplied; the runtime code path exists |
| B. Interactive Runtime | A plus a character that moves with real collision and animation | **BLOCKED** until collision/animation land and a real folder is supplied |
| C. Playable Runtime | B plus one complete scenario (car, NPC, audio, save) | **BLOCKED** |

The synthetic RenderWare fixture (written by the test from the GTMods documentation) only
proves the readers and the WebGL render; it is never used as gameplay evidence.

## How to run with real files

- Local browser: open `apps/web/game-player/gta-sa-runtime.html` served from `apps/web`,
  choose your own GTA San Andreas folder (the one with `models/gta3.img` and `data/gta.dat`),
  press Store, then Play. Nothing is uploaded.
- CI: set `GTA_SA_RUNTIME_FILES_DIR` to the folder's path on the runner and the same test
  imports it through the page's folder input and records the boot and a real screenshot.
- Tests run: `node tests/playability/gta-sa-runtime.mjs`.

## Limits

- `main` untouched, nothing merged or deployed.
- No game code or game data is committed; the readers are clean-room from the public
  GTMods documentation (CC BY 4.0).
- No Unity is needed; the Unity WebGL build stays `BUILD_BLOCKED` until `UNITY_LICENSE`.
