# Console authenticity roadmap

What this document is: the order of work for making the existing console
environments more authentic, without adding consoles. It records what was
done in this pass, what is still open, and the evidence gate that must be
met before any of it reaches `main`.

**Branch:** `feature/console-audit`. **Rule:** no new consoles, no
invented server data, no claim that is not backed by a real run.

## Where the audit stood when this pass started

The first real desktop run of the suite (commit `28d73ff`, job
`153307727206`) reported **59 passed, 12 failed** of 71:

| Failed | Cause found |
|---|---|
| PS1–PS5, PSP, PS Vita, Wii, Dreamcast, Xbox 360 | the suite waited for `.console-env`, which those ten console roots do not carry (test bug) |
| pcdesktop | `placeShell()` put the store's top at the bottom of the footer taskbar: 800px in an 800px console, height 0 (product bug) |
| 3DS | not reproduced by hand that pass; left open |

Three harness defects were also fixed in that pass: the summary mapped
only `expected` to "passed" and printed "0 failed" over 12 failures; the
shell form of `npx playwright test --reporter=…` swallowed the JSON
report; the concurrency group cancelled the long desktop job.

## Mission 1 — close the CI cycle

| Step | State |
|---|---|
| `8c94415` — `placeShell()` leaves a top bar below or a bottom bar above; suite waits on the os layer's mounted root; summary counts `unexpected` as failed | **done** |
| Desktop rerun of `8c94415` (job `153307727206`) | **69 passed, 2 failed**: 3DS and PS4 |
| 3DS cause | **found**: `.threeds-top::after` (inset gradient) painted over the Store button — `elementFromPoint` at the button returned `SECTION.threeds-top`; the button was visible and never clickable |
| PS4 cause | **found**: not the store — `ArrowDown` (pressed by the suite to prove navigation) opens the game details card, which covers the top bar by design; the click was retried until the 90 s test timeout |
| Fix `6f13eb5` | 3DS Store item placed beside the clock at z-index 1 above the gradient; the suite closes a details card only when the arrow keys opened one |
| Rerun of `6f13eb5` | **done, passed**: desktop job `153319150470` — **71 passed, 0 failed, 0 flaky, 0 skipped of 71** in 5.6 m (6m 14s job); phone job `153319151004` passed (1m 5s) |
| Artifact upload | **defect found in the passing log**: `upload-artifact` resolves paths from the repository root, not the job's `tests/console` working directory, so `reports/` and `test-results/` matched nothing and never uploaded. Path fixed; **confirmed on `b401499`**: desktop job `153325417215` passed 71 of 71 in 5.7 m and uploaded `console-test-report-desktop-chromium` (2 files, 242,985 bytes) |
| Mirror hiccup | the run for `fb3fb7f` failed in the install step, before any test: apt got a 403 from `packages.microsoft.com`. The install now retries once |

**Correction recorded:** the message of `8c94415` said the 3DS store opens
normally. It does not; only the suite's wait was fixed there. The 3DS
button bug is real and was fixed in `6f13eb5`.

**No new consoles** were added in any of these commits.

## Mission 2 — the six priority consoles

Priority order: PS2, PS3, PS4, Xbox 360, Wii, PS1. The comparison against
documented characteristics is in `CONSOLE_REFERENCE_COMPARISON.md`; every
one of the six is class C. Only the PS4 duplication and its orphaned label
are fixed so far (`2119676`); the rest of the defects below are open.

| Console | What is right | Open defect to fix | Result of the fix |
|---|---|---|---|
| **Xbox 360** | blade stack, vertical tabs, list rows, green accent, three switchable dashboards | none found | keep, do not touch |
| **PS2** | cubes, icon row, browser list, wordmark, clock | the right half of 1280×800 is empty — the list sits in a left-leaning column | a two-column disc card grid that fills the width |
| **PS3** | XMB category row, falling column, month hue, clock, details | no wave background — the signature motion of the XMB is absent | a slow ribbon background behind the XMB |
| **PS4** | single tile row, raised selection, bottom info strip with Play, theme wash | each tile's title is drawn twice (cover art and caption); `GAMES 6` floats at the far left, away from the centred row | **fixed in `2119676`**: caption removed, shelf head centred; the empty upper-left quadrant remains |
| **Wii** | 4×3 channel grid, Disc Channel first, Mii, clock and date, glove pointer | placeholder `—` on every tile; bottom-left button repeats `Wii` instead of the options glyph; Store item sits above the clock | no placeholder glyph; options glyph; Store beside the clock |
| **PS1** | navy ground, `MAIN MENU` column, CD player and memory card, disc list | lower half of the screen is empty; menu icons are text rows, not the large beveled icons | menu anchored low with large icons |

Two of these are shared chrome, not per-console work:

1. **The `—` placeholder glyph** on cover art when a game has no kicker —
   seen on Wii and on the Series cards; fix it once in
   `game-library/cover-art.js`.
2. **The Store item's position** — `console-store.js` inserts it before
   whatever holds the clock; it lands at the centre of the bar on PS1,
   PS2 and PS3 and above the clock on Wii. Fix it once by placing the
   item in the clock's own group where there is one.

## Mission 3 — reference-based visual tests

Not built yet. The acceptance suite checks behaviour, broken images and
sideways overflow; it does not check that a home looks like the console it
names. Since no capture may be stored, the tests must assert documented
structure, measured from the DOM and not from an image:

1. PS1: a `MAIN MENU` list and a disc panel beside it; selected row carries
   `is-selected` and `aria-current`.
2. PS2: the icon row above the disc list in the DOM order, at least two
   icons, the first disc card starting at the top.
3. PS3: the category row is horizontal (all categories share one line
   within a few pixels) and the active category's items fall beneath it.
4. PS4: the tiles share one row (one y value), the selected tile is
   raised, and the info strip carries Play and the selected title.
5. Xbox 360: three switch buttons; the active dashboard's blade tabs sit
   left, centre and right of the open blade; `Tab` changes the dashboard.
6. Wii: 12 channel slots, Disc Channel in slot 1, the hand pointer inside
   the first selected tile's box.
7. No home draws a `—` placeholder glyph.

They run in the same Playwright project as the console suite; they need no
network and no capture.

## Mission 4 — sound and input validation

Not started. What exists: `console-boot/sound.js` (Web Audio chimes,
mute flag), `console-themes/input.js` (55 ms gamepad poll, 0.55 stick
deadzone), `padmap.js`, `pad-test.js`. What is missing:

1. No test that a key repeat or a held key leaves the home consistent
   (for example arrow held across a boundary).
2. No test that a gamepad press reaches a console env rather than the wall
   once the env is active; the audit proved this by hand, not in CI.
3. The chime code is never exercised without an `AudioContext`; a browser
   without Web Audio must not throw on boot. A unit test would prove it.
4. The pad's `rb` opens the store only while no dialog is open (`canOpen`);
   no test covers that guard.

## Mission 5 — backend metadata extension

The server returns 200 games with 8 fields. The store adapter already
fills a field only when the server gives it and hides it otherwise. No
server change was made in this pass and no field was invented. The
backward-compatible extension is written in `CONSOLE_BACKEND_AUDIT.md`
under "Proposed metadata extension".

## Mission 6 — evidence and merge gate

| Deliverable | State |
|---|---|
| `docs/CONSOLE_REFERENCE_COMPARISON.md` | written this pass |
| `docs/CONSOLE_AUTHENTICITY_ROADMAP.md` | this file |
| `docs/CONSOLE_ACCEPTANCE_REPORT.md` results section | updated with the `8c94415` desktop numbers (69 passed, 2 failed); must be updated again with the `6f13eb5` result |
| Interaction audit | still records the hand pass on `e146a8c`; the new CI numbers belong in the acceptance report until the desktop run is green |
| Screenshots | six homes, 1280×800, in the chat scratchpad; names in the comparison |
| Backend data contract | `CONSOLE_BACKEND_AUDIT.md`, with the proposed extension |

**Merge gate — tests met, evidence pending.** Do not merge
`feature/console-audit` into `main` until:

1. ~~the desktop job passes all tests with 0 failed and 0 flaky~~ — met on
   `6f13eb5` (71 of 71);
2. ~~the report artifact actually uploads once with the fixed path~~ —
   met on `b401499` (2 files, 242,985 bytes);
3. the two open high-severity defects (home-versus-store fixtures, and
   the unreachable chooser) are either fixed or explicitly accepted.

`main` is untouched; `feature/console-audit` is pushed.
