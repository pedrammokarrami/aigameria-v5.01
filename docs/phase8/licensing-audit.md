# Phase 8 licensing audit

Every game below is opened at its own official hosted page inside a frame. No ROM, BIOS, firmware, cartridge, sprite, sound file or other game asset is copied into this repository by the Phase 8 bridge. The licence and legal status of each record are copied from the pinned Universal Gaming Source Vault record:

- repository: pedrammokarrami/AIGAMERIA-HTML5-Game-Archive
- branch: runtime/universal-gaming-v4
- commit: cc37153cf5e789d0d87ad7285f63963a4806df43
- record: https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/cc37153cf5e789d0d87ad7285f63963a4806df43/api/v1/playable-games.json

| game | runtime | licence | legal status | Phase 8 status | notes |
| --- | --- | --- | --- | --- | --- |
| 2048 (`2048`) | wasm4 | MIT | OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| A Dark Room (`a-dark-room`) | html5-native | MPL-2.0 | OPEN_LICENSE | NOT_PLAYABLE |  |
| Chrome Dino (T-Rex Runner) (`chrome-dino`) | html5-native | BSD-3-Clause (extracted source) | PARTIAL_OPEN_LICENSE | PARTIAL |  |
| Sapper (WASM-4) (`sapper-wasm4`) | wasm4 | MIT | OPEN_LICENSE | NOT_PLAYABLE |  |
| Formula 1 (WASM-4) (`formula-1-wasm4`) | wasm4 | MIT | OPEN_LICENSE | NOT_PLAYABLE |  |
| Clumsy Bird (`clumsy-bird`) | melonjs | GPL-3.0 | OPEN_LICENSE | PARTIAL |  |
| Blockly Games: Maze (`blockly-games-maze`) | blockly-games | Apache-2.0 | OPEN_LICENSE | PASS |  |
| Hextris (`hextris`) | html5-native | NOASSERTION (see repository LICENSE) | UNVERIFIED | NOT_PLAYABLE |  |
| HexGL (`hexgl`) | html5-native | MIT | OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Astray (`astray`) | html5-native | Unlicense | OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Floppy Bird (`floppy-bird`) | melonjs | Apache-2.0 | OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Battle City (`battle-city`) | html5-native | UNVERIFIED (GitHub API reports no license) | UNVERIFIED | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| River Raid (`river-raid`) | html5-native | UNVERIFIED (GitHub API reports no license) | UNVERIFIED | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |
| Pac-Man (`pac-man`) | html5-native | CC0-1.0 | PARTIAL_OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The Pac-Man name and characters remain Namco IP. |
| SkiFree (`skifree-js`) | html5-native | MIT (code; sprite credit noted in README) | PARTIAL_OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. The README credits the sprites to The Spriters Resource. |
| Blockly Games: Bird (`blockly-games-bird`) | blockly-games | Apache-2.0 | OPEN_LICENSE | NOT_PLAYABLE | Not tested in this Phase 8 run; no playable claim is made from the Vault's older probe. |

## Runtime engines

- HTML5 native games: the browser itself runs each game's own code (A Dark Room MPL-2.0; Chrome Dino extracted source BSD-3-Clause with Google art/trademark caveat; the other HTML5 candidates are linked only).
- WASM-4: the runtime (aduros/wasm4) is ISC; the tested cartridges Sapper and Formula 1 are MIT. No cartridge file is bundled.
- MelonJS: the engine (melonjs/melonJS) is MIT; Clumsy Bird is GPL-3.0, a Flappy Bird-style clone with no original Flappy Bird assets.
- Blockly Games: Apache-2.0 (blockly-games/blockly-games); only the linked hosted page is used.

## What is not claimed

- Nothing is relicensed by this repository; each game stays on its own origin under its own licence.
- Pac-Man name and characters remain Namco intellectual property; the Pac-Man candidate is not tested in this run and stays Not Playable.
- Chrome Dino art and the Google name remain Google's; only the extracted source is under BSD-3-Clause, so its legal status is PARTIAL_OPEN_LICENSE.
- Hextris, Battle City and River Raid have UNVERIFIED legal status in the Vault; they are recorded as such and never described as fully open.
- SkiFree sprites are credited to The Spriters Resource; separate sprite rights were not established, so its legal status is PARTIAL_OPEN_LICENSE.

