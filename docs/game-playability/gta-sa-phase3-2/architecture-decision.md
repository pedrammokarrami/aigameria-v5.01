# GTA SA Phase 3.2 — architecture decision

Status: recommendation based on measured evidence; no merge/deploy; no engine rewrite.

## Options compared

| Criterion | A. SanAndreasUnity browser port | B. Independent RenderWare-compatible browser runtime (current clean-room) | C. Hybrid |
|---|---|---|---|
| Actual game compatibility | Unity has the real game logic/scripts and would be closest to GTA SA, but **no WebGL build exists**: `BUILD_BLOCKED` (no `UNITY_LICENSE`). C# threads, Mirror sockets, System.IO loaders and streaming audio are unresolved. | Reads IMG/DFF/TXD/IDE/IPL and draws the map; **no** collision, character, vehicles, NPC, audio or missions. It is a map viewer today, not GTA SA gameplay. | Port SanAndreasUnity gameplay pieces into the clean-room runtime or use Unity only for map/data loading; adds integration complexity. |
| Development effort | High: Unity licence, compile fixes, threading, transport, VFS loader, Android/iOS build; all untested. | Moderate: plain JavaScript; add collision, walker, audio, vehicles in small steps; readers already tested on synthetic fixtures. | Highest: two runtimes and a bridge contract. |
| Legal requirements | Unity licence; MIT SanAndreasUnity; **four submodules need review** (UnityStandardAssets, NavMeshes, UGameCoreUtilities have no licence file; MirrorLite is MIT); `Assets/Resources/*.txt` are game-derived. | Clean-room readers from public GTMods documentation (CC BY 4.0); no game code or game data shipped; user's game files stay in the browser. | Both sets of requirements. |
| Browser support | WebGL2 with WASM; C# threading is not available in Unity 2020.3 WebGL (docs) even when threadsSupport is on; networking needs a WebSocket transport. | Plain WebGL2 JavaScript; runs in Chrome, Edge, Android Chrome and WebKit; IndexedDB fallback; Edge visual bug still open. | Both problems plus bridge. |
| Performance | Unknown until a build exists; WASM size/time not measured; 256 MB old memory setting is deprecated for Wasm. | Synthetic fixture fast (pixels in ~1.2 s load; 37 fps Chrome HUD); real-flow performance not measured; chunked 4 MiB reads; model budget 3/frame. | Extra overhead. |
| Mobile feasibility | Unknown; Android/iOS builds require Unity mobile support and large memory. | Plain web page with IndexedDB; Pixel/iPhone emulated profiles PASS synthetic; physical phones not tested; OPFS not available in WebKit headless. | Higher memory because of both runtimes if shipped together. |
| Long-term maintenance | Large C# engine plus Unity version upgrades, threading/network ports. | Small, readable JS runtime; each reader has a regression fixture; must rebuild the gameplay systems that Unity already has. | Most maintenance. |

## Evidence

- SanAndreasUnity source audit: `GTA-SA-RUNTIME-ADR.md`, `GTA-SA-WEBGL-RUNTIME-VALIDATION.md`; build blocked (`docs/game-playability/gta-sa-phase3/unity-webgl-build.json`); compatibility source committed at `5106d48` but **uncompiled and not wired** into Loader.
- Clean-room runtime: `runtime-evidence.json` — synthetic PASS on Chrome/Chromium/Pixel 7/iPhone 13; Edge automated PASS but white canvas; real BLOCKED. `gta-sa-rw-formats.js` test fixtures: IMG/DFF/TXD/IDE/IPL.
- No real GTA SA files are available on this device or CI (`gta_sa.exe`, `models/gta3.img`, `data/gta.dat` absent); mount evidence is MOUNT_BLOCKED.

## Recommendation

**B — keep the independent RenderWare-compatible browser runtime as the primary path**, and keep the Unity port as an optional future path only after `UNITY_LICENSE` and compile/threading/network/VFS proofs exist. The measured evidence does not justify rewriting the engine; the clean-room runtime already decodes the documented formats and runs in every tested browser. Do not claim GTA SA gameplay until real game files are mounted (Phase 3.2 remains incomplete).

Next implementation steps on option B:
1. Mount a legal GTA SA folder and record real inventory/evidence (Phase 3.2 DoD).
2. Add COL2/COL3 collision and a first-person walker; add a real player/entity (`models/player/*` support).
3. Add audio (Web Audio), vehicles/NPCs later; keep the 4 MiB chunked vault.
4. Re-check Edge WebGL visual; test a physical Android and iPhone.

A Unity build remains `BUILD_BLOCKED` until a licence exists; no compatibility claim is made before a successful build.
