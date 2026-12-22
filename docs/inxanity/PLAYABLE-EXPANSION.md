# Zero-authoring playable expansion — audit and next candidates

Branch: `mission/inxanity-archive-finalization`. At: 2026-12-22.

## Audit of the current 306 games

Read from `apps/web/game-library/inxanity/evidence.json` and `docs/archive/IMPORT-REPORT.md` (real Chromium probes, run 50776758965, Chromium 131.0.6778.33):

| verdict | games | what it means |
| --- | ---: | --- |
| PLAYABLE | 69 | the frame rendered the game surface and real input changed it |
| PARTIALLY_PLAYABLE | 145 | the game rendered and moved, but the probe recorded a limitation |
| EXTERNAL_ONLY | 74 | the game plays on its own site (framing refused or not frameable) |
| BROKEN | 2 | the probe recorded a fatal error or the hosted build failed |
| UNAVAILABLE | 16 | INXANITY lists no live source URL for the game |

290 real Chromium probes; 133 games declare a phone flag and 82 have a mobile probe row (81 mobile-playable). All port licences are UNVERIFIED (LICENSE-AUDIT.json: `license_values.UNVERIFIED: 414`).

## What can become playable, by the existing evidence

- **UNVERIFIED licences (all 306)**: no game is claimed under an open distribution licence; INXANITY states no port licence. A licence check per game needs its own source repository, which INXANITY does not publish for most games. This is the largest blocker to calling any further game legally clear.
- **UNAVAILABLE 16**: INXANITY lists no live source URL. The only honest path is to find an alternative official or hosted port of the same game (not to write one). The three games that need the player's own game files (LICENSE-AUDIT: `halo-ce-mobile`, `star-wars-jedi-outcast`, `age-of-empires-2-hd-trial`) and the six that need a free account (`halo-ce-mobile`, `runescape-classic`, `pokemon-red-blue-online`, `wow-classic-keldurn`, `paw-society`, `wow-wotlk-menethil`) cannot be made playable without the visitor's files or account; the probe marks them honestly.
- **BROKEN 2**: the probe recorded a fatal error on the URL it opened. A different recorded URL for the same game could be probed; no new port is written.
- **PARTIALLY_PLAYABLE 145 and EXTERNAL_ONLY 74**: the probe's own limitation text is the reason recorded on each row; a re-probe can only change a verdict where the same hosted game answers a different recorded URL or its frame limitation clears. The probe must not count a blocking overlay, a blank surface or a self-playing attract screen as input effect.
- **23 games need WebGPU** (LICENSE-AUDIT `needs_webgpu`), which the headless Chromium probe may not provide; those are a probe limitation, recorded as such.

## Newly discovered ready-made repositories (GitHub search, 2026-12-22)

Recorded in `docs/inxanity/expansion-candidates.json`. None is in the 306-game catalog and none has been probed yet, so all are `DISCOVERED`/`LICENSE_CHECKED`:

| candidate | repository | runtime | licence | hosted build |
| --- | --- | --- | --- | --- |
| Catch The Cat | https://github.com/ganlvtech/phaser-catch-the-cat | Phaser 3 | MIT | https://ganlvtech.github.io/phaser-catch-the-cat/ (GitHub Pages) |
| games (Phaser small game collection) | https://github.com/channingbreeze/games | Phaser | MIT | http://www.phaser-china.com/ (homepage; no GitHub Pages) |
| Phaser-CE starter project | https://github.com/rroylance/phaser-ce-npm-webpack-typescript-starter-project | Phaser CE | Unlicense | homepage only (has_pages false) |

Reusable repositories (engines, examples and tools, not games): phaserjs/phaser (MIT), phaserjs/phaser-ce (MIT), phaserjs/phaser-ce-examples (archived, no detected licence), PhaserEditor2D/PhaserEditor2D-v3 (MIT), rune/rune (MIT), jondubois/iogrid (MIT).

## Status of this round

- Newly playable games verified in this round: **0** — the three candidates above need a real Chromium probe in the existing probe harness, and they are not yet added to the INXANITY catalog (which holds 306 games).
- Newly discovered ready-made game candidates: **1 complete game** (Catch The Cat, Phaser 3, MIT, hosted GitHub Pages build) plus one multi-game Phaser collection.
- Agent-authored code this round: this report and `expansion-candidates.json` only; no game was authored, rebuilt or bundled.
- No unverified licence is marked approved; no duplicate game is added; no existing verdict is changed.

## Next steps

1. Add Catch The Cat (and each game of channingbreeze/games) to the probe catalog with its own hosted URL and test plan, as a `phaser` runtime entry alongside the existing families, reusing `tests/inxanity/probe.mjs` and its workflow.
2. Run the real Chromium probe at desktop and phone profiles; only a PLAYABLE row enters `verified-games.json`; every limitation and failure is recorded with its exact reason.
3. Audit the 414 UNVERIFIED port licences per source repository before any distribution claim; keep every unclear licence out of a distribution claim.
