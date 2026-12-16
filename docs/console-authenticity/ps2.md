# PlayStation 2 — reference specification

Status of evidence: **reference of record `t1mdurden/ps2ui`** (MIT,
clean-room, demo verified in phase 1; React, not vendored). Its token
table (`--ps2-ground-*`, `--ps2-ink-title: #e0e84a`, `--ps2-ink-focus:
#4fc3f0`) and screen list (boot, Browser, System Configuration, Version
Information, memory-card browser) are the structure used here. Details not
in that reference are marked inferred. Files:
`apps/web/console-os/playstation/ps2/`. Grade: **C**.

| Area | Documented behaviour | Evidence | In this project |
|---|---|---|---|
| Startup and boot | Deep blue ground, drifting translucent cubes, `PlayStation 2` wordmark, then the browser | reference + inferred timing | boot module with cubes |
| Screen hierarchy | Icon row at the top: **Browser**, **System Configuration**; beneath it the browser panel listing discs | reference | icon row above the disc grid |
| Navigation model | D-pad left/right between icons and across the disc grid; cross selects; disc icon or cross opens disc details | reference for structure, inferred for keys | arrows, Enter, Esc, d-pad, A/B |
| Focus and selection | Selected icon lifts; selected disc row takes the bright border and glow | reference palette, inferred motion | `.is-selected` on icon and row |
| Menus and submenus | Browser (disc list); System Configuration screen (clock, version information); memory card browser | reference names the screens; their rows inferred | System Configuration screen + Memory Card screen added in phase 2 |
| System settings | System Configuration shows the clock and version information; simulated here, labelled so | reference names, contents inferred | config screen: Clock (device time), Screen (shell), Version (honest label) |
| Storage and memory | Memory card entries appear in the browser; saves are counted in 8 MB card blocks | inferred | memory screen reads real local saves (localStorage); empty says so |
| Game and media browsing | Disc list from the server catalog; details card keeps only fields the data holds | verified by our suite | browser grid + detail card |
| Sound | Startup chord per console | our own synthesis | `console-boot/sound.js` (`ps2` notes) |
| Controller | D-pad, cross, circle; analogue sticks later | inferred | arrows, mouse, touch, d-pad, A/B |
| Transitions | Screen change fades; the cube drift is slow | reference timing unknown, inferred | CSS fades, reduced-motion aware |
| Mobile | 4:3 output | inferred | disc grid becomes one column ≤700px |
| Revisions | OSDSYS browser 1.0 (2000) vs the later 1.2 with the `PlayStation 2` logo; no version modelled | inferred | none |
| Known gaps | No volume-information screen, no card formatting, no PS1 disc playback screen | verified as gaps | open |

**Phase 2 changes:** System Configuration opens a real screen (was a
toast); a Memory Card screen lists local saves or an honest empty card;
both are reachable with arrows, Enter, Esc, touch and the pad.
