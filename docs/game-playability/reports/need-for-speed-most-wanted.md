# Need for Speed: Most Wanted (`need-for-speed-most-wanted`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **PLAYABLE_WITH_LIMITATIONS** |
| reason | the game wrote no save data on its own origin, so continue could not be tested |
| measured evidence | frame loaded in 436 ms, 95% lit pixels and 74 colours; input changed 86.6% of the picture against 54.1% idle; 61 fps rAF, 1/5 sampled frames changed; audio: 0 running context(s), 2 media play resolved; storage: no save keys; phone: rendered, touch input effect: yes |
| console / platforms | windows-classic / windows-classic |
| year / genres | 2005 / racing |
| archive status | EXTERNAL_ONLY (needs game files: yes) |
| launch URL | https://nfsmwonline.com/ |
| asset requirements | Desktop browser with WebGPU and hardware acceleration; Stable connection and several GB of cache for streamed data |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: none; CSP frame-ancestors: none |
| probe time | 32.4 s |
| limitation | the game wrote no save data on its own origin, so continue could not be tested |
| web port | NFSMW Online: EXTERNAL_ONLY; https://nfsmwonline.com/; WebAssembly+JavaScript+WebSockets; license: UNVERIFIED |
| web port | AAA discovery: NFSMW Online / dezm0n web port: UNVERIFIED; https://nfsmwo.com/en-us; WebAssembly+WebGPU+HTML5; license: Fan project; original game data proprietary |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@2844371de9c954d945ca910702b91bf4.webm` |

## What was measured inside AIGAMERIA

- picture: 74 colours, 95% lit pixels, brightness 100.2 ± 61.2
- idle change (no input): 54.1% of pixels
- change after real input: 86.6% of pixels
- frame rate: 61 rAF per second; 1 of 5 sampled frames changed in 849 ms
- page inside the frame: "NFSMW Online - Play NFS Most Wanted Online, Free", 0 canvas(es), 16 control(s), 2140 characters of text
- audio: 0 running AudioContext(s) of 0; 2 media play promise(s) resolved of 2 call(s)
- save: 0 local storage key(s); reopening the game did not keep them
- phone 390x844: rendered; input effect: yes
- on its own site: HTTP 200; rendered; input effect: no

## What stands between it and PLAYABLE in AIGAMERIA

- the game wrote no save data on its own origin, so continue could not be tested

## Verdict

**PLAYABLE_WITH_LIMITATIONS** — the game wrote no save data on its own origin, so continue could not be tested
