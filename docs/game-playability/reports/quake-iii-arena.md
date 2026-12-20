# Quake III Arena (`quake-iii-arena`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Desktop browser with WebGL/WebSockets; Compatible game data/server) |
| measured evidence | it needs the original game files (Desktop browser with WebGL/WebSockets; Compatible game data/server) |
| console / platforms | windows-classic / windows-classic |
| year / genres | 1999 / first-person-shooter |
| archive status | EXTERNAL_ONLY (needs game files: yes) |
| launch URL | https://q3.pieter.com/ |
| asset requirements | Desktop browser with WebGL/WebSockets; Compatible game data/server |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: none; CSP frame-ancestors: present |
| probe time | 34.4 s |
| web port | Q3JS: BROKEN; https://q3js.com/; WebAssembly+WebSockets+JavaScript; license: GPL-3.0 (ioquake3 engine); game data rights not independently verified |
| web port | q3.pieter.com: EXTERNAL_ONLY; https://q3.pieter.com/; WebAssembly+JavaScript; license: UNVERIFIED |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@876026f72d9ef323506e7b15037dce75.webm` |

## What was measured inside AIGAMERIA

- picture: 1 colours, 100% lit pixels, brightness 255 ± 0
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 0 rAF per second; 0 of 5 sampled frames changed in 822 ms
- page inside the frame: "", undefined canvas(es), undefined control(s), undefined characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: -1 local storage key(s); reopening the game did not keep them
- phone 390x844: error page; input effect: no
- on its own site: HTTP 200; rendered; input effect: yes

## The legal path to the original game files

- the original game files must come from a legally owned copy (Steam / GOG.com key of the game) or the free open-source data of the game's own release.
- what the port itself asks for: Desktop browser with WebGL/WebSockets; Compatible game data/server.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Desktop browser with WebGL/WebSockets; Compatible game data/server)
