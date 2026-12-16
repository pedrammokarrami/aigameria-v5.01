# Console reference comparison

What this file is: the reference-based comparison the authenticity upgrade
asked for, limited to the six consoles the upgrade put first — PS1, PS2,
PS3, PS4, Xbox 360 and Wii. It compares each console's home, as it
actually renders, against the documented characteristics of the hardware
it names.

**Observed at:** `https://aigameria.com/ai/console.html` (deployed from
`main` `1b4c0bb`), 1280×800, on 2026-12-16. The console code on
`feature/console-audit` is the same, apart from the 3DS Store-button and
`placeShell` fixes, which do not change any home layout.
**Branch head when written:** `2119676` (observed on `6f13eb5` before it).

## What was done, and what was refused

- **Done:** each of the six homes was booted in a real browser through the
  wall (manufacturer mark → product tile → boot → home) and read from the
  rendered DOM; PS4, Wii and Xbox 360 were also screenshotted and those
  screenshots looked at: `ps4-home-one-horizontal-tile-row-games-shelf-count-and-the-i.jpg`,
  `wii-channel-menu-channel-grid-clock-and-mii-in-the-top-bar-g.jpg`,
  `xbox-360-home-the-blades-dashboard-with-the-interface-switch.jpg`.
  PS1, PS2 and PS3 were screenshotted and their DOM read:
  `ps1-home-menu-main-menu-column-with-cd-player-and-memory-car.jpg`,
  `ps2-home-browser-and-system-configuration-icon-row-above-the.jpg`,
  `ps3-home-xmb-category-bar-across-the-frame-above-the-game-co.jpg`.
  All six are in the chat's scratchpad.
- **Refused:** no firmware capture or photograph of a real console is
  stored in this repository, as `docs/console-research/license-audit.md`
  requires. Nothing below is a pixel diff. "Matches" means the render
  shows the characteristic described; "missing" means it does not; "no
  reference" means the claim would need a capture to settle, so none is
  made.

## The classes

| Class | Meaning |
|---|---|
| **A** | authentic source reused and verified |
| **B** | high-fidelity reconstruction verified against a real capture |
| **C** | original implementation that takes the palette, vocabulary and some structure, with documented gaps |
| **D** | wrong palette or a placeholder |

No console in this project is A or B: A needs licensed material, B needs a
capture to compare against. Everything below is C at best — that is the
honest ceiling of a clean-room reconstruction, and each entry says what
keeps it there.

## PS1 — the PS1 menu screen

| Characteristic (documented) | This render | Verdict |
|---|---|---|
| A dark navy-blue ground, flat, no glass or blur | navy grid ground, sharp borders, no blur | matches |
| A left column of menu entries, CD player and memory card as the main items | `MAIN MENU` column with `CD PLAYER` and `MEMORY CARD` | matches |
| The disc list in a panel beside the menu, reversed-out selection | `CD PLAYER` panel with six disc rows, reversed selected row | matches |
| A large, nearly empty upper and lower screen, the menu anchored low with big icons | the menu and list sit mid-screen; the lower third is empty | partial |
| Large round menu icons from the original menu | text rows with small glyphs (`◉`, `▣`) | **missing** |

**Observed defects:** the lower half of the 1280×800 screen is empty (rows
ended at y≈432 of a 749px panel); the Store item is inserted at the centre
of the top bar rather than beside the clock (`console-store.js` inserts it
before whatever holds the clock, and PS1's bar is a flex row with two ends).

**Fixed in `ad44a7c`:** taller rows (16px padding, 48×60 disc cover,
15px title) — the rows now reach ≥75% of the panel's height, checked by
`structure.spec.js`.

**Class: C.** The palette, the vocabulary and the two-pane structure are
right for the era; the icon treatment is not.

## PS2 — the PS2 browser

| Characteristic (documented) | This render | Verdict |
|---|---|---|
| A deep blue ground with the drifting translucent cubes of the startup | three drifting cubes behind the content | matches |
| A row of crystal-blue icons above the disc list: Browser, System Configuration | `Browser` and `System Configuration` icon buttons above the browser panel | matches |
| The disc list headed `BROWSER`, discs listed as rows with art, genre, year and size | `BROWSER · 6 DISCS` with six disc rows | matches |
| The `PlayStation 2` wordmark top-left, clock top-right | both present | matches |
| A full screen of content — the real browser fills the width with its card list | the two-column grid spans the full 1206px, but its three rows ended at y≈440 of the 749px browser panel | partial |

**Observed at 1280×800 (measured):** body 22–1258, browser panel 163–764,
disc grid 37..1243 wide — the grid does span the width — and its rows at
y 202–440, leaving the **lower** ~320px bare. (An earlier note in this
file said the right half was bare; measuring the DOM showed that was
wrong — the gap was bottom, not right.) The list ends on a small, left
aligned text block in each 599px card.

**Fixed in `ad44a7c`:** the grid rows share the panel's height
(`grid-auto-rows: minmax(92px, 1fr)`, `align-content: stretch`), the cards
are taller with a 64×84 disc cover, and the meta line drops empty fields.
**Class: C.**

## PS3 — the XMB

| Characteristic (documented) | This render | Verdict |
|---|---|---|
| A horizontal row of category icons crossing the screen, one column active | `Music`, `Video`, `Game`, `Search`, `Network`, `PlayStation Network`, `Friends` across the frame | matches |
| The active category's items falling down a column beneath it | the `Game` column holds the PS3-only library as a vertical list | matches |
| The wave: the translucent ribbon that flows across the XMB background | was a radial glow with no wave element | **was missing** |
| A clock at the top right, the theme hue by month | date and time top right, `--xmb-hue` by month | matches |
| The selected item's details in a card with its icon | details layer with title, meta, body, grid | matches |
| Game search reachable from Search (or `/`) | `/` and `s` open the search layer | matches |

**Fixed in `ad44a7c`:** `.xmb-wave` (three translucent ribbons) is now in
the XMB background, animated with `xmb-wave-a/b/c` and stopped under
`prefers-reduced-motion`.

**Class: C.** The information architecture is right; the wave is now
present and its animation is judged only from the DOM — no capture.

## PS4 — the home row

| Characteristic (documented) | This render | Verdict |
|---|---|---|
| A profile avatar and name top-left, clock and power top-right | `A` avatar and `Aigameria`, clock, power button | matches |
| A single horizontal row of same-size square tiles, the selected one
raised, centred on screen | one row of 172px square tiles; the first is centred
by `padding: 16px calc(50vw - 92px)`; the selected tile is raised 10px |
matches |
| The selected tile's title, developer, year and player count under the
row, with **Play** | the bottom strip shows genre, title, `Kite & Koi ·
2015 · 1 player`, `Details` and `Play` | matches |
| A dark blue wash with the blue theme | deep blue gradient wash | matches |
| Each tile carries its own name once | the title is drawn **twice** — inside the
cover art and again as a caption beneath the tile | **does not match** |
| The row's label belongs with the row | `GAMES 6` sits at the far left
(x≈26) while the row begins at x≈573, so the label floats alone over an
empty half-screen | **does not match** |
| No sideways cut-off without a reason | the 5th tile is clipped at the right
edge of the screen while 570px to the left is empty (the selected tile is
centred as the real PS4 does, so the clipping is expected — the empty left
is not) | partial |

**Observed defects:** duplicated tile captions; the orphaned `GAMES 6`
label; the empty upper-left quadrant. The caption and the label were fixed
in `2119676` (the caption is gone — the art carries the title — and the
shelf head is centred); the empty upper-left quadrant remains and is
inherent to centring the first tile.

**Class: C.** The idiom (one tile row, raised selection, bottom info
strip with Play) is right; the duplication and the orphaned label kept it
out of B until `2119676`.

## Xbox 360 — the Blades

| Characteristic (documented) | This render | Verdict |
|---|---|---|
| The blade stack: the active blade open in the centre, the others as
narrow vertical tabs either side, their names vertical | `MARKETPLACE`, `XBOX LIVE`
left, `Games` wide in the centre with its list, `MEDIA`, `SYSTEM` right,
vertical labels | matches |
| A blade holds a vertical list of large rows with a small square icon,
a title and a small uppercase genre | eight rows: art tile, title, `SHOOTER ·
2006` | matches |
| A green selection accent on the active tab and the selected row | green
`Blades` pill in the switcher, green arrow and highlight row | matches |
| The three dashboards of the console — Blades, NXE, Metro — switchable |
`Blades`, `NXE`, `Metro` tabs in the top bar switch the dashboard; `Tab`
and the pad's `Y` do the same in the code | matches |
| Grey-blue metallic blades with a green logo | grey-blue glass blades with the
green `XBOX 360` wordmark | matches |
| The boot before them | one boot module for the console, shared by the
three dashboards | matches |

**Observed defects:** none found in this pass. It is the strongest of the
six. What keeps it at C rather than B is only the lack of a capture to
compare against.

**Class: C (highest of the six).**

## Wii — the channel menu

| Characteristic (documented) | This render | Verdict |
|---|---|---|
| A 4×3 grid of rounded-square channel tiles on a pale, faintly checkered
ground | 12 slots — Disc Channel, eight games, three empty `+` tiles | matches |
| The Disc Channel in the first slot | first slot, Disc Channel with its disc
icon | matches |
| A top bar with the `Wii` logo left, clock and date, the Mii right |
`Wii` left, `13:21` and `Wed, Dec 16` top centre, Mii and `Aigameria` right
| matches |
| The glove hand pointer following the pointer and the d-pad | the hand SVG
follows both (`setHand`, `moveHandToTile`) | matches |
| Round corner buttons — Wii Options (wrench) bottom-left, Message Board
(envelope) bottom-right with its badge | the envelope is there with a `1` badge;
the left button reads `Wii`, not a wrench | partial |
| Channel tiles show art and the channel name; nothing else | every tile
draws a small `—` at its top-left | **does not match** |

**Observed defects:** the placeholder dash on all twelve tiles, the same
glyph the Series home was marked down for; the bottom-left button repeats
the word `Wii` instead of the options glyph; the Store item sits above
the clock rather than beside it.

**Fixed in `ad44a7c`:** the options button draws a wrench; the Store item
is placed left of the clock; the decorative dash bar is removed from
`cover-art.js` for every console.

**Class: C — not raised.** The menu, the hand and the Mii were already
right; the fixes close the defects but no capture exists to compare
against, so no higher grade is claimed.

## The gap list these six share — status after `ad44a7c`

1. ~~The cover art draws a `—` placeholder at the top-left of a tile~~ —
   the 52×5 bar is removed from `game-library/cover-art.js`.
2. The Store item is inserted *before whatever holds the clock*: beside it
   on PS4 and Xbox 360 now, and beside it on Wii after the fix; it is still
   at the centre of the bar on PS1, PS2 and PS3 — **open**, a shared fix
   in `console-store.js`.
3. ~~PS4 repeats each tile's title, PS2 leaves the lower half bare, PS1
   leaves the lower half bare~~ — **fixed** (PS4 caption removed; PS2 and
   PS1 rows share the panel's height).
4. ~~The PS3 XMB has no wave~~ — **fixed**: three animated ribbons.

Also fixed: the 3DS Store button (covered by `.threeds-top::after`) in
`6f13eb5`. None of these is fixed by adding another console, and none is
a licensed-source question. The remaining items are listed in
`CONSOLE_AUTHENTICITY_ROADMAP.md`.
