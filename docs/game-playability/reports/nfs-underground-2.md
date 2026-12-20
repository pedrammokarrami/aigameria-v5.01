# Need for Speed: Underground 2 (`nfs-underground-2`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | it needs the original game files (Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads) |
| measured evidence | it needs the original game files (Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads) |
| console / platforms | playstation-2 / playstation-2, gamecube, xbox-classic, windows-classic, game-boy-advance, nintendo-ds |
| year / genres | 2004 / racing |
| archive status | NEEDS_ASSETS (needs game files: yes) |
| launch URL | https://nfsu2.xyz/ |
| asset requirements | Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 403; X-Frame-Options: SAMEORIGIN; CSP frame-ancestors: none |
| probe time | 26.3 s |
| web port | AAA discovery: Underground 2 Revived / nfsu2-web: NEEDS_ASSETS; https://nfsu2.xyz/; WebAssembly+WebGPU+HTML5; license: Fan project; original game data proprietary |
| failed responses on its origin | 403 https://nfsu2.xyz/ |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@83d50750ab256b96118cc15111521f93.webm` |

## What was measured inside AIGAMERIA

- picture: 1 colours, 100% lit pixels, brightness 255 ± 0
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 0 rAF per second; 0 of 5 sampled frames changed in 802 ms
- page inside the frame: "", undefined canvas(es), undefined control(s), undefined characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: -1 local storage key(s); reopening the game did not keep them
- failed responses on its origin: 403 https://nfsu2.xyz/
- phone 390x844: error page; input effect: no
- on its own site: failed; rendered; input effect: no

## The legal path to the original game files

- the original game files must come from a legally owned copy: the PC release (EA app / Steam key of the game) or the player's own console disc.
- what the port itself asks for: Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — it needs the original game files (Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads)
