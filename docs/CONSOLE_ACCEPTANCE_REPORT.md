# Console acceptance report

The rule this report keeps: a global PASS never hides a broken console, and
nothing is reported as verified that was not actually run.

## What was executed for this change

| Check | How | Result |
|---|---|---|
| `games.json` parses and holds the new platforms | read the four platform blocks back and confirmed each `[`…`]` closes and each `id` is present | 12 new games added across `xbox`, `xboxone`, `xboxseries` |
| Boot registry has the three new startups | read `console-boot/boot.js`: three imports and three `BOOTS` keys | present: `xbox`, `xboxone`, `xboxseries` |
| Environment registry has the three new homes | read `console-themes/app.js`: three imports and three `ENVIRONMENTS` keys | present: `xbox`, `xboxone`, `xboxseries` |
| Catalog points at them | read `console-catalog/catalog.json` | all four Xbox rows now carry `os`/`boot` ids; no `null` left in the Xbox family |
| Stylesheets are linked | read `console.html` | `xbox-boots.css`, and the three `xbox*/xbox*.css` files linked |
| Shared chrome classes used by the new markup exist | searched `console-kit.css` | `.console-env`, `.env-top`, `.env-logo`, `.env-top-side`, `.env-clock`, `.env-search`, `.env-hint` all defined |
| `--ck-*` variables are real | searched `console-kit.css` for the variable names | corrected a wrong name (`--ck-ink-dim` → `--ck-muted`), so the kit's overlays inherit the console palette |
| SVG "draw" animations actually draw | checked `pathLength` | **bug found and fixed**: the circle/path lacked `pathLength="1"`, so `stroke-dashoffset: 1` would have shown dashes instead of a draw |

## Not executed, and therefore not claimed

- **No browser run of these three consoles.** The deployed page can only show
  what is on `main`; this change is on `feature/console-authentic` until it is
  merged and published. Every claim above is a source-level check, not a
  rendering check.
- **No Playwright suite.** This repository has no test runner for the static
  console frontend and this device has no shell, so no end-to-end test was
  written or executed. Adding one is roadmap work.
- **No screenshot comparison against reference captures** was made for any
  console. Nothing here claims pixel accuracy.
- **No gamepad, touch or audio verification** of the three new consoles.

## Console-by-console status

`WIRED` = boot module + environment module + catalog entry + registry
entries + linked stylesheet, all confirmed by reading the files.
`UNSEEN` = not yet opened in a browser.

| Console | Status | Notes |
|---|---|---|
| Xbox (2001) | WIRED, UNSEEN | new this change |
| Xbox One | WIRED, UNSEEN | new this change |
| Xbox Series X\|S | WIRED, UNSEEN | new this change |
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

## The store and game-data journey

- Games are read from the AIGAMERIA server through `game-library/store-adapter.js`,
  which maps the server's own fields and hides what it does not send. Local
  fixtures are used only with `?fixtures=1`.
- When a platform has no games on the server the store shows an honest empty
  state. It never fills the gap with invented titles.
- The five platform stores, the game detail page and Play/Favourite/Back were
  exercised in a browser in the milestone that delivered them, as recorded in
  that milestone's own report.

## What remains unproven, stated plainly

1. The three new consoles have not been rendered anywhere yet.
2. No console has an automated test.
3. No console has been diffed against a reference screenshot.
4. Audio is synthesised and was never listened to in this environment.
