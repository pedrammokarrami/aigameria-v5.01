# The time of the playability audit

Run 2026-12-20T20:37:52.626Z ([the run](https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50675907691), #50675907691) on branch `mission/game-playability-audit`.

Every value is written by the job itself from its own clock (`date +%s%3N` on the runner, then the JSON the job wrote): no duration is estimated by hand.

| measured | value |
|---|---|
| probe shards running at the same time | 16 |
| total wall clock (first job start → report end) | **568.2 s** |
| sum of every job duration | 3054.7 s |
| observed speed-up (sum of durations / wall clock) | 5.38× |
| per-shard time | min 101.0 s, median 161.4 s, average 190.7 s, p95 533.9 s, max 533.9 s |
| per-game time | min 0.0 s, median 17.3 s, average 17.1 s, p95 34.4 s, max 373.0 s |

## Every job

| job | shard | started (ms since epoch) | ended (ms since epoch) | duration |
|---|---|---|---|---|
| catalog | — | 1797798504432 | 1797798506518 | 2.1 s |
| probe | 4 | 1797798522371 | 1797798677489 | 155.1 s |
| probe | 1 | 1797798522718 | 1797798666412 | 143.7 s |
| probe | 8 | 1797798522857 | 1797798656591 | 133.7 s |
| probe | 3 | 1797798523508 | 1797798700059 | 176.6 s |
| probe | 0 | 1797798524294 | 1797798625281 | 101.0 s |
| probe | 5 | 1797798525274 | 1797798648616 | 123.3 s |
| probe | 9 | 1797798525373 | 1797799059315 | 533.9 s |
| probe | 7 | 1797798525573 | 1797798817899 | 292.3 s |
| probe | 14 | 1797798528653 | 1797798736598 | 207.9 s |
| probe | 2 | 1797798533647 | 1797798665118 | 131.5 s |
| probe | 12 | 1797798537705 | 1797798691493 | 153.8 s |
| probe | 6 | 1797798538392 | 1797798691931 | 153.5 s |
| probe | 11 | 1797798539890 | 1797798701277 | 161.4 s |
| probe | 10 | 1797798539970 | 1797798707937 | 168.0 s |
| probe | 13 | 1797798540331 | 1797798763101 | 222.8 s |
| probe | 15 | 1797798541509 | 1797798734911 | 193.4 s |
| report | — | 1797799071958 | 1797799072626 | 0.7 s |

## The slowest games

| game | status | duration |
|---|---|---|
| The Simpsons: Hit & Run `the-simpsons-hit-and-run` | PLAYABLE_WITH_LIMITATIONS | 373.0 s |
| Freeciv `freeciv` | BROKEN | 117.2 s |
| Doom 3 `doom-3` | PLAYABLE_WITH_LIMITATIONS | 100.4 s |
| Max Payne `max-payne` | PLAYABLE_WITH_LIMITATIONS | 49.5 s |
| Marble Blast Gold `marble-blast-gold` | LEGAL_ASSETS_REQUIRED | 45.9 s |
| The Binding of Isaac: Repentance+ `the-binding-of-isaac-repentance-plus` | BROKEN | 41.7 s |
| Astray `astray` | PLAYABLE_WITH_LIMITATIONS | 39.4 s |
| Quake III Arena `quake-iii-arena` | LEGAL_ASSETS_REQUIRED | 34.4 s |
| Warcraft II: Tides of Darkness `warcraft-ii` | LEGAL_ASSETS_REQUIRED | 33.8 s |
| Max Payne 2: The Fall of Max Payne `max-payne-2` | LEGAL_ASSETS_REQUIRED | 33.0 s |

## The fastest games

| game | status | duration |
|---|---|---|
| Age of Empires `age-of-empires` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Age of Mythology `age-of-mythology` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Banjo-Kazooie `banjo-kazooie` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Bully `bully` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Burnout 3: Takedown `burnout-3-takedown` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Command & Conquer `command-conquer` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Command & Conquer: Generals `command-conquer-generals` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Command & Conquer: Generals - Zero Hour `command-conquer-generals-zero-hour` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Command & Conquer: Red Alert `command-conquer-red-alert` | LEGAL_ASSETS_REQUIRED | 0.0 s |
| Command & Conquer: Tiberian Sun `command-conquer-tiberian-sun` | LEGAL_ASSETS_REQUIRED | 0.0 s |
