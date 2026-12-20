# The Game Archive catalog, computed from the archive itself

Read from `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive` at its own static API files on 2026-12-20T20:28:26.469Z. Nothing here is typed in: every count is computed from the datasets the archive serves (sha256 of the datasets: `b3641464337c473149f47cfbac5c71cc37ec27104f95b6596e91cc70b7c62b10`).

## Branches seen

| branch | platforms | games | web ports | PLAYABLE | PARTIALLY_PLAYABLE | EXTERNAL_ONLY | NEEDS_ASSETS + NEEDS_USER_ASSETS | BROKEN | AAA Discovery |
|---|---|---|---|---|---|---|---|---|---|
| `mission/aaa-graphics-discovery-2026-12-19` | 45 | 152 | 166 | 8 | 0 | 45 | 71 + 0 | 3 | 123 (2 PLAYABLE_VERIFIED) |
| `main` | 38 | 48 | 52 | 6 | 0 | 21 | 13 + 0 | 3 | 0 |
| `runtime/universal-gaming-v4` | 47 | 1344 | 1352 | 16 | 0 | 21 | 13 + 731 | 2 | 0 |
| `mission/aaa-real-playability-2026-12-19` | 45 | 152 | 166 | 12 | 0 | 45 | 68 + 0 | 4 | 123 (6 PLAYABLE_VERIFIED) |
| `feature/universal-playability-expansion` | 47 | 1344 | 1352 | 16 | 0 | 21 | 13 + 731 | 2 | 0 |

## The catalog this audit uses

- repository: `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive`
- branch: `mission/aaa-graphics-discovery-2026-12-19`
- games: **152**
- web ports: **166**
- platforms: **45**
- ports by verification status: {"UNVERIFIED":38,"PLAYABLE":8,"BROKEN":3,"UNAVAILABLE":1,"EXTERNAL_ONLY":45,"NEEDS_ASSETS":71}
- games by legal status: {"OPEN_LICENSE":5,"UNVERIFIED":88,"PARTIAL_OPEN_LICENSE":59}
- ports whose browser build needs the original game files: 93
- AAA Discovery entries: 123, by status: {"BYOG_REQUIRED":63,"BROWSER_PORT":17,"CLOUD_ONLY":24,"RESEARCH_REQUIRED":12,"PLAYABLE_VERIFIED":2,"ENGINE_AVAILABLE":5}

## The branch with the largest catalog

`runtime/universal-gaming-v4` holds **1344** games in 1352 web ports and **0** AAA Discovery entries; it is reported beside this catalog and is not mixed into the audit until it is its own mission (the main catalog keeps its own ids and statuses).

## Problems found in the datasets

| problem | count |
|---|---|
| gamesWithoutId | 0 |
| gamesWithoutTitle | 0 |
| gamesWithoutPlatform | 0 |
| gamesWithoutWebPort | 0 |
| portsWithoutLaunchUrl | 77 |
| portsWithoutStatus | 0 |

## stats.json against the datasets

- Every branch's stats.json agrees with the counts read from its own datasets.

The next step is `tests/playability/probe.mjs`: one shard per agent, every game opened inside the AIGAMERIA Console TV page.
