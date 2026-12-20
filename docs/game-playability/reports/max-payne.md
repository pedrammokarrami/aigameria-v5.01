# Max Payne (`max-payne`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **PLAYABLE_WITH_LIMITATIONS** |
| reason | no visual effect of real input was observed |
| measured evidence | frame loaded in 432 ms, 18% lit pixels and 72 colours; input changed 0% of the picture against 0% idle; 61 fps rAF, 0/5 sampled frames changed; audio: none observed; storage: 2 key(s), survived reload: yes |
| console / platforms | windows-classic / windows-classic, playstation-2, xbox-classic |
| year / genres | 2001 / action |
| archive status | UNVERIFIED (needs game files: yes) |
| launch URL | https://maxpayne.cc/ |
| asset requirements | Desktop/phone modern browser with WebAssembly; Keyboard/mouse or touch controls |
| archive legal status | UNVERIFIED |
| framing headers read from the site | HTTP 200; X-Frame-Options: none; CSP frame-ancestors: none |
| probe time | 49.5 s |
| limitation | no visual effect of real input was observed |
| limitation | the 390x844 phone view did not render it; the landscape 844x390 view did |
| limitation | the game did not keep animating on its own |
| limitation | no audio context or playback was observed after the first real input |
| web port | AAA discovery: Max Payne browser recompilation (maxpayne.cc): UNVERIFIED; https://maxpayne.cc/; WebAssembly+WebGL+HTML5; license: Fan project; original game data proprietary |
| video | `/home/runner/work/aigameria-v5.01/aigameria-v5.01/tests/playability/report/videos/page@557d8dbd64c689cdaf58d26973ce66f8.webm` |

## What was measured inside AIGAMERIA

- picture: 72 colours, 18% lit pixels, brightness 16.2 ± 44.1
- idle change (no input): 0% of pixels
- change after real input: 0% of pixels
- frame rate: 61 rAF per second; 0 of 5 sampled frames changed in 1011 ms
- page inside the frame: "Play Max Payne (PC 2001) Online, Free in Your Browser", 1 canvas(es), 17 control(s), 194 characters of text
- audio: 0 running AudioContext(s) of 0; 0 media play promise(s) resolved of 0 call(s); no AudioContext or media play call was observed in the frame
- save: 2 local storage key(s); reopening the game kept them
- phone 390x844: no picture; input effect: no
- phone landscape 844x390: rendered; input effect: no
- on its own site: HTTP 200; rendered; input effect: yes

## What stands between it and PLAYABLE in AIGAMERIA

- no visual effect of real input was observed
- the 390x844 phone view did not render it; the landscape 844x390 view did
- the game did not keep animating on its own
- no audio context or playback was observed after the first real input

## Verdict

**PLAYABLE_WITH_LIMITATIONS** — no visual effect of real input was observed
