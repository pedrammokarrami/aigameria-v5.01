# Console comparison

Six consoles, side by side. Everything below is bounded by
`research-index.md`; where a cell could not be sourced it says UNKNOWN or
names the evidence label in brackets.

| | PS1 | PS2 | PS3 | PS4 | Xbox 360 | Wii |
|---|---|---|---|---|---|---|
| Home model | single vertical `MAIN MENU` column beside a panel [INFERRED] | icon row at the top, Browser + System Configuration, list beneath [VERIFIED screens, INFERRED layout] | horizontal category row across the frame, vertical item column under the active category [VERIFIED structure, INFERRED items] | horizontal row of same-size tiles centred on the selected one, details strip below [VERIFIED structure from a recreation, INFERRED for the real console] | Blades: one wide centre blade, narrow vertical tab blades either side [INFERRED]; NXE and Metro are separate dashboards [INFERRED] | grid of channel tiles with a top bar (Wii left, clock/date, Mii right) and two round corner buttons [INFERRED; grid shape seen in a recreation demo] |
| Navigation axes | left/right crosses menu and panel, up/down walks rows [INFERRED] | d-pad across icon row and disc list [INFERRED] | left/right moves categories, up/down walks items [INFERRED; summary from an AI-written search summary, LOW] | left/right moves the tile row, down enters the detail/action strip [INFERRED] | left/right turns blades, up/down walks the open blade's rows; Tab or Y changes dashboard [INFERRED] | pointer aims at channels, d-pad moves focus tile by tile [INFERRED] |
| Confirm button | ✕ (Cross) — the console's own naming: the pad's ✕ [INFERRED] | Cross [INFERRED] | Cross [INFERRED from summary S23] | Cross [INFERRED] | A [INFERRED] | A or Enter on a channel [INFERRED] |
| Back button | △ (Triangle) or Back [INFERRED] | Circle (○) [INFERRED] | Circle [INFERRED from summary S23] | Circle [INFERRED] | B [INFERRED] | B [INFERRED] |
| Home/guide | no Home button on the pad; reset returns to browser [INFERRED] | no guide button; reset [INFERRED] | PS button shows the XMB [LOW, from AI-written summary S23] | PS button opens the Quick Menu [INFERRED] | Guide button (ring of light) — behaviour under Guide is UNKNOWN here | Home button on the Wii Remote [INFERRED] |
| Settings | no general settings screen; date/time set from the BIOS [INFERRED] | System Configuration screen showing clock and version information [VERIFIED screen names] | Settings category with display/sound/system submenus [INFERRED] | Quick Menu and Settings open over the home [INFERRED] | System blade (console/family settings, turn off) [INFERRED] | Wii Options → Wii Settings (display, sound, storage) [INFERRED] |
| Store | no store; a game is a disc in the drive [INFERRED] | no store; a game is a disc [INFERRED] | PlayStation Store item exists; "store" is not a local shop [INFERRED] | Store tile in the tile row [INFERRED] | Marketplace blade on the 2005 dashboard is recorded as an inferred fifth blade [INFERRED] | Wii Shop Channel exists but is closed since 2019 — a representation must say so [recorded, INFERRED] |
| Storage vocabulary | Memory cards (blocks) [INFERRED] | Memory Card (8 MB card, browser entries) [VERIFIED memory-card screen; block accounting INFERRED] | Game Data Utility and saves per user [INFERRED] | Settings → Storage; save data per game [INFERRED] | Memory units under a profile [INFERRED] | Data Management under Wii Settings [INFERRED] |
| Sound | startup sound, menu move/select [INFERRED] | startup chord per console, menu voices [INFERRED] | startup chord; XMB move/select chimes [INFERRED] | startup sound; menu effects (recorded sounds in Ps4-UI are not covered by its licence) [INFERRED] | boot chime; blade turn and select clicks [INFERRED] | startup chime; pointer and selection sounds [INFERRED] |
| Revision axis | SCPH-1001 … 9000; DualShock later [INFERRED] | OSDSYS browser 1.0 (2000) vs later 1.2 with the `PlayStation 2` logo [INFERRED] | original XMB (2006) vs later firmware (Store item moved, wave colour set by month) [INFERRED] | launch UI (2013) vs later updates [INFERRED] | Blades (2005) → NXE (2008) → Metro (2011) [recorded in project docs] | Menu 2.0–4.3; Wii Shop closed 2019 [recorded in project docs] |
| Strongest source type found | none licensed; startup remake only (no licence) | clean-room UI kit with a demo (licence discrepancy recorded) | MIT repo, demo unverified; official manual search result (category names) | MIT code recreation with a verified demo; assets not licensed | MIT chrome CSS; MIT-code NXE; Blades only unlicensed | recreation demos without licences; CC0 canvas menu that needs a console WAD |
| Largest evidence gap | almost everything (no reference interface) | transitions, timings, memory-card behaviour, PS1 disc handling | transitions, animations, item order, controller mapping | the non-reference panels (What's New, Library, Notifications, Settings, Profile, Quick Menu) | Guide button, Blades animation, memory, NXE/Metro details | Mii/Photo/Message Board/Settings screens, Wii Shop status representation |

## What the comparison is for

It shows which consoles **share a convention** (Cross confirms, Circle backs
on the PlayStation line) and which do **not** (Xbox 360's A/B, the Wii's
pointer). A convention shared across a family is still INFERRED for each
console until that console's own source says so, so the implementation must
keep one module per console, as the project already does.
