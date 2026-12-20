# Verified transitions list (Phase 2)

A transition is listed here only when a file read today shows it. "Kit"
in the scope column means the recreation's own code was read; that is
VERIFIED as the recreation's behaviour, INFERRED as the console's
(except where a row says otherwise).

## PS2 — from ps2ui `Dashboard.tsx`, `MainMenu.tsx`, `MemoryCardBrowser.tsx`, `SystemConfiguration.tsx`, `VersionInformation.tsx` (VERIFIED, kit)

| Id | From → to | Trigger | Duration read | Scope |
|---|---|---|---|---|
| ps2-v1 | boot → menu | any click, Enter or Space; or boot ends in black | — (boot's own) | kit |
| ps2-v2 | menu → browser.cards | Enter on Browser | exit 1100 ms (scatter) | kit |
| ps2-v3 | menu → config | Enter on System Configuration | exit 400 ms (contract) | kit |
| ps2-v4 | menu → version | T (△) | exit 230 ms (swap) | kit |
| ps2-v5 | version → menu | Back | exit 230 ms (swap, no black) | kit |
| ps2-v6 | config → menu | Back on the option list | exit 750 ms (black) | kit |
| ps2-v7 | browser.cards → browser.saves | Enter | veil 250 ms out + 150 ms hold | kit |
| ps2-v8 | browser.saves → browser.save | Enter on a save | veil | kit |
| ps2-v9 | browser.save → browser.saves | Back in the command phase | veil | kit |
| ps2-v10 | browser.saves → browser.cards | Back | veil | kit |
| ps2-v11 | browser.cards → menu | Back | exit 750 ms (black) | kit |
| ps2-v12 | browser.save → confirm (delete) | Enter on Delete | — | kit |
| ps2-v13 | browser.save → confirm (copy) | Enter on Copy | — | kit |
| ps2-v14 | browser.save → confirm (overwrite) | Enter on Copy when the target card holds the same save id | — | kit |
| ps2-v15 | confirm → browser.save | Back, or Enter on No | — | kit |
| ps2-v16 | confirm → busy | Enter on Yes | busy 1300 ms | kit |
| ps2-v17 | busy → done | timer | 1300 ms | kit |
| ps2-v18 | done → browser.saves (delete) | timer + veil | done 1300 ms | kit |
| ps2-v19 | done → browser.save (copy) | timer | done 1300 ms | kit |
| ps2-v20 | config list → editing | Enter on an option with values | words flip 267 ms (DESIGN) | kit |
| ps2-v21 | editing → config list | Enter keeps the value / Back cancels | — | kit |
| ps2-v22 | main menu cursor move | ↑↓ or hover | ring comet 600 ms + squeeze (DESIGN) | kit |
| ps2-v23 | power off → on | `on` false then true | CRT collapse (DESIGN, kit-only) | kit |

## PS4 — from Ps4-UI `script.js` (VERIFIED, kit)

| Id | Transition | Trigger | Read |
|---|---|---|---|
| ps4-v1 | gate → page | Enter/Space (`unlock_page`) | immediate `display: block` |
| ps4-v2 | gate → page | 15 s timer after load | `setTimeout(…, 15000)` |
| ps4-v3 | focus moves | ←/→/↑/↓ or gamepad | no timing in code (browser focus) |
| ps4-v4 | focus jumps to first/last | ShiftLeft/ShiftRight, gamepad 4/5 | immediate |

## Wii — from WiiMenu `WiiMenu.tsx` (VERIFIED, kit)

| Id | Transition | Trigger | Read |
|---|---|---|---|
| wii-v1 | menu → channel overlay | click on a tile | zoom from the tile's centre; `is-shown` on the next animation frame |
| wii-v2 | channel overlay → menu | back button | `Sound.back()`, overlay removed |
| wii-v3 | launch-kind channel | click | opens an external URL in a new tab; no overlay |

## PS3, Xbox 360, PS1

No transition was verified from source in Phase 2. Their Phase 1
transition lists stay at INFERRED/UNKNOWN.

## What "verified" does and does not mean here

- These transitions are verified **in the recreations' source**. Only
  ps2ui's author claims frame-by-frame console captures as the origin;
  that claim was not checked here.
- No transition was observed running in a browser in Phase 2.
- No timing above is claimed as Sony's own; the only console-side
  numbers come from ps2ui's DESIGN.md notes, and they are INFERRED.
