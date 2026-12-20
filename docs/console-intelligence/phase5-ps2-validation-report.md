# Phase 5 — PS2 integration validation report

Repo `Aigameria-v5.01`, branch `feature/ps2-structure`, HEAD `18ad7ab`
(unchanged before and after). No commit, push or merge. `main` untouched.
The copied PS2 build (`ps2ui/`) and `apps/web/console-selector.html`
were **not modified** in this phase.

## 1. Protected state (recorded at start)

- `git_status`: only untracked `apps/web/console-selector.html`,
  `docs/console-intelligence/`, `ps2ui/`. Nothing staged.
- `git_log`: HEAD `18ad7ab` "feat: PS2 structural phase 1 — …".
- No backup of the copied build was needed because the build was not
  edited; the two new files are validation-only.

## 2. Test environment

- Preview: https://aigameria-v5-01-gv5z--preview.freemilk.app/ps2ui/index.html
  (re-published before testing; `publish_preview` OK).
- Browser: this chat's browser on the phone. All tests below were run by
  real key presses, clicks and DOM reads in the **live page**, inside the
  integrated Dashboard (`.ps2-dash`), not the static demos further down
  the kit page.
- No automated runner exists on this device (no shell), so the Playwright
  suite in `tests/console` was not run and **no new Playwright test was
  added** (see §9).

## 3. Browser interaction tests (actual results)

| # | Action | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | Open `/ps2ui/index.html` | Boot screen renders, then Main Menu | Boot screen rendered with Sony Computer Entertainment, towers/wordmark and Reset / NTSC / PAL / NTSC-J / CRT controls; boot ended by itself into the Main Menu | PASS |
| 2 | Click "⏻ Reset", then click "Skip the boot sequence" | Boot replays; skip goes to Main Menu | Skip button appeared 711 ms after Reset; clicking it showed the Main Menu (Browser / System Configuration with orbit) 810 ms later | PASS |
| 3 | Focus the screen, ArrowDown | Selection moves to System Configuration | Selected `System Configuration` | PASS |
| 4 | ArrowDown again (bottom) | Clamped at the last item | Still `System Configuration` | PASS |
| 5 | ArrowUp ×2 | Moves up, then clamps at the first item | `Browser`, then `Browser` (clamped) | PASS |
| 6 | Enter on Browser | Opens the Browser (scatter 1100 ms) | Browser DOM appeared 1140 ms after the key event; state `ps2-mcb--cards`, two 8 MB Memory Card icons, `PS2 / Memory Card (PS2)/1` | PASS |
| 7 | Enter on the card picker | Opens the save grid (veil 250+150 ms) | State `ps2-mcb--saves`, `Memory Card (PS2)/1`, `6602 KB Free`, `Shadow of the Colossus / Save 07` in yellow, 12 saves + Corrupted Data, `✕ Enter ○ Back` | PASS |
| 8 | ArrowDown then Enter | Moves cursor by 6 and opens the save under it | Save details: `Persona 4 / Save 12`, `2008/12/09 01:58:44`, `256 KB`, commands `Copy` (selected) / `Delete`; backdrop took the save's colours | PASS |
| 9 | Enter on Copy | Busy message, then completed, then back to the save | At +250 ms: "Copying... Do not remove memory card devices.", at +1750 ms: "Copy completed.", at +3350 ms: back to `Copy / Delete` + `Enter / Back` hints | PASS |
| 10 | ArrowDown then Enter | Delete opens a confirmation dialog (default No) | Dialog: `Delete / Are you sure? / Yes  No` with `No` highlighted (`ps2-mcb__cmd--on`) | PASS |
| 11 | Escape on the dialog | Cancels, save still present | Back on the save screen, `Persona 4 / Save 12` still listed | PASS |
| 12 | Enter → ArrowLeft → Enter (Delete, Yes) | Deleting → Delete completed → save grid, cursor clamped | +250 ms "Deleting... Do not remove memory card devices.", +1750 ms "Delete completed.", +3500 ms back on the save grid: 11 saves + Corrupted Data, `6858 KB Free` (+256 KB), cursor clamped on the next save | PASS |
| 13 | Escape from the save grid | Back to the card picker (veil) | `ps2-mcb--cards` (card picker) | PASS |
| 14 | Escape from the card picker | Back to Main Menu (black 750 ms) | Main Menu, selection remembered on `Browser` | PASS |
| 15 | ArrowDown, Enter on System Configuration | Opens System Configuration (contract 400 ms) | `ps2-cfg`: lavender nebula, rods ring, `System Configuration / Clock Adjustment` with the live date-time | PASS |
| 16 | ArrowDown, Enter, ArrowRight | Opens Screen Size choices and moves the choice | Choices `4:3* (checked), Full, 16:9`; ArrowRight → checked `Full` | PASS |
| 17 | Enter (keep), Escape (back) | Value kept, returns to Main Menu | `System Configuration / Screen Size Full`; Escape → Main Menu with selection on `System Configuration` | PASS |
| 18 | ArrowUp, press T, Escape | Version Information opens, Escape returns with swap | `Version Information`: Console SCPH-50001, Browser 2.00, CD Player 2.00, PlayStation Driver 1.10, DVD Player 3.11U, `○ Back`; Escape → Main Menu (`ps2-menu--swap`), selection `Browser` | PASS |
| 19 | Click `NTSC-J` | ✕/○ swap (confirm = ○) | Region button `NTSC-J` pressed; hint glyph for Enter changed from `ps2-glyph--cross` to `ps2-glyph--circle` | PASS |
| 20 | Open Selector, click PS2 card, Escape | Frame opens the same-origin build; Esc returns | Frame source `../../ps2ui/index.html`, title "PlayStation 2"; Escape closed the frame, iframe reset to `about:blank`, focus back on the PS2 card | PASS |
| 21 | Dispatch Escape during the 1100 ms scatter transition | Input ignored during transition | State stayed `ps2-mcb--cards` (did not bounce back to the menu) | PASS (Back ignored); `inert` attribute not observed because the DOM read ran before React committed the state change |

### NOT IMPLEMENTED (from source inspection, recorded in Phase 2)

- Gamepad navigation: none in the page chunk.
- Sound: the copied kit has no audio code.
- Console-format save files: data are the kit's bundled demo fixtures.

## 4. Keyboard and controller audit

- Source read from the copied build chunk (`page-2bd4e8abcfeef1ff.js`):
  `ArrowUp` ×1, `Backspace` ×1, `Escape` ×1, `gamepad` **0**,
  `getGamepads` **0**, `buttons[` **0** → **no gamepad code exists**;
  no fake gamepad indicator was added.
- Keyboard verified live: ArrowUp/ArrowDown move with clamp at both ends;
  Enter confirms; Escape backs out of dialogs, screens and the menu;
  `T` (triangle) opens Version Information; `D` (square) is mapped in
  the source but has no handler in the browser screens (no visible effect
  tested).
- `NTSC-J` swaps the confirm glyph; PAL touches dates only (not tested).

## 5. Responsive validation (harness at exact sizes)

`docs/console-intelligence/phase5/responsive-harness.html` loads
`/ps2ui/index.html` in four iframes and measures them
(same-origin DOM). Measured:

| Viewport | Horizontal overflow | Page scroll height | Dashboard screen size | Screen clipped |
|---|---|---|---|---|
| 390×844 (phone) | no (390 = 390) | 10267 px | 334×251 at x 28–362, y 537 | no |
| 820×1180 (tablet) | no | 12234 px | 730×548 at x 45–775, y 509 | no |
| 1366×768 (desktop) | no | 6347 px | 703×527 at x 603–1306, y 114 | no |
| 1920×1080 (desktop) | no | 6638 px | 706×530 at x 882–1588, y 242 | no |

Notes: no clipping or horizontal scroll at any of the four sizes; the
screen keeps its 4:3 ratio; at desktop widths the screen is fixed around
700 px and sits beside the left column (x 882–1588 at 1920), which is the
kit page's own layout, not a break. The page is the kit's showcase, so
its height is the full page (~6–12k px); only the Dashboard screen is
the console experience.

## 6. Performance (measured in this browser, not estimates)

`performance` navigation entry, phone viewport, after a fresh open:

| Metric | Measured |
|---|---|
| TTFB (responseStart) | 2206 ms |
| DOMContentLoaded | 3335 ms |
| `load` event | 3512 ms |
| Resources | 4 CSS (16 KB) + 5 JS (121 KB), each 211–1216 ms |

Interaction timings (measured with `performance.now()` around real
events; the key-event ones include the browser tool's poll step):

| Moment | Measured |
|---|---|
| Reset click → Skip-boot button present | 711 ms |
| Skip click → Main Menu DOM present | 810 ms |
| Main Menu Enter → Browser DOM present | 1140 ms (kit's scatter exit is 1100 ms) |
| Data-to-UI (JSON → UI) | not measurable: the kit hard-codes its fixtures in the JS chunk, there is no data fetch |

Google Fonts: the only external request is
`fonts.googleapis.com/css2?family=Arimo…`; its resource entry is
0 bytes / 0 ms and `document.fonts.check('12px Arimo')` is **false** →
Arimo did not load here (blocked by the sandbox/network), so the text
falls back to `Helvetica Neue, Helvetica, Arial`. No failed script/CSS
request from the preview origin; no uncaught script errors were reported
in any test step.

## 7. Automated tests

No automated tests were added or run: this device has no shell, so the
existing Playwright suite (`tests/console`) cannot be invoked and no new
spec would run in CI with the `/ps2ui` path (the suite's server serves
`apps/web` for console pages). The evidence above is browser-driven,
not an automated PASS. Adding a `/ps2ui`-aware spec needs a later
approved change.

## 8. Verified interactions (list)

PASS: boot render and skip; main menu keyboard move with clamp at both
ends; Browser open (scatter); memory card picker; save grid open (veil);
save details; Copy (busy → completed → back); Delete confirm dialog
(default No); cancel; Delete confirmed (busy → completed → grid, cursor
clamped, free space updated); Back from save grid, card picker, config and
Version Information; System Configuration open and option edit/keep/cancel;
Version Information (T); NTSC-J glyph swap; Selector frame open/close;
input ignored during a transition.

## 9. Missing features / gaps

- No gamepad navigation in ps2ui (documented; not added).
- No sounds in ps2ui.
- No real data layer (fixtures are bundled demo data) → data-to-UI not measurable.
- Arimo font not loaded from Google Fonts in this environment (fallback font shown).
- Screen shown on the kit's showcase page, not embedded inside the
  project's own console wall (`ps2.js`).
- Playwright test not run; no spec added.
- Mobile/tablet screenshots inside the harness not captured as individual
  images (only measurements); desktop and phone screenshots below.
- Wii and other consoles untouched in this phase.

## 10. Screenshots (real, preview browser)

- `/scratchpad/screenshots/ps2-browser-save-grid-dashboard-inside-ps2-dash.jpg` (save grid)
- `/scratchpad/screenshots/ps2-save-details-opened-from-the-save-grid.jpg` (save details)
- `/scratchpad/screenshots/ps2-copy-busy-message.jpg` (copy busy)
- `/scratchpad/screenshots/ps2-delete-confirmation-dialog.jpg` (delete confirm)
- `/scratchpad/screenshots/ps2-after-delete-save-grid-with-cursor-clamped.jpg` (after delete)
- `/scratchpad/screenshots/ps2-system-configuration-inside-dashboard.jpg` (System Configuration)
- `/scratchpad/screenshots/ps2-version-information-inside-dashboard.jpg` (Version Information)
- `/scratchpad/screenshots/ps2-at-desktop-viewport-1280-800-browser-cards.jpg` (desktop)
- `/scratchpad/screenshots/console-selector-at-1280-800-desktop.jpg` (selector, desktop)

## 11. Changed files in Phase 5

- Added: `Aigameria-v5.01/docs/console-intelligence/phase5/responsive-harness.html`
- Added: `Aigameria-v5.01/docs/console-intelligence/phase5-ps2-validation-report.md`
- No other file changed (copied build, selector, Phase 1/2/4 docs untouched).

## 12. Remaining risks

- The integration is the kit's showcase page, so the "PS2 UI" is the
  demo region of a docs page (scroll needed to reach the screen), not a
  full-screen PS2 console in the wall.
- Font fallback changes the text metrics if Arimo cannot load.
- Two kits on one page (dashboard + static demos) call the same CSS; the
  measured state was always read inside `.ps2-dash` to avoid confusion.
- The kit's source claims console captures; no console capture was checked
  here (Phase 2 note stands).
