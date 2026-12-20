# Need for Speed: Carbon (`nfs-carbon`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | no browser launch URL is recorded for its build and it needs the original game files |
| measured evidence | no browser launch URL is recorded for its build and it needs the original game files |
| console / platforms | windows-classic / windows-classic, playstation-2, gamecube, wii, xbox-classic, xbox-360, playstation-3, game-boy-advance, nintendo-ds |
| year / genres | 2006 / racing |
| archive status | NEEDS_ASSETS (needs game files: yes) |
| launch URL | — |
| asset requirements | Own PS2 BIOS; Own Need for Speed: Carbon PS2 disc image; WebGPU-capable browser |
| archive legal status | PARTIAL_OPEN_LICENSE |
| probe time | 0.0 s |
| web port | AAA discovery: TabStationToo (PCSX2 WASM): NEEDS_ASSETS; no URL; WebAssembly+WebGPU+PCSX2+HTML5; license: PCSX2 GPL-3.0; game data proprietary |


## The legal path to the original game files

- the original game files must come from a legally owned copy: the PC release (EA app / Steam key of the game) or the player's own console disc.
- what the port itself asks for: Own PS2 BIOS; Own Need for Speed: Carbon PS2 disc image; WebGPU-capable browser.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — no browser launch URL is recorded for its build and it needs the original game files
