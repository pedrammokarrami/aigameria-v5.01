# AIGAMERIA — GTA San Andreas Phase 3.1: Real Runtime Enablement

Written 2026-12-21 on branch `feat/gta-sa-webgl-spike`. `main` is untouched; nothing is merged and nothing is deployed. Production was not changed.

Short answer: **the real GTA San Andreas game is not yet proven playable from real game files.** The clean-room WebGL2 runtime now runs and renders a synthetic RenderWare fixture in real desktop Chrome, real desktop Edge and the Pixel 7 profile, and passes in the iPhone 13 profile (WebKit emulated); it reads IMG/DFF/TXD/IDE/IPL, renders with WebGL2, moves with keyboard and pointer, and saves/loads the camera. The real asset mount, the real scene boot and real gameplay stay **BLOCKED** because no legally owned GTA San Andreas folder was supplied in CI. The Unity WebGL build stays **BUILD_BLOCKED** because no `UNITY_LICENSE` secret exists.

## Final status labels

| Stage | Label | Evidence |
|---|---|---|
| Unity licence check | **BLOCKED** | the `unity-build` job records no `UNITY_LICENSE` secret; `docs/game-playability/gta-sa-phase3/unity-webgl-build.json` says BLOCKED |
| Unity WebGL build | **BUILD_BLOCKED** | no licensed Unity editor built a player; no `.wasm`/`.js`/`.data` output; build time and size are "not measured" |
| WebGL compatibility source | **IMPLEMENTED_NOT_COMPILED** | real source written on SanAndreasUnity branch `validation/phase3-1-runtime-enablement`, commit `5106d48`; not compiled (no Unity licence; `in0finite/SanAndreasUnity` has no writable remote) |
| Asset Vault Bridge | **PASS** | real desktop Chrome and Edge, and Pixel 7 profile; synthetic IndexedDB/OPFS test files only; see `docs/game-playability/gta-sa-phase3/vfs-probe-*.json` |
| Clean-room WebGL2 runtime with synthetic fixture | **PASS** for Chrome/Chromium and the two emulated phone profiles; **desktop Edge automated PASS is NOT visual proof** | `docs/game-playability/gta-sa-phase3/runtime-evidence.json`: desktop Chrome/Chromium PASS, Pixel 7 profile PASS, iPhone 13 profile PASS; desktop Edge reported PASS with `pixels: 1024000`, but its screenshot is a white canvas with HUD "models 0 loaded, 1 pending, drawn 0, 1 fps" — all-pixel count on a white canvas; visual Edge render NOT_PROVEN |
| Real GTA SA files mount | **MOUNT_BLOCKED** | no `GTA_SA_FILES_DIR` / `GTA_SA_RUNTIME_FILES_DIR` supplied; no real IMG/DFF/TXD/IDE/IPL was read; no mount attempted |
| Real runtime boot | **BOOT_BLOCKED** | depends on the real mount |
| Real gameplay | **GAMEPLAY_BLOCKED** | no real map, no character spawn, no real gameplay screenshot or video |
| Device validation | desktop real **PASS** (Chrome, Edge); phones **EMULATED_PROFILE_PASS** (Pixel 7, iPhone 13); physical phones **BLOCKED** | no physical Android or iPhone was available |
| Legal audit | **AUDITED** | `GTA-SA-LEGAL-AUDIT.md`; no legal or publication decision is made here |

A PASS on the synthetic fixture proves the runtime's readers, WebGL2 rendering, input and save path — it is never called GTA San Andreas gameplay.

## 1. What was actually executed

- The browser Asset Vault Bridge probe ran in real browsers on the CI runners against synthetic IndexedDB/OPFS test files: a 512 MiB sparse IndexedDB file with 4 stored chunks, 40 random 64 KiB seeks, a streamed range, a missing-chunk file, bad ranges and a closed reader, a 64 MiB OPFS file and the synchronous preloaded `.jslib` adapter, and save/commit in OPFS. All ten checks PASS on real desktop Chrome, real desktop Edge and the Pixel 7 profile; the iPhone 13 profile passes the IndexedDB checks and records its OPFS refusal as BLOCKED.
- The clean-room WebGL2 runtime ran in real browsers on the CI runners against a **SYNTHETIC RenderWare fixture built by the test** (6144-byte IMG VER2 with one DFF triangle and one TXD 4x4 blue texture, `data/gta.dat`, one IDE, one IPL). The runtime parsed the IDE/IPL/IMG, loaded the DFF and TXD, issued a draw call and rendered pixels, moved the free camera with a keyboard event and a pointer drag, and saved/reloaded the camera through IndexedDB.
- The runtime ran in: real installed Google Chrome channel (159.0.8154.58), Chromium (161.0.8219.4), real installed Microsoft Edge channel (159.0.4402.55), the Pixel 7 profile (emulated Android Chrome) and the iPhone 13 profile (emulated WebKit 27.2). Every one PASSED the synthetic runtime check.
- The Unity project source was audited and real WebGL compatibility source was written on an independent SanAndreasUnity branch: main-thread job queue for WebGL, WebSocket Mirror transport, C#/.jslib VFS bridge, and a non-streaming WebGL audio path. It was **not compiled** because there is no licensed Unity editor on this device/CI.
- The legal audit was executed from the pinned commits: MirrorLite is MIT (`Mirror/LICENSE`), NetworkDiscoveryUnity is MIT, UnityStandardAssets/NavMeshes/UGameCoreUtilities have no licence file at their pinned commits, and `Assets/Resources/*.txt` are game-derived.

## 2. What passed with real evidence

| Result | Real evidence |
|---|---|
| VFS bridge: IndexedDB random access, OPFS read/write, adapter contract | `docs/game-playability/gta-sa-phase3/vfs-probe-desktop-chrome.json`, `vfs-probe-desktop-edge.json`, `vfs-probe-android-chrome.json`, screenshots |
| Synthetic runtime on desktop Chrome | `runtime-evidence.json` profile `desktop-chrome`: WebGL2, BOOTED, 1 model drawn, 1 draw call / 1 triangle, **61338 pixels**, keyboard moved 6.6, pointer yaw 0.448, save/load OK |
| Synthetic runtime on desktop Edge | CI job `156658214860` passed (41 s); profile `desktop-edge` reports PASS, pixels 1024000 (every pixel), keyboard/pointer/save/load OK; **visual evidence is a white canvas** (HUD "models 0 loaded, 1 pending, drawn 0, 1 fps"), so automated PASS is not accepted as visual render proof |
| Synthetic runtime on desktop Chromium | `runtime-evidence.json` profile `desktop-chromium`: pixels 61338, keyboard/pointer/save/load OK |
| Synthetic runtime on Pixel 7 profile (emulated) | `runtime-evidence.json` profile `android-chrome-profile`: pixels 57519, keyboard 6.3, pointer 0.144, save/load OK |
| Synthetic runtime on iPhone 13 profile (WebKit emulated) | `runtime-evidence.json` profile `iphone-safari-profile`: pixels 50462, keyboard 6.34, pointer 0.136, save/load OK |
| Render bug fixed, so the draw is really visible | The prior run drew 1 mesh but counted 0 pixels: `mat4Multiply` computed `view * projection` for column-major matrices instead of `projection * view`. Fixed in `5ebfe37`; the screenshots changed from a blank canvas to a rendered triangle labelled "SYNTHETIC RenderWare fixture — not GTA SA game data" |
| Readers fixed for GTA SA DFFs | `parseDff` now reads Geometry chunks inside the Geometry List (RenderWare 3.4+, every GTA SA DFF), commit `888d06d` |
| CI | workflow `gta-sa-runtime.yml` run `50766439744` at commit `5ebfe37`: `runtime` job 156658215227 passed (1m 20s), `edge` job 156658214860 passed (41 s), `report` job 156659023178 passed |

The rendered screenshots are in `docs/game-playability/gta-sa-phase3/runtime-synthetic-*.png`; the HTML test shows them with the canvas visible and the synthetic label, never the chooser panel.

## 3. What still blocks real GTA SA proof

1. **Real game files** — no legally owned GTA San Andreas folder was supplied in CI (`GTA_SA_FILES_DIR` / `GTA_SA_RUNTIME_FILES_DIR` unset). No real `models/gta3.img`, `data/gta.dat`, IDE/IPL, DFF or TXD has been mounted or read; `mount-evidence.json` is `MOUNT_BLOCKED`, `real.status` in `runtime-evidence.json` is `BLOCKED`. The synthetic fixture is clearly labelled and is not mount evidence.
2. **Unity WebGL build** — no `UNITY_LICENSE` secret exists, so no licensed Unity editor built SanAndreasUnity. `unity-webgl-build.json` stays `BLOCKED`. The project setting is `webGLLinkerTarget: 0` (Asm/asm.js, deprecated); the build script now requests `WebGLLinkerTarget.Wasm`, but that is unverified without a build.
3. **WebGL compatibility code is uncompiled** — `WebGLJobQueue`, `WebGLSocketTransport` + `.jslib`, `AigameriaVfs` + `.jslib` and the non-streaming `AudioStream` are real source changes, but no Unity compile or runtime test has exercised them. The VFS C# bridge is additionally **not yet wired into `Loader`/`ArchiveManager`**: the browser side and adapter are proven, but no C# loader step calls them yet.
4. **Real gameplay features** — the clean-room runtime is a map viewer with a free camera: no collision (COL2/COL3 reader missing), no gravity, no character spawn, no walk/run animation, no vehicles, no NPCs, no audio and no mission scripts. A real game boot today would render the visitor's map geometry but would not be a playable game in the GTA SA sense.
5. **Physical devices and Edge visual** — target devices were only Playwright profiles for Pixel 7 and iPhone 13; no physical Android phone or physical iPhone ran. The iPhone profile's OPFS is refused in the headless runner; IndexedDB is the working fallback, but a physical iOS Safari test is still needed. The desktop Edge runtime job reports PASS but its screenshot is a white canvas at 1 fps, so Edge's WebGL rendering needs a real re-check.
6. **Legal clearance** — UnityStandardAssets, NavMeshes and UGameCoreUtilities have no licence file at the pinned commits and `Assets/Resources/*.txt` are game-derived; these must be reviewed or replaced before any public Unity build. The clean-room runtime ships no game data.

## 4. Is the game really playable now?

**No — not yet from the real GTA San Andreas files.** What is real today is the **runtime plumbing**: the Asset Vault bridge and the clean-room WebGL2 runtime read synthetic RenderWare files correctly, render pixels, accept keyboard/pointer input and save/load the camera in real desktop Chrome and Edge and in the Pixel 7 and iPhone 13 profiles. A visitor can open `apps/web/game-player/gta-sa-runtime.html` with their own GTA San Andreas folder and try their real map in the browser, but CI has not done so; therefore `real` stays BLOCKED and no real gameplay screenshot is claimed.

The next blocking steps are: (a) add `UNITY_LICENSE` and run the real WebGL build, or continue with the clean-room runtime; (b) supply a legal GTA San Andreas folder (`GTA_SA_RUNTIME_FILES_DIR`) and record the real mount, the real boot and a real screenshot/video; (c) implement collision, character movement and audio for a genuinely playable runtime; (d) test on physical Android and iPhone; (e) review the three unlicensed submodules and the game-derived Resources files before any publication.

## 5. Output files

- `docs/game-playability/gta-sa-phase3-1/phase3-1-status.json` — every stage and label
- `docs/game-playability/gta-sa-phase3-1/mount-evidence.json` — `MOUNT_BLOCKED`
- `docs/game-playability/gta-sa-phase3-1/gameplay-evidence.json` — real gameplay BLOCKED, synthetic runtime PASS
- `docs/game-playability/gta-sa-phase3-1/device-evidence.json` — desktop Chrome/Edge PASS, phone profiles PASS, physical devices BLOCKED
- `docs/game-playability/gta-sa-phase3-1/runtime-logs.json` — CI jobs and run evidence
- `docs/game-playability/gta-sa-phase3/runtime-evidence.json` — the browser runtime evidence (Synthetic PASS; real BLOCKED)
- `docs/game-playability/gta-sa-phase3/runtime-synthetic-*.png` — synthetic runtime screenshots for every profile
- `docs/game-playability/gta-sa-phase3/vfs-probe-*.json` and `.png` — Asset Vault Bridge evidence
- `GTA-SA-LEGAL-AUDIT.md` — licence audit
- `GTA-SA-RUNTIME-REPORT.md` — the generated runtime report
- `GTA-SA-WEBGL-RUNTIME-VALIDATION.md` — the Phase 3 Unity/VFS validation report

No game file is committed. No merge to `main`. No deploy. No production change. No PASS without evidence.
