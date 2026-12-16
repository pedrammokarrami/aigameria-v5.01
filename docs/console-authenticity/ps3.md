# PlayStation 3 — reference specification

Status of evidence: **partial reference.** The most readable XMB structure
found (`mustafaHTP/ps3-xmb-menu`, demo verified) has no licence, and the
licence-compatible candidate (`iMoDzF4N4T1K/PlayStation-3-XMB-Web`, MIT)
was not opened. Nothing is copied; the specification is from documented
behaviour of the Cross Media Bar. Files:
`apps/web/console-os/playstation/ps3/`. Grade: **C**.

| Area | Documented behaviour | Evidence | In this project |
|---|---|---|---|
| Startup and boot | `PlayStation 3` wordmark, then the wave rises into the XMB | inferred | boot module then XMB |
| Screen hierarchy | Horizontal category row across the frame: Users, Settings, Photo, Music, Video, Game, Network, PlayStation Network, Friends; the active category's items fall in a column beneath it | inferred (structure confirmed by unlicensed demo only) | same order; icons + vertical column |
| Navigation model | Left/right moves the category row, which slides so the active column stays at the focus; up/down walks the column; cross opens; circle backs out | inferred | arrows, Enter, Esc, d-pad, A/B |
| Focus and selection | The active item is the XMB "cursor" — an enlarged, glowing row in the column | inferred | `.xmb-item.is-selected` |
| Menus and submenus | Game: Search + games; Settings: display, sound, system; Users: profile | inferred | submenu panel added in phase 2 for non-game items |
| System settings | Settings category with display/sound/system submenus; values not changeable on the real console from here | inferred | honest simulated panel, labelled so |
| Storage and memory | Game data utility under Game; saves listed per user | inferred | not built — open |
| Game and media browsing | Game column holds the console's own library; Photo, Music, Video hold no game data | inferred | Game column from the catalog source |
| Sound | Startup chord; XMB move/select chimes | inferred | our own synthesised chime |
| Controller | D-pad and left stick, cross/circle/triangle/square; shoulder buttons for search | inferred | arrows, mouse, touch, d-pad; Y and X for search |
| Transitions | The column slides with the category row; submenus fade in over the wave | inferred | `--xmb-shift` slide; branch-in animation on submenus (phase 2) |
| Mobile | 16:9 output | inferred | fluid; layout scales to 700px |
| Revisions | Original XMB (2006) vs later firmware: the PlayStation Store item moved, the wave colour is set by month | inferred | month hue modelled; item order not |
| Known gaps | No game-data utility, no trophies, no real store, no photo/music playback | verified as gaps | open |

**Phase 2 changes:** non-game items open an honest submenu panel (was a
toast); the Users profile name is editable and stored locally; submenu
transitions respect reduced motion.
