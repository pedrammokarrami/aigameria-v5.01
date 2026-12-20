# Navigation map (Phase 2)

Per console. Only the PS2 and PS4 maps are read from source today;
PS3, Xbox 360 and Wii remain as in Phase 1 or UNKNOWN; PS1 is UNKNOWN.

## PS2 — read from ps2ui (VERIFIED, kit)

States: `boot`, `menu`, `browser.cards`, `browser.saves`,
`browser.save`, `config`, `version`.

```
boot ──(any click / Enter / Space)──▶ menu
boot ──(ends in black on its own)──▶ menu
menu: ↑↓ clamped between Browser and System Configuration; hover sets cursor
menu ──Enter on Browser──(scatter exit 1100 ms)──▶ browser.cards
menu ──Enter on System Configuration──(contract exit 400 ms)──▶ config
menu ──T (triangle)──(swap exit 230 ms)──▶ version
version ──Back──(swap exit 230 ms)──▶ menu
config ──Back on list──(default exit 750 ms)──▶ menu
browser.cards: ←→ slots 1/2 (clamped)
browser.cards ──Enter──(veil 250+150 ms)──▶ browser.saves
browser.cards ──Back──(default exit 750 ms)──▶ menu
browser.saves: ←→ clamped; ↑↓ ±6 (6-column grid, clamped)
browser.saves ──Enter──(veil)──▶ browser.save
browser.saves ──Back──(veil)──▶ browser.cards
browser.save: ↑↓ toggles Copy / Delete
browser.save ──Enter on enabled command──▶ confirm (copy / delete / overwrite)
browser.save ──Back──(veil)──▶ browser.saves
confirm: ←→ Yes/No (default No)
confirm ──Enter on No or Back──▶ browser.save (menu phase)
confirm ──Enter on Yes──▶ busy (1300 ms) ──▶ done (1300 ms)
done ──(delete)──(veil)──▶ browser.saves; done ──(copy)──▶ browser.save menu
```

Rules read from the code:

- **Wrap:** only System Configuration's option list wraps. The main menu
  clamps; the card picker and the save grid clamp; the choice lists
  clamp.
- **Input during a transition:** ignored (`if (leaving) return`;
  `inert` on the tube; `if (veil) return`; busy/done ignore input).
- **Focus after leaving a delete:** cursor clamps to the new last save
  (`Math.min(c, n - 1)`).
- **Copy target:** the other slot (slot 0 ↔ slot 1); copying over a save
  of the same id asks overwrite first; if the target card cannot fit the
  save, Copy is disabled and focus starts on Delete.
- **Power:** `on=false` collapses the tube; `on=true` replays the boot;
  card contents survive (state lives above the tube key).

## PS4 — read from Ps4-UI `script.js` (VERIFIED, kit)

- One focus list in DOM order over `a.href, [tabindex]…`.
- Left/Right: ±1, wrapping; Up/Down: jump to the next different
  `offsetTop`, wrapping.
- Enter/Space: click the focusable; ShiftLeft/ShiftRight: first/last;
  gamepad 5/4: last/first.
- No screens beyond the focus list in the code: the other panels are not
  in the recreation.

## Wii — read from WiiMenu (VERIFIED, kit)

- `menu` (fixed 1280×720 stage) → pointer click on a tile opens an
  overlay that zooms from the tile's rectangle; the back button (`‹ Wii
  Menu`, and `Sound.back()`) returns to `menu`.
- A channel with `kind: "launch"` opens an external URL in a new tab
  instead of an overlay.
- No keyboard, d-pad or gamepad navigation found in the files read.
- Back from the menu itself: nothing found (the menu is the root).

## PS3 — Phase 1 record only (INFERRED / UNKNOWN)

Category row left/right slide, item column up/down, Cross opens,
Circle cancels/stops, Triangle options, PS button shows XMB — all
INFERRED from a low-reliability summary. No source read today confirms
any of it. Wrap behaviour UNKNOWN.

## Xbox 360 — Phase 1 record only (INFERRED / UNKNOWN)

Left/right turns blades, up/down walks the open blade's rows, A opens —
INFERRED. Wrap, B on the dashboard, the Guide button and memory screens
UNKNOWN.

## PS1 — UNKNOWN

Nothing read supports a PS1 navigation model.
