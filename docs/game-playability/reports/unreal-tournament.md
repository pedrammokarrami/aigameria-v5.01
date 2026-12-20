# Unreal Tournament (`unreal-tournament`) — playability audit

Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog `mission/aaa-graphics-discovery-2026-12-19` (152 games), run 2026-12-20T20:28:26.469Z (https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691).

| measured | value |
|---|---|
| final status | **LEGAL_ASSETS_REQUIRED** |
| reason | no browser launch URL is recorded for its build and it needs the original game files |
| measured evidence | no browser launch URL is recorded for its build and it needs the original game files |
| console / platforms | windows-classic / windows-classic |
| year / genres | 1999 / first-person-shooter |
| archive status | NEEDS_ASSETS (needs game files: yes) |
| launch URL | — |
| asset requirements | Desktop browser with WebAssembly and WebGL; User-supplied Unreal/UT game data where the build does not include it |
| archive legal status | UNVERIFIED |
| probe time | 0.0 s |
| web port | AAA discovery: Unreal Engine Web Ports: NEEDS_ASSETS; no URL; WebAssembly+WebGL+HTML5; license: Fan project; game data proprietary |


## The legal path to the original game files

- the original game files must come from a legally owned copy (Steam / GOG.com key of the game); the archive holds none of them.
- what the port itself asks for: Desktop browser with WebAssembly and WebGL; User-supplied Unreal/UT game data where the build does not include it.
- Nothing from the game itself is copied into the archive by this audit.

## Verdict

**LEGAL_ASSETS_REQUIRED** — no browser launch URL is recorded for its build and it needs the original game files
