# Phase 8.2 licensing audit (pre-run)

This draft is replaced by `scripts/phase8.2-report.mjs` from the Phase 8.2 candidate catalog. The runtime licence and the game licence are recorded separately; no game file is bundled by the bridge.

- Third runtime: melonJS, MIT (https://github.com/melonjs/melonJS).
- Connected game: Clumsy Bird, GPL-3.0 (https://github.com/ellisonleao/clumsy-bird, commit `fae3d487d5`), legal status OPEN_LICENSE in the pinned Vault record. It is a MelonJS Flappy Bird-style clone; the Vault notes no original Flappy Bird assets are copied.
- Regression games: A Dark Room, MPL-2.0 (OPEN_LICENSE); Blockly Games: Maze, Apache-2.0 (OPEN_LICENSE).
- Games whose licence is unclear (no repository licence detected) are kept out of public distribution: see `docs/phase8.2/game-catalog.json`.
