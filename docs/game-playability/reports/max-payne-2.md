# Max Payne 2: The Fall of Max Payne (`max-payne-2`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Chrome or Safari with WebAssembly threads; WebGPU or WebGL 2; keyboard/mouse or gamepad) |
| measured evidence | it needs the original game files (Chrome or Safari with WebAssembly threads; WebGPU or WebGL 2; keyboard/mouse or gamepad) |
| console / platforms | windows-classic / windows-classic, playstation-2, xbox-classic |
| year / genres | 2003 / action |
| archive status | UNVERIFIED (needs game files: yes) |
| launch URL | https://maxpayne2.cc/ |
| asset requirements | Chrome or Safari with WebAssembly threads; WebGPU or WebGL 2; keyboard/mouse or gamepad |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: none; CSP frame-ancestors: none |
| probe time | 33.0 s |
| web port | AAA discovery: Max Payne 2 browser (maxpayne2.cc): UNVERIFIED; https://maxpayne2.cc/; WebAssembly+WebGPU+WebGL2+HTML5; license: Fan project; original game data proprietary |
| game error | Failed to load resource: the server responded with a status of 404 () |
| game error | Failed to load resource: the server responded with a status of 401 () |
| failed responses on its origin | 404 https://maxpayne2.cc/perfrec.js; 401 https://maxpayne2.cc/log?new; 401 https://maxpayne2.cc/progress; 404 https://maxpayne2.cc/perfrec.js |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@f5b6cc2fca68897fb9eb62eb8bf8715e.webm` |

## What was measured inside AIGAMERIA

- picture: 11 colours, 0.4% lit pixels, brightness 10.2 ± 2.8
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 61 rAF per second; 0 of 5 sampled frames changed in 841 ms
- page inside the frame: "Play Max Payne 2 Online in Your Browser, Free \| MaxPayne2.cc", 1 canvas(es), 2 control(s), 654 characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: 0 local storage key(s); reopening the game did not keep them
- errors from the game: Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 401 ()
- failed responses on its origin: 404 https://maxpayne2.cc/perfrec.js; 401 https://maxpayne2.cc/log?new; 401 https://maxpayne2.cc/progress; 404 https://maxpayne2.cc/perfrec.js; 401 https://maxpayne2.cc/log?new; 401 https://maxpayne2.cc/progress
- phone 390x844: no picture; input effect: no
- on its own site: HTTP 200; rendered; input effect: yes

## The legal path to the original game files

- the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player's own PlayStation 2 / Xbox disc; the browser port reads data exported from that copy.
- what the port itself asks for: Chrome or Safari with WebAssembly threads; WebGPU or WebGL 2; keyboard/mouse or gamepad.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Chrome or Safari with WebAssembly threads; WebGPU or WebGL 2; keyboard/mouse or gamepad)
