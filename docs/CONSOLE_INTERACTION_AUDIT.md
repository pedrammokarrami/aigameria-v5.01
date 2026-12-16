# Console interaction audit

What was actually exercised, on what, and what was not. Every result below was
produced in a real browser against the deployed page; nothing here is inferred
from reading the code.

**Commit audited:** `e146a8c`. **Page:** `https://aigameria.com/ai/console.html`
(the deployed build is `1b4c0bb`; the console code is identical).

## Input methods

| Method | How tested | Result |
|---|---|---|
| **Keyboard** | Arrow keys on the wall, recorded before and after | **works.** Focus moved `sony → microsoft` on one ArrowRight; nine manufacturer marks are reachable. |
| **Mouse** | clicking manufacturer marks and product tiles in the browser | **works.** Clicking a mark enters that company's line; one click on a product boots it. |
| **Touch** | phone viewport (394×669), synthetic `pointerdown`/`pointerup`/`click` at touch pointerType, then a real tap on a product tile | **works.** Tapping ATARI entered its five-console line; tapping a product booted Atari 2600. No horizontal overflow. |
| **Gamepad — d-pad** | a synthetic standard-mapping pad injected into `navigator.getGamepads()`, so the app's own 55 ms poll and its real handler ran | **works.** Button 15 (d-pad right) moved the selection `microsoft → sega`. |
| **Gamepad — confirm** | button 0 (A) with the same injected pad | **works.** A entered SEGA's product line: `screen: products`, 9 consoles. |
| **Gamepad — cancel** | button 1 (B) | **works.** B returned to makers with 9 marks and kept the SEGA selection. |
| **Gamepad — real hardware** | no physical controller was available | **not tested.** The synthetic pad proves the code path, not the hardware. |
| **Analog stick** | not tested separately | **not tested.** The same poll reads `axes[0]`/`axes[1]` with a 0.55 deadzone; that branch was not exercised. |

### Why the gamepad result is weaker than it looks

A synthetic pad is not a Bluetooth controller. It proves that
`input.js`'s polling loop reads a pad, maps buttons through `padmap.js`, and
dispatches the named press to the wall — which is the part that can break in
code. It cannot prove that a real DualSense or Xbox pad reports the indices
this project assumes. **That requires hardware and was not done.**

## Boot sequences

| Console | Boot observed | Notes |
|---|---|---|
| Atari 2600 | yes | reached the home after ~7 s on mobile |
| Xbox (2001) | yes | green field and orb, then the home |
| Xbox One | yes | flat orb and sweep, then the home |
| Xbox Series X\|S | yes | drawn sphere and wordmark, then the home |
| SEGA line | entered but not booted in this pass | the product line was reached by pad confirm |

**Boot animation timing was not measured frame by frame.** In several runs the
browser was painting without a screen (background/static mode), so a mid-boot
frame could not be captured. What is verified is that the sequence runs and
hands over to the home; what is not verified is that its timing and motion
look right. **Known gap.**

## Sound

**Not tested.** No audio was heard in this environment, and no assertion was
made about it. The startup chimes are synthesised with the Web Audio API and
are subject to browser autoplay rules; whether they sound as intended on a
real device with speakers is **unverified**.

## Store and detail navigation

| Step | Result |
|---|---|
| Open the store from a console's top bar | **works** — one click on the Store pill opens the full-screen store |
| Store lists real server games | **works** — Xbox store shows ids present in the API answer for `xbox` |
| Store shows an honest empty state | **works, verified on mobile** — Atari 2600 shows "CATALOG EMPTY / NO ATARI 2600 GAMES ARE ON THE AIGAMERIA SERVER YET" |
| Empty state on a platform with no server games | **works** — same behaviour |
| Back / Escape closes the store and returns to the console | **works** |
| Game detail opens from a store tile and Back returns to the same tile | verified in the milestone that delivered it; not re-run in this pass |

## Focus and navigation states

- The wall's selected manufacturer carries `is-selected` and `aria-selected`;
  the other marks are dimmed. Confirmed in the DOM after each input.
- The product row highlights the chosen console the same way.
- Focus survives cancel: after B returned to makers, SEGA was still selected.

## Defects found while testing

1. **The generation/model chooser is unreachable.** The product row boots on a
   single click, so a visitor is never offered the generation or model step.
   The chooser is wired to the stage's Power on button, and the stage only
   shows on a `'consoles'` screen that `wall.js` never assigns.
2. **The console home contradicts its own store.** A console environment mounts
   with games from the local fixture file, while its store reads the server. On
   Atari 2600 the home lists *Outlaw Canyon*, *Combat Tanks*, *Space Rocks* and
   *Adventure Quest*, and the store one click away says none exist on the
   server. One of the two is lying to the visitor, and it is the home.
3. **Truncated manufacturer label**: the Series tile reads "XB… SERIES X|S".

Defect 2 is the most serious thing found in this whole audit, because it is a
truthfulness problem rather than a cosmetic one.

## Not tested, and not claimed

1. No physical gamepad or Bluetooth controller.
2. No analog stick or trigger.
3. No audio playback or level.
4. No boot animation timing or motion comparison.
5. No iOS Safari or Android Chrome device run — only Chromium emulating a phone
   viewport and touch events.
6. No screen reader or keyboard-only traversal audit beyond arrow keys.
7. No load or stress interaction (rapid repeated input, mid-boot interrupt).

## Summary

The four core input paths (keyboard, mouse, touch, gamepad through its real
polling code) all drive the wall correctly, the store opens and closes, and the
empty state is honest. The two things that matter and are missing are **real
hardware** and **the generation/model step**, and the one thing that should be
fixed before anything else is the home-versus-store contradiction.

## Addendum after `ad44a7c` and `9527469` — sound and input checks in CI

What this adds is automated coverage of the code paths; it does not replace
a person at a device, and nothing below is a listening test.

| Check | Kind | Status |
|---|---|---|
| Arrow keys move the selection on PS1, PS2, PS3, PS4, Xbox 360 and Wii | automated, real key events, development fixtures | run in CI (`input.spec.js`) |
| Focus stays inside the view after the move | automated | run in CI |
| A **synthetic** gamepad injected into `navigator.getGamepads()` moves the PS2 selection | automated, **synthetic — proves the app's poll code, not hardware** | run in CI |
| A physical gamepad or Bluetooth controller | **NOT TESTED** — skipped and reported as NOT TESTED | not a pass |
| Analog stick and triggers | **NOT TESTED** here; the audit's hand pass covered the d-pad buttons only | not a pass |
| The boot chime asks the Web Audio API for oscillators | automated with a counting fake `AudioContext` | run in CI (`sound.spec.js`) |
| A muted boot starts no oscillator | automated | run in CI |
| No Web Audio in the browser: the console still boots with no error | automated | run in CI |
| How the chime sounds on real speakers | **NOT TESTED** — no audio is heard in CI | not a pass |

The home-versus-store contradiction recorded above as defect 1 is closed in
`ad44a7c`: the home, the store, wall search, History, Favourites and the
Continue card now read one source (`game-library/catalog-source.js`), the
server in production. Defect 2 (the generation/model chooser is unreachable)
was decided and closed in `b210d64`: one click on a product mark opens the
chooser and opening it never boots a console; choosing a model in the chooser
boots it at once, with no second confirmation step; Escape closes the chooser
without booting. `wall.spec.js` covers it in CI (desktop job
`153392403409`: 96 passed, 0 failed, 0 flaky, 2 skipped of 98 on `d90f123`).
The physical gamepad and human listening remain NOT TESTED.
