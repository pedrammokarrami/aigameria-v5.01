# Console Sound Library — Licence Report

The library in `apps/web/assets/sounds/consoles/` contains only **original
synthesis** written by `scripts/generate-console-sounds.mjs`. Each file is a
waveform built from the console's own note set in
`apps/web/console-boot/sound.js`. No recording, sample, soundfont or third-party
file is included.

## What is in the library

| Item | Value |
| --- | --- |
| Source | Original synthesis for AIGAMERIA |
| Licence | CC0-1.0 (dedicated to the public domain) |
| Attribution | Not required |
| Commercial use | Allowed |
| Authenticity label | `generated_original` (never `authentic_original`, never `licensed_recreation`) |
| Verification | `verified_generated`: the file is present, its size and sha256 match the manifest, and the tests check both |
| Authentic hardware recordings | **None.** The manifest lists every console under `missing_authentic_audio`. |

## Sources considered and not used

These were looked at as possible places for authentic or licensed console audio.
None was downloaded or copied into this repository. If one is used later, its own
licence must be read and recorded per file before it is added, and the manifest's
`authenticity` field must then say `licensed_recreation`, or
`authentic_original` only for a recording of the real console that the project is
allowed to ship.

| Source | Licence as generally published | Why not used here |
| --- | --- | --- |
| Real console recordings (a console's startup, UI and notification sounds) | Copyrighted by the manufacturer (Sony, Nintendo, Microsoft, Sega, Atari, Valve and others); not licensed for redistribution | Would need a written licence or permission for each console. None is held, so no such recording may be shipped or described as authentic. |
| Kenney (kenney.nl) | Many packs are CC0-1.0 | Generic UI and interface sets, not per-console identities, and each pack's own page must be checked before use. Nothing was downloaded. |
| OpenGameArt.org | Per-item: CC0, CC-BY 3.0/4.0, CC-BY-SA, sometimes more restrictive | Must check the licence on each asset's own page; many are not console-specific. Nothing was downloaded. |
| Freesound.org | Per-sound: CC0, CC-BY, CC-BY-NC; an account is needed to download | Terms differ per sound and non-commercial sounds cannot be used on this site. Nothing was downloaded or logged in. |
| Sonniss GDC bundles | Bundle licence for use in games and media; individual files may not be redistributed on their own | Redistributing loose sound files in a public repository is not allowed under that licence. Nothing was downloaded. |
| itch.io sound packs | Per-pack; many CC0, some CC-BY, some forbid redistribution | Must check each pack's own page. Nothing was downloaded. |
| GitHub audio repositories | Per-repository; licences vary, some have none | Must check the repository's licence and each file's origin. Nothing was downloaded. |

## Rules for the manifest and tests

- Every sound entry carries `license`, `authenticity: "generated_original"` and
  `verification_status: "verified_generated"`.
- `tests/console-sound-library.test.mjs` fails if any entry claims
  `authentic_original` or `licensed_recreation` without the project having that
  right, if a file is missing, or if a size or sha256 does not match.
- `missing_authentic_audio` in the manifest lists all consoles and the reason:
  no authentic hardware recordings or licensed third-party sounds were collected.
- Nothing in the UI calls a generated sound an authentic recording; Console TV
  shows no film or sound for a console that does not have one, and says so.
