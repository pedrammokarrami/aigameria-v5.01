# Quake (`quake`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Desktop browser with WebAssembly and WebGL; Shareware quake106.zip auto-downloaded; full game needs PAK1.PAK) |
| measured evidence | it needs the original game files (Desktop browser with WebAssembly and WebGL; Shareware quake106.zip auto-downloaded; full game needs PAK1.PAK) |
| console / platforms | ms-dos / ms-dos, windows-classic |
| year / genres | 1996 / first-person-shooter |
| archive status | PLAYABLE (needs game files: yes) |
| launch URL | https://qwasm.m-h.org.uk/ |
| asset requirements | Desktop browser with WebAssembly and WebGL; Shareware quake106.zip auto-downloaded; full game needs PAK1.PAK |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: SAMEORIGIN; CSP frame-ancestors: none |
| probe time | 28.5 s |
| web port | NetQuake.io: EXTERNAL_ONLY; https://www.netquake.io/; WebAssembly+WebSockets+JavaScript; license: UNVERIFIED |
| web port | AAA discovery: Qwasm (GMH-Code): PLAYABLE; https://qwasm.m-h.org.uk/; WebAssembly+WebGL+HTML5; license: Quake shareware license; GPL engine lineage; original data proprietary |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@6f4ddaee969a3cae0c651f42fb1a87e1.webm` |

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

- the shareware episode 1 is free to download from id Software's own distribution; the full game data needs a legally owned copy (Steam / GOG.com key of the game).
- what the port itself asks for: Desktop browser with WebAssembly and WebGL; Shareware quake106.zip auto-downloaded; full game needs PAK1.PAK.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Desktop browser with WebAssembly and WebGL; Shareware quake106.zip auto-downloaded; full game needs PAK1.PAK)
