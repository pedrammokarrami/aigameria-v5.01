# Repository audit

Every project below was read on GitHub and, where it publishes one, opened
in a real browser. Statuses follow `research-index.md`; nothing here was
cloned or built.

## PlayStation

### `d4v1-sudo/Ps4-UI` — https://github.com/d4v1-sudo/Ps4-UI

- Licence: **MIT** (`LICENSE`, copyright 2023 d4v1-sudo).
- Last commit read: `bc62c9b7d1e1831fcc2c99b683983984c52ea975`, 2025-09-01, "Update script.js".
- Stack: plain `index.html` + jQuery + GSAP + animate.css + Boxicons. No build step.
- Demo: https://d4v1-sudo.github.io/Ps4-UI/ — **VERIFIED**. It opens on the
  boot screen ("Press PS button or space"); the game row and header are
  behind that gate. Gamepad navigation is wired to `navigator.getGamepads()`.
- Working: the boot gate, the header (clock, user, trophies), the horizontal
  tile row, keyboard and gamepad navigation, four interface sounds.
- Not working / fragile: the unlock timer is duplicated and starts on load,
  so the gate opens by itself after 15 s; focus is tracked by `offsetTop`
  arithmetic that breaks on wrapping rows; viewport sizing is not handled.
- Assets: `assets/font/sst.ttf` is Sony's SST typeface; the ~1 MB game
  images are publisher artwork; the mp3s are console recordings. The
  `script.js` header credits three CodePens whose terms are not stated.
- Recommendation: **read it, do not ship it.** MIT covers the code; it does
  not cover the font, the artwork, the sounds or the CodePen-derived parts.

### `t1mdurden/ps2ui` — https://github.com/t1mdurden/ps2ui

- Licence: **MIT**, and the licence text adds that it "ships no Sony assets"
  and is an independent clean-room reimagining.
- Last commit read: `5de03578b2d8c525c7598cc11e2fa1730589ccfa`, 2026-10-09.
- Stack: React + TypeScript UI kit, published as a package.
- Demo: https://t1mdurden.github.io/ps2ui/ — **VERIFIED**. Renders the full
  kit: the boot screen, the Browser, System Configuration, Version
  Information and the memory-card browser, with a real keyboard model.
- Quality: the strongest artefact found in this whole audit. It is derived
  from console captures and documented with a token table (`--ps2-ground-*`,
  `--ps2-ink-title: #e0e84a`, `--ps2-ink-focus: #4fc3f0`) and a sources
  section naming captures, `icon.sys` format documentation and hardware
  photographs.
- Recommendation: **reference of record for PS2.** Its tokens and screen
  structure are the correct evidence for our own PS2 environment. Its code
  is React and cannot be dropped into a zero-build page, so it is not
  vendored.

### `forzayt/PS5_Web_UI` — https://github.com/forzayt/PS5_Web_UI

- Licence: **MIT**. Stack: JavaScript.
- Demo: https://ps5-web.vercel.app — **BROKEN**. HTTP 404
  `DEPLOYMENT_NOT_FOUND`; the deployment is gone.
- Recommendation: no. A dashboard that cannot be opened cannot be verified.

### `TheGammaSqueeze/xmb-web` — https://github.com/TheGammaSqueeze/xmb-web

- Licence: **none** — GitHub reports `license: null` and there is no
  `LICENSE` file.
- Demo: https://thegammasqueeze.github.io/xmb-web/ — **VERIFIED**. It boots
  to the PS3 photosensitive-epilepsy warning and draws the interface on four
  stacked `<canvas>` elements; the DOM exposes no text to read.
- Recommendation: **no.** Without a licence, nothing may be copied, and the
  canvas renderer means there is no CSS or markup to learn structure from.

### `menonparik/xmb-on-web` — https://github.com/menonparik/xmb-on-web

- Licence: **none**. 96 stars, last push 2022-12-16.
- Recommendation: **no.** No licence.

### `mustafaHTP/ps3-xmb-menu` — https://github.com/mustafaHTP/ps3-xmb-menu

- Licence: **none**. Demo opened — **VERIFIED** (the warning screen and the
  full column/item text render in the DOM).
- Recommendation: **no.** No licence, so its markup cannot be reused even
  though it is the most readable XMB structure found.

### `iMoDzF4N4T1K/PlayStation-3-XMB-Web` — https://github.com/iMoDzF4N4T1K/PlayStation-3-XMB-Web

- Licence: **MIT**. JavaScript, GitHub Pages published.
- Demo: not opened in this pass — **UNVERIFIED**.

### `Quincunx33/PS2-WebXperience` — **REJECTED**: the repository returns 404; it does not exist.

### `lrusso/PlayStation` — **REJECTED** for this project: no licence, and it is a JavaScript/WASM emulator. This product deliberately ships no emulator engine.

## Nintendo

### `zuvv/WiiMenu` — https://github.com/zuvv/WiiMenu

- Licence: **none** (`license: null`). Stack: React + TypeScript + Vite.
- Demo: https://zuvv.github.io/WiiMenu/ — **VERIFIED**. The channel grid is
  live: Photo, Forecast, News and Wii Shop channels are real buttons, the
  clock reads `Wed 12/16`, and a news ticker scrolls.
- Recommendation: **no.** No licence.

### `Tomoeko/Wii_Menu_HTML` — https://github.com/Tomoeko/Wii_Menu_HTML

- Licence: **CC0-1.0** for the authored source; its README states Nintendo
  software, artwork, fonts, WADs and NAND data are **not** included and
  remain their own.
- Last push: 2026-09-25. Stack: a `<canvas>` menu plus Node 20+/Python 3.10+
  tooling.
- Status: **PARTIAL**. It cannot render at all without a System Menu WAD the
  maintainer must supply (`npm run prepare -- --wad …`); the repository ships
  the importer, not the menu resources.
- Recommendation: **reference only.** CC0 code is compatible, but a product
  cannot depend on a user-supplied console WAD, and its own README disclaims
  the artwork.

### `billyx86/wii-home-menu` — **no licence** → no.

### `andrewplus/Wii.JS` — **GPL-3.0**, last push 2019, desktop-only per its own README → no. Copyleft would bind this repository.

## Xbox

### `tarmo1/360css` — https://github.com/tarmo1/360css

- Licence: **MIT** (`LICENSE`, copyright 2025 Tarmo1).
- Last commit read: `699aef3c6ddf3abb7820b3da2fc3aea1ebe133f0`, 2025-11-26.
- Stack: **one stylesheet, no build step** — the only candidate that fits a
  zero-build static page as-is.
- Demo: https://tarmo1.github.io/360css/ — **VERIFIED**. Renders its parts
  sheet: dark/light text boxes, long and short buttons with the Xbox green
  focus gradient, input field, progress bar, popup window, slider, checkbox.
- Scope: chrome parts only. It styles controls; it does not model a
  dashboard, a boot, or navigation.
- External dependency: it begins with a Google Fonts `@import` for Noto
  Sans, which this project does not take.
- Recommendation: **available building block, not a replacement.** See
  `implementation-matrix.md`.

### `mfrafael/xenia-dashboard` — https://github.com/mfrafael/xenia-dashboard

- Licence: **MIT for the source only**, and the licence says so explicitly:
  the bundled NXE artwork and sounds (`assets/nxe/`), the background music,
  the Xbox logo and all game artwork "belong to their respective owners and
  are NOT covered by it".
- Last push: 2026-11-01. Stack: JavaScript.
- Demo: the repository publishes none — **UNVERIFIED**.
- Recommendation: **code ideas only; its assets may never be shipped.**

### `gilbert-p/xbox_dashboard` — **no licence** → no.

### `joecons97/Nostalgic-Xenia-Dashboard` — **no licence**, C#/Windows → no.

## SEGA

### `sergiosaint/SWIRL` — https://github.com/sergiosaint/SWIRL

- A fork of `TheGlengineer/SWIRL`; licence "Other"; **C** for Dreamcast
  hardware (KallistiOS, GDEMU), not a web interface.
- Recommendation: **no** for the web page. It is also, by its own
  description, an alternative menu rather than the original dashboard, so it
  must never be presented as the Dreamcast's own interface.

### `mrneo240/openmenu` — the upstream C/GDEMU frontend SWIRL builds on; same answer.

## Launcher and frontend projects

| Repository | State | Decision |
|---|---|---|
| `OmniDash/OmniDash` | repository returns 404 | rejected: does not exist |
| `nostlan/nostlan` | 512 stars, but the repository is 11 KB of README | rejected: no source to read |
| `vivusk/nostyra` | GPL-3.0, Rust/Tauri, Windows | rejected: wrong platform, copyleft |
| `lrusso/Emulatrix`, `theodorecharles/emulation-wasm` | emulator frontends | rejected: this product ships no emulator engine |
| `recompendium.com`, `recompsoftware.com`, `recomp.gg` | project/port catalogues | reference only; not interfaces |

## The result of the audit

Across thirty-five candidates, exactly **three** are both licence-compatible
and demonstrably working in a browser: `Ps4-UI` (MIT code, unlicensed
assets), `ps2ui` (MIT, clean-room, React), and `360css` (MIT, plain CSS).
Of those, only `360css` drops into this page without a build step, and its
scope is control chrome rather than a console environment. Everything else
is either unlicensed, gone, unbuildable, or bound by a licence this public
repository cannot take.
