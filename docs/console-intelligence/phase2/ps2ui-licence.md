# ps2ui licence — contradiction resolved

**Result: MIT is the licence.** The contradiction between the Phase 1
reading and the GitHub API is resolved.

| Reading | Date | What it said |
|---|---|---|
| `LICENSE` file, raw.githubusercontent.com | phase 1 and again 2026-12-16 (this pass) | **MIT License**, "Copyright (c) 2026 PS2UI contributors", followed by "PlayStation and PlayStation 2 are trademarks of Sony Interactive Entertainment Inc. This project is an independent, unofficial, clean-room reimagining and is not affiliated with or endorsed by Sony. It ships no Sony assets." |
| GitHub REST record (`api.github.com/repos/t1mdurden/ps2ui`) | 2026-12-16 | `license.key: "other"`, `name: "Other"`, `spdx_id: "NOASSERTION"` |

## Why they differ

GitHub's licence classifier reads the text and picks a SPDX id from
recognised templates. This `LICENSE` appends a trademark / clean-room /
no-Sony-assets paragraph after the MIT text, so the classifier cannot
match the MIT template and falls back to `other` / NOASSERTION. The
licence a reader of the repository gets is still the MIT text on top of
that file.

## What it allows, and what it does not settle

- **Allows:** use, copy, modify, merge, publish, distribute and
  sublicense the software, with the MIT copyright and permission notice
  included.
- **Adds a claim, not a licence condition:** "it ships no Sony assets".
  That is the author's statement about the repository, not a verified
  fact about every file; the tree read today contains `docs/preview.jpg`
  (1.1 MB) and a fonts-free source tree (`app/`, `src/`, `research/`).
  No Sony mark or capture was found among the files listed.
- **Does not settle:** whether the recreation's claims about the
  original console are accurate. The licence says nothing about that.

## Decision recorded

- Licence status: **MIT, resolved** (no longer unresolved).
- Reuse of ps2ui code in this project: technically permitted by MIT,
  but its stack is React + TypeScript + a package build, which this
  zero-build static page does not take; and Phase 2 records its behaviour as a
  **recreation** — structure and timings that the author says came from
  console captures. Any future fallback to its code must attribute it
  here and in `docs/console-research/asset-sources.md`.
