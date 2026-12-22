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

Recorded in `docs/inxanity/expansion-candidates.json`. None is in the 306-game catalog; Catch The Cat has since been probed with real Chromium (its evidence records PLAYABLE, see below) and the others have not been probed, so their record stays `DISCOVERED`/`LICENSE_CHECKED`:

| candidate | repository | runtime | licence | hosted build |
| --- | --- | --- | --- | --- |
| Catch The Cat | https://github.com/ganlvtech/phaser-catch-the-cat | Phaser 3 | MIT | https://ganlvtech.github.io/phaser-catch-the-cat/ (GitHub Pages) |
| games (Phaser small game collection) | https://github.com/channingbreeze/games | Phaser | MIT | http://www.phaser-china.com/ (homepage; no GitHub Pages) |
| Phaser-CE starter project | https://github.com/rroylance/phaser-ce-npm-webpack-typescript-starter-project | Phaser CE | Unlicense | homepage only (has_pages false) |

Reusable repositories (engines, examples and tools, not games): phaserjs/phaser (MIT), phaserjs/phaser-ce (MIT), phaserjs/phaser-ce-examples (archived, no detected licence), PhaserEditor2D/PhaserEditor2D-v3 (MIT), rune/rune (MIT), jondubois/iogrid (MIT).

## Status after the Catch The Cat probe

- Newly playable games verified: **1** — Catch The Cat was probed in a real Chromium at its hosted GitHub Pages build (`https://ganlvtech.github.io/phaser-catch-the-cat/`) on desktop 1440x900 (mouse) and phone 390x844 (touch): the game loaded and rendered, real input changed its picture above the idle motion twice on both profiles, and no JS error or failed request was seen (`docs/inxanity/agents/catch-the-cat/evidence.json`, 11 screenshots; Actions run 51038142578, job 157579136343, evidence commit 4597bd9).
- It is not yet a row of the 306-game INXANITY catalog: `catalog.json`, its `evidence.json` and `docs/archive/verified-games.json` are unchanged until it is registered in the INXANITY catalog snapshot.
- Newly discovered ready-made game candidates: **1 complete game** (Catch The Cat, Phaser 3, MIT, hosted GitHub Pages build) plus one multi-game Phaser collection.
- Agent-authored code: the probe (`tests/inxanity/catch-the-cat-probe.mjs`), its workflow and the report generator; no game was authored, rebuilt or bundled.
- No unverified licence is marked approved; no duplicate game is added; no existing verdict is changed.

## Next steps

1. Register Catch The Cat in the INXANITY catalog snapshot with its Phaser runtime and this real probe evidence, then rerun the catalog import, the archive validation and the archive finalization so its PLAYABLE row enters `catalog.json`, its `evidence.json` and `docs/archive/verified-games.json`.
2. Add each game of channingbreeze/games to the probe catalog with its own hosted URL and test plan, as a `phaser` runtime entry alongside the existing families.
3. Audit the 414 UNVERIFIED port licences per source repository before any distribution claim; keep every unclear licence out of a distribution claim.
