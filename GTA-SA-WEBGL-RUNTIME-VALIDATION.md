# AIGAMERIA — GTA San Andreas: SanAndreasUnity WebGL Build & Real Runtime Validation (Phase 3)

Written 2026-12-21 on branch `feat/gta-sa-webgl-spike`. `main` is untouched. Nothing is merged or deployed.

Scope note: this phase is technical feasibility and real execution only. It makes no legal, licence, copyright, DMCA, Unity-terms or publication decision; those belong to a later phase.

## Final stage labels

Only stages proven by evidence receive a PASS label. A stage is never PASS because an earlier stage passed.

| Stage | Label | Evidence |
|---|---|---|
| Unity WebGL build | **BUILD_BLOCKED** | The `unity-build` job ran on every workflow run and wrote `docs/game-playability/gta-sa-phase3/unity-webgl-build.json` with `status: BLOCKED` (latest job 156474665524, 12 s, commit `2389a60`). Reason: no `UNITY_LICENSE` secret is configured, so no licensed Unity Editor could build the player. Output size 0 B, files 0, build time not measured, no WASM output. |
| Real GTA SA files mount | **MOUNT_BLOCKED** | No legally owned GTA San Andreas files were supplied (`GTA_SA_FILES_DIR` not provided; no `gta_sa.exe`, `models/gta3.img`, `data` or `audio` found on this device). No IMG/DFF/TXD/IDE/IPL was imported or inspected, no mount was attempted, and no synthetic game data stands in for real files. |
| Boot | **BOOT_NOT_RUN** | Needs both the WebGL player and mounted real files; neither exists. |
| Gameplay | **GAMEPLAY_NOT_RUN** | No real game booted, no character was controlled, no screenshot or video of gameplay exists. No playable game is claimed. |
| Devices / runtime | **DEVICE_BLOCKED** | No physical Android or iPhone was tested. Playwright's Pixel 7 and iPhone 13 profiles are browser-emulated profiles only. Desktop Chrome and Desktop Edge are real desktop browsers on the CI runners and each passed the Asset Vault Bridge probe (see below). |

Separate from the stages above: the **Asset Vault Bridge passes** in real desktop Chrome and real desktop Edge (real browsers, not emulated), and in the Pixel 7 profile (emulated Android Chrome). The iPhone 13 profile (Playwright WebKit emulation) is BLOCKED for the OPFS file check because WebKit's OPFS directory refuses to open in the headless runner; the adapter's OPFS save reports the same browser refusal; it is recorded as BLOCKED, never PASS.

```
BUILD_PASS: not earned (no licensed Unity build)  → BUILD_BLOCKED
MOUNT_PASS: not earned (no real GTA SA files)     → MOUNT_BLOCKED
BOOT_PASS:  not earned                            → BOOT_NOT_RUN
GAMEPLAY_PASS: not earned                         → GAMEPLAY_NOT_RUN
DEVICE_PASS: not earned (only emulated phone profiles; no physical devices) → DEVICE_BLOCKED
```

## 1. Source clone and workspace

| item | value |
|---|---|
| repository | `in0finite/SanAndreasUnity` (fork of `GTA-ASM/SanAndreasUnity`) |
| branch | `dev` |
| commit SHA | `f685c437f48721afc0787f27d22c85d96e8684c7` (2022-09-30, "remove some unused files") |
| licence | MIT (`LICENSE`, copyright 2015 James King) |
| clone workspace | `SanAndreasUnity/` in the code-studio project; clone branch `validation/phase3-webgl-runtime`, clean working tree |
| clone remote | `in0finite/SanAndreasUnity` has no writable remote for this account, so no push was made; source is unmodified |
| Unity version | `2020.3.26f1`, revision `7298b473bc1a` (`ProjectSettings/ProjectVersion.txt`) |
| submodules | `Assets/MirrorLite`, `Assets/UnityStandardAssets`, `Assets/NavMeshes`, `Assets/NetworkDiscoveryUnity`, `Assets/UGameCoreUtilities`; all five folders are empty in the clone until `git submodule update --init --recursive` is run |
| clone facts verified | 293 `Assets/Scripts/**/*.cs` files, `Assets/Scenes/Startup.unity`, `Main.unity`, `Demo.unity`; `EditorBuildSettings` enables Startup, Main, Demo; no `.github` or build script in the clone |

Submodule commits at the pinned tree: MirrorLite, UnityStandardAssets and NavMeshes carry no licence file (must be reviewed before distribution); NetworkDiscoveryUnity is MIT; UGameCoreUtilities at `f2ed4500c5bd1ecbe89dc3d3998d660b6b010af1` carries no licence file (must be reviewed before distribution). These are source-audit notes, not legal decisions.

## 2. Unity WebGL build — BLOCKED

Real evidence: `docs/game-playability/gta-sa-phase3/unity-webgl-build.json` (written by the `unity-build` job, uploaded as artifact and copied by the report job). Latest verified run at commit `2389a60`, job `156474665524` (passed, 12 s):

```json
{
  "status": "BLOCKED",
  "repo": "https://github.com/in0finite/SanAndreasUnity",
  "commit": "f685c437f48721afc0787f27d22c85d96e8684c7",
  "unityVersion": "2020.3.26f1",
  "backend": "IL2CPP",
  "webgl": "WebGL2",
  "threads": false,
  "staticOutput": true,
  "reasons": ["no UNITY_LICENSE secret is configured, so no licensed Unity editor could build the WebGL player"]
}
```

- Build command in `.github/workflows/gta-sa-webgl-spike.yml`: `game-ci/unity-builder@v4`, `projectPath: .spike-unity`, `targetPlatform: WebGL`, `buildMethod: AigameriaSpikeBuild.Build`, scene `Assets/Scenes/Startup.unity`.
- The workflow clones the exact pinned commit with `git clone --filter=blob:none` + `git checkout $SAU_SHA` + `git submodule update --init --recursive`, assembles `.spike-unity` and injects the build script. The build job only runs when `UNITY_LICENSE` is present; without it the job records BLOCKED and never PASS.
- No build log, `.wasm`, `.js`, `.data`, `index.html` from the Unity player, WASM size, or build time exists. Build time is "not measured", never guessed.

### Project settings inspected (source feasibility)

From the clone's `ProjectSettings/ProjectSettings.asset`:

| setting | value | relevance |
|---|---|---|
| `webGLLinkerTarget` | `0` | Unity 2020.3 docs: `WebGLLinkerTarget.Asm` is `0` (deprecated, asm.js only) and `Wasm` is `1`. The project's own setting asks for asm.js, not WebAssembly. The workflow's `AigameriaSpikeBuild` now sets `PlayerSettings.WebGL.linkerTarget = WebGLLinkerTarget.Wasm` (commit `750588b`, not yet run under a Unity licence, so unverified by build). |
| `webGLMemorySize` | `256` | Unity 2020.3 docs: `memorySize` is deprecated for WebAssembly builds and has no effect there. 256 MB was the old asm.js heap; for Wasm, memory limits are a browser concern (not a proven build value). |
| `webGLThreadsSupport` | `0` | single-threaded first; see Threads below |
| `webGLCompressionFormat` | `1` | build script sets `Disabled` (uncompressed static files) in `AigameriaSpikeBuild` |
| `webGLDecompressionFallback` | `0` | no decompression fallback |
| `webGLNameFilesAsHashes` | `0` | normal names |
| `webGLExceptionSupport` | `1` | exception support enabled |
| `m_ActiveColorSpace` | `0` | Gamma |

Graphics: built-in render pipeline (`m_CustomRenderPipeline: {fileID: 0}`); always-included shaders include built-in shaders only; project shaders under `Assets/Resources/Shaders/` (`Default`, `NoBackCull`, `Transparent`, `Vehicle`, `Shared.cginc`). No render pipeline package in `Packages/manifest.json`.

### Unity licence / build blockers

1. **No Unity licence in the repository secrets.** The `unity-build` job reads `secrets.UNITY_LICENSE`, `secrets.UNITY_EMAIL`, `secrets.UNITY_PASSWORD`; all are absent. The job writes BLOCKED and exits 0 (a BLOCKED record is not a PASS).
2. **No Unity Editor on this device.** There is no shell on the phone; the only execution environment is GitHub Actions (Ubuntu/Windows runners) and the tag `game-ci/unity-builder@v4` needs a licensed Unity Editor (or the GameCI Docker image + a licence). A Unity Personal licence requires an activated licence (`.ulf`) or Unity credentials, neither supplied.
3. **Real build script is untested.** `AigameriaSpikeBuild.Build()` requests WebGL2 + OpenGLES3, IL2CPP, `threadsSupport = false`, `compressionFormat = Disabled`, `dataCaching = false`, `linkerTarget = Wasm`, scene `Startup.unity`. None of these settings has been exercised by a real build because no licensed editor ran.

## 3. SanAndreasUnity source feasibility — real code paths and blockers

These are facts read from the pinned clone, not README conclusions.

### 3.1 Threading (high risk in single-threaded WebGL)

- `Assets/Scripts/Importing/LoadingThread.cs` (lines 24–27) calls `BackgroundJobRunner.EnsureBackgroundThreadStarted()` unconditionally in `OnSingletonStart`, and `RegisterJob` throws unless on the main thread; its `Update()` calls `BackgroundJobRunner.UpdateJobs(maxTimePerFrameMs)`.
- `BackgroundJobRunner` (`UGameCoreUtilities` at `f2ed450`, `BackgroundJobRunner.cs`) creates a real `System.Threading.Thread` in `StartThread()` (`new Thread(ThreadFunction); _thread.Start(...)`), uses `BlockingCollection<Job<object>>`, `Thread.Join(7000)`, `ThreadState.Running`, and `Monitor`-based locks. `ShutDown()` joins the thread.
- `Assets/Scripts/Behaviours/PathfindingManager.cs` also owns a `BackgroundJobRunner` and starts it in `OnSingletonStart`.
- `ThreadHelper.ThrowIfNotOnMainThread()` (`UGameCoreUtilities`) checks `Thread.CurrentThread.ManagedThreadId != 1`.
- `ProjectSettings.asset` sets `webGLThreadsSupport: 0`; the build script sets `PlayerSettings.WebGL.threadsSupport = false`.
- Unity 2020.3 documentation (`PlayerSettings.WebGL.threadsSupport`): "When enabled, Unity generates a WebGL build with multithreading support enabled … multithreaded WebGL builds only enable multithreading on the native C/C++ language level. Multithreading C# code is not yet available." So even turning `threadsSupport` on would not by itself make `System.Threading.Thread` C# threads work in 2020.3. With it off (single-threaded first), `BackgroundJobRunner`'s `new Thread`, `Thread.Join` and `BlockingCollection` timeouts are a concrete compatibility risk; a single-threaded fallback (e.g., running jobs inline in `UpdateJobs`, no `Thread`/`BlockingCollection`, no `ThreadState` check) is needed before loading can succeed. Not implemented or tested in this phase.
- The audio documentation (`Using audio in WebGL`, Unity 2020.3) states that Unity normally uses FMOD, which "relies on threads, which WebGL doesn't support", and uses the Web Audio API instead; this corroborates the thread-availability limitation.

### 3.2 Networking (Mirror)

- `Assets/Prefabs/NetworkManager.prefab` attaches a `NetworkManager` component (Mirror) and a transport component whose serialized fields are Telepathy's (`port: 7777`, `NoDelay: 1`, `SendTimeout: 5000`, `ReceiveTimeout: 30000`, `serverMaxMessageSize: 16384`, `serverMaxReceivesPerTick: 10000`, `clientMaxMessageSize: 16384`, `clientMaxReceivesPerTick: 1000`). `Assets/Scenes/Startup.unity` instances this `NetworkManager` prefab.
- `Assets/Scripts/Networking/NetManager.cs` has `listenPortNumber` switch over `TelepathyTransport` and `kcp2k.KcpTransport` and throws `NotSupportedException("Can not obtain port number from current transport")` otherwise; `SetupNetworkManger` likewise assigns port only to Telepathy or Kcp2k and throws for any other transport. `StartServer`/`StartHost`/`StartClient` use `NetworkManager.singleton.StartServer/StartHost/StartClient`.
- Telepathy and KCP use TCP/UDP sockets (`System.Net.Sockets`), which browsers don't expose; Unity WebGL needs a WebSocket transport (Mirror's WebGL transport) and the `NetManager` port/cmd-line switch and `CustomNetworkManager` would need to accept it.
- `Assets/Scripts/Networking/NetworkDiscoveryManager.cs` uses `NetworkDiscoveryUnity` (UDP broadcast); it is only initialized on server start and `AssignPlayerCounts` runs at startup, but a browser host/client path still relies on UDP discovery where used.
- Real game loading path: `CustomNetworkManager.OnClientConnect`/`OnClientSceneChanged` only calls `NetworkClient.Ready()`/`AddPlayer()` after `Loader.HasLoaded`; `PlayerController`/`Player` use `NetworkBehaviour` components. No WebGL client transport path has been tested or wired.
- `MasterServerClient` uses `HttpClient` only when the user enables register at master server; `JoinGameWindow` awaits `GetAllServers()`; outbound HTTP is supported in WebGL via fetch/XHR, but not part of the core offline path.

### 3.3 File system (vault/files)

- `Assets/Scripts/Importing/Archive/ArchiveManager.cs`: `ModelsDir = Path.Combine(Config.GamePath, "models")`, `DataDir = .../data`; `GetPath` does `Path.Combine` and replaces separators.
- `Assets/Scripts/Behaviours/Loader.cs`: `StepSelectGTAPath` calls `Config.GetPath(Config.const_game_dir)`; if empty and not headless, shows the in-game `FileBrowser` directory picker and waits for a path; `CheckIfGamePathIsCorrect` requires `models` and `data` folders via `Directory.Exists`; `StepLoadArchives` calls `ArchiveManager.LoadLooseArchive(Config.GamePath)` then loads every `.img` found by `GetFilePathsFromLooseArchivesWithExtension(".img")`.
- `Assets/Scripts/Importing/Archive/LooseArchive.cs`: `Directory.GetFiles(dirPath, "*", SearchOption.AllDirectories)` over the game directory and `File.OpenRead` for each `.txd`, `.gxt`, `.col`, `.dff`, `.fxp`, `.ifp`, `.ide`, `.ipl`, `.zon`, `.img`, `.dat`, `.cfg` file.
- `Assets/Scripts/Importing/Archive/ImageArchive.cs`: `new FileStream(filePath, FileMode.Open, FileAccess.Read)`, reads `VER2` header and entries, opens streams for IMG entries.
- `Assets/Scripts/Importing/Audio/GTAAudio.cs`: `Directory.GetFiles` + `File.OpenRead` for the audio directory's `CONFIG`, `SFX`, `streams` files.
- `Config` (`UGameCoreUtilities` at `f2ed450`, `Config.cs`): `ConfigFilesDirectoryPath` returns `Application.persistentDataPath` on non-editor/non-standalone builds (on WebGL that is `/idbfs/<md5>`), `Load()` reads `Resources.Load<TextAsset>("config")` and `File.ReadAllText(UserConfigFilePath)` if it exists, and `SaveUserConfig()` writes `File.WriteAllText`. On WebGL, `File.ReadAllText/WriteAllText` need a mounted Emscripten filesystem (`IDBFS` with `FS.syncfs`, or `MEMFS` preloaded), and `Application.persistentDataPath` is not automatically persistent; `Config.SetString(Config.const_game_dir, path)`/`SaveUserConfigSafe` in `Loader`/`ChangePathToGTAWindow` depend on that.
- Asset Vault Bridge: `apps/web/game-player/gta-sa-vfs-bridge.js` (IndexedDB/OPFS chunked reader, 4 MiB chunks) and `gta-sa-unity-vfs-adapter.js` (preloaded synchronous reads for a `.jslib` call) are real browser code and passed their browser probe (below). There is **no `.jslib` and no C# VFS call layer in the SanAndreasUnity clone yet**: nothing calls `window.AigameriaGtaVfs` from C#, so no Unity build can read a vault file. Also `Assets/Scripts/Behaviours/UI/FileBrowser` / directory listing must be fed a real mounted path, not just a web vault.

### 3.4 Audio (NVorbis + AudioClip.Create)

- `Assets/Scripts/Audio/AudioStream.cs`: `VorbisReader` over the stream and `AudioClip.Create(audioClipName, (int)TotalSamples, reader.Channels, reader.SampleRate, true, callback, setPosition)` — streaming (`stream = true`) audio clip with a PCM callback.
- `Assets/Scripts/Behaviours/Audio/AudioManager.cs`: SFX path calls `AudioClip.Create(clipName, floatPcm.Length, 1, sampleRate, false)` + `AudioClip.SetData(floatPcm, 0)`; stream/radio path calls `CreateAudioClipFromStream` → `new AudioStream(...)`.
- `Assets/Plugins/NVorbis.dll` (1.0.0) and `Assets/Plugins/Newtonsoft.Json.dll` are managed DLLs; Unity's IL2CPP WebGL build may or may not support them — no build was compiled, so this is unproven.
- Unity 2020.3 manual (`Using audio in WebGL`): "Unity WebGL doesn't support compressed audio" unless loadType is `CompressedInMemory`/`DecompressOnLoad`; "Unity WebGL partially supports `AudioClip.Create` … browsers do not support dynamic streaming, so to use `AudioClip.Create`, set the Stream to false"; `AudioClip.SetData` is partially supported (the `offsetSample` parameter is ignored). So the streaming `AudioStream` used for radio is likely to fail on WebGL (Vorbis callback streaming); SFX with non-streaming create may work; untested.
- Web Audio needs a user gesture before playback (documented); the startup sound in `AudioManager` may be blocked by browser autoplay policy.

### 3.5 IL2CPP / managed code

- `Importing/Items/ItemFile.cs` and `Importing/RenderWareStream/Section.cs` (and related RenderWareStream files, per the repo) wrap LINQ expression/reflection code in `#if !ENABLE_IL2CPP`; a WebGL IL2CPP build excludes those branches, which is a good sign, but no IL2CPP compile has been run.
- `Assets/Plugins/NVorbis.dll` and `Newtonsoft.Json.dll` are managed plugins whose IL2CPP behavior is unverified.
- `GC`/threading code in `BackgroundJobRunner` and the loaders is as above.

### 3.6 Game-derived data and licence audit

- `Assets/Resources/ALSF1.txt` (58 164 B), `ALSF2.txt` (75 532 B), `CALVERT1.txt` (44 596 B), `CALVERT2.txt` (72 911 B), `SALS.txt` (29 474 B), `TDZ.txt` (56 175 B), `Data/auxanimgrp.txt` (2 337 B) look extracted from the game and are in the repo; `/scratchpad`-level audit is not a legal decision, but these files travel in any build and must be audited before publication. No game files were committed in this phase.

## 4. Asset Vault Bridge — real browser evidence

The bridge is independent JavaScript, not game files, and uploads nothing:

- `apps/web/game-player/gta-sa-vfs-bridge.js`: two sources, IndexedDB (metadata in `files`, one record per chunk in `chunks`) and OPFS (`navigator.storage.getDirectory` + `Blob.slice`); 4 MiB chunks; `openVaultRead(gameId, path, options)` returns a reader with `stat()`, `readAt(offset, length)`, `readRange(offset, length, step)` async generator and `close()`; `stats.largestFetch`/`stats.chunksFetched` tracked; errors `E_NOT_FOUND`, `E_RANGE`, `E_INCOMPLETE`, `E_ACCESS`, `E_UNAVAILABLE`, `E_CLOSED`, `E_USAGE`; `validateVaultFile(reader, [{offset, magic}])` reports offsets, expected bytes and actual seen bytes.
- `apps/web/game-player/gta-sa-unity-vfs-adapter.js`: `refresh(paths)` → synchronous `stat(path)`; `open` → `preload`/`preadPreloaded` (bounded 8 MiB slot cache) → `pread` promise; `close`; `beginSave` stages a save in OPFS under `aigameria-saves/` with `commit(size)`/`abort`; installer sets `window.AigameriaGtaVfs`. It declares the matching `.jslib`/C# extern names at the top. (A separate `asset-vault.js` list helper is committed in `apps/web/game-library/asset-vault.js`; the adapter does not import it in the current build.)
- `apps/web/game-player/gta-sa-vfs-probe.html`: runs the bridge probe with synthetic test files only and a small SVG icon (so Edge does not request a missing favicon).
- `tests/playability/gta-sa-vfs.mjs`: Playwright runner for real Chrome/Edge + emulated Pixel 7/iPhone 13 profiles, records console errors with their source URL, page errors, probe status, screenshot, browser version, and treats a profile that cannot launch as BLOCKED, never PASS.
- Evidence files: `docs/game-playability/gta-sa-phase3/vfs-probe-android-chrome.{json,png}`, `vfs-probe-desktop-chrome.{json,png}`, `vfs-probe-desktop-edge.{json,png}`, `vfs-probe-iphone-safari.{json,png}`, `phase3-status.json`, `unity-webgl-build.json`; `GTA-SA-PHASE3-REPORT.md` is generated from them.

### Measured browser results

| profile | browser | emulated | status | browser version | probe load | page / console errors | evidence |
|---|---|---|---|---|---|---|---|
| Android Chrome (Pixel 7 profile) | chromium | yes — device profile, not a physical Android device | **PASS** | 161.0.8219.4 | 661 ms | 0 page / 0 console | `vfs-probe-android-chrome.png` |
| Google Chrome, desktop | chromium (installed Chrome channel) | no — real desktop browser on the runner | **PASS** | 159.0.8154.58 | 1176 ms | 0 page / 0 console | `vfs-probe-desktop-chrome.png` |
| Microsoft Edge, desktop | chromium (installed Edge channel) | no — real desktop browser on the runner | **PASS** | 159.0.4402.55 | 918 ms | 0 page / 0 console | `vfs-probe-desktop-edge.png` |
| iPhone Safari (iPhone 13 profile) | webkit | yes — device profile, not a physical iPhone | **BLOCKED** (OPFS check) | 27.2 | 312 ms | 0 page / 0 console | `vfs-probe-iphone-safari.png` |

What the probe actually exercises: on desktop Chrome, desktop Edge and the Pixel 7 profile all ten checks PASS (webgl-context, bridge-contract, idb-sparse-put-512mb, idb-random-read-seeks, idb-incomplete-file, idb-errors-and-closed, opfs-large-write-and-read, validate-magic, unity-vfs-adapter, cleanup). On the iPhone profile all IndexedDB checks and validate-magic pass, the adapter's sync reads/awaited read/close pass with the OPFS save reported blocked, and the OPFS file check is BLOCKED with the browser's refusal; overall profile status is BLOCKED.

- `webgl-context`: WebGL2 context (ANGLE/SwiftShader on Linux Chrome, ANGLE Microsoft Basic Render Driver D3D11 on Windows Edge, ANGLE Vulkan SwiftShader on Android profile, Apple GPU in WebKit); this is the harness browser's WebGL, not the Unity player's.
- `bridge-contract`: sources `idb,opfs`, chunk 4 194 304 bytes.
- `idb-sparse-put-512mb`: 512 MiB declared, 128 chunks, only 4 stored (IndexedDB sparse file, 64–130 ms).
- `idb-random-read-seeks`: magic at 0, middle at chunk 64, tail at last chunk, sparse boundary zeros, 40 random 64 KiB seeks, 64 KiB streamed range; fetched 51 of 128 chunks, largest fetch 4 194 304 B; writes/reads not whole-file.
- `idb-incomplete-file`: missing chunk 1 of a 16 MiB non-sparse file → `E_INCOMPLETE`.
- `idb-errors-and-closed`: `E_RANGE`, `E_CLOSED`, `E_NOT_FOUND`, `E_ACCESS` by code.
- `opfs-large-write-and-read`: 64 MiB written chunk by chunk (97–127 ms), head/middle/tail + 20 random 64 KiB seeks read, missing OPFS file `E_NOT_FOUND`; on WebKit 27.2 the OPFS directory refuses to open (`The operation failed for an unknown transient reason (e.g. out of memory)`) → recorded BLOCKED for this profile, not PASS and not FAIL.
- `validate-magic`: `VER2` at 0 accepted; `MZ` at 0 rejected and the bytes actually seen (`VE` at 0, because only two bytes were read for `MZ`) reported.
- `unity-vfs-adapter`: refresh → synchronous `stat`, preload → `preadPreloaded` synchronous read, awaited `pread`, `close`, OPFS save commit 8 bytes; on WebKit the OPFS save is reported blocked with the browser's OPFS refusal, while the IndexedDB sync reads/awaited read/close pass.
- `cleanup`: the synthetic IndexedDB files are removed.

Real-browser evidence comes from actual Chrome and Edge runs on the CI runners (jobs `156474665784` and `156474665746` at commit `2389a60`, both passed; earlier runs at `c695d91`/`50707073207` recorded PASS on Chrome and Edge as well). iPhone 13 and Pixel 7 are Playwright device profiles (WebKit and Chromium); they are not physical phones. No physical Android/iPhone was available, so no physical device is claimed.

## 5. CI workflow and evidence commits

- CI: the workflow runs are listed at https://github.com/pedrammokarrami/aigameria-v5.01/actions/workflows/gta-sa-webgl-spike.yml (the run whose report and evidence are verified here is https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50707073207; the final all-jobs-green run at commit `2389a60` is listed on the same workflow page).
- Workflow: `.github/workflows/gta-sa-webgl-spike.yml` on branch `feat/gta-sa-webgl-spike` (not in `main`), jobs:
  - `bridge`: four profiles (`desktop-chrome`, `android-chrome`, `iphone-safari`); installs Playwright 1.66.1 + Chromium/WebKit; serves `apps/web` on `127.0.0.1:4173` via Python static server; runs the probe; keeps artifact `spike-bridge-evidence`. WebKit runs under `xvfb-run` (without it the iPhone profile records itself BLOCKED).
  - `edge`: Windows runner, installed Edge channel; runs the probe; keeps `spike-edge-evidence`.
  - `unity-build`: checks `UNITY_LICENSE`; without it writes `unity-webgl-build.json` BLOCKED; with it clones the pinned SanAndreasUnity commit, initializes submodules, injects `AigameriaSpikeBuild`, builds with `game-ci/unity-builder@v4`; records files/output size; keeps artifact.
  - `report`: downloads all artifacts, copies only current-run probe JSON/PNG and unity build JSON, runs `scripts/playability/gta-sa-phase3-report.mjs`, writes `GTA-SA-PHASE3-REPORT.md`, commits only the report and evidence directory to the branch (never merges into main, never deploys).
- Fixes made during this phase (each a commit):
  - `5f3c08e`: `validateVaultFile` now records passing checks with `ok: true`, so a mismatch is reported as a finding; probe carries its own SVG icon; Playwright is 1.66.1.
  - `c695d91`: probe asserts the actual seen bytes (`VE`), browser console errors are recorded with their source URL; browser install tries `--with-deps`, then browsers alone, then Chromium alone on Ubuntu 26.04 where old `--with-deps` package names are gone.
  - `750588b`: WebGL build script asks `WebGLLinkerTarget.Wasm` (the project setting is Asm/asm.js); each job starts with a clean evidence directory; WebKit launches without Chromium-only flags and runs under `xvfb-run`.
  - `8c714e6`: the clean-evidence step declares `shell: bash` so it also works on the Windows runner.
  - `b1f428e`: OPFS refusal in WebKit is recorded BLOCKED with the browser's real error message, and the probe/test/report treat a BLOCKED profile as BLOCKED, not PASS and not FAIL.
- The last workflow run's report job writes the final `GTA-SA-PHASE3-REPORT.md` and `docs/game-playability/gta-sa-phase3/phase3-status.json` from these jobs; this validation file records the same evidence independently.

## 6. What still blocks real gameplay proof

1. **Unity licence**: add `UNITY_LICENSE` (or `UNITY_EMAIL` + `UNITY_PASSWORD` with a Personal/Pro licence) to the repository secrets; with it the `unity-build` job can clone SanAndreasUnity, run the injected WebGL2/IL2CPP/Wasm build and record real build logs, `.wasm`/`.data` size, file list and build time.
2. **Threading fallback**: make `LoadingThread`/`BackgroundJobRunner` work without C# threads in single-threaded WebGL (run jobs inline or confirm the actual `new Thread` behavior in a Wasm build); the 2020.3 docs say C# multithreading is not yet available even with threads support on.
3. **Networking**: give Mirror a WebGL WebSocket transport and make `NetManager`/`CustomNetworkManager` accept it (the prefab currently hard-wires Telepathy/KCP; `NetManager` throws on any other transport), and keep UDP `NetworkDiscovery` disabled for browser clients.
4. **VFS C# bridge**: add the `.jslib` + C# side that calls `window.AigameriaGtaVfs` (stat/open/preload/pread/close) and a loader path that consumes the Asset Vault Bridge's IndexedDB/OPFS files instead of `Directory.GetFiles`/`FileStream`/`FileBrowser` alone; mount real GTA SA files into the Emscripten virtual filesystem (MEMFS/IDBFS) with chunked reads, never copying the 5 GB game into memory or Git.
5. **Audio**: use non-streaming `AudioClip` creation for radio streams (`AudioClip.Create(..., false)` + `SetData`) or another WebGL-safe audio path; `AudioStream`'s streaming callback (`true`) is not supported on WebGL.
6. **Real GTA SA files**: supply a legally owned GTA San Andreas installation (e.g. `gta_sa.exe`, `models/gta3.img`, `data/`, `audio/`) through `GTA_SA_FILES_DIR` (not committed to Git); mount and verify IMG/DFF/TXD/IDE/IPL reads inside the container; then boot the Unity player from the Startup scene, enter gameplay, control the character, and capture a real screenshot and video.
7. **Physical devices**: run the built player on a real Android phone, a real iPhone and desktop Chrome/Edge to record real device performance, memory, WebGL2, storage and load-time results.
8. **Publication audit**: review or replace the game-derived `Assets/Resources/*.txt` and the unlicensed submodules (MirrorLite, UnityStandardAssets, NavMeshes, UGameCoreUtilities) before any public build; this phase makes no legal or publishing decision.

## 7. Bottom line

`SanAndreasUnity` is a viable technical candidate for GTA San Andreas in a Unity WebGL page only after the licence-gated build, the C# threading/network/VFS adaptations and real legal game files are provided. This phase proved the **Asset Vault Bridge** (chunked IndexedDB/OPFS random access and the synchronous `.jslib` adapter contract) in real desktop Chrome and Microsoft Edge, and recorded the build, mount, boot and gameplay stages honestly as **BLOCKED / NOT_RUN** — no playable GTA San Andreas claim is made yet, and no legal/licence/publication decision is taken here.
