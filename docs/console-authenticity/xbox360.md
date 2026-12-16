# Xbox 360 — reference specification

Status of evidence: **Blades is the target.** `tarmo1/360css` (MIT, plain
CSS chrome, demo verified) covers control chrome only.
`mfrafael/xenia-dashboard` (MIT code only) models NXE and says its NXE
artwork and sounds are not covered. The only working Blades
implementation found (`ZivvoZ/dashx360`, 628 stars) has **no licence** and
is Windows C#, so nothing is taken from it. Files:
`apps/web/console-os/xbox/xbox360/`. Grade: **C**.

| Area | Documented behaviour | Evidence | In this project |
|---|---|---|---|
| Startup and boot | The green globe assembles and the `XBOX 360` wordmark appears, then the dashboard | inferred | own boot module (`xbox360-boot.js`) |
| Screen hierarchy | Blades: the active blade is wide in the centre; the other blades are narrow vertical tabs with vertical labels either side; the open blade holds a vertical list of large rows | documented (four blades: Xbox Live, Games, Media, System) | five blades (Marketplace added); Blades is the default |
| Navigation model | Left/right turns blades; up/down walks the open blade's rows; cross opens | inferred | arrows, Enter, Esc, d-pad, A/B; Tab or Y switches dashboard |
| Focus and selection | The active tab and the selected row take the Xbox green accent; the selected row has the arrow marker | inferred | green `.is-selected` and active tab |
| Menus and submenus | Blades: Marketplace, Xbox Live, Games, Media, System | the fifth Marketplace blade is an inferred addition; the 2005 dashboard had four | all five present |
| System settings | System blade: Console Settings, Family Settings, Turn Off Console | inferred | present as rows (toast today) |
| Storage and memory | Memory (memory unit per profile) under the Xbox Live/System blade | inferred | not built |
| Game and media browsing | Games blade is the library; Media blade: Music, Photos, Video | inferred | Games blade from the catalog source |
| Sound | Boot chime; blade turn and select clicks | our own synthesis | `console-boot/sound.js` (`xbox360` notes) |
| Controller | D-pad, A/B, Y switches blade, guide button | inferred | arrows, pad A/B/Y, Tab |
| Transitions | A blade turn swings the blades on a vertical axis | inferred | CSS transition, reduced-motion aware |
| Mobile | 16:9 | documented | fluid; blades compress under 700px |
| Revisions | Blades (2005) → NXE (2008) → Metro (2011); only Blades is the target | documented | NXE and Metro exist as switchable extras, not mixed into Blades |
| Known gaps | Blades animations are CSS approximations; no guide button screen; no memory screen | verified as gaps | open |

**Do not mix:** Blades keeps its own chrome; NXE and Metro do not borrow
Blades chrome and Blades borrows nothing from them.
