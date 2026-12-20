# Console intelligence — Phase 2: source validation and interaction research

What this folder is: the second pass over the Phase 1 record in
`../` (`Aigameria-v5.01/docs/console-intelligence/`). Phase 1 asked what
the sources say; Phase 2 opened the actual files behind the strongest
candidates, recorded what the code does, marked every line with
VERIFIED / INFERRED / APPROXIMATION / UNKNOWN, resolved the ps2ui
licence contradiction, and wrote a full PS2 navigation and interaction
prototype as documentation and data only.

Phase 1 files were **not modified**. No UI, CSS, HTML or executable code
was changed; no commit, push or merge was made; `main` was not touched.

## What is in this folder

| File | Holds |
|---|---|
| `README.md` | this file |
| `source-by-source-report.md` | all 25 Phase 1 sources, what was read in Phase 2, verdict per source |
| `ps2ui-licence.md` | the ps2ui licence contradiction and its resolution |
| `source-inspection-log.json` | machine record: every file fetched today, URL, size, what was found |
| `capability-matrix.md` | real capability matrix: per console, per area, with evidence labels |
| `controller-matrix.md` | controller and keyboard matrix per console, read from source where possible |
| `navigation-map.md` | navigation map per console, from source where read |
| `verified-transitions.md` | every transition now supported by a read source, with durations where sourced |
| `usable-repos.md` | repo list with licence, what it really contains, reusable or not |
| `remaining-gaps.md` | gaps left after this pass |
| `integration-architecture.md` | integration architecture proposal (no code) |
| `ps2-prototype/ps2-prototype.md` | the PS2 navigation and interaction prototype (documentation) |
| `ps2-prototype/ps2-prototype.json` | the same prototype as machine-readable data |
| `ps2-prototype/ps2-fixtures.json` | test data: input sequences and expected states |

## How Phase 2 was executed (and what it could not do)

**Executed today (2026-12-16):**

- GitHub API records and recursive file trees for `t1mdurden/ps2ui`,
  `d4v1-sudo/Ps4-UI`, `zuvv/WiiMenu`, `iMoDzF4N4T1K/PlayStation-3-XMB-Web`.
- Raw source files downloaded into `/scratchpad/phase2-src/` and read:
  `ps2ui` — `LICENSE`, `README.md`, `package.json`, `src/system/keys.ts`,
  `src/system/region.ts`, `src/system/motion.ts`, `src/blocks/Dashboard.tsx`,
  `src/blocks/MainMenu.tsx`, `src/blocks/MemoryCardBrowser.tsx`,
  `src/blocks/SystemConfiguration.tsx`, `src/blocks/VersionInformation.tsx`,
  `research/DESIGN.md`, `research/notes/sys-software-findings.md`;
  `Ps4-UI` — `assets/js/script.js`; `WiiMenu` — `src/wii/sound.ts`,
  `src/wii/cursor.ts`, `src/wii/WiiMenu.tsx`, `README.md`;
  `PlayStation-3-XMB-Web` — `README.md`, `NOTICE.md`.
- Reads of the Phase 1 documents to carry their facts forward with
  their original reading dates.

**Not executed, and therefore claimed nowhere:**

- No repository was cloned, installed, built or run (this device has no
  shell). "Read from source" means the raw file was fetched and read,
  not that the project was run.
- No demo was re-opened in a browser for this mission.
- Sources other than S01, S03, S09, S15 and S22 were not re-opened
  today; their Phase 1 status stands with the caveat that it is a record,
  not a fresh read.

## Two corrections this pass makes to the Phase 1 record

1. **`iMoDzF4N4T1K/PlayStation-3-XMB-Web` (MIT) is not a PS3 XMB
   interface.** Its README and NOTICE say it is a WebGL recreation of
   the XMB *waves background* with a two-tab Settings panel (General,
   Waves); it has no XMB category bar, no item columns, no navigation.
   Phase 1 called it "the only licence-compatible PS3 candidate"; as a
   PS3 user-interface reference it is not one.
2. **`ps2ui`'s licence is MIT.** The raw `LICENSE` file says so; the
   GitHub API's `other`/NOASSERTION is GitHub's classifier, not the
   licence. Resolved — see `ps2ui-licence.md`.

## Labels used here

- **VERIFIED** — read directly today in a file (or an official page).
  Where the fact is about a *recreation's* source, the line says so:
  it is VERIFIED as the recreation's behaviour, not as Sony's.
- **INFERRED** — the recreation's author states it was taken from
  console captures, or several sources agree, but nothing was measured
  here.
- **APPROXIMATION** — this project's own implementation choice.
- **UNKNOWN** — nothing read supports it.

No percentage, score or completion figure is claimed in this folder.
