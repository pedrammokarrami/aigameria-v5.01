# License and asset audit — both PS5 repositories

Read on 2026-12-16 from the GitHub REST records and the files themselves.

## Repository A — `arisqz/PS5-GameLauncher`

| Item | Finding | Evidence |
|---|---|---|
| Code licence | **AGPL-3.0** (`license.key: agpl-3.0`; `LICENSE` 34,523 B) | GitHub API record |
| What AGPL means here | Network copyleft: if its code were served as part of a web app, the whole app would have to be offered under AGPL-3.0. This project is a public static web page with no such licence | licence text (AGPL-3.0) |
| README restrictions | "Pull requests are accepted for **bug fixes only** — no UI changes, visual tweaks, or new UI features" | README line 252 |
| Code origin of the focus numbers | `focusfx.js` says the constants and formulas come "from the PS5's own code (its firmware dump, read 2026-12-03: PUI UI3 FocusRenderWidget / LineFocusElement / AreaFocusElement and their shaders, libScePsm focus_ui3_line_p and focus_ui3_area_p, disassembled)" | comment, lines 4–6 — **claim of the author**; a firmware-derived origin is a legal risk even inside AGPL |
| Game artwork | "Game artwork belongs to its respective owners" (README); fetched at runtime for the user's own library, not stored | README line 7 |
| Icons | app icons in `src-tauri/icons/`, `renderer/assets/icon.png`, `docs/media/icon.png`; in-app icons in `renderer/js/icons.js` (32.7 KB) and `scripts/ps5-icons.js` — whether they are the project's own is **UNKNOWN** (scripts not read) | tree |
| Third-party brand marks | `docs/support/buymeacoffee.svg`, `patreon.svg`; emulator logos in `renderer/media/emulators/` (PCSX2, RPCS3, Cemu, Dolphin, Duckstation, shadPS4, Kyty, Switch, Switch 2) | tree |
| Generated "PS5 files" | `scripts/ps5-*.js` and `main/localassets.json`: the README says the release "carries the PS5 files this PC has made" — what those files are and where they come from is **UNKNOWN** (scripts not read) | README + tree |
| Screenshots / demo video | `docs/screenshots/*.png`, `docs/media/launcher-demo.mp4` (20 MB) — the app's own renders; contain game art | tree |
| Trademark | README: "Not affiliated with or endorsed by Sony Interactive Entertainment. 'PlayStation' and 'PS5' are trademarks of Sony Interactive Entertainment Inc." | README |

**Decision:** reference only. No code, text, icon or picture from A may be
copied into this project under the current licence, and the firmware-derived
focus values should not be reused even as numbers without legal review.

## Repository B — `ArkSama/ps5-homebrew-ui` (fork of `mihawk-99/PS5_VKHomebrewUI`)

| Item | Finding | Evidence |
|---|---|---|
| Code licence | **GPL-3.0-or-later** — `LICENSE` 35,149 B (GPL-3.0 text); `src/ui/motion.hpp` header: "Copyright (C) 2026 BlackBearReloaded / SPDX-License-Identifier: GPL-3.0-or-later"; README: "Copyright © 2026 BlackBearReloaded. Licensed under GPL-3.0-or-later; see LICENSE. Third-party components keep their own licenses." | files |
| What GPL means here | Copyleft: code copied into this project would have to be GPL-3.0-or-later. The fork adds no licence of its own; the parent's licence rules apply | licence text |
| Fork state | The fork is the parent's tree (`4bd94257…`) at 0 stars; original: 19 stars, C++ | API record |
| Third-party notices | `THIRD_PARTY_NOTICES.md` exists (8,738 B); **not read** | tree |
| Fonts | `assets/fonts/*.huifont` (baked SDF) with `DejaVu-LICENSE.txt`, `Inter-LICENSE.txt`, `Montserrat-LICENSE.txt`, `PatrickHand-LICENSE.txt`, `PressStart2P-LICENSE.txt` — the licence texts are present, not read in full; these are open-licence fonts baked into the kit's own format | tree |
| Sounds and music | `assets/audio/sfx/glass/*.wav` (16), `assets/audio/sfx/paper/*.wav` (~45), `assets/audio/music/*.ogg` (3, up to 7.1 MB): **licence and origin UNKNOWN** — no attribution in the README; the answer may be in `THIRD_PARTY_NOTICES.md` | tree, README |
| Pictures | `docs/media/**` (designs, themes, switcher): README says docs/media is generated; `make host-snapshots` renders every design to PNG on the PC | README, ARCHITECTURE |
| Sample content | `src/demo/` — README: "invented sample content and its cover art" | README |
| Third-party library | `src/third_party/stb/` — `stb_vorbis` (public domain / MIT) | ARCHITECTURE |
| Themes named after frameworks | README: 20 themes are "modelled on well-known web frameworks, with colours, …"; the README states those frameworks "do not endorse this project" | README |
| Trademark | README disclaimer: "'PlayStation', 'PS5' and related marks are trademarks of Sony Interactive Entertainment Inc." | README |
| Hardware claim | Validated on a PS5, 2026-10-02, build `044d909`, 3840×2160 at 60 fps (16.68 ms average, no frame over 21.0 ms) — **claim of the author**, not reproduced here | README |

**Decision:** reference only. GPL-3.0-or-later code cannot be copied into
this project, and the sounds/music must not be used until
`THIRD_PARTY_NOTICES.md` is read and says they are free.

## What this means for this project's design tokens

- Colours, spacing, spring omega values and durations are **facts**; copying
  a table of numbers from a GPL/AGPL repository is a grey area — the safer
  route is to take them as behavioural measurements and re-express them,
  recording the source here (as Phase 2 already does for ps2ui).
- The focus-ring numbers in A are additionally claimed to be firmware-derived:
  do not reuse them.
- No asset from either repository was copied.
