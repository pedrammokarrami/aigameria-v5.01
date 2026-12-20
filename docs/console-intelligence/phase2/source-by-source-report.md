# Source-by-source report (Phase 2)

All 25 sources from `../source-registry.json`, one by one. "Read today"
means the file was fetched and read on 2026-12-16. "Phase 1 record"
means the Phase 1 document's status stands and was not re-read.

## S01 — t1mdurden/ps2ui (https://github.com/t1mdurden/ps2ui) — **read today**

- Licence: **MIT — resolved** (raw `LICENSE` read today, 1,300 B; GitHub
  API says `other`/NOASSERTION — see `ps2ui-licence.md`).
- Tree (API 2026-12-16, sha `5de03578…`, the same commit Phase 1 read):
  `src/blocks/` (Dashboard, MainMenu, MemoryCardBrowser,
  SystemConfiguration, VersionInformation), `src/components/` (BootScreen,
  Screen, Orbit, Rods, Cube, Disc, MemoryCard, IconTile, HintBar,
  Glyph, Clock, SaveBackdrop, Surface, Panel, Button, List, Text,
  Progress, AmbientBackground), `src/system/` (keys, region, motion,
  environment, types), `src/tokens/`, `research/` (DESIGN.md and notes,
  including `sys-software-findings.md`, 23 KB, with 28 cited sources).
- What the code does (all VERIFIED as the kit's source):
  a `Dashboard` component wired boot → main menu → Browser / System
  Configuration / Version Information, with named exit transitions and
  hard-coded millisecond timings; `osdKey` maps arrows, Enter/Space,
  Esc/Backspace, T (triangle) and D (square); region logic swaps ✕/○
  on `ntsc-j` and formats dates day-first on `pal`; the memory-card
  browser has three views (card picker → save grid of 6 columns → opened
  save with Copy/Delete and Yes/No confirms); System Configuration has
  five default options; no sound code anywhere in the read files.
- What it adds to Phase 1: real navigation rules, real timings
  (750/1100/400/230 ms exits; 250+150 ms veil; 1300 ms busy/done),
  clamp-vs-wrap facts (menu clamps, System Configuration wraps), a
  6-column save grid (Phase 1 recorded a vertical list), the region
  button swap, and the DESIGN.md motion table with its evidence notes.
- Scope caveat: this is a recreation. Its README says the screens are
  "built from console captures and the console itself, not from memory";
  that claim is the author's — the captures were not read here, so the
  original console behaviour stays INFERRED.

## S02 — ps2ui demo — not re-opened

Phase 1 record only. Phase 2 did not open the demo; everything about
behaviour below comes from S01's source, not from the demo.

## S03 — d4v1-sudo/Ps4-UI (https://github.com/d4v1-sudo/Ps4-UI) — **read today**

- Licence: MIT (GitHub API `mit`; LICENSE 1,066 B in the tree). The
  tree confirms `assets/font/sst.ttf` (478 KB), `assets/img/*.png`
  (~15 MB of game artwork), `assets/js/(startup|shutdown|navigate|reward|all).mp3`,
  `assets/js/jquery.min.js`, `gsap.min.js`, `ScrollTrigger`, `scrollreveal`,
  `assets/boxicons.*` — none of which MIT covers.
- File read today: `assets/js/script.js` (12.5 KB, 461 lines).
- What the code does (VERIFIED as the recreation's source): focus moves
  over `a.href, [tabindex]…`; Up/Down de-duplicates by `offsetTop` so
  focus jumps between rows, and wraps at both ends (`index === 0` →
  last; last → 0); Left/Right move by one focusable and wrap; keyboard
  is ArrowUp/W, ArrowDown/S, ArrowLeft/A, ArrowRight/D, Enter/Space
  (click the focused item and unlock the gate), ShiftLeft/ShiftRight
  (first/last); gamepad reads `navigator.getGamepads()[0]`: button 0
  click, 14/15 and axes[0] ∓1 previous/next, 13/12 and axes[1] ±1
  down/up, 16 unlock, 9/8 haptic buzz, 5/4 jump last/first; poll loop
  runs every 130 ms; a **15 s timer** sets the gate to open by itself;
  four separate `new Audio(...)` files are played for startup, shutdown,
  navigate and reward.
- What it adds to Phase 1: exact keys and button indices, the wrap
  behaviour, the 130 ms poll, the confirmed 15 s auto-unlock, and the
  fact that the focus model is DOM `offsetTop` arithmetic (which is why
  it breaks on wrapped rows).

## S04 — Ps4-UI demo — not re-opened. Phase 1 record stands.

## S05 / S06 — tarmo1/360css — Phase 1 record only

MIT, one stylesheet, demo rendered in Phase 1 (control chrome only).
Not re-read today. No dashboard, boot or navigation in it.

## S07 — mfrafael/xenia-dashboard — Phase 1/2 record only

MIT for source only; NXE artwork/sounds excluded by its own licence.
Not re-read today; no source file read.

## S08 — ZivvoZ/dashx360 — GitHub API record read today

GitHub API 2026-12-16: `license: null`, C#, 628 stars, 40 forks, 48 open
issues, last push 2026-11-05, `has_pages: false`. **Source not read.**
No licence → nothing may be reused; nothing is claimed about how its
Blades screens work.

## S09 — zuvv/WiiMenu (https://github.com/zuvv/WiiMenu) — **read today**

- Licence: **none** (`license: null`, API 2026-12-16). So nothing may be
  copied, including its sound files.
- Tree read today: `src/wii/` (WiiMenu, ChannelGrid, Channel, BottomBar,
  WiiCursor, SegClock, cursor.ts, sound.ts, channels.ts, useFitScale,
  useClock, theme.css), `src/channels/` (ForecastChannel, NewsChannel,
  NewsGlobe, NewsSlideshow, PhotoChannel, PhotoScreensaver, WiiShopChannel,
  `_placeholder.tsx`), `public/sounds/*.wav`, `public/music/*.mp3` (up to
  7.1 MB each), `public/textures/*.png`, `public/news/feed.json`,
  `public/geo/world.json`.
- Files read: `src/wii/sound.ts`, `src/wii/cursor.ts`,
  `src/wii/WiiMenu.tsx`, `README.md`.
- What the code does (VERIFIED as the recreation's source):
  a fixed 1280×720 design stage scaled to fit (`useFitScale`);
  the cursor has three modes — point (default), open ("you can grab
  this"), grab (a fist) — driven by hovering the news globe;
  opening a channel zooms from the clicked tile (`transformOrigin` at
  the tile's centre; next frame `is-shown`), and a back button
  (`‹ Wii Menu`) exits and plays `back`;
  boot jingle plays at most once, on the first pointerdown anywhere on
  the menu, and is **suppressed** if the first action was on a
  navigation control (`.wii-tile`, `.wii-page-arrow`, `.wii-btn-wii`,
  `.wii-btn-mail`);
  a sound map with roles × wav files (`WII-START.wav`,
  `HomeButton_0004.wav`, `WSD-SELECT.wav`, `Sample_0000.wav`,
  `Sample_0001.wav`, `Sample_0006.wav`, `BOARD-SELECT.wav`) plus
  oscillator fallbacks (e.g. hover 880 Hz triangle 0.05 s; boot is a
  four-note ramp 392/523/659/784 Hz).
- Audio answered: the WAV files are present in the repo's `public/sounds`
  (36 KB, 49 KB, 57 KB, 3.8 KB, 763 B); the README source comment says
  the roles were "confirmed by the user against the real Wii". That is a
  claim, not evidence — recorded as "recreation holds audio files whose
  origin is not verified; unlicensed, unusable".
- Missing in the recreation: no Mii Channel, no Message Board, no Wii
  Options/Settings, no Disc Channel; `_placeholder.tsx` is a stub.

## S10 — WiiMenu demo — not re-opened. Phase 2 record stands.

## S11 — Tomoeko/Wii_Menu_HTML — Phase 1 record only. CC0 code; needs a
user-supplied System Menu WAD; not re-read.

## S12 / S13 / S14 / S16 — PS3 recreations without a licence — Phase 1/2 records only.
No file read today; nothing may be copied.

## S15 — iMoDzF4N4T1K/PlayStation-3-XMB-Web — **read today (tree, README, NOTICE)**

- Licence: MIT (GitHub API `mit`; `LICENSE` 1,077 B in the tree).
  **Correction:** `NOTICE.md` (read today) says files under `img/` are
  "© iMoDzF4N4T1K / HybrideLabs — All rights reserved. You may not
  redistribute or reuse these assets without permission." So MIT covers
  the code only, not `img/`.
- What it really is: the README (read today) describes a **WebGL waves
  background recreation** — wave shader, monthly colour themes,
  sparkles, adjustable speed/opacity/brightness/day-night, a two-tab
  Settings panel (General, Waves), FPS counter, "hide interface with H",
  built on REGL, derived from `linkev/PlayStation-3-XMB` (MIT) and an
  Alphardex CodePen. It explicitly invites "if you want to recreate the
  whole XMB, feel free to fork".
- Tree: `gradients/` (monthly gradient JPGs, `ps3-xmb-gradients.json`
  84 KB), `waves/` (not listed in the read slice), `img/graphics/flags/*`
  (hundreds of flag PNGs), `admin.html`, `demo.png`.
- Verdict: **not a PS3 XMB interface**; the only licensed PS3 asset it
  offers is a wave background renderer, and its images are excluded from
  the licence. It has no navigation, no category bar, no controller code
  in what was read.
- Also recorded: it cites `psdevwiki.com/ps3/Template:XMB_colors` and
  `psdevwiki.com/ps3/Lines.qrc` as the sources for its colours and noise.

## S17 — noxelisdev/PS1_Startup_Remake — API record only

API 2026-12-16: `license: null`, CSS, 2 stars, pushed 2024-03-15,
`has_pages: false`. No licence; startup remake only; not read.

## S18 / S19 / S20 / S21 — Phase 1/2 records only.
Wii.JS (GPL-3.0), wii-tv (Other, assets excluded), xbox_dashboard (no
licence), PS5_Web_UI (demo 404). None read today.

## S22 — PlayStation 3 User's Guide (manuals.playstation.net) — search result only

Read today: a web search for the manual. The result confirmed the guide
covers system software 4.80 or later and listed the XMB pages
(Users, Settings, Photo, Music, Video, TV/Video services, Game,
Network, PlayStation Network, Friends; changing the content display,
using the keyboard, parental control settings). The guessed page path
`…/3_55/xmb/xmb.html` returned HTTP 404 and was not retried. So the
category set is a verified search listing; nothing inside the pages was read.

## S23 — Google AI-written search summary of the PS3 XMB guide — LOW

Phase 1 record only. Phase 2 does not raise it.

## S24 — this project's earlier records — re-read today

Re-read `docs/console-research/*`, `docs/console-authenticity/*` and the
Phase 1 console-intelligence files to carry their facts forward. They
remain records, not new readings.

## S25 — this project's implementation (head `18ad7ab`) — not modified

Used only in `integration-architecture.md` to measure the gap. Never
cited as evidence of original console behaviour.
