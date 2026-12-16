# Nintendo Wii — reference specification

Status of evidence: `zuvv/WiiMenu` (demo verified) has no licence;
`Tomoeko/Wii_Menu_HTML` (CC0 code) needs a console WAD;
`andrewplus/Wii.JS` is GPL-3.0; `MauroProto/wii-tv` (Java, licence
"Other") draws Miis in code and its optional pack uses the original
faces, icons and sounds. Nothing is copied. Files:
`apps/web/console-os/nintendo/wii/`. Grade: **C**.

| Area | Documented behaviour | Evidence | In this project |
|---|---|---|---|
| Startup and boot | Health and safety notice, then the Channel menu with the hand pointer | inferred | own boot module then the channel grid |
| Screen hierarchy | 4×3 grid of rounded channel tiles on a pale, faintly checkered ground; top bar: `Wii` left, clock and date, Mii right; round corner buttons: Wii Options and Message Board | documented (demos reached the same grid) | same grid, top bar and two round buttons |
| Navigation model | Pointer selects channels; d-pad moves the focus tile by tile; A or Enter opens | inferred | pointer, arrows, Enter, Esc, d-pad, A/B |
| Focus and selection | The hand pointer rests on the focused tile; the tile takes a bright frame | inferred | hand position follows the focus |
| Menus and submenus | **Disc Channel**, **Mii Channel**, **Photo Channel**, **Wii Shop Channel**, game channels, **Message Board**, **Wii Options** | documented names | Disc Channel and game channels only today |
| System settings | Wii Options → Wii Settings (display, sound, storage) | documented | Wii Options is a toast today — open |
| Storage and memory | Data Management under Wii Settings; Wii Shop (per-game channel space) | documented | not built |
| Game and media browsing | Each disc/game channel opens its game; channels are the library | documented | channels from the catalog source |
| Sound | Startup chime; pointer and selection sounds | our own synthesis | `console-boot/sound.js` (`wii` notes) |
| Controller | Wii Remote pointer, A/B, Home | documented | pointer, arrows, pad A/B |
| Transitions | Channel tiles zoom on open, then the game runs | documented | CSS zoom, reduced-motion aware |
| Mobile | 4:3 | documented | 4×3 grid becomes 3 columns ≤560px |
| Revisions | Menu 2.0–4.3; the Wii Shop closed in 2019 and its services are discontinued | documented | no online service implied |
| Known gaps | No Mii Channel, Photo Channel, Message Board screen, Wii Settings; Wireframe: Wii Shop shown only as a dated, closed channel | verified as gaps | open |

**Discontinued services:** nothing here implies the Wii Shop or any other
online service still works. A Wii Shop representation must carry its
closed status; it is not built yet.
