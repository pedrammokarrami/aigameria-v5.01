# PlayStation 2 — implementation candidates

Research-only; nothing cloned, built or run for this mission. The three
groups are kept apart as the mission asks.

## VERIFIED WORKING

| Repository | `t1mdurden/ps2ui` (https://github.com/t1mdurden/ps2ui) and its demo https://t1mdurden.github.io/ps2ui/ (S01, S02) |
|---|---|
| Licence | phase 1 read its LICENSE file as MIT with a clean-room note; the GitHub API on 2026-12-16 returns `license.key: "other"` / NOASSERTION. **Unresolved — treat as unclear until the LICENSE file is re-read.** |
| Framework | React + TypeScript UI kit, published as a package (its own description: "React UI kit … zero-runtime CSS variables, SSR-safe") |
| Maintenance status | last push 2026-10-09, 3 stars, 0 open issues, default branch `main` (S01 API record) |
| Working demo availability | https://t1mdurden.github.io/ps2ui/ — opened in a browser in phase 1: VERIFIED that it rendered the boot screen, Browser, System Configuration, Version Information and memory-card browser with a keyboard model |
| Screen coverage | boot, browser, System Configuration, Version Information, memory-card browser |
| Navigation implementation | a real keyboard model in the demo (S24); which keys map to which action is not re-read here |
| Animation implementation | models "floating data-cubes" (repository description); durations/easings not read |
| Controller support | not evidenced |
| Reusability | **reference only**: React cannot drop into this zero-build page, and the licence field discrepancy must be resolved first |
| Integration difficulty | high (framework, build step, package) |
| Missing functionality | transitions, memory-card operations, disc detail behaviour, controller mapping |
| Verification note | demo verified in phase 1 (S02); not re-opened for this mission. It is a **recreation**, not original Sony material. |

## SOURCE-INSPECTED, UNTESTED

None for this mission. (The ps2ui `LICENSE`/README were read in phase 1;
its source was not inspected here, and its demo was not re-opened.)

## UNVERIFIED CANDIDATES

| Candidate | State |
|---|---|
| `Quincunx33/PS2-WebXperience` | repository returns 404 (S24): rejected, does not exist |
| PS2 emulators (e.g. PCSX2-family) | emulators, not interfaces, and out of scope: this product ships no emulator, BIOS loader or ROM runner |

## Decision carried from the project record (S24)

`ps2ui` is the **reference of record** for PS2: its screen list and
colour tokens (`--ps2-ground-*`, `--ps2-ink-title: #e0e84a`,
`--ps2-ink-focus: #4fc3f0`) informed the project's own implementation
(an APPROXIMATION). Nothing is vendored; the licence discrepancy above
is the open question.
