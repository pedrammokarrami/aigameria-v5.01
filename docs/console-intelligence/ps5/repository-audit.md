# Repository audit — PS5-GameLauncher and ps5-homebrew-ui

## Repository A — `arisqz/PS5-GameLauncher`

| Field | Value (GitHub REST, 2026-12-16) |
|---|---|
| URL | https://github.com/arisqz/PS5-GameLauncher |
| Licence | **AGPL-3.0** (`license.key: agpl-3.0`; `LICENSE` 34,523 B) |
| Description | "Controller-first PS5-style game launcher for Windows (Rust/Tauri). Unifies Steam, Epic, Xbox, Ubisoft, and emulators with trophies, quick menu, and DualSense support." |
| Language | JavaScript (GitHub), plus Rust (Tauri 2) and the legacy Electron main |
| Size / stars / forks / issues | 70,938 KB / 31 / 9 / 2 open |
| Created / last push | 2026-10-08 / 2026-12-16 (today) |
| Homepage | https://arisqz.github.io/PS5-GameLauncher/ (GitHub Pages, `docs/`) |
| Topics | big-picture, controller, dualsense, emulators, game-launcher, ps5, ps5-ui, rust, tauri, windows… |

### Architecture (from README + tree)

```
renderer/            index.html (1.8 KB), overlay.html (1.3 KB)
  css/               base.css 36 KB · home.css 47 KB · quickmenu.css 51 KB
                     overlays.css 61.5 KB · library.css 30 KB · settings.css 17.6 KB
                     osk.css · store.css · setup.css · boot.css · whatsnew.css
  js/                app.js 30 KB · input.js 18.8 KB · state.js 8 KB · sound.js 37 KB
                     background.js · icons.js 33 KB · system.js · profile js · util.js …
  js/ui/             focusfx.js 32 KB · dialogs.js 40 KB · overlay.js 19 KB
                     toast.js 13 KB · tiles.js · rows.js · gamehub.js 27 KB
                     gameactions.js 37 KB · osk.js 17 KB · weblogger/webpointer/…
  js/views/          home.js 44 KB · quickmenu.js 109 KB · settings.js 20 KB
                     settingsSchema.js 72 KB · setup.js 50 KB · store.js 55 KB
                     library.js 28 KB · storage.js 23 KB · gallery.js 34 KB
                     emulators.js 47 KB · downloads.js · search.js · guide.js
                     boot.js 17 KB · hub.js 4 KB · soundstore.js · whatsnew.js
main/                the earlier Electron main process (…/native/syshelper.cs,
                     overlay.js, scanner.js, library.js, steam*.js, obs.js …)
src-tauri/           Tauri 2 (Rust): main.rs, controller.rs 22.9 KB, overlay.rs 27 KB,
                     library.rs 48.8 KB, ipc.rs 62.7 KB, obs.rs 70 KB … PORTING.md
docs/                the website (index.html 30 KB, site.js 39 KB, site.css 33 KB),
                     screenshots/*.png, media/launcher-demo.mp4 (20 MB), …av1.mp4
scripts/             build, release and asset generation: ps5-focus.js, ps5-icons.js,
                     ps5-sounds.js, ps5-themes.js, ps5-fonts.js, ps5-boot.js,
                     ps5-backgrounds.js, ps5-local-assets.js
```

- Entry point: `renderer/index.html` (and `renderer/overlay.html` for the
  in-game overlay); the Rust shell boots it in WebView2 on Windows.
- The README states the renderer is "plain HTML, CSS and JavaScript (no
  framework, no build step)" and that since 1.3.0 it uses Rust/Tauri
  instead of Electron.

### What the code shows (read today)

- **`renderer/js/input.js`** — a full unified input layer:
  keyboard table (`ArrowUp/Down/Left/Right` → up/down/left/right,
  `Enter`/`NumpadEnter` → confirm, `Escape`/`Backspace` → back, letter
  shortcuts only when no text field has focus), a gamepad map (`BUTTONS`),
  a direction auto-repeat set `REPEATABLE = up,down,left,right` with one
  direction repeating at a time, `repeatWhile()` for held buttons that
  other screens ask for, a slow beat when the window is unfocused and
  `document.hasFocus()` checks, press-held across focus changes swallowed,
  pad kind detection ('xbox' | 'ps' | 'keyboard') for button prompts,
  gamepad API opened lazily by `useGamepadApi()`, `gamepadconnected` /
  `gamepaddisconnected` events, and `externalAction()` for the native
  helper (Guide button).
- **`renderer/js/ui/focusfx.js`** — the focus ring and arrival flash:
  colour table of 7 colours (cyan → rose), a spline tone curve, a 64×64
  noise at 0.25 Hz, a shimmer every 5 s, and the constants listed in
  `animation-catalog.json`. The header comment states these came "from
  the PS5's own code (its firmware dump, read 2026-12-03 … disassembled)".
- Not read: what `views/*` and the big CSS files actually do per screen
  (they are the layout and behaviour); only the README's claims stand.

### Placeholders and unverified parts

- The README describes Windows/Discord/DualSense passthrough features
  that depend on the native helper and third-party tools (HidHide,
  VIIPER) — not part of the UI code and not read.
- `scripts/ps5-*.js` generate local "PS5 files this PC has made"
  (`main/localassets.json`, `scripts/ps5-local-assets.js`): the mechanism
  and origin of those files is **UNKNOWN** (scripts not read).
- `docs/` is a marketing/demo website, not the launcher UI.

## Repository B — `ArkSama/ps5-homebrew-ui` (fork)

| Field | Fork (`ArkSama/ps5-homebrew-ui`) | Parent (`mihawk-99/PS5_VKHomebrewUI`) |
|---|---|---|
| Licence | **GPL-3.0** (`LICENSE` 35,149 B; also `THIRD_PARTY_NOTICES.md`, 8.7 KB) | GPL-3.0 |
| Description | "Reference for building polished, console-grade PS5 homebrew interfaces with OpenGL" (same as parent) | same |
| Language | null in the API record (C++ in the tree) | C++ |
| Created / pushed | 2026-10-04 / 2026-10-03 | 2026-10-03 / 2026-10-05 |
| Stars / forks | 0 / 0 | 19 / 19 |
| Default branch | main (tree sha `4bd94257…`) | main |

The fork's tree is the same tree as the parent (same file set, 136 MB,
dominated by `docs/media` pictures and `assets/audio`).

### Architecture (from docs/ARCHITECTURE.md, read)

- Immediate-mode C++: every frame a design computes rectangles, one
  OpenGL program draws them; no widget tree, no layout engine.
- Layers: `src/main.cpp` frame loop → `app/` (shell with L1/R1 switcher,
  info panel, tour) → `concepts/*.cpp` (one file per design) →
  `ui/` (fonts, glyphs, motion, themes, widgets, pixel font, confetti,
  `ui/components/`) + `gfx/` (draw list, GL batch, SDF fonts, 10
  procedural backdrops + 2 post, glass blur renderer, canvas) + `audio/`
  + `core/` (input, tweens/springs, settings, save files, frame stats)
  → `platform/ps5` (EGL, pad, audio out, system) and `host/` (PC renderer
  used for snapshots, clips and tests).
- One frame: update owns state and animation (springs advance by `dt`,
  clamped for hitches); draw is pure; renderer uploads instances once,
  one instanced draw per run, "2 to 15 draw calls" per screen.
- Sound: own thread, 48 kHz stereo, 32 voices, 3 buses, soft limiter,
  lock-free command queue, music decoded ~0.7 s ahead (`stb_vorbis`).
- Input: `platform/ps5/pad` reads every buffered sample; `core/input`
  folds them into an `InputFrame` — press edges accumulated across
  samples, direction repeat while held, radial dead zone, disconnect or
  system overlay releases everything.
- Tests: `tests/unit/` GoogleTest, no OpenGL needed; `make host-snapshots`
  renders every design to PNG on the PC.

### What B is and is not

- It **is** a homebrew UI *kit* with 21 demo designs, 30 themes and 99
  components — not a PS5 system-software recreation. Its README says it
  exists because "the console's own software is a few dozen small
  decisions about motion, sound, …".
- The 21 designs are examples: Aurora Shelf, Paper Library, Neon Arcade,
  Editorial, Cover Wheel, Radial Dial, Field HUD, Pulse Dashboard, Now
  Playing, First Run, Constellation, Phosphor, Storefront, Trophy Room,
  File Browser, Satchel, Launch Sequence, Control Room, Theme Lab,
  Component Library, Toolbox (README listing).
- Validated-on-hardware claim (README): on a PS5 on 2026-10-02, build
  `044d909`, tour ran all 21 designs, 30 themes and Component Library at
  3840×2160 at 60 fps (16.68 ms average, no frame > 21.0 ms). This is the
  author's claim; not reproduced here.

### Read vs not read

- **Read:** README, ARCHITECTURE, COMPONENT_INDEX, `src/ui/motion.hpp`,
  `docs/components/navigation.md`, the API listings.
- **Not read:** every `src/ui/components/*.cpp` body, `core/input.cpp`,
  `core/tween.hpp`, `gfx/*`, `audio/*`, `concepts/*`, `THIRD_PARTY_NOTICES.md`,
  `docs/SOUND.md`, `PERFORMANCE.md`. What the 99 components draw is known
  only from the one-line index and the navigation guide's sections.
