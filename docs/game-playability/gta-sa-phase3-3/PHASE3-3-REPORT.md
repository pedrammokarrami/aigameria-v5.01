# AIGAMERIA — GTA San Andreas Phase 3.3: Production-ready playable runtime

Date 2026-12-21 · branch `feat/gta-sa-phase3-3-real-gameplay` (backup `backup/gta-sa-phase3-3-before`) · code/test/workflow commit `d7b7d9f` · Phase 3.2 baseline `e9df72f`/`2872a06` · no merge, no deploy, `main` untouched.

## Status: PARTIAL — real game proof still MOUNT_BLOCKED

**No legally owned GTA San Andreas files were found on this device or CI** (`**/gta_sa.exe`, `**/gta3.img`, `**/gta.dat` returned nothing; `GTA_SA_FILES_DIR` was not supplied). Therefore real asset inventory, real mount, real IMG/DFF/TXD/IDE/IPL parse, real world render, real player and real gameplay are **BLOCKED**. The runtime and all tests run on a clearly labelled **SYNTHETIC** RenderWare fixture; none of it is presented as real GTA SA gameplay.

## What was actually executed

- Real browsers on CI (Phase 3 run `50766439744`): desktop Chrome 159.0.8154.58 and Chromium 161.0.8219.4 PASS the synthetic runtime; Pixel 7 profile (emulated) and iPhone 13 profile (emulated) PASS; desktop Edge 159.0.4402.55 automated PASS **but its screenshot is a white canvas** (HUD “models 0 loaded, 1 pending, drawn 0, 1 fps”, pixels 1024000 = every pixel) — Edge visual render **NOT_PROVEN**.
- Synthetic runtime: IMG VER2 (6144 B), DFF triangle (388 B), TXD 4×4 (208 B), one IDE and one IPL; WebGL2; 1 draw call / 1 triangle; pixels 61338 Chrome/Chromium, 57519 Pixel 7 profile, 50462 iPhone 13 profile; keyboard and pointer move a free camera; camera save/load in IndexedDB.
- A real render bug was fixed: `mat4Multiply` used the wrong operand order for column-major matrices (fix `5ebfe37`).
- WebKit 27.2: WebGL2/IndexedDB PASS; OPFS `getDirectoryHandle` refused with “unknown transient reason (out of memory)”; IndexedDB fallback works; OPFS BLOCKED.
- Phase 3.3 asset intake (`scripts/playability/gta-sa-asset-intake.mjs`, commit `d7b7d9f`): scans a folder for `gta_sa.exe`, `models/gta3.img`, `data/gta.dat`, IDE/IPL; verifies the IMG VER2/VER3 directory; writes metadata only (`docs/game-playability/gta-sa-phase3-3/asset-inventory.json`, `mount-evidence.json`); never copies/uploads/commits a game file; statuses ASSET_READY / ASSET_INCOMPLETE / MOUNT_BLOCKED. Its Node tests (`tests/playability/gta-sa-asset-intake.test.mjs`) run on a synthetic folder; CI workflow `gta-sa-phase3-3.yml` runs them and scans `GTA_SA_FILES_DIR` when set.
- Unity WebGL build remains **BUILD_BLOCKED**: no `UNITY_LICENSE`; no WASM/JS/data output or size/time. SanAndreasUnity compatibility source (`validation/phase3-1-runtime-enablement`, commit `5106d48`) is uncompiled and its VFS bridge is not wired into `Loader`/`ArchiveManager`.

## Actual GTA SA content loaded

**None.** No real IMG opened, no real IDE/IPL parsed, no real DFF/TXD loaded, no real world rendered, no real player loaded. `asset-inventory.json` and `mount-evidence.json` are **MOUNT_BLOCKED**.

## Gameplay

- Synthetic runtime: free-camera map viewer only (keyboard/pointer/gamepad look; camera save/load). No collision, gravity, character, animation, vehicles, NPCs, audio or missions.
- Real GTA SA player and gameplay: **not demonstrated**.

## Browsers

| Browser | Testing | Result |
|---|---|---|
| Chrome Desktop 159.0.8154.58 | real installed channel | **PASS** synthetic; red triangle visible |
| Chromium Desktop 161.0.8219.4 | real browser | **PASS** synthetic; red triangle visible |
| Edge Desktop 159.0.4402.55 | real installed channel | **PARTIAL**: automated PASS, visual **NOT_PROVEN** (white canvas at 1 fps) |
| Android Chrome | Pixel 7 Playwright profile, not a physical phone | **PASS** synthetic; pixels 57519 |
| iPhone Safari | iPhone 13 Playwright WebKit profile, not a physical iPhone | **PASS** synthetic; pixels 50462; OPFS BLOCKED; IndexedDB fallback |

**Physical devices tested: none.**

## Performance and memory (measured only)

| Item | Result |
|---|---|
| Unity WASM download / build time | not measured (BUILD_BLOCKED) |
| Real archive mount / asset load / real FPS / heap | not measured (MOUNT_BLOCKED) |
| Synthetic browser load | ~1176 ms (Phase 3 Chrome) |
| Synthetic render | 1 draw call, 1 triangle; pixels 61338 Chrome, 57519 Pixel 7 profile, 50462 iPhone 13 profile; Edge 1024000 on white canvas |
| FPS | Chrome HUD 37 fps; Edge HUD 1 fps; phones not recorded |
| JS heap / GPU memory / mobile pressure | not recorded / not measured |

Budgets are TARGET, not measured: desktop ~4 GiB RAM, 512 MiB+ wasm heap; mobile ~2 GiB RAM, 256–512 MiB wasm heap, 4 MiB chunks, free far models, never load a 1 GB+ IMG whole.

## Remaining blockers

1. **No legal GTA SA folder** (`GTA_SA_FILES_DIR`): mount, real decode, real world, player, collision, audio and gameplay all BLOCKED.
2. **No `UNITY_LICENSE`**: Unity build BLOCKED; no WASM size/time.
3. **Unity compatibility source uncompiled**; C# VFS bridge not wired into Loader/ArchiveManager.
4. **Missing real-game readers/systems**: COL2/COL3 collision, native geometry/tristrips/BinMesh, IFP animation/skinning, player model outside `gta3.img` (`models/player/*`), vehicles/handling, NPC AI, audio, missions; `gta.dat` `COLFILE 0` index and collision paths not consumed by the runtime.
5. **Edge white canvas** needs a visual re-check.
6. **Physical Android/iPhone** not tested; WebKit OPFS refused in headless runner.
7. **Real GTA SA files still absent in CI**: the Phase 3.3 intake workflow ran (50777479054) and its four synthetic intake tests passed, but with `GTA_SA_FILES_DIR` empty it recorded MOUNT_BLOCKED; real operational evidence still needs a supplied legal folder.
8. **Legal review** of UnityStandardAssets, NavMeshes and UGameCoreUtilities (no licence file at pinned commits) and game-derived `Assets/Resources/*.txt` before any public Unity build; MirrorLite is MIT (`Mirror/LICENSE`).

## Reproducible real-file procedure

`GTA_SA_FILES_DIR="/path/to/GTA San Andreas" node scripts/playability/gta-sa-asset-intake.mjs` → writes `asset-inventory.json` and `mount-evidence.json` (metadata only; game files stay outside Git). Open `apps/web/game-player/gta-sa-runtime.html`, choose the same folder, **Store my files**, **Play**; record real screenshots/logs. In CI set the Actions variable `GTA_SA_FILES_DIR` to a runner path and run `gta-sa-phase3-3.yml`.

## Commits, branches, CI

- Phase 3.3 code/test/workflow: **`d7b7d9f`** (local on `feat/phase8-universal-playability`; remote push pending).
- Phase 3.2 code/test: `2872a06`; mounts: `84aa5b8`; docs: `c8fd4c2`.
- Phase 3 runtime baseline: `e9df72f` (report bot `9f2b750`); render fixes `5ebfe37`, `888d06d`.
- SanAndreasUnity: `f685c437f48721afc0787f27d22c85d96e8684c7`; compatibility source `5106d48`.
- Verified CI: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50766439744 — jobs `156658215227`, `156658214860`, `156659023178`.
- Phase 3.3 CI: **run 50777479054** (job `156695139766`, 9 s) PASSED on commit `52d9707` — the four intake tests passed (`4 pass, 0 fail`) and the run recorded **MOUNT_BLOCKED** for the real folder because `GTA_SA_FILES_DIR` was empty. URL: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50777479054

## Screenshots

Synthetic: `docs/game-playability/gta-sa-phase3/runtime-synthetic-desktop-chrome.png`, `runtime-synthetic-desktop-chromium.png`, `runtime-synthetic-android-chrome-profile.png`, `runtime-synthetic-iphone-safari-profile.png`, `runtime-synthetic-desktop-edge.png` (white). Real GTA SA gameplay screenshots: **none**.

## Recommended next phase

Phase 3.4: supply a legal GTA SA folder, run the intake, mount and render a small real area (interior/street), add COL2/COL3 collision and a real player walker (`models/player/*`), re-check Edge WebGL visually, test physical Android and iPhone, and record real screenshots/video. Keep Architecture B (independent RenderWare runtime) per the Phase 3.2 decision; add `UNITY_LICENSE` only if the Unity path is to be proven.
