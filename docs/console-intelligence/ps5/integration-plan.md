# Integration plan — PS5 Design Profile into the Universal Design Engine

No code is written in this turn. This is the plan a future, approved
mission could follow.

## 1. The comparison table

| Criterion | PS5-GameLauncher (A) | ps5-homebrew-ui (B) |
|---|---|---|
| Visual quality | the PS5-like look: welcome spotlight, home carousel with full-bleed art, quick menu, focus ring with light, 10 CSS files + 30 JS files of UI | a polished console-style *kit*: 21 designs (Aurora Shelf, Field HUD, Cover Wheel, Storefront…), frosted glass blur, SDF fonts, procedural backdrops; not a PS5 copy |
| Screens | welcome, home carousel, hub, library, quick menu, settings, store, storage, gallery, emulators, downloads, search, guide, boot, overlay (file list + README) | 21 designs + 99 components; no PS5 system screens as such |
| Navigation | keyboard + gamepad → actions (up/down/left/right/confirm/back), quick menu on Guide/PS, list rows repeat, overlay on top of games | every component owns `handle()` and returns `moved/changed/activated/cancelled/refused`; wrap per component; spatial FocusGroup / NodeMap |
| Focus system | DOM focus; ring + area lit by a noise-driven shader-like formula; press/stretch/flash | components own focus; a gliding highlight as a spring (omega 18); `focused` vs `current`; disabled refuses confirm |
| Gamepad support | standard mapping, pad kind ('xbox' or 'ps') prompts, Guide via native helper, lazy Gamepad API | real DualSense pad on a PS5; input frame with press-edge accumulation, repeat, radial dead zone; DualSense glyphs drawn from shapes |
| Animation | numbers extracted (`focusfx.js`), provenance claimed as PS5 firmware disassembly | spring-based (omega 18/5/14), pulse rate 8, shake 14 px 9 Hz, breathe 2.4 s, menu stagger 0.018 s; frame-rate independent |
| Quick Menu | yes — `views/quickmenu.js` (109 KB): Sound, Screen, Bluetooth, Accessories, Party, Power, Customize | `Sheet` + `PauseMenu`; no bottom-bar control centre |
| Settings | two-pane, schema-driven (`settingsSchema.js` 72 KB) | working settings design (Control Room) + `Form`, `Stepper`, `ChoicePicker`, `Slider` |
| Reusable components | few standalone (input.js is the cleanest); everything tied to the app | 99 components behind one uniform contract |
| React compatibility | none (vanilla DOM; no framework) | none (C++ immediate mode) |
| Integration difficulty | high: AGPL-3.0, Windows/Tauri shell, 109 KB views, firmware claim | medium as a *rules source*: each component's rules are documented; zero as code (GPL, C++, OpenGL) |
| Asset quality | own screenshots/demo; game art not its own; emulator logos third-party | own generated pictures; open-licence fonts; sounds of UNKNOWN origin |
| Licence | **AGPL-3.0** (network copyleft) | **GPL-3.0-or-later** (copyleft) |

## 2. The four answers

- **Best visual reference: A.** Its composition (welcome → home carousel
  with enlarged selected tile → quick menu from the bottom → settings
  two-pane) and the focus ring / flash / press rules are the closest thing
  in the two repositories to the PS5 look.
- **Best behavioural reference: B.** Its 99 components document their own
  events, wrap defaults and style knobs, and its motion is a spring model
  a browser can port honestly.
- **Worth integrating (as documentation, not code):** from A — the screen
  map, the control table (README Controls), the focus ring model and the
  overlay-on-a-running-game idea; from B — event names, wrap defaults,
  FocusGroup/NodeMap spatial focus, the component list (for naming this
  project's own components), the spring constants, the input frame rules
  (press edges, repeat, dead zone, release-on-focus-loss).
- **Is combining them logical?** Only in the document sense: A answers
  "what does a PS5-like screen look like" and B answers "how should a
  component behave". Neither can supply code, and mixing their two visual
  languages in one screen would produce two different textures (A is a
  WebKit DOM page; B is a single OpenGL shader pipeline).
- **What neither has:** a PS5 **Network Settings** screen, a real
  **Control Center** bottom bar with its cards, a **Game Launch** screen
  that matches the console, **Display Settings** beyond a brightness
  panel, **User Selection** as a console-style user grid (A has a welcome
  user row, B a "who is playing?" picker), and any **PS5 system icons,
  sounds or system fonts**.

## 3. The target architecture in this project

This follows the shape the engine already has (`console-themes/console-kit.js`,
`console-os/<vendor>/<console>/`, `console-catalog/`, `game-library/`).

```
PS5 Design Profile  (apps/web/console-os/playstation/ps5/ps5-profile.json)
  screens[]            screen id, name, slots, entry/exit
  navigation           edges per screen: {from, input, to, wrap?, duration_ms?}
  focus_rules          ring/area model, spring omegas, press/stretch, reduced motion
  input_mapping        key → action, pad button → action, pad kind prompts
  motion               springs (omega), stagger, breathe, pulse, shake — no invented durations
  components[]         names + required behaviour from the profile
  assets[]             only this project's own generated art (cover-art.js, console-boot/sound.js)
  confidence           VERIFIED / INFERRED / APPROXIMATION / UNKNOWN per entry
→ the existing console kit renders it (no new framework, no build step)
```

- **Renderer must not hardcode:** the carousel geometry, the tile list, the
  quick menu's cards and the settings rows come from the profile + JSON.
- **Games and art:** from `game-library/store-adapter.js` and
  `cover-art.js` (this project's own), never from either repository.
- **Sound:** this project's synthesised cues (`console-boot/sound.js`);
  neither repository's sounds are used.

## 4. Mobile and performance

| Topic | A (claimed, not measured here) | B (claimed, not measured here) |
|---|---|---|
| Runtime | Windows WebView2; README: ~half the memory of its earlier Electron build | native PS5 payload; PC host via Mesa |
| Rendering | DOM + CSS; ring update at 20 fps, live effects at 60 fps | OpenGL 4.6, 2–15 draw calls per screen; glass blur at 480×270 in 4 passes |
| Frame rate | not claimed in what was read | 60 fps at 3840×2160, 16.68 ms average, no frame > 21.0 ms (README claim) |
| On an iPhone (this project's page) | CSS/DOM port is realistic; strip the 20 MB video and the normal-maps | the OpenGL model does not port; only its spring maths does |

Mobile guidance for the future implementation: keep one spring per focused
item rather than per node; the ring's noise can be one small Canvas/SVG
texture; pause the 20-fps ring tick when the page is hidden (this
project's existing rule); reduced motion must snap springs and drop the
flash; no PS5 music.

## 5. Order of work (proposal)

1. Write `ps5-profile.json` (from the two docs) into the console folder.
2. Build the home carousel + focus ring from the profile in the existing
   kit shape.
3. Add the quick menu (bottom sheet), then the settings pages.
4. Add welcome / user selection and overlay last.
5. Each step cites its evidence label in its file comment, as Phase 2 did.

## 6. What this plan refuses

- It does not copy A's or B's code (AGPL-3.0 / GPL-3.0-or-later).
- It does not use A's focus numbers as PS5 facts (firmware claim).
- It does not use B's sounds/music before `THIRD_PARTY_NOTICES.md` is read.
- It does not invent PS5 behaviour for the UNKNOWN screens.
