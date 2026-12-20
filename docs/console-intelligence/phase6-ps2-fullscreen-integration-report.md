# Phase 6 — PS2 fullscreen dashboard integration report

Repo `Aigameria-v5.01`, branch `feature/ps2-structure`, HEAD `18ad7ab`
(unchanged). No commit, push or merge; `main` untouched. The copied PS2
build (`ps2ui/`) was not edited (no file inside it changed, so no backup
copy of it was needed — `git_status` shows it untouched/untracked as
before). Phase 1, 2, 4 and 5 documents and results were not changed.

## 1. Architecture and integration approach

**What the kit is.** `/ps2ui/index.html` is a compiled Next.js static
export: its own `<html>` document, RSC payload `<script>` tags
(`self.__next_f`), bundled React hydration chunks, absolute
`/ps2ui/_next/...` URLs, and a docs/showcase layout (hero + screens +
parts + chrome + tokens sections) where only the first screen
(`.ps2-dash` inside `.g-hero > .g-tv > .g-tv__bezel`) is the live
console Dashboard.

**Why a same-origin frame is the documented technical limitation.** The
kit's JavaScript is a bundled hydration runtime bound to its own
document; importing its markup or scripts into another document would
mean rewriting or rebuilding its JavaScript/CSS (forbidden), and Phase 6
also forbids modifying the copied files. A same-origin `<iframe>` is the
one integration path that keeps the build byte-for-byte intact while
letting an Aigameria-owned shell present it as the console.

```
console-selector.html  --(card click → location.href)-->  ps2.html  (fullscreen shell)
                                                            │  runtime adapter:
                                                            │   · injected <style>: shows only .ps2-dash at 4:3,
                                                            │     black surround, hides docs sections/controls
                                                            │   · MutationObserver on .ps2-dash__tube → focus
                                                            │     the current .ps2-screen (boot → menu → …)
                                                            │   · keydown bridge (parent → kit screen)
                                                            │   · Esc capture listener (exit to Selector only
                                                            │     from Main Menu, never while inert/leaving)
                                                            ▼
                                                ../../ps2ui/index.html  (untouched copied build)
```

**Adapter rules actually used (in `apps/web/ps2.html` only):**

- `publish_preview` builds the workspace; shell styles are scoped to
  `ps2.html` only (no global override of the kit: everything targeting
  the kit is a `<style id="aigameria-ps2-shell">` element created in
  the kit document from the shell page).
- the kit's page is scaled to `min(100vw, 100vh × 4 / 3)` at
  `aspect-ratio: 4/3`, centred, black surround — its own internal
  container scaling stays untouched.
- docs sections, hero chrome/controls are hidden with `display:none`
  (the page never scrolls: document scroll height = viewport).
- one keydown listener and one MutationObserver per kit document
  (`boundDoc !== doc` guard) — no duplicate listeners on reloads.
- Esc exits to `console-selector.html` only when the tube's first child
  is `.ps2-menu`, the tube is not `inert`, and the menu has no
  `--leave-` class — so it never interrupts a PS2 transition and never
  steals Escape from Browser/Save/Config/Version/confirm screens.
- keyboard bridge: when the parent page (not the frame) holds the key
  event, arrows / Enter / Space / Esc / Backspace / T / D are dispatched
  to the kit's focused `.ps2-screen`. In a real browser, keys pressed
  while the frame holds focus go straight to the kit (the parent listener
  does not run; nothing is sent twice).
- the Selector card for PS2 now navigates directly (`location.href =
  "./ps2.html"`), so the console is a real full-page environment rather
  than a nested frame of the Selector.

## 2. Exact changed-file list

| File | Change |
|---|---|
| `Aigameria-v5.01/apps/web/ps2.html` | **new** — fullscreen shell (iframe wrapper, injected isolation CSS, focus observer, key bridge, Esc exit, ◇ Selector button) |
| `Aigameria-v5.01/apps/web/console-selector.html` | PS2 entry now has `href: "./ps2.html"`; `open()` follows `href` when present; note/tags updated ("FULLSCREEN INTEGRATION · MIT"). Other 6 cards untouched |
| `Aigameria-v5.01/docs/console-intelligence/phase6-fullscreen-harness.html` | **new** — responsive measurement harness (docs only) |
| `Aigameria-v5.01/docs/console-intelligence/phase6-ps2-fullscreen-integration-report.md` | **new** — this report |

Untouched: every file in `ps2ui/` (the copied build and its CSS/JS),
`console.html`, all `console-os/*` modules, the Wii/PS1/PS3/PS4/PS5/Xbox360
cards and sources, Phase 1/2/4/5 docs and harnesses.

## 3. Actual browser tests (preview browser, after `publish_preview`)

| # | Test | Result |
|---|---|---|
| 1 | Selector → click PS2 card | `location` → `/apps/web/ps2.html`; title "AIGAMERIA — PlayStation 2" |
| 2 | Fullscreen presentation at 1280×800 | frame 1280×800; outer doc scroll 1280×800 (no scroll); inner doc scroll 1280×800; only `.g-hero` visible (`g-status`/`g-section` = none); `.ps2-dash` = 1067×800 (ratio 1.334), left 107, top 0 — centred 4:3 |
| 3 | Boot ends without clicking → Main Menu with keyboard focus | After 6.5 s, state `ps2-menu--gather`, document.activeElement = the kit's "Main menu" screen (observer focus) |
| 4 | Keyboard ArrowDown / ArrowUp (real press) | Selection moved System Configuration → Browser |
| 5 | Enter (real press) on Browser | Browser opened after 1.5 s: `ps2-mcb--cards`, "Memory Card (PS2)/1", two 8 MB cards, ✕ Enter / ○ Back |
| 6 | Enter on the card picker | Save grid: `ps2-mcb--saves`, "Memory Card (PS2)/1 / 6602 KB Free", "Shadow of the Colossus / Save 07", 12 saves + Corrupted Data |
| 7 | ArrowDown, Enter on the save grid | Save details: `Persona 4 / Save 12`, `2008/12/09 01:58:44`, `256 KB`, Copy / Delete |
| 8 | Enter on Copy | +300 ms: "Copying... Do not remove memory card devices."; after 3.1 s: back on Copy / Delete with Enter / Back |
| 9 | ArrowDown, Enter → Delete dialog | "Delete / Are you sure? / Yes  No" with **No** highlighted (`ps2-mcb__cmd--on`) |
| 10 | Escape on the dialog | Cancelled: back on the save screen, save still listed |
| 11 | Escape (save→saves), Escape (saves→cards), Escape (cards→menu) | `ps2-mcb--saves` → `ps2-mcb--cards` → `ps2-menu--gather`, selection Browser |
| 12 | ArrowDown, Enter → System Configuration | `ps2-cfg`: nebula ground, 12 rods + 8 dots, "System Configuration / Clock Adjustment" with live time |
| 13 | Escape → menu; ArrowUp; T → Version Information | `ps2-ver`: "Version Information / Console SCPH-50001 / Browser 2.00 / CD Player 2.00 / PlayStation Driver 1.10 / DVD Player 3.11U / ○ Back" |
| 14 | Escape ×2 from Version → menu, then Escape on Main Menu | `location` → `/apps/web/console-selector.html`, title "AIGAMERIA — Console UI selector", 7 cards visible |
| 15 | ◇ Selector button (top-left, fixed) | Present in the shell (`aria-label="Return to the console selector"`), navigates to `./console-selector.html` (same `toSelector()` as Esc; not re-clicked in this pass — code path identical to Esc test 14) |

**Responsive measurements** (phase6 harness, same-origin, measured after 7.2 s each):

| Viewport | Outer scroll (w×h) | Overflow (outer/inner) | `.ps2-dash` box | Ratio | Centred | Fits |
|---|---|---|---|---|---|---|
| 390×844 | 390×844 | none / none | 390×293 at (0, 276) | 1.331 | yes | yes |
| 820×1180 | 820×1180 | none / none | 820×615 at (0, 283) | 1.333 | yes | yes |
| 1366×768 | 1366×768 | none / none | 1024×768 at (171, 0) | 1.333 | yes | yes |
| 1920×1080 | 1920×1080 | none / none | 1440×1080 at (240, 0) | 1.333 | yes | yes |

Phone direct run (394×669): dash 394×296 at (0, 187), outer/inner scroll 394×669, state Main Menu.

**Font (Arimo) investigation — final result: the font is not broken.**
- `fetch('https://fonts.googleapis.com/css2?family=Arimo:wght@400;500;700&display=swap')`
  from the page returns **200 text/css**.
- The `<link rel=stylesheet>` has a live `sheet`; the font family has
  **24 `@font-face` rules** (Arimo 400/500/700). Reading its cross-origin
  `cssRules` raises `SecurityError`, which is normal for a cross-origin
  stylesheet (not a failure).
- All faces were `unloaded` on load because the kit's stack is
  `Helvetica Neue, Helvetica, Arimo, Arial, ui-sans-serif, sans-serif` and
  this device resolves Helvetica Neue/Helvetica (`document.fonts.check`
  true for both), so the browser never needs Arimo. After an explicit
  `document.fonts.load('12px Arimo')` the 400/500/700 faces load
  (gstatic woff2 URLs exist) and `check('12px Arimo')` becomes **true**.
- So: network OK, no CSP block, no font configuration error; the earlier
  Phase 5 reading (`check` false, 0-byte resource) was the lazy-face
  behaviour. Nothing was bundled or substituted; the existing fallback
  stack stays.

**Build / test logs.** `publish_preview` succeeded on each of the three
publishes in this phase. No automated test suite was run (no shell on the
device; the Playwright suite in `tests/console` was not invoked) and **no
automated PASS is claimed**. No uncaught script errors were reported by
any browse step; no failed script/CSS request from the preview origin.

## 4. Screenshots (real, preview browser)

| File | What |
|---|---|
| `/scratchpad/screenshots/fullscreen-ps2-main-menu-1280-800.jpg` | fullscreen Main Menu, 1280×800 |
| `/scratchpad/screenshots/fullscreen-ps2-browser-memory-card-picker-fullscreen-shell.jpg` | Browser / Memory Card picker |
| `/scratchpad/screenshots/fullscreen-ps2-save-grid.jpg` | Save Grid |
| `/scratchpad/screenshots/fullscreen-ps2-system-configuration.jpg` | System Configuration |
| `/scratchpad/screenshots/fullscreen-ps2-version-information.jpg` | Version Information |
| `/scratchpad/screenshots/selector-after-returning-from-the-fullscreen-ps2-esc-on-main.jpg` | Selector after returning (Esc on Main Menu) |
| `/scratchpad/screenshots/fullscreen-ps2-phone-viewport-main-menu.jpg` | phone viewport (394×669) |

## 5. Remaining limitations

- The kit runs in a same-origin iframe inside `ps2.html` — the documented
  technical limitation above (compiled Next static export, cannot be
  merged into another document without rewriting/rebuilding it).
- Esc returns to the Selector only from the kit's Main Menu; in the other
  screens Esc is the kit's own Back key (by design, so PS2 navigation is
  not broken). The ▸ Selector button always returns.
- `.ps2-dash` fills the viewport at 4:3; inside it, the kit's own 640-wide
  framebuffer scaling keeps its text small on a phone in portrait (the
  4:3 console picture is letterboxed above/below, as the kit draws it).
- The custom `Arimo` face is only requested when the device lacks
  Helvetica Neue/Helvetica; it is not bundled.
- The kit has no gamepad code and no sound (Phase 2/5); nothing was added.
- ps2ui's screen timings remain the kit's (VERIFIED as the kit), not
  claimed as the console's.
- Wii, PS1, PS3, PS4, PS5, Xbox 360 cards and sources unchanged.

## 6. Preservation confirmation

- Original PS2 build: untouched — no file under `ps2ui/` was created,
  edited or deleted in this phase; its MIT LICENSE and clean-room note
  are intact.
- Verified Phase 5 interactions: all re-tested successfully through the
  new fullscreen shell (boot → main menu, keyboard clamp keys, Browser,
  Memory Card, Save Grid, Save Details, Copy, Delete dialog with
  default No, cancel, back navigation, System Configuration, Version
  Information, T key, Esc to Selector). `Esc` during a transition stays
  ignored (tube `inert` guard in the shell's exit listener; the kit's own
  input lock is untouched).
