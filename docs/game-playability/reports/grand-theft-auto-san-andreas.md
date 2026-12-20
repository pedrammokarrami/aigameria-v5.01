# Grand Theft Auto: San Andreas (`grand-theft-auto-san-andreas`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration) |
| measured evidence | it needs the original game files (Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration) |
| console / platforms | playstation-2 / playstation-2, xbox-classic, windows-classic |
| year / genres | 2004 / action, action-adventure |
| archive status | UNVERIFIED (needs game files: yes) |
| launch URL | https://wasmarcade.com/san-andreas |
| asset requirements | Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration; About 5 GB streamed data; 8 GB free recommended |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: SAMEORIGIN; CSP frame-ancestors: none |
| probe time | 28.2 s |
| web port | AAA discovery: WASM Arcade recomp browser port: UNVERIFIED; https://wasmarcade.com/san-andreas; WebAssembly+WebGL2+Cloud streaming+HTML5; license: Original game data proprietary |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@72bf09a0f8aa6b37a67ce3b765970f27.webm` |

## What was measured inside AIGAMERIA

- picture: 1 colours, 100% lit pixels, brightness 255 ± 0
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 0 rAF per second; 0 of 5 sampled frames changed in 841 ms
- page inside the frame: "", undefined canvas(es), undefined control(s), undefined characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: -1 local storage key(s); reopening the game did not keep them
- phone 390x844: error page; input effect: no
- on its own site: HTTP 200; rendered; input effect: yes

## The legal path to the original game files

- the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game) or the player's own PlayStation 2 disc; the browser port reads the data files exported from that copy and the archive holds none of them.
- what the port itself asks for: Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration; About 5 GB streamed data; 8 GB free recommended.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration)
