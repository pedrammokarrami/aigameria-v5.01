# Real capability matrix (Phase 2)

Per console and area, after reading the sources that were read today.
VERIFIED = the recreation's source was read and does this (not that
Sony's console does it); INFERRED = the recreation's author says it came
from console captures, or the project record says so; APPROXIMATION =
this project's own choice; UNKNOWN = nothing read.

## PS2 (S01 source read; strongest)

| Area | Capability | Evidence | Where read |
|---|---|---|---|
| Boot | Boot screen then main menu; any click / Enter / Space skips; a power off then on replays the boot and keeps memory-card contents | VERIFIED (kit) | Dashboard.tsx |
| Boot to menu | The boot ends in black and the menu gathers straight away | VERIFIED (kit) | Dashboard.tsx comment |
| Home | Main menu: two words, Browser and System Configuration, with an orbit of lights beside the cursor row | VERIFIED (kit) | MainMenu.tsx |
| Menu focus | ↑↓ move, **clamped** (no wrap); hover moves the cursor; click confirms | VERIFIED (kit) | MainMenu.tsx |
| Main menu → Browser | "scatter" exit: ring pulls in, lights scatter, 1100 ms | VERIFIED (kit) | Dashboard.tsx |
| Main menu → System Configuration | "contract" exit: ring shrinks to hub, rods burst out, 400 ms | VERIFIED (kit) | Dashboard.tsx |
| Main menu ↔ Version Information | "swap" exit: ring stays, words change, 230 ms; opened with T (triangle) | VERIFIED (kit) | Dashboard.tsx, MainMenu.tsx, keys.ts |
| Default exit | fade to black 750 ms | VERIFIED (kit) | Dashboard.tsx |
| Input during transitions | input ignored while a transition runs (`inert`, `if (leaving) return`) | VERIFIED (kit) | Dashboard.tsx |
| Browser | Three views: card picker → save grid (6 columns) → opened save | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Card picker | ←→ between Memory Card slots 1/2, **clamped**; Enter opens the saves; Back leaves the Browser to the main menu | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Save grid | ←→ clamped, ↑↓ by 6 (COLS = 6); Enter opens a save; Back to the card picker | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Opened save | Commands Copy / Delete (↑↓ toggles between the two); Enter runs the command | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Copy / Delete confirm | Yes/No dialog, **default No**; ←→ toggles; Back cancels; Enter answers | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Copy rules | Copy only if the other card has room (or overwrites a same-id save); an overwrite asks for confirm-overwrite first | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Busy / done | "Copying… Do not remove memory card devices." 1300 ms, then "Copy completed." 1300 ms; input ignored while busy/done | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Browser view changes | black veil: 250 ms out + 150 ms hold, then the view | VERIFIED (kit) | MemoryCardBrowser.tsx |
| Save backdrop | An opened save takes the save's four icon.sys corner colours | VERIFIED (kit) | MemoryCardBrowser.tsx, README |
| System Configuration | One option at a time; ↑↓ move between options and **wrap**; Enter opens the values; ←→ choose (clamped); Enter keeps; Back cancels editing, Back on the list leaves | VERIFIED (kit) | SystemConfiguration.tsx |
| System Configuration options | Clock Adjustment (read-only), Screen Size [4:3, Full, 16:9], DIGITAL OUT (OPTICAL) [On, Off], Component Video Out [Y Cb/Pb Cr/Pr, RGB], Language [7] | VERIFIED (kit defaults) | SystemConfiguration.tsx |
| Version Information | Enter from the main menu via T; Back returns with a "swap" (no black) | VERIFIED (kit) | VersionInformation.tsx, Dashboard.tsx |
| Region | `ntsc-j` swaps ✕/○ (○ confirm, ✕ back); `pal` dates day-first; 24 h clock with seconds | VERIFIED (kit) | region.ts, README |
| Sounds | **No audio code in the read files**; the kit is silent in what was read | VERIFIED (none found) / original audio UNKNOWN | file reads |
| Reduced motion | `prefers-reduced-motion` or `PS2Provider reducedMotion` skips all transitions | VERIFIED (kit) | motion.ts, Dashboard.tsx |
| Original PS2 identity | The kit's author says it was rebuilt "from console captures"; the captures were not read here | INFERRED | README, DESIGN.md |
| Timings as Sony's | DESIGN.md gives console-side times (fade 0.75 s etc.) and says the kit plays about 0.6× | INFERRED | DESIGN.md |

## PS3 (S15 read: waves only; S22 listing)

| Area | Capability | Evidence |
|---|---|---|
| XMB category set | Users, Settings, Photo, Music, Video, TV/Video services, Game, Network, PlayStation Network, Friends | VERIFIED (manual page listing in a search result) |
| XMB layout and navigation | horizontal category row, vertical column, cursor | INFERRED (Phase 1) — **no source read in Phase 2 shows it** |
| Buttons | ✕ confirm, ○ back, △ options, PS button shows XMB | INFERRED, from an AI-written summary (LOW) |
| Wave background | WebGL wave with monthly colour themes, sparkles, day/night brightness, Settings panel (General, Waves) | VERIFIED (recreation README; recreation only) |
| Wave colours | Sapphire `[37,89,179]`, Emerald `[20,101,50]`, Ruby `[116,15,48]`, Gold `[160,120,0]`, Amethyst `[118,6,135]`, Turquoise `[26,115,115]`, Amber `[192,114,40]`, Silk `[104,107,108]`; monthly colours exist | VERIFIED (recreation README) — a recreation's static values |
| Any PS3 licensed XMB interface | **none** — the only MIT candidate is a wave renderer | VERIFIED (read today) |
| Revisions, items per category, transitions | — | UNKNOWN |

## PS4 (S03 script.js read)

| Area | Capability | Evidence |
|---|---|---|
| Focus model | A DOM focus list `a.href, [tabindex]…`; focus moves by `.focus()` | VERIFIED (kit) |
| Left/Right | move one focusable, **wrapping** at both ends | VERIFIED (kit) |
| Up/Down | jump by `offsetTop` rows, **wrapping** at both ends; de-duplicates equal tops | VERIFIED (kit) |
| Confirm | Enter / Space clicks the focused item | VERIFIED (kit) |
| Gate | Enter/Space also calls `unlock_page()`; a 15 s timer opens the gate by itself | VERIFIED (kit) |
| Keyboard | ↑/W, ↓/S, ←/A, →/D, Enter/Space, ShiftLeft (first), ShiftRight (last) | VERIFIED (kit) |
| Gamepad | button 0 click; 14/15 and axes[0] ∓1 prev/next; 13/12 and axes[1] ±1 down/up; 16 unlock; 9/8 haptic; 5/4 jump last/first; polled every 130 ms | VERIFIED (kit) |
| Sounds | four mp3s (startup, shutdown, navigate, reward) played with `new Audio()` | VERIFIED (kit) — but unlicensed recordings, not usable |
| Pad identification | Compares `gp.id` with DualShock 4 and Xbox controller strings (unused in the switch) | VERIFIED (kit) |
| Non-reference panels | What's New, Library, Notifications, Settings, Store, Profile, Quick Menu | UNKNOWN (Phase 1 record only) |

## Xbox 360

| Area | Capability | Evidence |
|---|---|---|
| Blades, NXE, Metro existence | recorded in Phase 1 | INFERRED |
| Everything else | no source read today; S08 has no licence | UNKNOWN |
| 360css chrome | MIT stylesheet, control chrome only | Phase 1 record |

## Wii (S09 source read)

| Area | Capability | Evidence |
|---|---|---|
| Home layout | A fixed 1280×720 16:9 stage scaled to fit any window (no reflow, no breakpoints) | VERIFIED (kit) |
| Cursor | Three modes: point (default), open (hover on the globe), grab (a fist); a DOM class `wii-has-cursor` enables the custom cursor | VERIFIED (kit) |
| Channel open | The channel zooms out of the clicked tile's own rectangle (`transformOrigin` at its centre), shown on the next frame | VERIFIED (kit) |
| Back | A "‹ Wii Menu" button exits the overlay and plays the `back` sound | VERIFIED (kit) |
| Sounds | Role map → WAV files: boot `WII-START.wav`, hover `HomeButton_0004.wav`, select `WSD-SELECT.wav`, enter `Sample_0000.wav`, back `Sample_0001.wav`, board `BOARD-SELECT.wav`, page `Sample_0006.wav`; oscillator fallbacks when a file fails | VERIFIED (kit) — files are unlicensed and their origin is unverified |
| Boot jingle rule | Plays at most once, on the first pointerdown; suppressed if that first action was on a navigation control | VERIFIED (kit) |
| Channels present | Photo, Forecast, News (globe, slideshow, music), Wii Shop; no Mii, Message Board, Options, Disc channel | VERIFIED (kit tree) |
| d-pad / keyboard navigation | **not found** in the read files | UNKNOWN in this source |
| Original Wii behaviour | the kit's sound comments claim roles were confirmed by the user against the real Wii | INFERRED only |

## PS1

| Area | Capability | Evidence |
|---|---|---|
| Anything | No source read in Phase 1 or 2 supports any PS1 screen or interaction | UNKNOWN (structural list only, as in Phase 1) |
