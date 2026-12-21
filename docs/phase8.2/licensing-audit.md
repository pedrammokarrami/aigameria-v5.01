# Phase 8.2 licensing audit

Every value here comes from the pinned Universal Gaming Source Vault record and the repositories' own licence files; the runtime licence and the game licence are recorded separately. The bridge bundles no game file, ROM, BIOS or asset: each game opens at its own hosted page in a frame.

## Runtime and game licences of the tested candidates

| Game | Runtime family | Game licence | Legal status | Source repository | Hosted launch URL |
| --- | --- | --- | --- | --- | --- |
| Clumsy Bird (`clumsy-bird`) | `melonjs` | GPL-3.0 | OPEN_LICENSE | https://github.com/ellisonleao/clumsy-bird | https://ellisonleao.github.io/clumsy-bird/ |
| A Dark Room (`a-dark-room`) | `html5-native` | MPL-2.0 | OPEN_LICENSE | https://github.com/doublespeakgames/adarkroom | https://adarkroom.doublespeakgames.com/ |
| Blockly Games: Maze (`blockly-games-maze`) | `blockly-games` | Apache-2.0 | OPEN_LICENSE | https://github.com/blockly-games/blockly-games | https://blockly.games/maze?lang=en |

## The third runtime (melonJS)

- Runtime: melonJS HTML5 game engine, MIT licence (https://github.com/melonjs/melonJS). Clumsy Bird vendors a minified melonJS build that also contains howler.js (MIT) in `js/melonJS-min.js`.
- Game: Clumsy Bird by Ellison Leão (https://github.com/ellisonleao/clumsy-bird), GPL-3.0, source commit `fae3d487d5` (2017-06-16). The repository is archived; its GitHub Pages build was still served on 2026-12-21.
- The game is a MelonJS Flappy Bird-style clone, not the original Flappy Bird; the Vault notes that no original Flappy Bird assets are included.
- Nothing is copied or bundled by AIGAMERIA: the game code, art, audio and font stay on `ellisonleao.github.io` and load in the frame.
- Hosting itself is GitHub Pages; the licence of the game code (GPL-3.0) is separate from the fact that the page is hosted by GitHub.

## Other existing melonJS games researched (not connected, not distributed)

See `docs/phase8.2/game-catalog.json`: the researched melonJS games record their repository licence and whether a hosted build exists. Games whose licence is unclear or missing stay out of public distribution and are not added to the registry.

## Legal status of the games already in the registry

- `chrome-dino`: BSD-3-Clause (extracted source) — PARTIAL_OPEN_LICENSE. Not tested in this Phase 8.2 run; the Phase 8 PARTIAL result stands and no playable claim is made from the Vault's older probe.
- `sapper-wasm4`: MIT — OPEN_LICENSE. Not tested in this Phase 8.2 run; the Phase 8 NOT_PLAYABLE result stands.
- `formula-1-wasm4`: MIT — OPEN_LICENSE. Not tested in this Phase 8.2 run; the Phase 8 PARTIAL result stands.
- `2048`: MIT — OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe.
- `hextris`: NOASSERTION (see repository LICENSE) — UNVERIFIED. Not tested in this Phase 8.2 run; the Phase 8 NOT_PLAYABLE result (framing) stands and no playable claim is made.
- `hexgl`: MIT — OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe.
- `astray`: Unlicense — OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe.
- `floppy-bird`: Apache-2.0 — OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe. The Vault lists it under the custom DOM game engine, not melonJS.
- `battle-city`: UNVERIFIED (GitHub API reports no license) — UNVERIFIED. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe.
- `river-raid`: UNVERIFIED (GitHub API reports no license) — UNVERIFIED. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe.
- `pac-man`: CC0-1.0 — PARTIAL_OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe. The Pac-Man name and characters remain Namco IP.
- `skifree-js`: MIT (code; sprite credit noted in README) — PARTIAL_OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe. The README credits the sprites to The Spriters Resource.
- `blockly-games-bird`: Apache-2.0 — OPEN_LICENSE. Not tested in this Phase 8.2 run; no playable claim is made from the Vault's older probe.

