# Grand Theft Auto V (`grand-theft-auto-v`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data) |
| measured evidence | it needs the original game files (Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data) |
| console / platforms | playstation-3 / playstation-3, xbox-360, playstation-4, xbox-one, windows-classic |
| year / genres | 2013 / action, action-adventure |
| archive status | UNVERIFIED (needs game files: yes) |
| launch URL | https://wasmarcade.com/gta-5 |
| asset requirements | Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: SAMEORIGIN; CSP frame-ancestors: none |
| probe time | 26.8 s |
| web port | AAA discovery: WASM Arcade RAGE port: UNVERIFIED; https://wasmarcade.com/gta-5; WebAssembly+WebGPU+Cloud streaming+HTML5; license: Original game data proprietary |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@058a1fd8e1adaa04c05563541bfb3546.webm` |

## What was measured inside AIGAMERIA

- picture: 1 colours, 100% lit pixels, brightness 255 ± 0
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 0 rAF per second; 0 of 5 sampled frames changed in 761 ms
- page inside the frame: "", undefined canvas(es), undefined control(s), undefined characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: -1 local storage key(s); reopening the game did not keep them
- phone 390x844: error page; input effect: no
- on its own site: HTTP 200; rendered; input effect: yes

## The legal path to the original game files

- the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game; the enhanced and legacy editions) or the player's own console disc.
- what the port itself asks for: Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data)
