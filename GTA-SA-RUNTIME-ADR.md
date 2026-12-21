# ADR — GTA San Andreas runtime: which engine can legally boot the visitor's files

Status: accepted for Phase 3 · branch `feat/gta-sa-webgl-spike` · `main` untouched.

## Context

- `docs/game-playability/gta-sa-phase3/` records the Unity WebGL build as **BUILD_BLOCKED**: no `UNITY_LICENSE` secret exists, so no licensed Unity editor (SanAndreasUnity) ever built a player. Waiting on a secret is not a runtime.
- The visitor's own GTA San Andreas files (IMG/DFF/TXD/IDE/IPL) are required by every option; none is committed here.
- SanAndreasUnity's own source audit (`GTA-SA-WEBGL-RUNTIME-VALIDATION.md`) shows C# threading and Mirror sockets that need a WebGL transport and a single-threaded fallback before loading can work.

## Decision

**AIGAMERIA's own clean-room RenderWare runtime in the browser** (`apps/web/game-player/gta-sa-rw-formats.js` + `gta-sa-runtime.js` + `gta-sa-runtime.html`):

- It is plain JavaScript (no Unity, no build step) and renders with **WebGL2**, so it runs in Chrome, Edge, Safari and on Android/iOS without a licence, a server or a download.
- It reads the visitor's own files from the Asset Vault (IndexedDB chunks, written by the page from the chosen folder, never uploaded): `data/gta.dat` → IDE (model → DFF/TXD names) and IPL (placements) → `models/gta3.img` / `gta_int.img` entries → DFF clump geometry/materials and TXD textures (DXT1/3/5 and uncompressed 8/16/24/32 bit PC rasters).
- The formats were reimplemented from the public GTMods documentation (CC BY 4.0): IMG VER2, clump/frame/geometry/atomic, material/texture, 88-byte Direct3D 9 raster header. No game code, no extracted game data and no Rockstar asset ships with this repository.
- The runtime is a world renderer with a controllable free camera (Z-up): keyboard, mouse, touch and gamepad input, streaming by a 64 m placement grid with a per-frame model budget, and a camera save/load in IndexedDB.

## Honest limits

- It is **not** the original game engine: mission scripts, AI, vehicles physics and audio are not reimplemented. A "real boot" here means the visitor's own map, models and textures placed and rendered, not GTA SA gameplay logic.
- The Unity WebGL path stays BUILD_BLOCKED until a `UNITY_LICENSE` secret is supplied; it is kept in the same branch.
- No GTA SA files are provided to CI, so the real boot is BLOCKED there; the synthetic fixture proves the readers and the renderer only.
- PS2 rasters inside TXD (used on the PS2 release, not the PC one) are counted and skipped; PC files are the target.

## Consequences

- The visitor can store their GTA San Andreas folder in the browser and play/render their real map today, on a phone, with no Unity licence.
- Gate 1–3 PASS only when a legal folder is chosen (`GTA_SA_RUNTIME_FILES_DIR` in CI, or the folder picker in a browser); otherwise BLOCKED.
