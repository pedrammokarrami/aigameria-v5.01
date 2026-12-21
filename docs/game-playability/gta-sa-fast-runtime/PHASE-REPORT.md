# GTA San Andreas — real gameplay verification report

**Update (latest preview):** the OpenSA menu now disables `RUN GOSTOWN PARADISE [WEB]` and says why
(its built archives are not hosted at `VITE_STATIC_URL`; the old opensa.cc host closed), so the broken
manifest no longer leads to an error screen. The local-only gate now says that the folder picker needs
Chrome on desktop or Android (Safari does not provide it) and, in Safari, shows "This browser has no
folder picker (Safari)". No Gostown manifest request is made on load; no script errors.
Screenshots: [`opensa-menu-gostown-disabled-phone.jpg`](./opensa-menu-gostown-disabled-phone.jpg),
[`opensa-folder-gate-safari-note.jpg`](./opensa-folder-gate-safari-note.jpg).

**Acceptance decision: NOT ACCEPTED as a gameplay PASS.** Real game files were not supplied, so real
initialization, 3D world rendering, player spawn, movement, camera, touch controls and saving are
**NOT TESTED**. What is verified below is the build, the menu, the local-folder gate, framing, the
manifest configuration and the Gostown failure.

## 1. OpenSA demo configuration

**Runtime:** [OpenSA](https://github.com/Avatarchik/opensa) (AGPL-3.0, TypeScript, three.js, Rapier,
Vite). Its own site, opensa.cc, says the project closed on 25 August 2026 and that the source code and the
demo are no longer available; the GitHub repository and the clone still build and run.

**Build — VERIFIED:** FreeMilk `publish_preview` built the repository (`npm install` + the
package.json build script `tsc -b && vite build`) and published the preview at
https://opensa-ipqs--preview.freemilk.app.

**`VITE_STATIC_URL` — fixed in code but the hosted files are gone:**

- The manifest URL was built as `${import.meta.env.VITE_STATIC_URL}/games/<game>-<version>/manifest.json`
  and, with the variable unset, the browser asked for `/undefined/games/gostown-0.2.0/manifest.json`.
  `apps/web/src/ui/shell/use-asset-boot.ts` and `apps/web/src/ui/canvas-host.tsx` in the opensa clone
  now default the static base to `''` (no `/undefined/`).
- The correct Gostown configuration per `deploy/README.md` is `static/games/gostown-0.2.0/manifest.json`,
  built by `npm run build:game:gostown` from `game-src/gostown/` (not in the repository — no game files
  are shipped; the deploy notes say the dev-only Gostown demo must not be uploaded to the public CDN), and
  served from `VITE_STATIC_URL` (production: `https://<domain>/static`; local dev:
  `http://localhost:3001`, `npm run serve:static`).
- **Actual HTTP response from the old host — FAILED:** `https://opensa.cc/static/games/gostown-0.2.0/manifest.json`
  returns HTTP 200, `content-type: text/html`, 6923 bytes of the opensa.cc "Project closed" page — not JSON.
- **Actual HTTP response on the rebuilt preview — FAILED:** `https://opensa-ipqs--preview.freemilk.app/games/gostown-0.2.0/manifest.json`
  returns HTTP 404, `content-type: text/plain`, body `Not found`. The Gostown flow shows
  `Error: manifest fetch failed: 404` after about 14 s and never requests an asset zip.
  Screenshot: [`opensa-gostown-manifest-404-after-14s.jpg`](./opensa-gostown-manifest-404-after-14s.jpg).
- San Andreas (local) does not use `VITE_STATIC_URL`: its local loader reads the visitor's picked folder.

## 2. Local game-folder access

| Where | Result |
| --- | --- |
| Preview opened directly (standalone) | **VERIFIED** — the menu and the CHOOSE GAME FOLDER gate render |
| Preview inside a same-origin iframe (400×800) | **VERIFIED** — loaded in under 8 s, painted the full menu; the native picker was not driven headlessly |
| Framing headers | **VERIFIED** — the preview page has no `X-Frame-Options`, no CSP and no COOP; `fetch(location.href)` → 200 |
| Desktop Chrome | Supported per Chrome's File System Access docs; **NOT TESTED** here |
| Chrome on Android | Supported per Chrome's docs; **NOT TESTED** on a physical device |
| iOS Safari | **UNSUPPORTED** — `window.showDirectoryPicker` is `undefined` in the preview browser (iPhone Safari UA) |
| Brave | Behind a flag per Chrome's docs; **NOT TESTED** |

AIGAMERIA's runtime keeps the "Open in a new tab" link as the standalone fallback, so a blocked iframe
picker can be opened outside the frame. The runtime limitation text names Chrome on desktop and Chrome on
Android and notes that iOS Safari and Brave lack the picker.

## 3. Reproducible real-game test — NOT TESTED (no owned game files)

No legally owned GTA San Andreas installation was available on this device or in CI, and no game file was
uploaded or committed. The test procedure:

1. In a Chromium browser (desktop Chrome or Chrome on Android), open the preview or the runtime in
   AIGAMERIA's Console TV / its "Open in a new tab" link.
2. Press `RUN SAN ANDREAS [LOCAL ONLY]`, press `CHOOSE GAME FOLDER` and select a legally owned GTA San
   Andreas folder (files stay local; nothing is uploaded).
3. Record a screenshot of the rendered 3D world, the player spawn, movement and camera, the touch overlay on
   a physical Android device, and the DevTools network log; save/load if the build supports it.

## 4. Evidence

- Screenshots: [`opensa-preview-menu-phone.jpg`](./opensa-preview-menu-phone.jpg) (menu),
  [`opensa-folder-gate-ios-safari.jpg`](./opensa-folder-gate-ios-safari.jpg) (folder gate),
  [`opensa-gostown-manifest-404-after-14s.jpg`](./opensa-gostown-manifest-404-after-14s.jpg) (Gostown
  failure), [`opensa-framed-inside-iframe.jpg`](./opensa-framed-inside-iframe.jpg) (framing test).
- Browser: iPhone Safari-class UA, 430×932 phone viewport, secure context, 4 hardware threads;
  `showDirectoryPicker` undefined; no uncaught script errors.
- Network: preview `GET /games/gostown-0.2.0/manifest.json` → 404 text/plain `Not found`; old host
  `https://opensa.cc/static/games/gostown-0.2.0/manifest.json` → 200 text/html 6923 bytes "Project closed";
  `GET /site.webmanifest` → 200 `application/manifest+json`.
- Video: **NOT CAPTURED** — no video capture tool was available; it needs the real game running.
- CI (real, green): [run 50808991178 / job 156801932162](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50808991178/job/156801932162)
  — 14 passed, 0 failed, log artifact `gta-sa-fast-runtime-evidence`.

## 5. Performance (measured, not targets)

- Menu: TTFB 1235 ms, DOMContentLoaded 1475 ms, load 1544 ms, first contentful paint 1535 ms; scripts
  transferred 22 KB main + 61 KB jsx-runtime + 144 KB build-texture (+ small chunks), CSS 2 KB.
- `performance.memory` is unavailable in this browser; no gameplay FPS was measured (no game ran).
- Gostown fetch shows its 404 error card after about 14 s.
- Mobile bottlenecks: iOS Safari lacks the folder picker; the fetch demo's chunks are not hosted here; no
  physical Android or iPhone was tested.

## 6. Integration

- AIGAMERIA's Console TV integration is preserved: `gameRuntime()` still returns the OpenSA runtime for
  GTA San Andreas, framed in the Console TV with Back, Pause, Fullscreen and the "Open in a new tab" link,
  and records the runtime that last ran. Console TV itself is untouched.
- OpenSA is framed, not copied (AGPL-3.0). `main` is untouched; nothing is merged or deployed. Backup:
  `backup/gta-sa-fast-runtime-before`; work branch `feat/gta-sa-fast-runtime-integration` (pushed as
  `feat/gta-sa-fast-runtime-integration-opensa`).

## 7. Fastest next action

Provide a legally owned GTA San Andreas folder and run the procedure above on desktop Chrome (or Chrome on
Android). To fix the Gostown demo, host the built `static/games/gostown-0.2.0/` chunks at the configured
`VITE_STATIC_URL`.
