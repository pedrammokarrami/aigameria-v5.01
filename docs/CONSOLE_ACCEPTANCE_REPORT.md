# Console acceptance report

The rule this report keeps: a global PASS never hides a broken console, and
nothing is reported as verified that was not actually run.

**Audit commit:** `5c399e7` on `feature/console-audit`.
**Deployed page audited:** `https://aigameria.com/ai/console.html` at `main` `1b4c0bb`
(the console code is identical between the two).
**Companion reports:** `CONSOLE_VISUAL_AUDIT.md`, `CONSOLE_INTERACTION_AUDIT.md`,
`CONSOLE_BACKEND_AUDIT.md`, `CONSOLE_REFERENCE_COMPARISON.md`,
`CONSOLE_AUTHENTICITY_ROADMAP.md`, and the five files in
`docs/console-research/`.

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

### Phone project — PASSED (real CI log)

Job `153281439056` on commit `3df445e`, `phone-chromium`:

```
stats: { expected: 8, skipped: 0, unexpected: 0, flaky: 0 }
duration: 24.2 s
```

Eight tests, none failed, none flaky:

| Test | Duration |
|---|---|
| the wall loads the catalog and shows every manufacturer | 1.3 s |
| every console in the catalog has a boot and an environment | 1.0 s |
| choosing a manufacturer shows only that company's consoles | 1.2 s |
| the chooser popup is currently unreachable from the UI | 1.2 s |
| the wall has no broken images | 1.3 s |
| `xbox` on a phone: boots, does not overflow, opens its store | 6.0 s |
| `xboxone` on a phone: boots, does not overflow, opens its store | 6.4 s |
| `xboxseries` on a phone: boots, does not overflow, opens its store | 6.5 s |

This is the first real evidence in this project that a console boots, mounts
its own environment, raises no script error, does not scroll sideways and
opens its store — measured by a browser, not by reading code.

### Desktop project — all 54 consoles

**First completed run — 59 passed, 12 failed** (commit `28d73ff`, job
`153307727206`, 29m 56s). The twelve failures were PS1, PS2, PS3, PS4, PS5,
PSP, PS Vita, Wii, 3DS, Xbox 360, Dreamcast and pcdesktop. Two causes were
found and fixed in `8c94415`:

- **Product bug — pcdesktop.** `placeShell()` set the store's top to the
  bottom of the bar holding the clock; on pcdesktop that clock sits in the
  footer taskbar, so the shell started at 800px in an 800px console and
  collapsed to zero height. Measured live before the fix: shell top 800px,
  height 0.
- **Test bug — the ten bespoke consoles** (PS1–PS5, PSP, PS Vita, Wii,
  Dreamcast, Xbox 360) mount a root class of their own and carry no
  `.console-env`; the suite waited 60 s for `.console-env` on each.

A third defect of the same run was in the harness: `summary.mjs` mapped only
Playwright's `expected` to "passed", so its table printed "59 passed, 0
failed" over twelve failures. It now counts `unexpected` as failed and
reports flaky.

**Second completed run — 69 passed, 2 failed** (commit `8c94415`, job
`153307727206` rerun, 11.7m; phone job `153307727800` passed):

| Failed | Cause, found live at 1280×800 |
|---|---|
| **3ds — Nintendo 3DS** | product bug. `.threeds-top::after` is an inset gradient painted over the in-flow Store button: `elementFromPoint` at its centre (448,260) returned `SECTION.threeds-top`. The button was visible and never clickable. |
| **ps4 — PlayStation 4** | test bug. The suite presses four arrow keys to prove navigation; on PS4 `ArrowDown` opens the game's details card, which covers the top bar by design. `elementFromPoint` at the Store button returned `SECTION.ps4-details`. The click was retried until the 90 s test timeout; the store itself was fine. |

Both were fixed in `6f13eb5` (the 3DS Store item is now beside its clock,
above the gradient; the suite closes a details card only when the arrow
keys opened one). **Correction:** the message of `8c94415` said the 3DS
store opens normally. It does not — only the suite's wait was fixed there.

**Third completed run — 71 passed, 0 failed, 0 flaky, 0 skipped of 71**
(commit `6f13eb5`, desktop job `153319150470`, 6m 14s, run
49767971258; phone job `153319151004` passed, 1m 5s):

```
Running 71 tests using 1 worker
  71 passed (5.6m)
**71 passed, 0 failed, 0 flaky, 0 skipped** of 71
```

Every console in the catalog — all 53 console journeys plus the Xbox mount
and mobile tests, the wall tests and the backend tests — passed in a real
browser on desktop Chromium. The slowest journey was Wii at 10.8 s; the
whole `consoles.spec.js` file took 4.9 m.

**A fourth harness defect was found in that run's log and fixed after
it:** `upload-artifact` resolves `path` from the repository root, not from
the job's `working-directory` (`tests/console`), so `reports/` and
`test-results/` matched nothing and every run — passing or failing —
warned "No files were found with the provided path". The JSON report, the
HTML report and the failure screenshots were never uploaded. The path is
now `tests/console/reports/` and `tests/console/test-results/`.

**Final run — 71 passed, 0 failed, 0 flaky, 0 skipped of 71** (commit
`b401499`, desktop job `153325417215`, 6m 29s, run 49769803191; phone job
`153325416495` passed, 1m 4s). This run includes the PS4 caption and
label fix (`2119676`) and the workflow changes. The log ends:

```
71 passed (5.7m)
**71 passed, 0 failed, 0 flaky, 0 skipped** of 71
Artifact console-test-report-desktop-chromium has been successfully uploaded!
Final size is 242985 bytes. Artifact ID is 16984448214
```

So the uploaded report now arrives (2 files, 242,985 bytes). One run in
between (`fb3fb7f`) failed before any test: `npx playwright install
--with-deps chromium` got a 403 from `packages.microsoft.com`; the install
step now retries once before failing.

### Harness defects found and fixed while getting there

Getting a first green run took four fixes, each found by checking rather than
by waiting:

1. **The helper clicked twice and waited for a chooser that never opens** on
   that path — the product row boots on one click.
2. **`serve.mjs` resolved `apps/web` one directory too shallow**, so every
   request would have 404'd.
3. **The suite looked for `data-game`** when the five stores use
   `data-psn-game`, `data-xbs-game`, `data-esh-game`, `data-sts-game` and
   `data-slc-game` — it counted zero tiles while nine were on screen.
4. **The broken-image check counted empty placeholders** (five `<img>` with no
   `src` that the kit, gallery and launch card hold until opened), which would
   have failed every console for a placeholder that is not meant to load.
5. **`--reporter` on the command line replaced the config's reporters**, so the
   JSON report and HTML folder were never written and the artefact upload
   found nothing.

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
`AUTOMATED` = covered by the Playwright suite and passing in CI (all 53
consoles passed on desktop-Chromium in `6f13eb5`).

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
| 1 | **A console's home contradicts its own store.** The environment mounts with local fixture games while the store reads the server. On Atari 2600 the home lists four games and the store one click away says none exist. | **fixed** in `ad44a7c` — one source (`catalog-source.js`) for every screen; tested by `integrity.spec.js` | `CONSOLE_INTERACTION_AUDIT.md` |
| 2 | **The generation/model chooser is unreachable.** The product row boots on one click; the chooser is wired to a stage that `wall.js` never shows. | **fixed** in `b210d64` by your decision — one click opens the chooser, opening never boots, choosing a model boots at once with no second step; tested by `wall.spec.js` | `CONSOLE_VISUAL_AUDIT.md`, `wall.spec.js` |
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

## Quality & Data Integrity sprint — new tests

Commits `ad44a7c` (data source and the six homes), `9527469` (the new
specs) and `8fc8ffd` (two test corrections and Store beside the clock on
PS1–PS3). The suite grew from 71 to **97 tests** in the desktop project:
24 new, 2 of them recorded as NOT TESTED and skipped:

| Spec | Tests | What it proves |
|---|---|---|
| `integrity.spec.js` | 6 | production reads only the server; no `games.json` id in any of the 53 catalogs; PS2 home and store agree and say "No PlayStation 2 games are on the AIGAMERIA server yet."; PS4 home and store equal the catalog source; wall search reads the server; fixtures only with `?fixtures=1`; a failed read shows the error and Try again re-reads |
| `structure.spec.js` | 6 | PS1, PS2, PS3, PS4, Xbox 360, Wii against documented structure, measured from the DOM |
| `input.spec.js` | 8 + 1 skipped | arrow keys on the six move the selection and keep focus; a **synthetic** gamepad (not hardware) moves PS2; physical gamepad **NOT TESTED** |
| `sound.spec.js` | 3 + 1 skipped | chime requested and starts oscillators; muted boot starts none; no Web Audio still boots with no error; human listening **NOT TESTED** |

**Desktop run of `9527469`** (job `153357902237`, 11.9 m; phone job
`153357902739` passed, 1m 2s):

```
93 passed, 2 failed, 2 skipped
**93 passed, 2 failed, 0 flaky, 2 skipped** of 97
Artifact console-test-report-desktop-chromium has been successfully uploaded!
Final size is 89761811 bytes. Artifact ID is 16989753877
```

| Failed | Cause |
|---|---|
| `integrity.spec.js` PS4 home and store | test bug: a store shows a featured game at the top and again in the grid (Uncharted 4 twice), so the comparison is now of the set of ids |
| `input.spec.js` Wii ArrowRight | test bug: the Wii grid marks its focus `is-active`, not `is-selected`; the helper appended `is-selected` to every selector |

Both fixed in `8fc8ffd`, which also puts the Store item beside the clock
on PS1, PS2 and PS3.

**Desktop run of `8fc8ffd` — 95 passed, 0 failed, 0 flaky, 2 skipped of
97** (job `153368012057`, 9.8 m, run 49782198648; phone job
`153368012609` passed, 1 m 2 s; coach's tests passed):

```
  2 skipped
  95 passed (9.8m)
**95 passed, 0 failed, 0 flaky, 2 skipped** of 97
Artifact console-test-report-desktop-chromium has been successfully uploaded!
Final size is 277073 bytes. Artifact ID is 16992527389
```

The two skipped are the recorded **NOT TESTED** items — no physical
gamepad on a CI runner, and no listening test. They are counted as
skipped, never as passed. Every one of the 53 console journeys, the wall
and backend tests, the six structure tests, the six data-contract tests,
the input tests and the sound tests passed in real Chromium on desktop.

## Final pre-merge verification — HEAD `631199e`

What the branch actually holds (the request assumed `bf51eb0` was the latest
commit; three commits came after it):

| Commit | Changes | CI on the commit |
|---|---|---|
| `8fc8ffd` | tests + PS1–PS3 CSS | desktop 95 passed, 0 failed, 2 skipped of 97 |
| `bf51eb0` | `docs/*.md` only | none (path filter excludes `docs/**`) |
| `b210d64` | the chooser decision: `wall-chooser.js`, `wall-maker-line.js`, `wall.js`, helpers, sound.spec, wall.spec | desktop 93 passed, 3 failed, 2 skipped of 98; the 3 were sound.spec's own helper |
| `d90f123` | `tests/console/tests/sound.spec.js` | **desktop 96 passed of 98, phone 9 of 9 — run 49789291061** |
| `631199e` | `docs/*.md` only | coach's tests only (job `153520197182`, 53 s); no console-tests run |

**`8fc8ffd..bf51eb0` and `d90f123..631199e` are documentation only.**
`git diff d90f123..631199e -- apps/web tests .github` returns no
differences: the tree CI ran on is byte-identical to HEAD for every
executable file, test and configuration file. The console-tests workflow
is path-filtered to `apps/web/**`, `tests/console/**` and its own file, so
a docs-only commit cannot trigger it, and `workflow_dispatch` cannot be
invoked from this app (the in-app browser shows GitHub signed out). A
temporary remote branch `feature/console-audit-verify-631199e` was pushed
at `631199e` to try to trigger a run on the exact SHA: only the coach's
tests workflow (no path filter) ran, job `153522466097`.

**CI run 49789291061 on `d90f123` (identical tree to HEAD):**

- **Desktop job `153392403409`** —
  https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/49789291061/job/153392403409 —
  **96 passed, 0 failed, 0 flaky, 2 skipped of 98** (`96 passed (9.2m)`),
  artifact `console-test-report-desktop-chromium` uploaded: 2 files,
  282,420 bytes, ID 16995533312, SHA256 `492c8c9e…be9464b`.
- **Phone job `153392403849`** —
  https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/49789291061/job/153392403849 —
  **9 passed, 0 failed, 0 flaky, 0 skipped of 9** (`9 passed (39.3s)`),
  artifact `console-test-report-phone-chromium`, 184,321 bytes, ID
  16994107963.
- **Coach's tests job `153392403437`** passed (52 s).
- Both suite jobs belong to the same run (`49789291061`) and the same
  commit (`d90f123`).

The two skipped are the recorded **NOT TESTED** items — physical gamepad
and human listening — counted as skipped, never as passed.

**Artifact access:** the run log shows both artifacts finalized and
uploaded. An anonymous fetch of the desktop artifact URL returns 404,
because the repository is private and this browser is signed out; the
download needs the signed-in GitHub account on the run page.

**The chooser decision is implemented in `b210d64`:**
one click on a product mark opens the chooser (`wall-maker-line.js` onPick →
`wall.select` + `wall.openChooser`), opening it never boots a console,
Escape closes it without booting, and choosing a model in the chooser boots
it at once — no second confirmation step. `Power on` remains the keyboard
and pad action for the highlighted model. `wall.spec.js` proves all of
this in CI: the two chooser tests passed on desktop and phone.

**Final diff review (`8fc8ffd..HEAD`):** three code files
(`wall-chooser.js`, `wall-maker-line.js`, `wall.js`) — the chooser only;
three test files (`helpers.js`, `sound.spec.js`, `wall.spec.js`); four
`docs/*.md` files. No `.github` change (last workflow change `b401499`,
not in this diff), no production configuration change, no secret (secret
scan matches are pre-existing in `publish.yml`, `site/account`,
`apps/api` and the chat backend, none in the changed files), and no
fixture exposure: `integrity.spec.js` asserts on every run that no
`games.json` id reaches any production catalog and that fixtures appear
only with `?fixtures=1`.

## Merge status

**READY FOR MERGE — awaiting your explicit approval. Not merged.**
`main` is at `1b4c0bb` (local and `origin/main`) and has not been modified.

- the phone project passed on `3df445e` (8 of 8), on `8c94415`,
  `6f13eb5`, `8fc8ffd` and on `d90f123` (job `153392403849`, 9 of 9);
- the desktop project has completed: 59 passed, 12 failed on `28d73ff`
  (causes fixed in `8c94415`), 69 passed, 2 failed on `8c94415` (3DS and
  PS4, both fixed in `6f13eb5`), 71 passed, 0 failed of 71 on `6f13eb5`
  (job `153319150470`), 71 passed of 71 on `b401499` (job `153325417215`),
  93 passed, 2 failed, 2 skipped of 97 on `9527469` (two test bugs fixed
  in `8fc8ffd`), 95 passed, 0 failed, 2 skipped of 97 on `8fc8ffd` (job
  `153368012057`), 93 passed, 3 failed, 2 skipped of 98 on `b210d64`
  (sound.spec's own helper fixed in `d90f123`), and **96 passed,
  0 failed, 0 flaky, 2 skipped of 98 on `d90f123`** (job `153392403409`)
  with the report artifact uploaded (282,420 bytes);
- the documentation commits above `d90f123` (`bf51eb0`, `631199e` and
  this one) change nothing CI loads;
- defect 1 (home-versus-store fixtures) is **fixed** in `ad44a7c`; defect 2
  (the chooser was unreachable) is **fixed** in `b210d64` by the chooser
  decision — one click opens it, opening never boots, choosing a model
  boots at once with no second step;
- the six priority consoles are still class C; no capture-based upgrade to
  B is claimed;
- the branch `feature/console-audit` is pushed and `main` is untouched.

**READY FOR MERGE.** Nothing is merged until you give explicit approval.
