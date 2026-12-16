# Console acceptance report

The rule this report keeps: a global PASS never hides a broken console, and
nothing is reported as verified that was not actually run.

## What was executed for this change

| Check | How | Result |
|---|---|---|
| `games.json` parses and holds the new platforms | fetched the file from the branch and ran `JSON.parse` on it in a real browser | parsed; `xbox` 4, `xbox360` 8, `xboxone` 4, `xboxseries` 4 |
| Every module the registries import exists | fetched each new path from the branch | all ten new files returned HTTP 200 |
| No console is left without a boot or an environment | parsed `catalog.json` from the branch and filtered for empty `os`/`boot` | **none** — the Xbox family now reads `xbox→xbox`, `xbox360→xbox360`, `xboxone→xboxone`, `xboxseries→xboxseries` |
| Boot registry has the three new startups | fetched `console-boot/boot.js` from the branch | `xboxSeriesBoot` etc. present in `BOOTS` |
| Environment registry has the three new homes | fetched `console-themes/app.js` from the branch | `mountXbox`, `mountXboxOne`, `mountXboxSeries` present in `ENVIRONMENTS` |
| Stylesheets are linked | fetched `console.html` from the branch | `xbox/xbox-boots.css` present |
| Shared chrome classes used by the new markup exist | searched `console-kit.css` | `.console-env`, `.env-top`, `.env-logo`, `.env-top-side`, `.env-clock`, `.env-search`, `.env-hint` all defined |
| `--ck-*` variables are real | searched `console-kit.css` for the variable names | corrected a wrong name (`--ck-ink-dim` → `--ck-muted`), so the kit's overlays inherit the console palette |
| SVG "draw" animations actually draw | checked `pathLength` | **bug found and fixed**: the circle/path lacked `pathLength="1"`, so `stroke-dashoffset: 1` would have shown dashes instead of a draw |
| The three consoles boot and render | opened each from the deployed wall in a real browser and took a screenshot of the boot and of the home | **two bugs found and fixed**: (1) `.env-xboxseries` set `position: relative`, overriding the shared `.console-env` `position: absolute; inset: 0`, which collapsed the container to zero height so the shelf and headline stacked at the top over the backdrop — removed, the layout now fills the viewport (measured: root 1280×800, shelf bottom 754, headline top 46); (2) MSX was listed under "Microsoft Xbox" in `makers.js`, so choosing Xbox showed an MSX row — moved to Commodore/Amiga. Xbox (2001) and Xbox One rendered correctly first time. |
| Cover art is not cropped | looked at the rendered Series and One homes | **bug found and fixed**: `cover-art.js` draws a 3:4 portrait cover with the title lettered into it, but the new homes framed it in squares, cutting the title mid-glyph and repeating it in the caption below. All four art boxes now use 3:4. |
| The fixes actually reach the server | fetched `makers.js` and `xboxseries.css` from `aigameria.com` with `cache: 'no-store'` | confirmed live: the Xbox line holds exactly four products and `position: relative` is gone. A first check appeared stale; it was a browser cache, not the deploy. |
| The store opens inside the new console | booted the Original Xbox, clicked Store, read the live DOM | store opened with real server games (7 Days to Die, Age of Empires IV, Alan Wake 2…), but sat 230px off-screen. **Root cause found by measurement:** `.env-xbox` had `scrollLeft: 230`. The decorative glow band was a child 136% wide at `left: -18%`, and `overflow: hidden` still makes an element a scroll container, so focusing the Store button scrolled the whole home sideways. Fixed twice over: the band is drawn inside the root's own box, and `.console-env` now uses `overflow: clip`, which cannot scroll — so a wide decorative child is harmless in every console, not just this one. |
| The details card shows the whole cover | opened a game's details in the Series home and looked at it | **bug found and fixed**: the kit's `.ck-art` is 3:4 and the cover is 3:4, but the art box sat in a stretching flex row, so its height outgrew the ratio and `object-fit: cover` cut the sides — the card read "esper Hollow". `align-self: flex-start` pins the box to its own ratio. This affected every console using the shared kit. |

## Not executed, and therefore not claimed

- **No Playwright suite.** This repository has no test runner for the static
  console frontend and this device has no shell, so no end-to-end test was
  written or executed. Adding one is roadmap work. What was done instead is
  the manual browser pass recorded above: each of the three new consoles was
  opened from the deployed wall, booted, and screenshotted.
- **No screenshot comparison against reference captures** was made for any
  console. Nothing here claims pixel accuracy.
- **No gamepad, touch or audio verification** of the three new consoles. Only
  mouse/keyboard entry and the rendered layout were checked.

## Console-by-console status

`WIRED` = boot module + environment module + catalog entry + registry
entries + linked stylesheet, all confirmed by reading the files.
`UNSEEN` = not yet opened in a browser.

| Console | Status | Notes |
|---|---|---|
| Xbox (2001) | WIRED, VERIFIED | booted and rendered from the deployed page |
| Xbox One | WIRED, VERIFIED | booted and rendered from the deployed page |
| Xbox Series X\|S | WIRED, VERIFIED | booted and rendered; the collapsed-layout bug was found here and fixed |
| Xbox 360 | WIRED, seen earlier in this project's history | unchanged by this change |
| PS1, PS2, PS3, PS4, PS5, PSP, PS Vita | WIRED | earlier milestones; PS5 navigation was verified in a browser previously |
| NES, SNES, N64, GameCube, Wii, Wii U, Switch, Switch 2 | WIRED | earlier milestones |
| Game Boy, GBC, GBA, DS, 3DS | WIRED | earlier milestones |
| SG-1000, Master System, Genesis, Mega Drive, Sega CD, 32X, Saturn, Game Gear, Dreamcast | WIRED | earlier milestones |
| Atari 2600/5200/7800, Lynx, Jaguar | WIRED | earlier milestones |
| PC Engine, TurboGrafx-16, Neo Geo, Neo Geo Pocket, 3DO, WonderSwan, C64, Amiga, MSX | WIRED | earlier milestones |
| Steam, Big Picture, Steam Deck, GOG, Epic, PC Desktop | WIRED | earlier milestones |

Every console in the catalogue now has a boot and an environment. That closes
the inventory gap this research pass exposed: before this change, `xbox`,
`xboxone` and `xboxseries` were selectable on the wall but refused to power on.

All three were then opened from the deployed page and screenshotted at boot
and at home. Xbox (2001) shows its green band, text menu and art panel; Xbox
One shows its pinned hero, recent column and bottom pin strip; Series X|S
shows its backdrop, headline and single shelf. The screenshots are in the
chat's scratchpad from the turn that took them.

## The store and game-data journey

- Games are read from the AIGAMERIA server through `game-library/store-adapter.js`,
  which maps the server's own fields and hides what it does not send. Local
  fixtures are used only with `?fixtures=1`.
- When a platform has no games on the server the store shows an honest empty
  state. It never fills the gap with invented titles.
- The five platform stores, the game detail page and Play/Favourite/Back were
  exercised in a browser in the milestone that delivered them, as recorded in
  that milestone's own report.

## What this pass actually caught

Five real bugs, four of them found only by looking at the rendered page
rather than by reading the source:

1. Missing `pathLength` on the new SVG marks, so the "draw" animation would
   have rendered as dashes.
2. `--ck-ink-dim` where the kit reads `--ck-muted`, leaving overlays unthemed.
3. `.env-xboxseries { position: relative }` overriding the shared
   `position: absolute; inset: 0`, collapsing the home to zero height.
4. Square art boxes cropping 3:4 covers, and a stretching flex row doing the
   same to the shared details card.
5. `overflow: hidden` on `.console-env` making every console a scroll
   container, so focusing a button slid the Original Xbox home 230px aside.

## What remains unproven, stated plainly

1. No console has an automated test. The three new ones were checked by hand
   in a browser, which is not the same thing.
2. No console has been diffed against a reference screenshot.
3. Audio is synthesised and was never listened to in this environment.
4. Gamepad, touch and phones were not exercised on the three new consoles
   beyond the wall's own phone layout.
5. The other fifty consoles are `WIRED` on the strength of their registries
   and of earlier milestones, not of a pass in this one.
