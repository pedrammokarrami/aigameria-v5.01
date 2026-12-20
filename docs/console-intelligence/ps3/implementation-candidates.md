# PlayStation 3 — implementation candidates

Research-only. No repository was cloned, built or run for this mission.
The three groups are kept apart as the mission asks.

## VERIFIED WORKING

None with a licence. The rendered demo of `mustafaHTP/ps3-xmb-menu`
(S14) was VERIFIED in phase 1 (warning screen and full XMB column/item
text in the DOM, S24) but has **no licence**. `TheGammaSqueeze/xmb-web`
(S12/S13) was also VERIFIED in phase 1 (canvas, no DOM text) and has
**no licence**. Neither may be copied.

## SOURCE-INSPECTED, UNTESTED

None for this mission. No source file of any PS3 candidate was read here.

## UNVERIFIED CANDIDATES

| Repository | Licence | Framework | Maintenance | Demo | Coverage | Reusability | Note |
|---|---|---|---|---|---|---|---|
| https://github.com/iMoDzF4N4T1K/PlayStation-3-XMB-Web (S15) | MIT (GitHub API 2026-12-16: `mit`) | JavaScript, GitHub Pages published | pushed 2026-01-06, 1 star, default `main` | published but **never opened** | UNKNOWN | **the only licence-compatible PS3 candidate** | listed as the candidate to open next; nothing here claims it works |
| https://github.com/menonparik/xmb-on-web (S16) | none | vanilla JS + SCSS | last push 2022-12-16 | none recorded | UNKNOWN | no | source not inspected |
| https://github.com/TheGammaSqueeze/xmb-web (S12) | none | canvas JS, four stacked canvases | — | VERIFIED (phase 1) | canvas renderer only | no | no DOM text to learn structure from |
| https://github.com/mustafaHTP/ps3-xmb-menu (S14) | none | web | — | VERIFIED (phase 1) | readable XMB text in DOM | no | most readable structure found, but unlicensed: structure knowledge only |
| https://github.com/aldostools/webMAN-MOD | GPL-3.0 | PS3 tools | — | — | not a dashboard | no | copyleft, wrong scope (S24) |

## Controller support, animation, navigation in the candidates

None of the above has evidenced controller mapping, animation
durations/easings or a transition model in the sources read. Do not
claim any.

## Decision carried from the project record (S24)

The project's PS3 environment is an original XMB implementation informed
by structure knowledge only. Nothing is vendored. The licence-compatible
candidate (S15) has never had its demo opened, which is the first step
that would change this file.
