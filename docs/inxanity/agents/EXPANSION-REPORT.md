# INXANITY playable expansion — four agent reports

Generated 2026-12-22T14:59:15.597Z by `scripts/inxanity-expand.mjs` from the measured data already in this repository. Nothing is typed by hand; no network call is made by the script.

## Audit baseline (unchanged)

- Games: 306 (290 real Chromium probes recorded; 69 PLAYABLE, 145 PARTIALLY_PLAYABLE, 74 EXTERNAL_ONLY, 2 BROKEN, 16 UNAVAILABLE).

## Agent 1 — Catch The Cat

- Candidate: Catch The Cat (https://github.com/ganlvtech/phaser-catch-the-cat), runtime phaser, licence MIT.
- Hosted build: https://ganlvtech.github.io/phaser-catch-the-cat/.
- Status: PLAYABLE — in the INXANITY catalog: false; in the probe evidence: false; playable: true.
- Real Chromium probe (2026-12-22T10:50:00.968Z, Chromium 161.0.8219.4): the hosted build passed on desktop 1440x900 (mouse) and phone 390x844 (touch). The game loaded and rendered, real input changed its picture above the idle motion twice (desktop diffRatio 0.0041 then 0.0041, phone 0.0019 then 0.0023; threshold 0.0015; idle motion 0 and 0), and no JS error or failed request was seen. Evidence: `docs/inxanity/agents/catch-the-cat/evidence.json` and 11 screenshots; probe commit 4597bd9, run 51038142578, job 157579136343.
- It is not yet a row of the 306-game INXANITY catalog: catalog.json, its evidence.json and docs/archive/verified-games.json are unchanged until it is registered in the INXANITY catalog snapshot.

## Agent 2 — Phaser collection discovery

- channingbreeze/games: MIT licensed Phaser games; each game needs to be identified and a hosted build located before a probe.
- Real Chromium probe (2026-12-22T12:38:57.528Z, Chromium 131.0.6778.33): 95 games enumerated from the repository README (93 listed) and its master tree; 24 PLAYABLE, 10 PARTIAL, 60 NOT_PLAYABLE, 1 BLOCKED. Evidence: `docs/inxanity/agents/phaser-collection/evidence.json`.
- The README official host at http://game.webxinxin.com/2048/ gave no answer (fetch failed); Each game is served from the repository's own extracted tarball files by a local static HTTP server at its repository path, so every relative asset path resolves. Nothing is authored.
- PLAYABLE games: 2048, 拼图, 别抽烟, 往上走, 坦克大战, 别踩白块儿, 自动寻路示例, 射击大战, 盲月AVG, 俄罗斯方块, 往上跳, 抽奖, 赝品节奏大师, 骷髅防塔, 火箭飞升, 跳一跳, 大球吃小球, Flappybird, 打砖块, 掉瓶子, p2物理弹球, 4096, 快跑RUSH, Attack On Ball.
- None is yet a row of the 306-game INXANITY catalog: catalog.json, its evidence.json and docs/archive/verified-games.json are unchanged until they are registered in the INXANITY catalog snapshot.

## Agent 3 — Licence verification

- Games audited: 306; web port records: 385.
- Games with a catalogue licence record: 284; with a source repository: 0; without a catalogue record: 22.
- Licence values: {"UNVERIFIED":284}; licence statuses: {"UNVERIFIED":284,"NO_RECORD":22}.
- Audit file on record: status PASS, values {"UNVERIFIED":414}, requirements {"asset_requirements":3,"free_account":6,"needs_webgpu":23,"saves":83}.
- The licence audit counts {"UNVERIFIED":414} licence values; the INXANITY catalog read here holds 385 web port records for 284 games. The rest of the audit's values are not among those INXANITY catalog web ports (they are in the archive's own game records, including the 22 merge games that have no INXANITY catalog record here).
- Every licence value is UNVERIFIED: no game is claimed under an open distribution licence, and a public URL is never licence evidence. The engine licence is kept separate from the game licence.

## Agent 4 — Existing game recovery

- Non-PLAYABLE games: 237 ({"PARTIALLY_PLAYABLE":145,"EXTERNAL_ONLY":74,"UNAVAILABLE":16,"BROKEN":2}); re-probe candidates with an untried recorded catalog URL: 0; without an alternative: 237.
- A re-probe only runs when a valid alternative recorded URL exists; a blank surface, loading screen, blocking overlay or attract screen is never classified as playable.

## What this round produced

- Newly playable games verified: 25 — Catch The Cat, 2048, 拼图, 别抽烟, 往上走, 坦克大战, 别踩白块儿, 自动寻路示例 and 17 more by the real Chromium probe (evidence under `docs/inxanity/agents/`); no existing verdict was changed.
- Newly discovered ready-made candidates: Catch The Cat (Phaser 3, MIT, GitHub Pages build), on record in `docs/inxanity/expansion-candidates.json`.
- Agent-authored code: this script and the four agent reports only; no game was authored, rebuilt or bundled.
- The INXANITY catalog, evidence.json and verified-games.json are unchanged this round.

## Files

- `docs/inxanity/agents/catch-the-cat.json` (agent 1)
- `docs/inxanity/agents/phaser-collection.json` (agent 2)
- `docs/inxanity/agents/licence-verification.json` (agent 3)
- `docs/inxanity/agents/game-recovery.json` (agent 4)
- `docs/inxanity/agents/EXPANSION-REPORT.md` (this report)
- `docs/inxanity/agents/COMMITS.txt` (per-agent commit hashes, written by the workflow)

