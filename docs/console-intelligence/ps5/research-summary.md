# PS5 research summary — two repositories, PS5 UI/UX & integration audit

Research-only turn. No UI, CSS, HTML or source in this project was
changed; no commit, push or merge was made; `main` and the Phase 1 / Phase 2
folders were not touched. Output: this folder.

## The two repositories, in one line each

- **A — `arisqz/PS5-GameLauncher`** (https://github.com/arisqz/PS5-GameLauncher):
  a **Windows** controller-first game launcher whose interface imitates the
  PS5 — Rust/Tauri 2 shell, plain HTML/CSS/JS renderer (no framework, no
  build step), AGPL-3.0, 31 stars, a public website and 1440p60 demo.
  This is the **visual and interaction reference**: welcome screen, home
  carousel, quick menu, in-game overlay, settings, focus ring.
- **B — `ArkSama/ps5-homebrew-ui`** (https://github.com/ArkSama/ps5-homebrew-ui):
  a **fork** of `mihawk-99/PS5_VKHomebrewUI` (C++, GPL-3.0): an
  immediate-mode **OpenGL 4.6** UI kit for **PS5 homebrew** with 21 demo
  designs, 30 themes and **99 reusable components**; validated on a PS5 at
  3840×2160 60 fps. This is the **behavioural and component reference**:
  per-component events, wrap/clamp flags, springs, input frame. It does
  **not** claim to be the PS5 interface — its own README calls it
  console-grade interfaces for homebrew.

## What was actually executed

- GitHub REST records and recursive trees of both repositories; raw source
  and documentation files downloaded into `/scratchpad/phase-ps5/` and
  read (lists below).
- **Not executed:** neither project was cloned, built or run (this device
  has no shell; A is Windows-only; B needs the PS5 payload SDK or a PC
  make/OpenGL build). No screenshot was taken by me and neither project's
  stored screenshots were opened. No demo page was opened.

## Files read (from source, not just README)

**Repository A:** `README.md` (19.5 KB), `renderer/js/input.js` (18.8 KB,
full), `renderer/js/ui/focusfx.js` (lines 1–110 read: the header comment
and all constants); tree of 250+ files reviewed (file names and sizes
only). The big files — `views/home.js`, `views/quickmenu.js`,
`css/quickmenu.css`, `settingsSchema.js` — were **not** read.

**Repository B:** `README.md`, `LICENSE` (exist), `docs/ARCHITECTURE.md`,
`docs/COMPONENT_INDEX.md` (all 99 components), `src/ui/motion.hpp` (full),
`docs/components/navigation.md` (TabBar, SideNav, Breadcrumb, PageDots,
Menu sections), listings of `src/`, `src/ui`, `src/ui/components`,
`src/core`, `src/runtime` and parts of the root tree. Most of the 99
component `.cpp` files were **not** read (their headers are in the index).

## The two answers that matter before any integration

1. **Neither repository's code can be integrated into this project.**
   A is **AGPL-3.0** (network copyleft) and B is **GPL-3.0-or-later**
   (motion.hpp header); this project's page is a public static web app
   with no such licence. Both are read-only references.
2. **Their stacks do not fit this engine.** A is Rust/Tauri 2 + Windows
   WebView2 (its renderer folder is comparable in spirit — plain HTML/CSS/JS —
   but it is AGPL and its web page is not a reusable library); B is C++ +
   OpenGL 4.6 + PS5 SDK. This project's console kit is plain JS in a
   browser page. Reuse therefore means **re-implementing the recorded
   behaviour**, not copying code.

## What the audit recommends (detail in `integration-plan.md`)

- **Best visual reference: A.** Its focus ring / arrival flash / press
  stretch constants and the screen list (welcome → home carousel → hub →
  library → quick menu → settings → store → storage → gallery) give a
  concrete PS5-like layout language. Caveat: `focusfx.js` says its
  numbers come "from the PS5's own code (its firmware dump, read
  2026-12-03 … disassembled)" — that claim is the author's and the
  probable source is a firmware disassembly, a legal risk; treat the
  numbers as **CLAIMED_BY_AUTHOR**, not as licensed material.
- **Best behavioural reference: B.** 99 components that each document
  their style knobs, slots, events (`moved`, `changed`, `activated`,
  `cancelled`, `refused`, `none`) and **wrap default per component**
  (TabBar wrap false, SideNav false, PageDots true, Menu true), spring
  constants (omega 18 rect, 5 colour, 14 scroll, pulse rate 8, shake 14 px
  at 9 Hz, breathe 2.4 s), press-edge accumulation and radial dead zone.
  Because its motion is **spring-based and frame-rate independent**, a web
  port is an approximation of a spring, not a duration.
- **Combining both is reasonable only as documentation:** A's look and
  screen map, B's component contracts and interaction rules. No code
  from either.
- **Neither covers the whole PS5 UI:** of the 19 asked sections, both
  together still leave User Selection (B: ProfilePicker is "who is
  playing?", A: welcome user row), Control Center / Quick Menu details
  fully, Game Launch details, Network Settings, and every PS5-specific
  settings page UNKNOWN or only partially shown.

## Limits of this record

- "VERIFIED_IN_REPOSITORY" means a file in the repository was read and
  says so; it never means the real PS5 does this.
- No real PS5, no PS5 firmware and no PS5 manual was read.
- No new UI or code was written for this project.
