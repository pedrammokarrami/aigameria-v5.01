# AIGAMERIA — GTA San Andreas Phase 3: the WebGL feasibility spike

Written 2026-12-21T01:40:50.332Z on branch `feat/gta-sa-webgl-spike`. Not merged into `main`, never deployed.

## Outcomes

Two separate outcomes, from the evidence in `docs/game-playability/gta-sa-phase3/` only:

| outcome | status | why |
|---|---|---|
| A. WEBGL_RUNTIME_READY | **BLOCKED** | no UNITY_LICENSE secret is configured, so no licensed Unity editor could build the WebGL player; iphone-safari is BLOCKED: blocked checks: opfs-large-write-and-read |
| B. GTA_SA_PLAYABLE | **BLOCKED** | no real GTA San Andreas game play evidence was written: no legally owned GTA_SA_FILES_DIR was supplied and no engine booted the real files; the real files were not imported, inspected (IMG/DFF/TXD), booted, played or captured (no screenshot, no video, no entry into gameplay) |

A PASS on B means a real, legally owned GTA San Andreas copy was imported, booted and played in the browser, with a screenshot or video of the gameplay. Nothing here claims a playable game without that evidence, and no external iframe or stream stands in for a boot.

No final product decision is made: the answer waits on the Unity licence and on the real-file tests.

## 1. Source audit — SanAndreasUnity

| item | value |
|---|---|
| repository | `in0finite/SanAndreasUnity` (upstream `GTA-ASM/SanAndreasUnity`) |
| commit | `f685c437f48721afc0787f27d22c85d96e8684c7` (2022-09-30, `dev` branch; the tree is the commit's own) |
| Unity version | `2020.3.26f1` (revision `7298b473bc1a`, ProjectSettings/ProjectVersion.txt) |
| repository licence | MIT — LICENSE: copyright 2015 James King |
| what the README says | reimplementation of GTA San Andreas in Unity; the first run asks for the path to a GTA installation and the player must own GTA; tested on Linux, Windows, Mac and Android; Mono and IL2CPP |
| native/managed plugins in the repo | `Assets/Plugins/NVorbis.dll`, `Assets/Plugins/Newtonsoft.Json.dll` — managed DLLs whose IL2CPP/WebGL behaviour is not proven by this spike |
| C#/dependency compatibility | not compiled in this spike unless `unity-webgl-build.json` says PASS; the submodules below are the dependency audit |

### Submodules (every one audited)

| path | repository | commit | licence | note |
|---|---|---|---|---|
| `Assets/MirrorLite` | `GTA-ASM/MirrorLite` | `98787809637f08a8dd4aa39163340f0faf29cd6a` | no licence file in the repository (GitHub reports none) | must be reviewed before distribution |
| `Assets/UnityStandardAssets` | `GTA-ASM/UnityStandardAssets` | `c5d2f860cad8fbe1f535261d305578ef25fe1a67` | no licence file in the repository (GitHub reports none) | must be reviewed before distribution |
| `Assets/NavMeshes` | `GTA-ASM/NavMeshes` | `5d677c959befb9789e5610451a61eea52542f142` | no licence file in the repository (GitHub reports none) | must be reviewed before distribution |
| `Assets/NetworkDiscoveryUnity` | `in0finite/NetworkDiscoveryUnity` | `b961d7b8b387cb53255078dcaad480286817d7ab` | MIT | none recorded |
| `Assets/UGameCoreUtilities` | `in0finite/UGameCoreUtilities` | `f2ed4500c5bd1ecbe89dc3d3998d660b6b010af1` | no licence file in the repository (GitHub reports none) | must be reviewed before distribution |

Three submodules carry no licence file (MirrorLite, UnityStandardAssets, NavMeshes) and one more (UGameCoreUtilities) does too: they must be reviewed or replaced before any published build. `NetworkDiscoveryUnity` is MIT.

### Game-derived data in `Assets/Resources`

The repository ships text data that looks extracted from the game; it is the user's job to keep only what they legally own. These are the files the source audit found:

| file | size |
|---|---|
| `Assets/Resources/ALSF1.txt` | 56.8 KiB (58164 bytes) |
| `Assets/Resources/ALSF2.txt` | 73.8 KiB (75532 bytes) |
| `Assets/Resources/CALVERT1.txt` | 43.6 KiB (44596 bytes) |
| `Assets/Resources/CALVERT2.txt` | 71.2 KiB (72911 bytes) |
| `Assets/Resources/SALS.txt` | 28.8 KiB (29474 bytes) |
| `Assets/Resources/TDZ.txt` | 54.9 KiB (56175 bytes) |
| `Assets/Resources/Data/auxanimgrp.txt` | 2.3 KiB (2337 bytes) |

They stay in the repository and in the spike build, and are recorded in the build evidence (`resourcesTextFiles`); they must be audited, removed or replaced before any build is published. The spike build is an artifact of this run, not a publication.

### Unity licence and WebGL publication conditions

- Unity is proprietary: building a WebGL player needs an activated Unity licence (a `UNITY_LICENSE` secret for the workflow, or a licensed editor). Without it the build is BLOCKED.
- WebGL output is static files (`index.html`, `Build/*.js`, `*.wasm`, `*.data`) served from the same origin; the player needs no server-side code and no file hosting service.
- IL2CPP/Emscripten emits WebAssembly; the build is C# to WebAssembly, so native plugins and managed DLLs must be WebGL-compatible.
- Single-threaded first: with threads off the build does not need SharedArrayBuffer, so it does not need COOP/COEP headers. If threads are enabled later, the host must send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.
- WebGL2 (OpenGL ES 3) requires a browser with WebGL2; iOS Safari and low-memory phones impose memory limits on the wasm heap and on the file data.
- `Assets/Resources/*.txt` game-derived data must be audited before publication; the repository is MIT but its content licence is not settled by that alone.

## 2. The real Unity WebGL build

| item | value |
|---|---|
| status | **BLOCKED** |
| recorded at | 2026-12-21T01:39:33.816Z |
| project commit | `f685c437f48721afc0787f27d22c85d96e8684c7` |
| Unity version | `2020.3.26f1` |
| scripting backend | IL2CPP |
| WebGL | WebGL2 |
| threads | off (single-threaded first) |
| output | static files, no server code |
| compression | Disabled |
| scene | `Assets/Scenes/Startup.unity` |
| output size | 0 B (0 bytes) |
| files | 0 listed |
| build time | not measured |
| reasons | no UNITY_LICENSE secret is configured, so no licensed Unity editor could build the WebGL player |

Note: `unity-webgl-build.json` has no `buildMs` field unless the job recorded one; the build time is reported as "not measured" when it is absent, never guessed.

## 3. Asset Vault Bridge

An independent JavaScript module, `apps/web/game-player/gta-sa-vfs-bridge.js`, over the Asset Vault files a visitor imported and owns. It is not a game file and it uploads nothing.

- **Two sources, one contract**: IndexedDB (metadata in `files`, one record per chunk in `chunks`) and OPFS (`navigator.storage.getDirectory`, read through `Blob.slice`). The probe page `apps/web/game-player/gta-sa-vfs-probe.html` exercises both from a real browser.
- **Chunked random access**: 4 MiB chunks. `openVaultRead(gameId, path)` returns a reader with `stat()`, `readAt(offset, length)`, `readRange(offset, length, step)` (an async generator) and `close()`. It never keeps the whole file: every read fetches only the chunks it covers, and `stats.largestFetch` / `stats.chunksFetched` prove it in the probe.
- **Large synthetic test files**: a 512 MiB sparse file in IndexedDB with only four chunks stored, and a 64 MiB file written chunk by chunk in OPFS. The test addresses every offset at random, seeks repeatedly and checks the sparse boundary, the middle and the tail markers.
- **Incomplete and missing data**: a non-sparse file whose chunk is missing answers `E_INCOMPLETE`; a missing file answers `E_NOT_FOUND`; a range outside the file answers `E_RANGE`; a read after `close()` answers `E_CLOSED`; a storage read that throws answers `E_ACCESS`; a browser without a source answers `E_UNAVAILABLE`.
- **Static validation**: `validateVaultFile(reader, [{ offset, magic }])` checks bytes at offsets (e.g. `VER2` at 0 for an IMG archive, `MZ` at 0 for an executable) and reports the bytes it actually saw.
- **No server-side file hosting**: all reads and writes stay in the browser; nothing is uploaded and no URL is fetched for the data.

### Browser evidence

| profile | browser | emulated | status | browser version | probe load | page / console errors | evidence |
|---|---|---|---|---|---|---|---|
| Android Chrome (Pixel 7 profile) | chromium | yes — device profile, not a physical device | **PASS** | 161.0.8219.4 | 497 ms | 0 page / 0 console | vfs-probe-android-chrome.png |
| Google Chrome, desktop | chromium | no | **PASS** | 159.0.8154.58 | 1421 ms | 0 page / 0 console | vfs-probe-desktop-chrome.png |
| Microsoft Edge, desktop | chromium | no | **PASS** | 159.0.4402.55 | 1048 ms | 0 page / 0 console | vfs-probe-desktop-edge.png |
| iPhone Safari (iPhone 13 profile) | webkit | yes — device profile, not a physical device | **BLOCKED** | 27.2 | 312 ms | 0 page / 0 console | vfs-probe-iphone-safari.png |

### Android Chrome (Pixel 7 profile)

- note: Chromium with Playwright's Pixel 7 device profile: Android Chrome emulation, not a real Android device
- browser: 161.0.8219.4 (chromium)
- user agent: `Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/161.0.8219.4 Mobile Safari/537.36`
- WebGL context: webgl2 — WebGL 2.0 (OpenGL ES 3.0 Chromium) — ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)
- sources available: IndexedDB yes, OPFS yes
- checks:

| check | status | detail | metrics |
|---|---|---|---|
| webgl-context | PASS | webgl2 — WebGL 2.0 (OpenGL ES 3.0 Chromium) — ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) | {"renderer":"ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)","vendor":"Google Inc. (Google)"} |
| bridge-contract | PASS | sources: idb, opfs; chunk 4194304 bytes |  |
| idb-sparse-put-512mb | PASS | 536870912 bytes, 128 chunks, 4 stored | {"ms":51,"meta":{"heapBytes":19300000,"limitBytes":3760000000}} |
| idb-random-read-seeks | PASS | magic, half, tail, sparse boundary, 40 random 64 KiB seeks, 64 KiB streamed range; fetched 51 of 128 chunks, largest fetch 4194304 bytes | {"firstReadsAndRangeMs":30,"seekBytes":2621440,"chunksFetched":51,"largestFetch":4194304,"meta":{"heapBytes":19300000,"limitBytes":3760000000}} |
| idb-incomplete-file | PASS | chunk 1 of a 16 MiB file is missing: E_INCOMPLETE |  |
| idb-errors-and-closed | PASS | E_RANGE, E_CLOSED, E_NOT_FOUND and E_ACCESS are reported by code |  |
| opfs-large-write-and-read | PASS | 64 MiB written chunk by chunk in 79 ms; head, middle, tail and 20 random 64 KiB seeks read; fetched 24 chunks; missing file: E_NOT_FOUND | {"writeMs":79,"readMs":119,"largestFetch":4194304,"meta":{"heapBytes":19300000,"limitBytes":3760000000}} |
| validate-magic | PASS | VER2 at 0 accepted, MZ at 0 rejected (it saw "VE" at 0) |  |
| unity-vfs-adapter | PASS | sync preloaded read, awaited read, close; save staged and committed in OPFS (8 bytes) |  |
| cleanup | PASS | the synthetic IndexedDB files were removed |  |

### Google Chrome, desktop

- note: the installed Google Chrome channel on the desktop viewport
- browser: 159.0.8154.58 (chromium, channel chrome)
- user agent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36`
- WebGL context: webgl2 — WebGL 2.0 (OpenGL ES 3.0 Chromium) — ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)
- sources available: IndexedDB yes, OPFS yes
- checks:

| check | status | detail | metrics |
|---|---|---|---|
| webgl-context | PASS | webgl2 — WebGL 2.0 (OpenGL ES 3.0 Chromium) — ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) | {"renderer":"ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)","vendor":"Google Inc. (Google)"} |
| bridge-contract | PASS | sources: idb, opfs; chunk 4194304 bytes |  |
| idb-sparse-put-512mb | PASS | 536870912 bytes, 128 chunks, 4 stored | {"ms":176,"meta":{"heapBytes":19413465,"limitBytes":4395630592}} |
| idb-random-read-seeks | PASS | magic, half, tail, sparse boundary, 40 random 64 KiB seeks, 64 KiB streamed range; fetched 51 of 128 chunks, largest fetch 4194304 bytes | {"firstReadsAndRangeMs":32,"seekBytes":2621440,"chunksFetched":51,"largestFetch":4194304,"meta":{"heapBytes":65504961,"limitBytes":4395630592}} |
| idb-incomplete-file | PASS | chunk 1 of a 16 MiB file is missing: E_INCOMPLETE |  |
| idb-errors-and-closed | PASS | E_RANGE, E_CLOSED, E_NOT_FOUND and E_ACCESS are reported by code |  |
| opfs-large-write-and-read | PASS | 64 MiB written chunk by chunk in 134 ms; head, middle, tail and 20 random 64 KiB seeks read; fetched 24 chunks; missing file: E_NOT_FOUND | {"writeMs":134,"readMs":121,"largestFetch":4194304,"meta":{"heapBytes":48674128,"limitBytes":4395630592}} |
| validate-magic | PASS | VER2 at 0 accepted, MZ at 0 rejected (it saw "VE" at 0) |  |
| unity-vfs-adapter | PASS | sync preloaded read, awaited read, close; save staged and committed in OPFS (8 bytes) |  |
| cleanup | PASS | the synthetic IndexedDB files were removed |  |

### Microsoft Edge, desktop

- note: the installed Microsoft Edge channel on the desktop viewport
- browser: 159.0.4402.55 (chromium, channel msedge)
- user agent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0`
- WebGL context: webgl2 — WebGL 2.0 (OpenGL ES 3.0 Chromium) — ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)
- sources available: IndexedDB yes, OPFS yes
- checks:

| check | status | detail | metrics |
|---|---|---|---|
| webgl-context | PASS | webgl2 — WebGL 2.0 (OpenGL ES 3.0 Chromium) — ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) | {"renderer":"ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)","vendor":"Google Inc. (Google)"} |
| bridge-contract | PASS | sources: idb, opfs; chunk 4194304 bytes |  |
| idb-sparse-put-512mb | PASS | 536870912 bytes, 128 chunks, 4 stored | {"ms":223,"meta":{"heapBytes":19426006,"limitBytes":4395630592}} |
| idb-random-read-seeks | PASS | magic, half, tail, sparse boundary, 40 random 64 KiB seeks, 64 KiB streamed range; fetched 51 of 128 chunks, largest fetch 4194304 bytes | {"firstReadsAndRangeMs":15,"seekBytes":2621440,"chunksFetched":51,"largestFetch":4194304,"meta":{"heapBytes":65505070,"limitBytes":4395630592}} |
| idb-incomplete-file | PASS | chunk 1 of a 16 MiB file is missing: E_INCOMPLETE |  |
| idb-errors-and-closed | PASS | E_RANGE, E_CLOSED, E_NOT_FOUND and E_ACCESS are reported by code |  |
| opfs-large-write-and-read | PASS | 64 MiB written chunk by chunk in 47 ms; head, middle, tail and 20 random 64 KiB seeks read; fetched 24 chunks; missing file: E_NOT_FOUND | {"writeMs":47,"readMs":112,"largestFetch":4194304,"meta":{"heapBytes":35888001,"limitBytes":4395630592}} |
| validate-magic | PASS | VER2 at 0 accepted, MZ at 0 rejected (it saw "VE" at 0) |  |
| unity-vfs-adapter | PASS | sync preloaded read, awaited read, close; save staged and committed in OPFS (8 bytes) |  |
| cleanup | PASS | the synthetic IndexedDB files were removed |  |

### iPhone Safari (iPhone 13 profile)

- note: WebKit with Playwright's iPhone 13 device profile: iOS Safari emulation, not a real iPhone
- browser: 27.2 (webkit)
- user agent: `Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1`
- WebGL context: webgl2 — WebGL 2.0 — Apple GPU
- sources available: IndexedDB yes, OPFS yes
- reasons: blocked checks: opfs-large-write-and-read
- checks:

| check | status | detail | metrics |
|---|---|---|---|
| webgl-context | PASS | webgl2 — WebGL 2.0 — Apple GPU | {"renderer":"Apple GPU","vendor":"Apple Inc."} |
| bridge-contract | PASS | sources: idb, opfs; chunk 4194304 bytes |  |
| idb-sparse-put-512mb | PASS | 536870912 bytes, 128 chunks, 4 stored | {"ms":64,"meta":null} |
| idb-random-read-seeks | PASS | magic, half, tail, sparse boundary, 40 random 64 KiB seeks, 64 KiB streamed range; fetched 51 of 128 chunks, largest fetch 4194304 bytes | {"firstReadsAndRangeMs":33,"seekBytes":2621440,"chunksFetched":51,"largestFetch":4194304,"meta":null} |
| idb-incomplete-file | PASS | chunk 1 of a 16 MiB file is missing: E_INCOMPLETE |  |
| idb-errors-and-closed | PASS | E_RANGE, E_CLOSED, E_NOT_FOUND and E_ACCESS are reported by code |  |
| opfs-large-write-and-read | BLOCKED | OPFS is unavailable in this browser session (the browser refused its directory): OPFS refused its directory: The operation failed for an unknown transient reason (e.g. out of memory). |  |
| validate-magic | PASS | VER2 at 0 accepted, MZ at 0 rejected (it saw "VE" at 0) |  |
| unity-vfs-adapter | PASS | sync preloaded read, awaited read, close; OPFS save blocked in this browser session: The operation failed for an unknown transient reason (e.g. out of memory). |  |
| cleanup | PASS | the synthetic IndexedDB files were removed |  |

_Physical devices_: the Pixel 7 and iPhone 13 profiles are Playwright device profiles in Chromium and WebKit; they are not a physical Android phone or a physical iPhone. A run on a physical device must be recorded separately before claiming those devices.

## 4. Runtime integration — the Unity WebGL VFS adapter

`apps/web/game-player/gta-sa-unity-vfs-adapter.js` is the JavaScript side of a Unity WebGL VFS adapter. Unity calls a `.jslib` function synchronously from its own loop, so the adapter preloads the chunks a frame needs and copies them out synchronously:

- `refresh(paths)` loads the path to size index so `stat(path)` is synchronous.
- `open(path)` gives a descriptor for one vault file (IndexedDB by default, OPFS when chosen).
- `preload(fd, offset, length)` brings the covered chunk into the adapter buffer (a bounded slot cache); `preadPreloaded(fd, offset, length)` copies it out synchronously for the `.jslib` call; `pread(fd, offset, length)` is the same read as a Promise; `close(fd)` ends it.
- `beginSave(path)` stages a save chunk by chunk in OPFS under `aigameria-saves/`, `commit(size)` fixes its size and closes it, `abort()` abandons it. Save data never leaves the device.
- File validation: `validateVaultFile` (magic bytes at offsets) and the manifest check `checkVaultForManifest` in `asset-boot.js` (paths, sizes and signatures).
- Input paths: keyboard, mouse and gamepad belong to the Unity player (`keymap.js` / the player page); the adapter only handles file reads and save writes.
- No server-side file hosting: the adapter reads from IndexedDB/OPFS in the page; the static build is served from the same origin.

The matching `.jslib`/C# declarations are recorded at the top of the adapter module (`AigameriaVfs_Stat`, `AigameriaVfs_Open`, `AigameriaVfs_Preload`, `AigameriaVfs_Pread`, `AigameriaVfs_Close`) and installed as `window.AigameriaGtaVfs`.

## 5. Real game validation (B. GTA_SA_PLAYABLE)

**BLOCKED** — no `gta-sa-playable.json` was written: the visitor's legal GTA San Andreas files (`GTA_SA_FILES_DIR`) were not supplied and no engine booted the real files. No IMG/DFF/TXD was imported or inspected, no real game booted, and no screenshot or video of gameplay exists. This report claims no playable game.

## 6. Git safety, limitations and what comes next

- Branch: `feat/gta-sa-webgl-spike`; the backup branch `backup/gta-sa-phase3-before` points at the earlier `mission/playable-expansion` base. `main` is untouched; nothing is merged or deployed.
- Only the bridge, the probe page, the adapter, the Asset Vault list helper (`asset-vault.js`), the static test server and its catalog, the browser test, the report script and this workflow are added; no game files are committed.
- The report job commits only `GTA-SA-PHASE3-REPORT.md` and `docs/game-playability/gta-sa-phase3/` to this branch.
- Not checked here: real phones, a licensed Unity build (unless `unity-webgl-build.json` says PASS), IL2CPP compatibility of the managed plugins, and any real GTA San Andreas file.
- Next: add a Unity licence (`UNITY_LICENSE` secret) so the WebGL build job can build; supply a legal `GTA_SA_FILES_DIR` for the real boot and gameplay evidence; audit or replace `Assets/Resources/*.txt` and the unlicensed submodules before publishing.
