# Console authenticity roadmap

The order of work for making the existing console environments more
authentic and their data honest, without adding consoles. This file
records the Quality & Data Integrity sprint on `feature/console-audit`.

**Branch:** `feature/console-audit`. **Rule:** no new consoles, no
invented games or details, no claim that is not backed by a run.
**Main:** untouched.

## Where the sprint started

`feature/console-audit` at `8df71cf`, working tree clean, pushed. The
suite passed 71 of 71 on desktop Chromium (`b401499`, job `153325417215`)
and 8 of 8 on phone, with the report artifact uploaded.

Two things were open and known: the home showed local fixture games while
the store read the server, and the six priority homes carried the layout
defects in `CONSOLE_REFERENCE_COMPARISON.md`.

## 1. The data contract — done in `ad44a7c` (P0)

What was wrong: `console-themes/app.js` mounted every console with
`gamesFor(entry.id)` — the local mock `games.json` — while the store read
`/api/v1/games`. The wall search, History, Favourites and the Continue
card read the fixtures too. On Atari 2600 the home listed four games and
the store one click away said none exist.

What changed:

| Part | Before | Now |
|---|---|---|
| Home (`app.js`) | `gamesFor()` — fixtures always | `loadConsoleCatalog(entry)` |
| Store (`console-store.js`) | `loadStore()` — server, or fixtures when asked | unchanged; is the source |
| Wall search (`wall-search.js`) | `loadGames()` — fixtures | `loadEveryConsole()` |
| History, Favourites, Continue | `gameById()` — fixtures | `findGame()` |
| Details, Search, Library | read the env's `games` | same list the home got |

`game-library/catalog-source.js` is the one source of truth. It calls
`loadStore()` — the single place where the source is decided — and
returns the games, whether the catalog is empty, the error, the source
and the honest sentence. Fixtures are used only when `?fixtures=1` or
`localStorage['aigameria.console.fixtures'] === 'on'`; in production every
catalog is `source: 'server'` and every id is one the recorded answer has.

An empty console is honest: a console with no server platform (PS1, PS2,
PS3, PSP, PS Vita, Wii, Wii U, Dreamcast, the NES family, Sega, Atari,
historical) mounts empty and says "No … games are on the AIGAMERIA server
yet." The 43 console-kit homes show a "No games yet" card with that
sentence and a Try again button; the six bespoke homes show the same card
(`console-empty.js/.css`); app.js holds one notice for every console
while it is open. A failed read shows "The AIGAMERIA server could not be
read (…)" and Try again; the stores have the same Try again button,
which forgets the cached answer and reads the server again. Detail pages
hide the fields the server does not give.

## 2. The six priority homes — done in `ad44a7c`

| Console | Defect (measured) | Change | Grade |
|---|---|---|---|
| **PS1** | rows ended at 49% of the CD panel; lower half bare | taller rows, 48×60 disc cover, 15px title | C |
| **PS2** | disc rows spanned 1206px but ended at 43% of the browser panel (an earlier note said right half; measuring showed bottom) | `grid-auto-rows: minmax(92px, 1fr)`, `align-content: stretch`, 64×84 cover, empty fields dropped | C |
| **PS3** | the wave was missing — only radial glows | `.xmb-wave`: three translucent ribbons, animated, stopped under reduced motion | C |
| **PS4** | duplicate caption and orphaned `GAMES 6` (fixed in `2119676`); no regression | checked by structure tests | C |
| **Xbox 360** | none found — strongest of the six | no layout change; structure and dashboard switch tested | C |
| **Wii** | Store above the clock; "Wii" repeated on Options; dash bar on every tile | Store left of the clock; wrench SVG; dash removed from `cover-art.js` | C |

**No grade was raised to B.** A B needs a comparison against a real
capture, and no firmware capture is stored or taken. B is not claimed.

## 3. Reference-based tests — written in `9527469`

- `tests/console/tests/integrity.spec.js`: no `games.json` id appears in
  any of the 53 production catalogs; every production id is one the
  recorded answer has; PS2 home and store both say the server has no PS2
  games; PS4 home titles and store ids equal the catalog source; the wall
  search finds a server game and not a fixture; fixtures appear only with
  `?fixtures=1`; a failed read shows the error and Try again re-reads it.
- `tests/console/tests/structure.spec.js`: the six homes against
  documented structure — main parts in order, signature controls,
  duplicates, selection, a hit-test that no decorative layer covers a
  control, and the PS3 wave present with a running animation.

Firmware captures are not stored (`license-audit.md`); the structure
tests measure the DOM against documented characteristics.

## 4. Sound and input — written in `9527469`

| Check | Kind | Result |
|---|---|---|
| Arrow keys move the selection on the six, focus stays | automated, real keyboard events | in CI |
| Synthetic gamepad (injected into `navigator.getGamepads`) moves PS2's selection | automated, **synthetic — proves the poll code, not hardware** | in CI |
| Physical gamepad | **NOT TESTED** — no controller on a CI runner; skipped, reported as NOT TESTED | not a pass |
| Boot chime starts its oscillators (fake AudioContext counts them) | automated counter | in CI |
| Muted boot starts no oscillator | automated | in CI |
| No Web Audio: console boots with no error | automated | in CI |
| How the chime sounds to a person | **NOT TESTED** — nothing is heard in CI | not a pass |

## 6. The chooser decision — done in `b210d64`

By your decision: one click on a product mark opens the console chooser
popup; opening it never boots a console; choosing a model in the chooser
boots it at once, with no second confirmation step. Escape closes the
chooser without booting. `Power on` stays as the keyboard/pad action for
the highlighted model, and d-pad left/right still only browse models.
Tested by `wall.spec.js` (one click opens the chooser and Escape closes it
with nothing booted; choosing a model boots at once; Enter on a product
only opens the chooser).

## 7. Acceptance — final pre-merge verification

- `8fc8ffd..bf51eb0` was documentation only (four `docs/*.md` files) and
  triggered no CI run.
- `b210d64` (chooser) failed 3 sound tests because `sound.spec.js` has its
  own `bootWith` that still expected a product click to boot; fixed in
  `d90f123`.
- **Desktop job `153392403409` (run 49789291061) on `d90f123`: 96 passed,
  0 failed, 0 flaky, 2 skipped of 98** in 9.2 m; the report artifact
  uploaded (2 files, 282,420 bytes, ID 16995533312). Phone job
  `153392403849` passed (1 m 13 s); the coach's tests passed.
- The two skipped are the recorded NOT TESTED items.

**Not merged.** `main` is untouched at `1b4c0bb`.

## Remaining, with priority and reason

| Priority | Item | Why it is open |
|---|---|---|
| **P1** | PSP, PS Vita and Dreamcast show only the app notice when empty, not an in-home empty card | the four non-priority bespoke homes were not given `console-empty` |
| **P1** | No capture-based comparison (B grade) | firmware captures are not ours to store; an original-capture baseline ticket exists (`f2086db5`) |
| **P2** | PS1 uses text rows, not the large round menu icons | design work; keeps PS1 at C |
| **P2** | Per-console sounds (ticket `48e1cd04`) | the chime is one boot chord per console; move/select/back/store sounds are not built |
| **P2** | Media and settings rows (ticket `3a37e7fe`), profiles and saves (`7c5a8cb9`) | separate roadmap tickets, not part of this sprint |
| **P2** | Backend metadata (description, publisher, developer, release date, price, screenshots, `cover_url`) | design in `CONSOLE_BACKEND_AUDIT.md`; no server change made and none invented |
| **P3** | The uploaded artifact is ~29–90 MB on a failing run (videos and traces of all tests); a passing run is 282 KB | consider uploading test-results only on failure |

## Merge gate — READY FOR MERGE

Tests pass with 0 failed and 0 flaky on desktop and phone on the exact
HEAD, both CI jobs belong to the same commit and run, the report artifact
uploads, `main` is untouched, and both open defects from the audit are
fixed and covered by tests. **Waiting for your explicit approval; nothing
is merged autonomously.**
