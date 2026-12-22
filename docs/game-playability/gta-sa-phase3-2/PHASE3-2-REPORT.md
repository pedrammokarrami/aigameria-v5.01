# AIGAMERIA — GTA San Andreas Phase 3.2: Real Game Execution

Date: 2026-12-21. Baseline branch `feat/gta-sa-webgl-spike` at `e9df72f`; Phase 3.2 code/test workflow commit `2872a06` (local feature branch work; see the branch note at the end). No merge; no deploy; `main` untouched.

## Verdict

**Phase 3.2 is INCOMPLETE.** The Definition of Done requires a legally supplied GTA SA installation mounted, real assets decoded, the real San Andreas world rendered, a real player/entity loaded, and at least one meaningful gameplay interaction with reproducible evidence from a clean environment. **No GTA SA game files exist on this device or on the CI runners** (`gta_sa.exe`, `models/gta3.img`, `data/gta.dat` were searched for and not found; `GTA_SA_FILES_DIR` was not supplied). Therefore real mount, real render, real player and real gameplay are **MOUNT_BLOCKED**, not PASS. No synthetic fixture is presented as game evidence.

## What actually executed

| What | Actual result |
|---|---|
| Clean-room WebGL2 runtime with a clearly labelled **SYNTHETIC** RenderWare fixture (IMG/DFF/TXD/IDE/IPL) | Executed in real browsers: desktop Chrome, Chromium, Pixel 7 profile (emulated), iPhone 13 profile (emulated); rendered a red triangle and passed keyboard/pointer/save/load. Synthetic only. |
| Render bug discovered and fixed | `mat4Multiply` computed `view * projection` instead of `projection * view` in column-major order, so one mesh was "drawn" but every pixel was background. Fixed in `5ebfe37`; screenshots then show the red triangle in Chrome/Chromium. |
| Edge white-canvas investigation | Desktop Edge job `156658214860` reports PASS with `pixels: 1024000`, but the screenshot `runtime-synthetic-desktop-edge.png` is a **white canvas** with HUD "models 0 loaded, 1 pending, drawn 0, 1 fps". The automated pixel count equals every pixel; **Edge visual render is NOT_PROVEN**, not accepted as proof. |
| WebKit OPFS investigation | WebKit 27.2 launches in the runner (with `xvfb-run`) and passes WebGL2 and IndexedDB, but `navigator.storage.getDirectory().getDirectoryHandle` refuses with "The operation failed for an unknown transient reason (e.g. out of memory)". The runtime uses IndexedDB for the whole asset vault and camera save; OPFS checks are recorded BLOCKED, never PASS. A physical iPhone and Safari private-mode storage still need testing. |
| Asset Vault Bridge | PASS in real desktop Chrome/Edge and Pixel 7 profile on synthetic IndexedDB/OPFS files (Phase 3 evidence). This is a storage bridge test, not real GTA SA mount. |
| Real asset inventory workflow | `scripts/playability/gta-sa-real-inventory.mjs` written: detects `gta_sa.exe`, `models/gta3.img`, `data/gta.dat`, IDE/IPL, DFF/TXD; validates IMG VER2/VER3 directory; writes metadata only and never copies a game file. It was not yet run against real files (`MOUNT_BLOCKED`). |
| RenderWare reader regression tests | `tests/playability/gta-sa-rw-formats.test.mjs` written (pure Node, synthetic fixtures): IMG VER2/VER3, sectors, DFF Geometry List, TXD 32-bit uncompressed, IDE/IPL, `gta.dat`. Pure Node run not yet executed on CI (branch not pushed); see blockers. |
| Unity WebGL build | Still **BUILD_BLOCKED**: no `UNITY_LICENSE`; `unity-webgl-build.json` says BLOCKED; no `.wasm`/`.js`/`.data` output and no build size/time. |
| SanAndreasUnity compatibility source | Real source written on `validation/phase3-1-runtime-enablement` commit `5106d48`: main-thread WebGL job queue, WebGLSocketTransport + `.jslib`, AigameriaVfs C# + `.jslib`, non-streaming WebGL AudioStream. **Not compiled, not wired into Loader, not tested**. |

## Actual GTA SA content loaded

**None.** No real IMG archive, IDE/IPL, DFF, TXD, collision or player file has been opened. The runtime's `real` evidence is `BLOCKED` ("no GTA_SA_RUNTIME_FILES_DIR"). The 6144-byte IMG with a 388-byte DFF and 208-byte TXD is a synthetic fixture written by the test from the GTMods format documentation and is labelled synthetic in every record and screenshot.

## What gameplay works

- **Synthetic runtime:** free camera only — WASD/arrows, pointer drag, gamepad stick look, camera save/load in IndexedDB. It renders one synthetic triangle. No collision, gravity, character spawn, animation, NPC, vehicle, audio or mission.
- **Real GTA SA gameplay:** none demonstrated. Player/character, collision, audio, vehicles, NPCs and missions are not implemented for real assets yet; and no real asset was mounted.

## Browsers

| Browser | Real browser or emulation | Result |
|---|---|---|
| Desktop Chrome 159.0.8154.58 | real installed channel | **PASS** synthetic runtime: WebGL2, 1 model, 1 draw call / 1 triangle, pixels 61338, keyboard 6.3, pointer 0.448, save/load OK; screenshot shows the red triangle labelled synthetic |
| Desktop Chromium 161.0.8219.4 | real desktop browser | **PASS** synthetic runtime: pixels 61338; screenshot shows the red triangle |
| Desktop Edge 159.0.4402.55 | real installed channel | **PARTIAL / VISUAL NOT_PROVEN**: automated job PASS, pixels 1024000 (all pixels), screenshot is a white canvas at 1 fps; keyboard/pointer/save/load automated OK |
| Pixel 7 profile | Playwright emulation (Android Chrome) | **PASS** synthetic runtime: pixels 57519, keyboard 6.3, pointer 0.144, save/load OK; not a physical phone |
| iPhone 13 profile | Playwright emulation (WebKit 27.2) | **PASS** synthetic runtime: pixels 50462, keyboard 6.34, pointer 0.136, save/load OK; OPFS check BLOCKED; not a physical iPhone |

## Physical devices tested

**None.** No physical Android phone and no physical iPhone were used. Pixel 7 and iPhone 13 are Playwright device profiles; they are not physical-device tests.

## Performance and memory

| Measurement | Value | Source |
|---|---|---|
| Unity WASM download size | not measured (BUILD_BLOCKED) | `unity-webgl-build.json` |
| Unity build time | not measured | `unity-webgl-build.json` |
| Real GTA SA archive mount time | not measured (MOUNT_BLOCKED) | no real files |
| Real asset loading time / frame rate | not measured (MOUNT_BLOCKED) | no real files |
| Synthetic runtime: first rendered pixels | desktop Chrome/Chromium 61338 pixels from 1 draw call / 1 triangle; browser load around 1.2 s in Phase 3 run | `runtime-evidence.json` |
| Synthetic runtime frame rate | Chrome HUD 37 fps; Pixel/iPhone profiles not recorded; Edge HUD 1 fps (white canvas) | screenshots |
| JS heap / GPU memory | not recorded (no `performance.memory` in the evidence; no GPU memory API in WebGL) | — |
| Mobile memory pressure | not measured; no physical phone | — |

**Practical budgets (targets, not measurements):**
- Desktop: 4 GiB RAM, WebGL2, 512 MiB+ wasm heap, up to 2 GiB browser memory for the process.
- Mobile: 2 GiB RAM, WebGL2, 256–512 MiB wasm heap, keep chunked reads (4 MiB chunks) and free far models; avoid loading an entire 1 GB+ IMG into RAM. These are budgets to test, not measured results.

## Remaining blockers

1. **No legal GTA SA files supplied** (`gta_sa.exe`, `models/gta3.img`, `data/gta.dat`, IDE/IPL) — real mount, real parse, real render, real player and real gameplay all MOUNT_BLOCKED.
2. **No `UNITY_LICENSE`** — no real Unity WebGL build; `BUILD_BLOCKED`; no WASM size/time.
3. **Unity compatibility source uncompiled** — main-thread jobs, WebGLSocketTransport, AigameriaVfs C#/.jslib and WebGL AudioStream exist only as source on `validation/phase3-1-runtime-enablement` (`5106d48`); the VFS C# bridge is not wired into `Loader`/`ArchiveManager`.
4. **No collision, character, audio, vehicles, NPC or missions** in the clean-room runtime; one synthetic triangle and a free camera are not GTA SA gameplay.
5. **Edge WebGL visual** — white canvas at 1 fps; automated pass is not visual proof; needs re-check.
6. **Physical Android and iPhone** — not tested; iPhone OPFS refused in headless WebKit; IndexedDB fallback used.
7. **Reader limitations for real files** — native geometry, tristrips, BinMesh strip indexing, COL2/COL3 collisions, skin/IFP, PS2 TXD rasters are not implemented; a real file that uses them will need those readers before it can render/play. `gta.dat` `COLFILE 0 ...` index is not stripped by the current parser and COL is not used by the runtime boot.
8. **Legal audit** — `UnityStandardAssets`, `NavMeshes`, `UGameCoreUtilities` have no licence file at their pinned commits; `Assets/Resources/*.txt` are game-derived; no legal or publication decision was made.

## Exact commits and CI

- Baseline Phase 3 branch: `feat/gta-sa-webgl-spike`, `e9df72f`; runtime report bot merged at `9f2b750`.
- Phase 3.2 code/test/workflow commit: **`2872a06`** — `.github/workflows/gta-sa-phase3-2.yml`, `scripts/playability/gta-sa-real-inventory.mjs`, `tests/playability/gta-sa-rw-formats.test.mjs`.
- SanAndreasUnity clone: `in0finite/SanAndreasUnity` at `f685c437f48721afc0787f27d22c85d96e8684c7`; compatibility branch `validation/phase3-1-runtime-enablement` at `5106d48` (local only; no writable remote).
- Verified Phase 3 CI run: https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50766439744 — runtime job `156658215227` passed (Chrome/Chromium/Pixel 7/iPhone 13 profiles), Edge job `156658214860` passed (automated; screenshot white), report job `156659023178` passed.
- Phase 3.2 CI run: **not yet run** — the shared working tree was being switched between chats; branch `feat/gta-sa-phase3-2-real-game` was created and backup `backup/gta-sa-phase3-2-before` exists at `e9df72f` (local). Push and the workflow run should be re-run from a clean checkout.

## Reproducible local procedure (real files)

1. Use a legally owned GTA San Andreas PC installation; do not commit or redistribute its files.
2. `GTA_SA_FILES_DIR="/path/to/GTA San Andreas" node scripts/playability/gta-sa-real-inventory.mjs` — writes `real-asset-inventory.json` and `mount-evidence.json`; it reads only metadata and leaves the files outside Git.
3. Serve `apps/web` (`python3 -m http.server 4173 --directory apps/web`), open `/game-player/gta-sa-runtime.html`, choose the same GTA SA folder, press **Store my files**, then **Play**; capture real screenshots/logs and record them as real, never as synthetic.
4. For CI, set the Actions variable/secret `GTA_SA_FILES_DIR` to a folder on the runner (or workflow_dispatch input) and run `gta-sa-phase3-2.yml`; no game files are committed.

## Screenshots

- Synthetic runtime (labelled synthetic): `docs/game-playability/gta-sa-phase3/runtime-synthetic-desktop-chrome.png`, `runtime-synthetic-desktop-chromium.png`, `runtime-synthetic-android-chrome-profile.png`, `runtime-synthetic-iphone-safari-profile.png`, `runtime-synthetic-desktop-edge.png` (white canvas).
- VFS bridge: `docs/game-playability/gta-sa-phase3/vfs-probe-*.png`.
- Real GTA SA gameplay screenshots: **none** (MOUNT_BLOCKED).

## Recommended next phase

Phase 3.3: supply a legal GTA SA folder to the inventory workflow and the browser runtime; add COL2/COL3 collision and a first-person walker; add a real player/entity loader (including `models/player/*` outside `gta3.img`); re-check Edge WebGL with a real render; then test a physical Android and iPhone and record real screenshots/video. In parallel, add `UNITY_LICENSE` if the Unity path is to be proven. Do not rewrite the engine unless real-file evidence shows the clean-room runtime cannot load the real assets.
