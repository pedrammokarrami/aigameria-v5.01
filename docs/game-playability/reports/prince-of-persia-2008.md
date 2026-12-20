# Prince of Persia (2008) (`prince-of-persia-2008`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **PLAYABLE_WITH_LIMITATIONS** |
| reason | no visual effect of real input was observed |
| measured evidence | frame loaded in 236 ms, 100% lit pixels and 34 colours; input changed 0% of the picture against 0% idle; 62 fps rAF, 0/5 sampled frames changed; audio: none observed; storage: no save keys; phone: rendered, touch input effect: no |
| console / platforms | playstation-3 / playstation-3, windows-classic, xbox-360 |
| year / genres | 2008 / action-adventure, platformer |
| archive status | EXTERNAL_ONLY (needs game files: yes) |
| launch URL | https://www.playstation.com/en-US/ps-plus/ |
| asset requirements | Cloud catalogue availability |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 404; X-Frame-Options: none; CSP frame-ancestors: none |
| probe time | 24.5 s |
| limitation | no visual effect of real input was observed |
| limitation | the phone view rendered but its touch input did not change the picture |
| limitation | the game did not keep animating on its own |
| limitation | the game reported errors: Failed to load resource: the server responded with a status of 404 () |
| limitation | no audio context or playback was observed after the first real input |
| limitation | the game wrote no save data on its own origin, so continue could not be tested |
| web port | AAA discovery: Cloud/remote gaming route: EXTERNAL_ONLY; https://www.playstation.com/en-US/ps-plus/; Cloud streaming+HTML5; license: Cloud service required; game proprietary |
| game error | Failed to load resource: the server responded with a status of 404 () |
| failed responses on its origin | 404 https://www.playstation.com/en-US/ps-plus/ |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@a1c07957d6bc72576284c5fe544ca13a.webm` |

## What was measured inside AIGAMERIA

- picture: 34 colours, 100% lit pixels, brightness 254.5 ± 9.6
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 62 rAF per second; 0 of 5 sampled frames changed in 776 ms
- page inside the frame: "404 Not Found", 0 canvas(es), 0 control(s), 58 characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: 0 local storage key(s); reopening the game did not keep them
- errors from the game: Failed to load resource: the server responded with a status of 404 ()
- failed responses on its origin: 404 https://www.playstation.com/en-US/ps-plus/
- phone 390x844: rendered; input effect: no
- on its own site: failed; rendered; input effect: no

## What stands between it and PLAYABLE in AIGAMERIA

- no visual effect of real input was observed
- the phone view rendered but its touch input did not change the picture
- the game did not keep animating on its own
- the game reported errors: Failed to load resource: the server responded with a status of 404 ()
- no audio context or playback was observed after the first real input
- the game wrote no save data on its own origin, so continue could not be tested

## Verdict

**PLAYABLE_WITH_LIMITATIONS** — no visual effect of real input was observed
