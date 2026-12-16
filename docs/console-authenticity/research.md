# Console authenticity phase 2 — research and licence audit

What this is: the research record before any code was written for the six
target consoles (PS1, PS2, PS3, PS4, Xbox 360, Wii). It builds on the phase
1 audit in `docs/console-research/` and adds a new search round.

**What was executed:** GitHub and web searches for each console; the GitHub
API record of each candidate (licence, language, last push); the demo pages
opened in a real browser where they exist. **What was not executed:** this
device has no shell, so no repository was cloned, no dependency installed,
no project built and no project run locally. A demo opened in the browser is
the only "it works" evidence here, and where a demo is unverified that is
said plainly.

## Per console

### PS1

| Repository | Licence | State | Decision |
|---|---|---|---|
| `noxelisdev/PS1_Startup_Remake` | **none** (`license: null`) | CSS, 2 stars, last push 2024-03-15; a responsive remake of the startup animation; no Pages demo in its record | rejected — no licence |
| PS1 emulators (`ARMSX2/ARMSX1`, `ioncodes/pspsps`, `psxsplash`) | various | emulators, not interfaces; this product ships no emulator | rejected — out of scope |
| `t1mdurden/ps2ui` (from phase 1) | MIT | clean-room; its PS2 screens are the closest evidence available for PlayStation OSD conventions of that era | PS2 only, not PS1 |

No licence-compatible PS1 interface exists in this search. The PS1
specification below is therefore a **reconstruction from documented
behaviour** and is marked as inferred throughout.

### PS2

Reference of record stays `t1mdurden/ps2ui` (MIT, clean-room, demo
verified in phase 1; token table `--ps2-ground-*`, `--ps2-ink-title:
#e0e84a`, `--ps2-ink-focus: #4fc3f0`). React, so not vendored.

### PS3

| Repository | Licence | State | Decision |
|---|---|---|---|
| `iMoDzF4N4T1K/PlayStation-3-XMB-Web` | MIT | demo not opened in phase 1 — unverified | no code copied; unverified |
| `mustafaHTP/ps3-xmb-menu` | none | demo verified, most readable XMB text structure | rejected — no licence |
| `TheGammaSqueeze/xmb-web` | none | canvas renderer, no DOM text | rejected — no licence |
| `menonparik/xmb-on-web` | none | — | rejected — no licence |
| `aldostools/webMAN-MOD` | GPL-3.0 | PS3 tools, not a dashboard | rejected — copyleft, wrong scope |

### PS4

`d4v1-sudo/Ps4-UI` (phase 1): **MIT code**, demo verified; its font
(`assets/font/sst.ttf`, Sony SST), ~1 MB artwork, mp3 console recordings
and CodePen-derived parts are **not covered** by the licence. Decision:
read it, copy nothing. `forzayt/PS5_Web_UI`: demo 404.

### Xbox 360

| Repository | Licence | State | Decision |
|---|---|---|---|
| `tarmo1/360css` | MIT | plain CSS chrome, demo verified; no dashboard model | usable building block, not vendored |
| `mfrafael/xenia-dashboard` | MIT (code only) | NXE artwork and sounds explicitly not covered; no demo | code ideas only |
| `ZivvoZ/dashx360` | **none** | C#, 628 stars, last push 2026-11-05; README says it added a Blades dashboard | rejected — no licence, wrong platform |
| `gilbert-p/xbox_dashboard` | none | web recreation (2006) | rejected — no licence |
| `frandelarosa/XBox-360-Dashboard-Webkit-Experiment` | not checked | CSS experiment | not used |
| `thedev0ps/Xbox-360-Dashboard-Archive` | none | archive of original dashboard files | rejected — proprietary material |

**Blades is the target.** The only working Blades implementation found is
unlicensed; our Blades stays an original reconstruction.

### Wii

| Repository | Licence | State | Decision |
|---|---|---|---|
| `zuvv/WiiMenu` | none | React, demo verified | rejected — no licence |
| `Tomoeko/Wii_Menu_HTML` | CC0 code | needs a user-supplied System Menu WAD; artwork not included | reference only |
| `andrewplus/Wii.JS` | GPL-3.0 | copyleft binds the repository | rejected |
| `MauroProto/wii-tv` | "Other" (NOASSERTION) | Java; README: drawn in code, optional channel pack uses the original faces, icons and sounds | reference only — assets not ours |
| `billyx86/wii-home-menu` | none | — | rejected |

## Licence and asset separation

- **Code:** MIT is compatible; GPL-3.0 is not taken; no-licence is never
  copied. No repository code was vendored — everything shipped is our own.
- **Artwork, fonts, logos, audio, firmware:** never copied from any repository
  above; cover art is generated (`game-library/cover-art.js`), the boot chimes
  are synthesised (`console-boot/sound.js`), and no firmware capture is
  stored (`docs/console-research/license-audit.md`).

## What this means for the grades

No candidate gives us a licensed, verified interface for any of the six.
Every console stays **C** unless a future, licence-compatible reference
with usable evidence appears. See `docs/console-authenticity/README.md`.
