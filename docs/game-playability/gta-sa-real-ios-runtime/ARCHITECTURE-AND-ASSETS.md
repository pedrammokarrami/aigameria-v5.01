# GTA San Andreas — real iOS web runtime: architecture, assets and legal audit

Status: **REAL GAMEPLAY VERIFIED in the preview browser (phone viewport, Chromium-based), NOT on a physical iPhone Safari** (2026-12-21). The hosted Gostown demo loaded — manifest from jsDelivr `@assets4` (200 `application/json`, CORS `*`) and 144 chunks from `raw.githubusercontent.com` (all 200 `application/zip`) — reached a 430×932 WebGL canvas with the HUD, and holding W moved the player and camera about 15–20 m; no JS errors. Loading took ~160–180 s (~22 fps background sample). Touch joystick drags/Jump, mouse look, save/load, reload, offline and memory are NOT TESTED. No game file is committed or distributed in AIGAMERIA.

## 1. How OpenSA runs GTA San Andreas

OpenSA (`https://github.com/Avatarchik/opensa`, formerly `AlexSergey/opensa`, AGPL-3.0) is an Nx +
npm-workspaces monorepo (see `docs/architecture.md` at the opensa clone):

| Package | Role |
| --- | --- |
| `apps/web` (`@opensa/web`) | React shell (`ui/shell/`), `game-config.tsx`, game surface (`ui/canvas-host.tsx`), controls |
| `apps/viewer` | Standalone object / vehicle / character viewers (`viewer.html`) |
| `packages/renderware` | DFF/TXD/COL, IDE/IPL/DAT/GXT parsers, archive (IMG) and three.js builders |
| `packages/game` | engine, ECS, streaming, character, vehicle, physics, time, weather, zones |
| `packages/loaders` | `AssetFetchLoader` (downloads chunk archives → Cache Storage) and `AssetLocalLoader` (reads a user-picked GTA install via `showDirectoryPicker`) |
| `packages/vfs` | unzip (fflate) → `AssetFileSystem`, the seam the game reads |
| `packages/game-build` + `scripts/build-game.ts` | offline partitioning of `game-src/<game>/` into chunks + `manifest.json` |
| `tools/*` | offline map optimizer, LOD generator, vehicle optimizer, timecyc builder, rw-codec |

Boot flow: menu lists `GAME_CONFIG` entries (`game-config.tsx`) — **nothing downloads before a game is
picked**. A `fetch` game shows its disclaimer, then downloads all groups behind one progress screen; a
`local` game opens the folder prompt (with its disclaimer), the loader gets a `FileSystemDirectoryHandle`,
scans it for the install files and loads the same VFS from there. Loading → warmup (canvas host builds the
`Game` and `GtaSaWorldAdapter`) → playing; Esc pauses.

Runtime dependencies (root `package.json`): `three` 0.177, `@dimforge/rapier3d-compat` 0.19.3, `bitecs`
0.4.0, `postprocessing` 6.39.1, `fflate` 0.8.3, `react` 19.1; build: Vite 8 + TypeScript 6.

**Mobile/touch already in the engine (code read, NOT device-tested):**
`apps/web/src/ui/controls/touch-controls.tsx` mounts on coarse-pointer devices (`is-touch-device.ts`):
a move `Joystick`, a look `Joystick`, `Jump` and `Enter` `ActionButton`s, and `usePinchZoom`; a mouse
pointer lock handles look on desktop; camera follow/zoom lives in `packages/game` core.
`canvas-host.tsx` mounts `TouchControls` only on touch devices.

## 2. Chunk, asset and manifest configuration

`scripts/build-game.ts` (read at the opensa clone):

- Source: `game-src/<game>/` with `data/` (gta.dat, IDE, IPL, dat, cfg), `models/gta3.img` (primary; every
  other `models/*.img` is an override/fallback, e.g. Gostown's `gostown6.img`), `anim/`, `player/`,
  `vehicles/`.
- Output: `static/games/<game>-<package version>/manifest.json` + content-hashed chunk zips.
- Groups and cache policy (`CACHED`): `data` (`cached: false` — always re-fetched, liveness probe),
  `models`, `textures`, `others` (`cached: true`).
  - `data`: loose `data/` files (ide/ipl/dat/cfg/zon).
  - `models`: referenced `.dff` + every `.col` from `gta3.img` (and override imgs).
  - `textures`: referenced `.txd`.
  - `others`: every `.ipl`/`.ifp`/`.dat` from the imgs + loose anim/text.
- Chunking: `scripts/game-build/chunk.ts` — stable `fnv1a(name) % N` buckets, `N = ceil(total / 50MB)`;
  an entry's bucket depends only on its own name + N, so other chunks keep their content hashes/cache.
- Manifest JSON shape (`scripts/build-game.ts`): `{ "chunks": { "data": [...], "models": [...],
  "others": [...], "textures": [...] }, "game": "<name>", "version": "<game>-<package version>" }`; each
  chunk is `{ "bytes", "cached", "entries", "file", "hash" }`. `BuildManifest` in
  `packages/loaders/src/manifest.ts`.
- Manifest URL in the client: `${BASE}/games/${game}-${__APP_VERSION__}/manifest.json` (`__APP_VERSION__` is
  `package.json` `version`, currently 0.2.0), `BASE` = `VITE_STATIC_URL`.

### Gostown game entry (`apps/web/src/game-config.tsx`)

`gostown`: `assetLoader: 'fetch'`, `devOnly: true`, `mainCharacter: 'BMYPOL1'`, `vehicles: ['admiral',
'comet']`, `playerSpawn: [1531.15, -1271.89, 581.74]`, `teleports: [{ Downtown }]`, `loadGame: { radius:
400, startMinutes: 360, weather: 'EXTRASUNNY_SMOG_LA' }`, `vehiclesSpawn` at 1528.91/-1279.5 and
1534.33/-1279.93. It needs **`game-src/gostown/`** built with `npm run build:game:gostown` →
`static/games/gostown-0.2.0/`. Per `deploy/README.md`, Gostown is dev-only and its chunks must be uploaded
to the static host, not the public CDN; the repository ships no game assets (`static/` is gitignored; `git
log` shows commit `6b50868` "chore: drop assets" removed the previously committed `static/viewer/`; no
`static/games/` ever existed in git; opensa has no releases).

### `VITE_STATIC_URL` — failures found and fixed in the clone

- A build without `VITE_STATIC_URL` built `/undefined/games/gostown-0.2.0/manifest.json` → **404**
  (observed in the preview: `Error: manifest fetch failed: 404`, no canvas ever created).
- Fixed in the opensa clone (`fix/gta-sa-opensa-static-base`, commits `6ce87a0`, `763804b`, `bc44202`):
  - `apps/web/src/ui/static-base.ts` resolves the base as `?static=` query parameter → saved
    `opensa.static-url` (localStorage) → build-time `VITE_STATIC_URL` → same origin, trailing slashes
    stripped; used by `use-asset-boot.ts` and `canvas-host.tsx`.
  - Gostown's menu button is **disabled** with its reason when no static base is configured;
    the local-only gate and disclaimer now say the folder picker needs Chrome on desktop or Android
    (Safari has no `showDirectoryPicker`, `typeof window.showDirectoryPicker === 'undefined'` in the
    iPhone Safari-class preview browser).
- Real HTTP responses verified (2026-12-21):
  - Old host `https://opensa.cc/static/games/gostown-0.2.0/manifest.json` → **HTTP 200,
    content-type text/html, 6923 bytes — the opensa.cc "Project closed" page, not JSON.** opensa.cc says
    the project lived 4 June–25 August 2026 and the source code and demo are no longer available.
  - Rebuilt preview `https://opensa-ipqs--preview.freemilk.app/games/gostown-0.2.0/manifest.json` →
    **HTTP 404, text/plain "Not found"** (no chunks hosted at `/games/` on the preview).
  - The preview's page manifest `/site.webmanifest` → HTTP 200 `application/manifest+json` (that is the
    app manifest, not the game archive).
  - Preview framing: `fetch(location.href)` → no `X-Frame-Options`, no CSP, no COOP; a phone-viewport
    iframe pointing at the page loaded and painted the full OpenSA menu (no framing block).
  - `https://gta.galavic.world/` (the INXANITY archive's link for GTA SA) → Cloudflare **Error 1027**
    (Worker plan limit) at check time — not verifiable now.

## 3. Legal / asset-license audit

| Item | Where | License / status |
| --- | --- | --- |
| OpenSA code | `Avatarchik/opensa` (fork `pedrammokarrami/opensa`, `opensa-gostown`) | **AGPL-3.0** (Copyright 2026 Aleksandrov Sergey). AIGAMERIA frames the build, does not copy its code; a public hosting fork satisfies "offer its source" for a network service. |
| GTA San Andreas game assets | User's own install | Rockstar/Take-Two copyrighted; **never committed, downloaded or uploaded**; the visitor picks their own install folder inside OpenSA. |
| Gostown Paradise mod | ModDB "Gostown Paradise v.66c RC2" (`GPHQ_0.066c.exe`, 137,970,568 B, MD5 2048ac78b7eea189b539b533d3801b15, added 2008-02-12, uploader ParoXum); Internet Archive item `gphq-0.053` (`GPHQ_0.053.rar`, 356,990,301 B, 163 files, MD5 23251de4e272261265d484b181895f7a; `GPHQ_0.066c.exe` same MD5); MixMods "Gostown Paradise (0.066c RC2 REPACK ModLoader)" by Junior_Djjr, 21 Apr 2021 (Google Drive `1S0eIUow6B8v7HTtsqRQVkJ0PA6SISTm-`, ~92MB; quota exceeded at check) | **No explicit license field found** on the ModDB page; the OpenSA author's blog calls it "a freely distributable global mod — Gostown Paradise, which contains no original assets (and the ones that were there, I cut out)". That is the author's statement, not a formal license; the mod's own files must be checked before publishing. One committed mod fixture exists in OpenSA tests (`tests/custom/character/gostown-bmypol1.dff`). |
| `static/games/gostown-0.2.0/` chunks | not yet built/hosted | must be built from a legal Gostown Paradise source and checked for original GTA assets; publishing blocked until the license is verified. |

## 4. Hosting (done)

- Built the Gostown chunks in GitHub Actions on the public fork `pedrammokarrami/opensa-gostown`:
  job [156977585855](https://github.com/pedrammokarrami/opensa-gostown/actions/runs/50859593485/job/156977585855)
  (all steps passed; GPHQ_0.066c.exe from the Internet Archive → extracted → our minimal peds.ide /
  ped.ifp → build → orphan `assets4` branch → verify).
- The manifest lives on jsDelivr (HTTP 200, `application/json`, CORS `*`):
  `https://cdn.jsdelivr.net/gh/pedrammokarrami/opensa-gostown@assets4/static/games/gostown-0.2.0/manifest.json`
  and its 144 chunk URLs point at `raw.githubusercontent.com/.../assets4/...` (browser fetch worked for
  every chunk in the final run; raw exposes no `Access-Control-Allow-Origin` header but the browser fetch
  succeeded). This avoids jsDelivr's per-package 50MB / per-file 20MB 403s.
- The client defaults to that `@assets4` static base (overridable with `VITE_STATIC_URL`, `?static=` or
  `localStorage['opensa.static-url']`; `?manifest=` / `opensa.manifest-url` points at a manifest directly).
  The preview host strips query strings, so the default base is what makes its menu work.
- **Final run:** 145 fetches (1 manifest + 144 chunks), statuses all 200, types `application/json` ×1 and
  `application/zip` ×144, zero 4xx/5xx/network errors; canvas 860×1864 device px (430×932 CSS, DPR 2);
  HUD clock 06:10 → 06:24 → 06:37, Move/Look joysticks, Jump, Fullscreen; W moved the character/camera
  from the sidewalk onto the road facing the tunnel. Screenshots: [`gostown-loaded-canvas-hud.jpg`](./gostown-loaded-canvas-hud.jpg),
  [`gostown-after-holding-w-2s.jpg`](./gostown-after-holding-w-2s.jpg), [`gostown-settled-after-w-released.jpg`](./gostown-settled-after-w-released.jpg).
- **Still not tested:** a physical iPhone Safari (the preview browser was Chromium-based in a phone viewport),
  touch joystick drags / Jump taps, mouse look, Enter, save/load, reload/offline, in-game memory and
  foreground FPS. Load time (~160–180 s) is the main performance issue (144 chunks).
