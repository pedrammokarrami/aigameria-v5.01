# Phase 8.2 architecture — the third runtime family (melonJS)

## What changed from Phase 8.1

Phase 8.1 measured two runtime families as VERIFIED (`html5-native` with A Dark Room, `blockly-games` with Blockly Games: Maze) and left `melonjs` with Clumsy Bird as PARTIAL: the game loaded, rendered and its input "changed the picture", but `audio` was `null` and no audio initialisation was seen. Phase 8.2 re-read the code and the evidence and found that those failures were in the probe, not in the runtime or in the game:

1. **The Play button kept the focus.** The bridge mounts the game frame from the launcher's Play button. Phase 8 then pressed Space through the page keyboard; a focused `<button>` activates on Space, so the launcher ran its Play handler again, `mountFrame()` replaced the iframe with a fresh Clumsy Bird page, and the frame the probe held was detached. That explains both the missing `window.__phase8Audit` (the probe read the old, detached frame, so `audio` stayed `null`) and the fresh title screen in the "after input" screenshots. Phase 8.2 blurs the launcher's focused element right after the Play click and checks the frame's own `frameInstance` id before and after every input; a reload or a re-launch is now detected, not credited as progress.
2. **Chromium drops `keyCode` in a constructed KeyboardEvent.** `new KeyboardEvent('keydown', { keyCode: 32 })` carries `keyCode` 0 in Chromium (it is kept in Safari), so a game that reads `event.keyCode` (melonJS 1.x) never saw the synthetic key. Phase 8.2 defines `keyCode` and `which` on the event with `Object.defineProperty` and records which events actually reached the frame (trusted browser events and synthetic ones, separately, in `pit.input`).
3. **A pixel diff alone is not an input effect.** Clumsy Bird's title screen animates its logo on its own, and a younger melonJS game can cycle an attract screen. Phase 8.2 samples the idle motion before any input (3 samples 300 ms apart, max diff ratio × 1.2 is the threshold), samples the game's own state (melonJS screen, `game.data.start`, score, steps and the bird sprite position every animation frame inside the frame), requires a state change or a picture change above that idle threshold for the first input, and for the second input requires a rise in the bird's y position measured at the game's own frame rate against a pre-input control (max drop before the input).
4. **The mobile profiles are the mission's phones.** Desktop is Chromium 1440x900 without touch; the phones are iPhone 15 Pro Max 430x932 (DPR 3, touch) and iPhone SE 375x667 (DPR 2, touch). Touch input is a real touch event (CDP `Input.dispatchTouchEvent`, held), keyboard input is a real `page.keyboard.down/up` on the focused frame, and pointer input is a real mouse click on the game's canvas.
5. **Fifteen required checks per row.** load, scene visible, real game start, real input sent, measurable state change, second input, recorded new progress, touch control, keyboard control, resize, exit to Console TV, JS errors, failed requests, missing assets, no overflow; plus audio where expected, save persistence across a bridge Restart where expected, and the bridge state staying intact. A per-run Playwright trace (`docs/phase8.2/traces/<game>-<profile>.zip`) and per-test result (`docs/phase8.2/test-results/<game>-<profile>.json`) are written beside the screenshots and console log.

## What is connected to the Universal Runtime Bridge

Nothing in the bridge changed in Phase 8.2. `apps/web/runtime-bridge/runtimes.json` already registers the `melonjs` family with Clumsy Bird (`clumsy-bird`), and `apps/web/runtime-bridge/games.json` already carries its pinned Vault record (launch `https://ellisonleao.github.io/clumsy-bird/`, GPL-3.0, legal status OPEN_LICENSE). The bridge opens the game's own hosted page in `iframe.rt-frame` and keeps the cross-origin boundary:

- **Loading and errors:** `mountFrame()` sets the frame, `markLoaded()` on load, a 6 s slow notice, and an error box if the frame errors; the probe waits for `document.readyState === 'complete'` and records the frame URL and an error page (`chrome-error:`) as NOT_PLAYABLE.
- **Focus and keyboard:** the bridge does not forward keys. After the real click/tap on the game's canvas the frame's own document has the focus, the launcher's active element is blurred, and the real keyboard press goes to the frame. `frameInstance` proves the frame was not reloaded and the bridge's `launches` count proves the launcher did not launch it again.
- **Touch:** on the phone profiles the probe dispatches a real touch through CDP at the canvas centre; Clumsy Bird's own title screen says "Tap to Start" and binds the tap to its `enter` action; in play the same tap is its `fly` action.
- **Resize:** `page.setViewportSize` is the real viewport change: Desktop 1440x900 → 1024x700, iPhone 15 Pro Max 430x932 → 932x430, iPhone SE 375x667 → 667x375. The game's own `me.video` `auto`/`fit` scaling resizes the canvas; the check requires the canvas to fit, no horizontal overflow, the exit button still in view and the frame still rendered.
- **Audio:** the frame instrumentation counts AudioContext creation/state and buffer-source/HTMLMediaElement play calls inside the game frame (Clumsy Bird's Howler creates its context on load and starts the wing sound on a flap). The bridge's own audio context is recorded separately and is never counted as the game's audio.
- **Save:** not expected for Clumsy Bird (its save is written only on game over); the probe still records localStorage keys and tests persistence across the bridge's own Restart where the game writes them.
- **Clean exit:** the bridge's `[data-rt-exit]` button is clicked (with a DOM-click fallback on a narrow screen), waits for `console-tv.html` and its maker cards, and records the Console TV view.
- **No input leaks:** every key, touch and click is delivered inside the frame; the launcher records one launch (`launches === 1`) and stays on `universal-runtime.html` until the exit.

## Why melonJS first

The mission asked to investigate Clumsy Bird first if it can be fixed and genuinely verified. This diagnosis shows its failures are the probe's (focus, `keyCode` and idle-animation diff), not the runtime's or the game's: the live page shows a real click or tap on the canvas enters PLAY (`me.state` `MENU` → `PLAY`), a real Space key makes the bird rise, and the game's Howler audio context runs. Clumsy Bird's own code is GPL-3.0, the engine is MIT, the game is an existing ready browser game, and none of its files are copied into AIGAMERIA.

The other existing melonJS games researched in `game-catalog.json` are recorded for the family, but only Clumsy Bird is connected: it is the one already in the pinned Vault record, it has a clear open licence for both its code and its hosted page, and it is the one the mission asked to try first. Games whose licence is unclear (no repository licence) stay out of public distribution.

## What the probe never claims

- A loaded frame, a rendered canvas or an autonomous animation is never Playable.
- An idle animation that runs before any input is subtracted before judging input.
- A synthetic event is recorded as synthetic; a trusted pointer/touch/key is recorded as trusted; a keyboard or touch check fails when the trusted input never reached the frame.
- Pause is reported as not supported by the cross-origin hosted page, never faked.
- Nothing is merged or deployed by this workflow.
