# Prince of Persia (`prince-of-persia`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Own Prince of Persia DOS game files; js-dos/DOSBox-WASM browser runtime) |
| measured evidence | it needs the original game files (Own Prince of Persia DOS game files; js-dos/DOSBox-WASM browser runtime) |
| console / platforms | ms-dos / ms-dos |
| year / genres | 1989 / platformer, action |
| archive status | EXTERNAL_ONLY (needs game files: yes) |
| launch URL | https://dos.zone/prince-of-persia-1990/ |
| asset requirements | Own Prince of Persia DOS game files; js-dos/DOSBox-WASM browser runtime |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: none; CSP frame-ancestors: present |
| probe time | 32.3 s |
| web port | DOS.Zone js-dos build: EXTERNAL_ONLY; https://dos.zone/prince-of-persia-1990/; WebAssembly+JavaScript; license: UNVERIFIED |
| web port | AAA discovery: js-dos / DOSBox-WASM: NEEDS_ASSETS; no URL; WebAssembly+DOSBox+HTML5; license: js-dos GPL-2.0 (verify); game data proprietary |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@9f0e58e4a8a6edc7bdcfa7d7a38c4b7e.webm` |

## What was measured inside AIGAMERIA

- picture: 1 colours, 100% lit pixels, brightness 255 ± 0
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 0 rAF per second; 0 of 5 sampled frames changed in 765 ms
- page inside the frame: "", undefined canvas(es), undefined control(s), undefined characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: -1 local storage key(s); reopening the game did not keep them
- phone 390x844: error page; input effect: no
- on its own site: HTTP 200; rendered; input effect: no

## The legal path to the original game files

- the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player's own floppy / console release.
- what the port itself asks for: Own Prince of Persia DOS game files; js-dos/DOSBox-WASM browser runtime.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Own Prince of Persia DOS game files; js-dos/DOSBox-WASM browser runtime)
