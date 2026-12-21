# GTA San Andreas — fast-track real runtime integration

AIGAMERIA's Game Player now plays GTA San Andreas in the browser through **OpenSA**, an open-source,
from-scratch RenderWare-compatible engine (TypeScript, three.js, Rapier, Vite) in its own repository,
`https://github.com/Avatarchik/opensa` (AGPL-3.0).

## What was built and run

| Project | Built | Ran | Notes |
| --- | --- | --- | --- |
| Avatarchik/opensa | yes — `npm install` + `npm run build` on FreeMilk | yes — its preview published and inspected in a phone viewport | the runtime that was chosen |
| LakoMoor/openSA | no | no | C++/librw, not cloned |
| bssth/opensamp | no | no | C++, not cloned |
| openmultiplayer/open.mp | no | no | multiplayer server, not a renderer |
| agrippa1994/SA-MP-WebSockets | no | no | networking only |
| in0finite/SanAndreasUnity | no | no | no UNITY_LICENSE, so no WebGL build |

**Preview:** https://opensa-ipqs--preview.freemilk.app

## What actually worked (verified in the shared browser, phone viewport 430×932)

- The OpenSA menu rendered: its logo and wordmark, `RUN GOSTOWN PARADISE [WEB]` and
  `RUN SAN ANDREAS [LOCAL ONLY]`, the GITHUB / BLOG / VIDEOS links and the disclaimer footer.
- `RUN SAN ANDREAS [LOCAL ONLY]` opened the local-folder gate: the disclaimer and the
  `CHOOSE GAME FOLDER` button rendered.
- No script errors (no uncaught exceptions, no `console.error`).
- Screenshots: [`opensa-menu-phone.jpg`](./opensa-menu-phone.jpg),
  [`opensa-folder-gate-phone.jpg`](./opensa-folder-gate-phone.jpg).

## What did not work yet

- The fetch demo (`RUN GOSTOWN PARADISE [WEB]`) failed after the disclaimer:
  `Error: manifest fetch failed: 404`. The asset base URL is not set in this build, so the request
  went to `/undefined/games/gostown-0.2.0/manifest.json`. Screenshot:
  [`opensa-gostown-manifest-404.jpg`](./opensa-gostown-manifest-404.jpg).
- No real world area, player spawn or movement, camera/touch controls or in-world saving was
  verified: the visitor's own legally owned GTA San Andreas folder was not supplied, so
  `CHOOSE GAME FOLDER` was not tapped. No game file is committed or downloaded, and no synthetic
  fixture is counted as gameplay.

## What entered AIGAMERIA

- `apps/web/game-player/gta-sa-opensa.js` — the OpenSA runtime record for GTA San Andreas:
  its launch URL, license, what was verified, its limitations and the folder hint; plus a small
  localStorage record of the runtime that last ran (`aigameria.gta-sa.opensa.v1`).
- `apps/web/game-player/runtime.js` — `gameRuntime()` returns the OpenSA runtime for GTA San
  Andreas before the inner-runtime probe. Console TV frames the OpenSA build in its own frame,
  shows the folder hint ("Run San Andreas [local only] → Choose game folder"), keeps
  Open in a new tab, Pause, Fullscreen, Back and Esc, and records the runtime in
  `data-runtime`.
- `tests/playability/gta-sa-opensa-runtime.test.mjs` — negative and positive cases for the
  runtime choice, the limitations, the runtime wiring and the saved session record.
- `.github/workflows/gta-sa-fast-runtime-integration.yml` — parses the files and runs the tests
  on the feature branch and keeps the log.

## Release and legal notes

- Branch `feat/gta-sa-fast-runtime-integration`, backed up at `backup/gta-sa-fast-runtime-before`;
  `main` is untouched, nothing is merged or deployed.
- OpenSA is AGPL-3.0: AIGAMERIA frames its build; it does not copy its code. A network service
  that runs a modified OpenSA must offer its source.
- OpenSA ships no game assets: the visitor supplies their own legally owned GTA San Andreas
  folder, and the files are read locally in the browser (File System Access API), never uploaded.
- The folder picker needs Chromium or Chrome on Android; no physical device was tested.
