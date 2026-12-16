# Console acceptance report

The rule this report keeps: a global PASS never hides a broken console, and
nothing is reported as verified that was not actually run.

**Audit commit:** `5c399e7` on `feature/console-audit`.
**Deployed page audited:** `https://aigameria.com/ai/console.html` at `main` `1b4c0bb`
(the console code is identical between the two).
**Companion reports:** `CONSOLE_VISUAL_AUDIT.md`, `CONSOLE_INTERACTION_AUDIT.md`,
`CONSOLE_BACKEND_AUDIT.md`, and the five files in `docs/console-research/`.

## What this audit added

| Item | Where | State |
|---|---|---|
| A Playwright suite over the real page | `tests/console/` | written, runs in CI |
| A recorded backend answer as a fixture | `tests/console/fixtures/games-api.json` | captured from the live API |
| A CI job that runs the suite and keeps the report | `.github/workflows/console-tests.yml` | two matrix jobs |
| A per-test Markdown summary on the run | `tests/console/tools/summary.mjs` | written |
| Visual, interaction and backend audits | `docs/CONSOLE_*.md` | written from real runs |

## Exact commands

```sh
# locally, from tests/console
npm install
npx playwright install --with-deps chromium
npx playwright test                      # both projects
npx playwright test --project=desktop-chromium
npx playwright test --project=phone-chromium
npx playwright show-report reports/html

# CI
gh workflow run console-tests.yml        # or push to a feature/console-* branch
```

## What the suite actually checks, per console

Generated from `console-catalog/catalog.json`, so a console added to the
catalog is either tested or fails the "no console left without a maker
mapping" test — it cannot be silently skipped.

For every console it powers on through the real UI (manufacturer mark →
product tile → boot → environment) and asserts:

1. the environment mounted and `document.body.dataset.view === 'os'`;
2. four direction keys do not throw and leave the view up;
3. the document and body do not scroll sideways (`scrollWidth - clientWidth ≤ 1`) and `window.scrollX === 0`;
4. no `<img>` has failed to decode;
5. the store opens from the console's own top bar;
6. the store shows game tiles **or** an honest empty message — never nothing;
7. Escape closes the store and returns to the console;
8. no `pageerror` and no `console.error` occurred during the whole journey.

Separately: the three Xbox generations must each mount their own
`env-<id>` class, the store must show only ids the API returned for that
platform, the 12 local fixture games must never appear in a production store,
and a platform with no server games must show an empty state.

## Test results

**The suite has not yet produced a completed run.** The first CI run was left
in progress far past a sensible duration because the phone project re-ran all
fifty-four console journeys on a second viewport; it was split into two matrix
jobs and a phone-specific suite, and the re-run was queued at the time this
report was written.

So the honest statement is: **the suite exists, is wired to CI, and its result
is not yet in.** No pass is claimed. When the run completes, its summary table
and artefacts are the evidence, and this section must be updated with the
actual numbers before anything is merged.

A local timing check in a real browser measured one full journey at **4.9 s**
(manufacturer click → product click → boot → environment mounted), which is
why the cost was volume rather than a hang.

## What was verified by hand, in a real browser

These were run against the deployed page during this audit and are recorded in
the companion reports:

| Check | Result |
|---|---|
| Keyboard arrows move the wall's focus | works (`sony → microsoft`) |
| Mouse click enters a manufacturer's line | works |
| Touch tap on a phone viewport enters a line and boots a console | works, zero horizontal overflow |
| Gamepad d-pad moves focus | works, via a synthetic pad through the app's own poll |
| Gamepad A confirms, B cancels and keeps focus | works |
| Atari 2600 boots on a phone | works |
| A store with no server games shows an honest empty state | works — "CATALOG EMPTY / NO ATARI 2600 GAMES ARE ON THE AIGAMERIA SERVER YET" |
| The live API returns 200 records with 8 fields | confirmed by reading the response |
| Xbox store content matches the API for `xbox` | confirmed (187 records) |

## Console-by-console status

`WIRED` = boot module + environment module + catalog entry + registry entries
+ linked stylesheet, confirmed by reading the files.
`SEEN` = booted and rendered in a real browser during this audit.
`AUTOMATED` = covered by the Playwright suite (written; run pending).

| Console | Wired | Seen by hand | Automated | Authenticity |
|---|---|---|---|---|
| Xbox (2001) | yes | yes | yes | **C** |
| Xbox One | yes | yes | yes | **C** |
| Xbox Series X\|S | yes | yes | yes | **C** |
| Xbox 360 | yes | earlier milestone | yes | C |
| PS1, PS2, PS3, PS4, PS5, PSP, PS Vita | yes | earlier milestones | yes | C |
| NES, SNES, N64, GameCube, Wii, Wii U, Switch, Switch 2 | yes | earlier milestones | yes | C |
| Game Boy, GBC, GBA, DS, 3DS | yes | earlier milestones | yes | C |
| SG-1000 … Saturn, Game Gear, Dreamcast | yes | earlier milestones | yes | C |
| Atari 2600/5200/7800, Lynx, Jaguar | yes | Atari 2600 seen | yes | C |
| PC Engine … MSX (9 historical) | yes | no | yes | C |
| Steam, Big Picture, Steam Deck, GOG, Epic, PC Desktop | yes | earlier milestones | yes | C |

**No console reaches A or B.** The reasons are in `CONSOLE_VISUAL_AUDIT.md`:
every environment is an original implementation that borrows a palette and a
vocabulary rather than a reuse of a verified authentic source, and none has
been compared against a reference capture.

## Failed tests and open defects

These are real, reproduced, and **not fixed**, because fixing them is
redesign work that this mission explicitly rules out.

| # | Defect | Severity | Evidence |
|---|---|---|---|
| 1 | **A console's home contradicts its own store.** The environment mounts with local fixture games while the store reads the server. On Atari 2600 the home lists four games and the store one click away says none exist. | **high — truthfulness** | `CONSOLE_INTERACTION_AUDIT.md` |
| 2 | **The generation/model chooser is unreachable.** The product row boots on one click; the chooser is wired to a stage that `wall.js` never shows. | high — a promised feature does nothing | `CONSOLE_VISUAL_AUDIT.md`, `wall.spec.js` |
| 3 | Text collisions: the 2001 card footer over its title; the One's ghost title over its metadata. | medium | screenshots |
| 4 | Every Series card repeats its title and year twice. | medium | screenshot |
| 5 | 30–50% of a 1280×800 screen is empty on all three Xbox homes. | medium | screenshots |
| 6 | The manufacturer tile label truncates to "XB… SERIES X\|S". | low | screenshot |
| 7 | A long card title ("Kingdom of Glass") wraps and misaligns its row. | low | screenshot |
| 8 | SEARCH is green on two consoles and grey on the third. | low | screenshots |

## Known limitations of this audit

1. **No reference-image comparison.** Console firmware captures are
   copyrighted, so no baselines are stored. Authenticity is judged against
   documented characteristics, not a pixel diff. Stated in the visual audit.
2. **No real gamepad.** The gamepad path was proven with a synthetic pad
   injected into the app's own polling loop — that proves the code, not the
   hardware.
3. **No audio verification.** Nothing was listened to.
4. **No boot-animation comparison.** Mid-boot frames could not be captured
   while the browser painted in the background.
5. **No iOS Safari or Android Chrome device run.** Only Chromium emulating a
   phone viewport and touch events.
6. **The backend suite replays a recorded answer**, so it proves the contract
   and the filtering, not that the endpoint is up right now.
7. **No deep-linking.** A game has no URL of its own.

## Merge status

**Not merged.** The brief requires all critical tests to pass and the evidence
to be reviewed first. At the time of writing:

- the suite is written and wired to CI, and its first completed run is pending;
- defect 1 and defect 2 are open and are the two that should be fixed before
  any merge;
- the branch `feature/console-audit` is pushed and `main` is untouched.

The next step is to read the completed CI run, fix defects 1 and 2, re-run, and
only then update this report's results section with real numbers.
