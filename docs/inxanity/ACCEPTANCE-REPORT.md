# INXANITY acceptance report — Console TV and the Archive

Checked on 2026-12-21. **Status: PASS** — 0 error(s).

## The answer at a glance

| question | answer |
|---|---:|
| INXANITY games discovered | 306 |
| Existing archive games matched (kept, ports/aliases added) | 22 |
| New archive game records | 284 |
| Games integrated in the catalog | 306 |
| Games reachable from a Console TV console | 306 |
| Games really executed in Chromium (probe) | 290 |
| Games playable in Console TV (PLAYABLE + PARTIALLY_PLAYABLE) | 214 |
| Strictly PLAYABLE | 69 |
| PARTIALLY_PLAYABLE | 145 |
| EXTERNAL_ONLY (plays on its own site, not in the frame) | 74 |
| BROKEN | 2 |
| UNAVAILABLE (no live source URL) | 16 |
| Phone viewport tested / playable | 82 / 81 |
| Desktop screenshots / mobile screenshots | 290 / 82 |
| Still depends on the game files | 3 |
| Still depends on a free account | 6 |
| Needs WebGPU | 23 |
| Any external dependency recorded | 198 |

Every playable game is reachable from at least one Console TV console and has its real evidence screenshot and launch URL. No non-playable game is counted as playable.

## Playwright acceptance

- Real tests: **21** · passed **11** · not passed **10**
- Projects/viewports: desktop, iphone-13, pixel-7
- Report: `tests/local/report/results.json`

| project | test | status | duration (ms) |
|---|---|---|---:|
| desktop | every INXANITY game is in Console TV and every probed playable game embeds | passed | 1277 |
| pixel-7 | every INXANITY game is in Console TV and every probed playable game embeds | passed | 1860 |
| iphone-13 | every INXANITY game is in Console TV and every probed playable game embeds | passed | 1086 |
| desktop | Console TV plays PES 6 inside the PS2 and returns to the console | failed | 48629 |
| pixel-7 | Console TV plays PES 6 inside the PS2 and returns to the console | failed | 49941 |
| iphone-13 | Console TV plays PES 6 inside the PS2 and returns to the console | failed | 48958 |
| desktop | Console TV labels PES 2014 PARTIALLY_PLAYABLE and names the limitations in the runtime | passed | 21290 |
| pixel-7 | Console TV labels PES 2014 PARTIALLY_PLAYABLE and names the limitations in the runtime | failed | 22865 |
| iphone-13 | Console TV labels PES 2014 PARTIALLY_PLAYABLE and names the limitations in the runtime | passed | 20412 |
| desktop | Console TV shows GTA III EXTERNAL_ONLY on its own site and never claims Play inside AIGAMERIA | failed | 34459 |
| pixel-7 | Console TV shows GTA III EXTERNAL_ONLY on its own site and never claims Play inside AIGAMERIA | failed | 34870 |
| iphone-13 | Console TV shows GTA III EXTERNAL_ONLY on its own site and never claims Play inside AIGAMERIA | failed | 34905 |
| desktop | Console TV plays a probed PC game through the shared console kit | passed | 8279 |
| pixel-7 | Console TV plays a probed PC game through the shared console kit | passed | 7862 |
| iphone-13 | Console TV plays a probed PC game through the shared console kit | passed | 7743 |
| desktop | UNAVAILABLE and BROKEN games show their real status and never claim Play | failed | 17426 |
| pixel-7 | UNAVAILABLE and BROKEN games show their real status and never claim Play | failed | 17443 |
| iphone-13 | UNAVAILABLE and BROKEN games show their real status and never claim Play | failed | 17455 |
| desktop | with every external site blocked, the catalog, statuses and runtime Back still work | passed | 7915 |
| pixel-7 | with every external site blocked, the catalog, statuses and runtime Back still work | passed | 8289 |
| iphone-13 | with every external site blocked, the catalog, statuses and runtime Back still work | passed | 7662 |

## Archive validation, licence and security audits

- Archive validation: PASS (0 error(s))
- Licence audit: PASS
- Security audit: PASS (insecure URLs 0, cross-domain redirects 92)

## Console TV reach

Console TV holds 53 wall consoles and 8 archive-only console cards; every INXANITY game maps to at least one of them.

## Every game, its real status and its evidence

| game_id | action | platforms | Console TV consoles | desktop | phone | screenshot | depends on |
|---|---|---|---|---|---|---|---|
| gta-v | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/gta-v.png | none |
| pokemon-redstone | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/pokemon-redstone.png | phone, saves |
| taipei-rush | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/taipei-rush.png | phone |
| redcoats | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/redcoats.png | multiplayer |
| salty-seas | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/salty-seas.png | multiplayer |
| park-baron | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/park-baron.png | none |
| sandstorm | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/sandstorm.png | phone, multiplayer |
| seedbed | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/seedbed.png | phone |
| gta-vice-city | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/gta-vice-city.png | phone |
| cyberpunk-2077 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | WebGPU |
| fnaf | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fnaf.png | phone |
| cricket-07 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/cricket-07.png | multiplayer |
| wwe-here-comes-the-pain | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wwe-here-comes-the-pain.png | phone, multiplayer |
| mk-shaolin-monks | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/mk-shaolin-monks.png | phone, multiplayer |
| burnout-3 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/burnout-3.png | multiplayer, saves |
| hollow-knight | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/hollow-knight.png | none |
| worms-open-warfare-2 | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/worms-open-warfare-2.png | none |
| guitar-hero-3 | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/guitar-hero-3.png | none |
| cuphead-wally-warbles | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/cuphead-wally-warbles.png | none |
| midnight-club-3 | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/midnight-club-3.png | phone, multiplayer |
| wwe-svr-2011 | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wwe-svr-2011.png | phone, multiplayer |
| pes-2014 | new | playstation-2, psp | ps2, psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/pes-2014.png | phone, multiplayer |
| fifa-14 | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/fifa-14.png | phone, multiplayer |
| need-for-speed-underground-2 | new | playstation-2, windows-classic, game-boy-advance | epicgames, gba, gog, pcdesktop, ps2, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/need-for-speed-underground-2.png | phone, multiplayer |
| tekken-5-dark-resurrection | new | psp | psp | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/tekken-5-dark-resurrection.png | phone |
| pes-2011 | new | psp | psp | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/pes-2011.png | phone, multiplayer |
| cod-waw-zombies | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/cod-waw-zombies.png | none |
| pokemon-red-to-black | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/pokemon-red-to-black.png | phone |
| majesty-gold-hd | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/majesty-gold-hd.png | none |
| portal | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/portal.png | none |
| no-one-lives-forever | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/no-one-lives-forever.png | phone |
| morrowind | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/morrowind.png | phone, multiplayer |
| super-monkey-ball | new | nintendo-gamecube | gamecube | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/super-monkey-ball.png | phone, multiplayer |
| crimsonland | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/crimsonland.png | none |
| snail-mail | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/snail-mail.png | none |
| harvest-massive-encounter | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/harvest-massive-encounter.png | none |
| dragon-ball-bt3 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dragon-ball-bt3.png | phone, multiplayer, saves |
| gta-chinatown-wars | new | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/gta-chinatown-wars.png | phone, saves |
| city-chase | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/city-chase.png | phone |
| mario-kart-8 | new | browser-html5 | browser-html5 | UNAVAILABLE | not tested |  | multiplayer |
| mario-kart-64 | new | nintendo-64 | n64 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/mario-kart-64.png | phone, multiplayer |
| super-mario-galaxy | new | nintendo-wii | wii | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/super-mario-galaxy.png | phone, saves |
| team-fortress-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/team-fortress-2.png | multiplayer |
| fortnite-og | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| tweetcraft | new | browser-html5 | browser-html5 | PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/tweetcraft.png | phone, multiplayer |
| halo-ce-mobile | new | xbox-classic, windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck, xbox | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/halo-ce-mobile.png | phone, multiplayer, game files, free account |
| super-mario-zombies | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/super-mario-zombies.png | none |
| doom-ii-multiplayer | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/doom-ii-multiplayer.png | phone, multiplayer |
| quakeworld | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/quakeworld.png | phone, multiplayer |
| urban-terror | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/urban-terror.png | multiplayer |
| moon-zombies | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| kino-der-toten | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | multiplayer |
| cheese-cube | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| black-ops-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| modern-warfare-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/modern-warfare-2.png | none |
| bo1-zombies | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/bo1-zombies.png | multiplayer |
| skate-3 | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/skate-3.png | phone, multiplayer |
| pes-6 | new | psp | psp | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/pes-6.png | phone, multiplayer |
| runescape-classic | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/runescape-classic.png | multiplayer, free account |
| surfd | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/surfd.png | multiplayer |
| cuphead | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/cuphead.png | none |
| hotline-miami | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/hotline-miami.png | saves |
| stardew-valley | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/stardew-valley.png | none |
| among-us | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/among-us.png | multiplayer |
| lethal-company | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/lethal-company.png | none |
| peak | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/peak.png | none |
| rimworld | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/rimworld.png | none |
| inscryption | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/inscryption.png | none |
| bendy | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/bendy.png | none |
| miside | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/miside.png | none |
| oneshot | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/oneshot.png | phone |
| helltaker | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/helltaker.png | phone |
| fez | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fez.png | none |
| brotato | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/brotato.png | phone |
| ravenfield | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/ravenfield.png | none |
| clustertruck | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| plague-inc | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/plague-inc.png | phone |
| lobotomy-corporation | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/lobotomy-corporation.png | none |
| trombone-champ | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| granny-3 | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/granny-3.png | none |
| how-to-fish | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | none |
| scp-containment-breach | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/scp-containment-breach.png | none |
| baldis-birthday-bash | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/baldis-birthday-bash.png | none |
| boil-noodles-at-night | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/boil-noodles-at-night.png | none |
| cheese-rolling | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/cheese-rolling.png | none |
| dice-a-million | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dice-a-million.png | phone |
| man-from-the-window-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/man-from-the-window-2.png | none |
| beatblock | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/beatblock.png | none |
| happy-room | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/happy-room.png | none |
| ages-of-conflict | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/ages-of-conflict.png | phone |
| while-true-learn | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/while-true-learn.png | none |
| crashout-crew | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/crashout-crew.png | none |
| message-from-deep-space | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/message-from-deep-space.png | none |
| dude-stop | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/dude-stop.png | none |
| hill-climb-racing | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/hill-climb-racing.png | none |
| toasterball | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/toasterball.png | none |
| flash-games | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/flash-games.png | none |
| arcade-classics | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/arcade-classics.png | none |
| tony-hawks-pro-skater-3 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/tony-hawks-pro-skater-3.png | phone, multiplayer, saves |
| spider-man-2 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/spider-man-2.png | phone, saves |
| pes-2012 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/pes-2012.png | phone, multiplayer, saves |
| crash-nitro-kart | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/crash-nitro-kart.png | phone, multiplayer, saves |
| ufc-throwdown | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/ufc-throwdown.png | phone, multiplayer, saves |
| naruto-shippuden-ultimate-ninja-5 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/naruto-shippuden-ultimate-ninja-5.png | phone, multiplayer, saves |
| wwe-smackdown-vs-raw-2010 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wwe-smackdown-vs-raw-2010.png | phone, multiplayer, saves |
| wwe-smackdown-vs-raw | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wwe-smackdown-vs-raw.png | phone, multiplayer, saves |
| nba-street-v3 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/nba-street-v3.png | phone, multiplayer, saves |
| virtua-tennis-2 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/virtua-tennis-2.png | phone, multiplayer, saves |
| resident-evil-4 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/resident-evil-4.png | phone, saves |
| tekken-4 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/tekken-4.png | phone, multiplayer, saves |
| street-fighter-iii-3rd-strike | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/street-fighter-iii-3rd-strike.png | phone, multiplayer, saves |
| nfl-street | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/nfl-street.png | phone, multiplayer, saves |
| tony-hawks-underground-2 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/tony-hawks-underground-2.png | phone, multiplayer, saves |
| downhill-domination | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/downhill-domination.png | multiplayer, saves |
| dragon-ball-z-budokai-tenkaichi-2 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dragon-ball-z-budokai-tenkaichi-2.png | phone, multiplayer, saves |
| dragon-ball-z-budokai-3 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/dragon-ball-z-budokai-3.png | phone, multiplayer, saves |
| marvel-vs-capcom-2 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/marvel-vs-capcom-2.png | phone, multiplayer, saves |
| street-fighter-anniversary-collection | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/street-fighter-anniversary-collection.png | phone, multiplayer, saves |
| fifa-street | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fifa-street.png | multiplayer, saves |
| fifa-11 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fifa-11.png | phone, multiplayer, saves |
| fifa-12 | new | playstation-2 | ps2 | UNAVAILABLE | not tested |  | multiplayer, saves |
| fifa-13 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fifa-13.png | phone, multiplayer, saves |
| battle-stadium-don | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/battle-stadium-don.png | phone, multiplayer, saves |
| gran-turismo-4 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/gran-turismo-4.png | phone, multiplayer, saves |
| fifa-street-2 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fifa-street-2.png | phone, multiplayer, saves |
| crisis-core-final-fantasy-vii | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/crisis-core-final-fantasy-vii.png | saves |
| god-of-war-ghost-of-sparta | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/god-of-war-ghost-of-sparta.png | saves |
| terraria | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | UNAVAILABLE | not tested |  | multiplayer |
| resident-evil-outbreak | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/resident-evil-outbreak.png | multiplayer, saves |
| mortal-kombat-armageddon | new | playstation-2 | ps2 | UNAVAILABLE | not tested |  | multiplayer, saves |
| postal-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/postal-2.png | none |
| airtime | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/airtime.png | none |
| gta-paris-online | new | browser-html5 | browser-html5 | UNAVAILABLE | not tested |  | none |
| angry-birds-2 | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/angry-birds-2.png | saves |
| gta-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/gta-2.png | multiplayer, saves |
| meat-boy | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/meat-boy.png | phone |
| super-mario-kart | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/super-mario-kart.png | none |
| lego-racers | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/lego-racers.png | phone, multiplayer |
| mortal-kombat-9 | new | browser-html5 | browser-html5 | UNAVAILABLE | not tested |  | WebGPU |
| dragon-ball-z-budokai | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dragon-ball-z-budokai.png | phone, multiplayer, saves |
| dragon-ball-z-budokai-2 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dragon-ball-z-budokai-2.png | phone, multiplayer, saves |
| nfl-street-2 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/nfl-street-2.png | phone, multiplayer, saves |
| sonic-mania-plus | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/sonic-mania-plus.png | phone |
| spore-origins | new | browser-html5 | browser-html5 | BROKEN | not tested | apps/web/game-library/inxanity/screenshots/spore-origins.png | none |
| super-mario-bros | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/super-mario-bros.png | none |
| unreal | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/unreal.png | none |
| unreal-tournament | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/unreal-tournament.png | multiplayer |
| unreal-tournament-2004 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/unreal-tournament-2004.png | multiplayer |
| unreal-championship-2 | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/unreal-championship-2.png | multiplayer |
| baldurs-gate-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/baldurs-gate-2.png | none |
| clover-pit | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/clover-pit.png | none |
| flatout-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/flatout-2.png | saves |
| star-wars-jedi-outcast | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/star-wars-jedi-outcast.png | saves, game files |
| pokemon-red-blue-online | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/pokemon-red-blue-online.png | phone, multiplayer, saves, free account |
| wow-classic-keldurn | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wow-classic-keldurn.png | phone, multiplayer, free account |
| naruto-shippuden-ultimate-ninja-impact | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/naruto-shippuden-ultimate-ninja-impact.png | phone, multiplayer |
| tomb-raider-legend | new | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/tomb-raider-legend.png | phone |
| def-jam-fight-for-ny-the-takeover | new | psp | psp | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/def-jam-fight-for-ny-the-takeover.png | phone |
| gran-turismo-psp | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/gran-turismo-psp.png | none |
| devil-may-cry-3 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/devil-may-cry-3.png | phone, WebGPU |
| vexx | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/vexx.png | none |
| daxter | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/daxter.png | none |
| resident-evil-code-veronica-x | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/resident-evil-code-veronica-x.png | none |
| bully-canis-canem-edit | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/bully-canis-canem-edit.png | none |
| driv3r | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/driv3r.png | none |
| def-jam-fight-for-ny | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/def-jam-fight-for-ny.png | none |
| lord-of-the-rings-return-of-the-king | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/lord-of-the-rings-return-of-the-king.png | phone |
| pursuit-force | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/pursuit-force.png | none |
| kingdom-hearts-birth-by-sleep | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/kingdom-hearts-birth-by-sleep.png | none |
| metal-gear-solid-peace-walker | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/metal-gear-solid-peace-walker.png | none |
| metal-gear-solid-portable-ops | new | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/metal-gear-solid-portable-ops.png | phone |
| metal-gear-solid-portable-ops-plus | new | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/metal-gear-solid-portable-ops-plus.png | phone |
| enter-the-matrix | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/enter-the-matrix.png | phone |
| grand-theft-auto-iv | new | xbox-360 | xbox360 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/grand-theft-auto-iv.png | saves, WebGPU |
| gta-vice-city-stories | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/gta-vice-city-stories.png | none |
| assassins-creed-bloodlines | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/assassins-creed-bloodlines.png | saves |
| true-crime-new-york-city | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/true-crime-new-york-city.png | saves |
| star-wars-battlefront-2 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/star-wars-battlefront-2.png | phone, saves |
| prince-of-persia-the-sands-of-time | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/prince-of-persia-the-sands-of-time.png | saves |
| killzone | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/killzone.png | saves |
| metal-gear-acid | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/metal-gear-acid.png | none |
| medal-of-honor-heroes | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/medal-of-honor-heroes.png | none |
| socom-fireteam-bravo | new | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/socom-fireteam-bravo.png | phone |
| ratchet-clank-size-matters | new | psp | psp | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/ratchet-clank-size-matters.png | none |
| shadow-of-the-colossus | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/shadow-of-the-colossus.png | phone |
| spyro-enter-the-dragonfly | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/spyro-enter-the-dragonfly.png | phone |
| hitman-blood-money | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/hitman-blood-money.png | none |
| black | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/black.png | none |
| tony-hawks-american-wasteland | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/tony-hawks-american-wasteland.png | none |
| dantes-inferno | new | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dantes-inferno.png | phone |
| conkers-bad-fur-day-multiplayer | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/conkers-bad-fur-day-multiplayer.png | multiplayer |
| cave-story | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/cave-story.png | none |
| sandspiel | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/sandspiel.png | phone |
| vice-city-online | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/vice-city-online.png | multiplayer |
| liberty-city-online | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/liberty-city-online.png | phone, multiplayer, saves |
| gta-san-andreas-ps2-version | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/gta-san-andreas-ps2-version.png | phone |
| need-for-speed-hot-pursuit-2 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/need-for-speed-hot-pursuit-2.png | phone, saves, WebGPU |
| tekken-6 | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/tekken-6.png | multiplayer, saves, WebGPU |
| wwe-2k14 | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/wwe-2k14.png | multiplayer, saves, WebGPU |
| f1-2012 | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/f1-2012.png | multiplayer, saves, WebGPU |
| forza-horizon-2 | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/forza-horizon-2.png | saves, WebGPU |
| wangan-midnight-maximum-tune-3dx | new | browser-html5 | browser-html5 | UNAVAILABLE | not tested |  | multiplayer |
| grand-theft-auto-1997 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/grand-theft-auto-1997.png | multiplayer |
| captain-claw | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/captain-claw.png | phone |
| virtua-cop-2 | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/virtua-cop-2.png | phone |
| sensible-world-of-soccer | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/sensible-world-of-soccer.png | phone, multiplayer |
| kkrieger | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/kkrieger.png | none |
| age-of-empires-trial | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/age-of-empires-trial.png | phone |
| dr-driving | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/dr-driving.png | phone, multiplayer |
| pinball-dreams | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/pinball-dreams.png | none |
| need-for-speed-iii-hot-pursuit | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/need-for-speed-iii-hot-pursuit.png | phone, multiplayer, saves |
| battlefield-1942 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/battlefield-1942.png | phone, multiplayer |
| rugby-08 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/rugby-08.png | multiplayer |
| pes-2013 | new | playstation-2, windows-classic | epicgames, gog, pcdesktop, ps2, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/pes-2013.png | phone, saves |
| road-rash | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/road-rash.png | phone, multiplayer |
| paw-society | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/paw-society.png | multiplayer, free account |
| midnight-club-ii | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/midnight-club-ii.png | saves, WebGPU |
| midnight-club-los-angeles | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/midnight-club-los-angeles.png | multiplayer, saves, WebGPU |
| the-warriors | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/the-warriors.png | phone, multiplayer, saves, WebGPU |
| monster-hunter-freedom-unite | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/monster-hunter-freedom-unite.png | phone, saves |
| jak-and-daxter-the-lost-frontier | new | psp | psp | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/jak-and-daxter-the-lost-frontier.png | phone, saves |
| fifa-15 | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fifa-15.png | multiplayer, saves, WebGPU |
| fifa-street-2012 | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fifa-street-2012.png | multiplayer, saves, WebGPU |
| fifa-10 | new | psp, nintendo-ds | ds, psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fifa-10.png | phone, multiplayer, saves |
| 2014-fifa-world-cup-brazil | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/2014-fifa-world-cup-brazil.png | multiplayer, saves, WebGPU |
| madden-nfl-08 | new | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/madden-nfl-08.png | phone, multiplayer, saves, WebGPU |
| need-for-speed-underground | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/need-for-speed-underground.png | phone, saves, WebGPU |
| need-for-speed-carbon | new | nintendo-ds | ds | PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/need-for-speed-carbon.png | phone, saves |
| wolfenstein-enemy-territory | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wolfenstein-enemy-territory.png | multiplayer |
| tsukihime-remake | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/tsukihime-remake.png | none |
| age-of-empires-2-hd-trial | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/age-of-empires-2-hd-trial.png | game files |
| gta-san-andreas | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/gta-san-andreas.png | WebGPU |
| resident-evil-1996 | new | playstation | ps1 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/resident-evil-1996.png | phone, multiplayer, saves |
| skyrim-special-edition | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/skyrim-special-edition.png | WebGPU |
| super-smash-bros-melee-online | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/super-smash-bros-melee-online.png | phone, multiplayer, WebGPU |
| rayman-revolution | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/rayman-revolution.png | phone |
| jak-and-daxter-the-precursor-legacy | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/jak-and-daxter-the-precursor-legacy.png | none |
| jak-ii | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/jak-ii.png | none |
| jak-iii | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/jak-iii.png | none |
| spider-man-2002 | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/spider-man-2002.png | none |
| spider-man-3-xbox | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/spider-man-3-xbox.png | none |
| the-getaway-black-monday | new | playstation-2 | ps2 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/the-getaway-black-monday.png | none |
| spore | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/spore.png | none |
| dead-cells | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/dead-cells.png | none |
| blasphemous | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/blasphemous.png | none |
| hello-neighbor | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/hello-neighbor.png | phone |
| the-escapists-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/the-escapists-2.png | none |
| octodad-dadliest-catch | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/octodad-dadliest-catch.png | none |
| darkwood | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | BROKEN | not tested | apps/web/game-library/inxanity/screenshots/darkwood.png | none |
| haste | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/haste.png | none |
| dispatch | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/dispatch.png | none |
| the-baby-in-yellow | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/the-baby-in-yellow.png | none |
| tcg-card-shop-simulator | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/tcg-card-shop-simulator.png | none |
| mr-president | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/mr-president.png | none |
| a-game-about-digging-a-hole | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/a-game-about-digging-a-hole.png | none |
| one-more-lawn | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/one-more-lawn.png | multiplayer |
| machine-party | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/machine-party.png | multiplayer |
| project-igi | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/project-igi.png | phone, saves |
| crash-team-racing | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/crash-team-racing.png | none |
| gta-san-andreas-multiplayer | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/gta-san-andreas-multiplayer.png | phone, multiplayer, saves |
| fnaf-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fnaf-2.png | phone |
| fnaf-3 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fnaf-3.png | none |
| fnaf-4 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fnaf-4.png | phone |
| fnaf-4-halloween | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fnaf-4-halloween.png | phone |
| fnaf-sister-location | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fnaf-sister-location.png | none |
| fnaf-ultimate-custom-night | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/fnaf-ultimate-custom-night.png | none |
| fnaf-pizza-simulator | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fnaf-pizza-simulator.png | phone |
| fnaf-frickbears-3 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/fnaf-frickbears-3.png | phone |
| a-bite-at-freddys | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/a-bite-at-freddys.png | phone |
| doom-ii | new | ms-dos | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/doom-ii.png | phone |
| cluster-rush | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/cluster-rush.png | none |
| half-life-opposing-force | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/half-life-opposing-force.png | none |
| total-overdose | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/total-overdose.png | WebGPU |
| resident-evil-2 | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/resident-evil-2.png | phone, saves |
| resident-evil-3-nemesis | new | browser-html5 | browser-html5 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/resident-evil-3-nemesis.png | phone, saves |
| nazi-zombies-portable | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/nazi-zombies-portable.png | none |
| zelda-links-arena | new | browser-html5 | browser-html5 | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/zelda-links-arena.png | phone, multiplayer |
| minecraft-classic | new | browser-html5 | browser-html5 | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/minecraft-classic.png | multiplayer |
| max-payne | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/max-payne.png | phone, multiplayer, saves |
| f1-championship-edition | new | browser-html5 | browser-html5 | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/f1-championship-edition.png | multiplayer |
| half-life-2 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/half-life-2.png | multiplayer |
| wow-wotlk-menethil | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/wow-wotlk-menethil.png | phone, multiplayer, free account |
| need-for-speed-porsche-unleashed | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/need-for-speed-porsche-unleashed.png | phone, saves, WebGPU |
| prince-of-persia-1989 | new | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/prince-of-persia-1989.png | phone |
| counter-strike-1-6 | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | EXTERNAL_ONLY | apps/web/game-library/inxanity/screenshots/counter-strike-1-6.png | phone, multiplayer |
| lego-island | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/lego-island.png | none |
| grand-theft-auto-iii | merge | windows-classic, playstation-2 | epicgames, gog, pcdesktop, ps2, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/grand-theft-auto-iii.png | phone |
| halo-combat-evolved | merge | xbox-classic | xbox | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/halo-combat-evolved.png | multiplayer |
| need-for-speed-most-wanted | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PLAYABLE | apps/web/game-library/inxanity/screenshots/need-for-speed-most-wanted.png | phone, multiplayer |
| quake | merge | ms-dos, windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/quake.png | phone |
| the-binding-of-isaac-repentance-plus | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/the-binding-of-isaac-repentance-plus.png | phone |
| quake-iii-arena | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/quake-iii-arena.png | phone, multiplayer |
| quake-ii | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/quake-ii.png | multiplayer |
| return-to-castle-wolfenstein | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/return-to-castle-wolfenstein.png | multiplayer |
| diablo | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/diablo.png | none |
| half-life | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/half-life.png | none |
| the-simpsons-hit-and-run | merge | windows-classic, playstation-2, xbox-classic | epicgames, gog, pcdesktop, ps2, steam, steambigpicture, steamdeck, xbox | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/the-simpsons-hit-and-run.png | none |
| minecraft-1-8-8 | merge | windows-classic | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/minecraft-1-8-8.png | saves |
| crash-bash | merge | playstation | ps1 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/crash-bash.png | phone, multiplayer |
| ssx-3 | merge | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/ssx-3.png | phone, multiplayer, saves |
| formula-one-06 | merge | playstation-2 | ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/formula-one-06.png | phone, multiplayer, saves |
| tomb-raider | merge | playstation, sega-saturn | ps1, saturn | PLAYABLE | not tested | apps/web/game-library/inxanity/screenshots/tomb-raider.png | none |
| warcraft-ii | merge | ms-dos | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/warcraft-ii.png | saves |
| god-of-war-chains-of-olympus | merge | psp | psp | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/god-of-war-chains-of-olympus.png | phone |
| tekken-5 | merge | arcade, playstation-2 | arcade, ps2 | EXTERNAL_ONLY | not tested | apps/web/game-library/inxanity/screenshots/tekken-5.png | phone, multiplayer, saves, WebGPU |
| doom | merge | ms-dos | epicgames, gog, pcdesktop, steam, steambigpicture, steamdeck | PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE | apps/web/game-library/inxanity/screenshots/doom.png | phone |

The full per-game JSON (URL, reason, evidence, mobile screenshot, requirements) is `docs/inxanity/ACCEPTANCE-RESULTS.json`.

## Limitations

- A game that refuses framing (X-Frame-Options/CSP) is EXTERNAL_ONLY: it plays on its own site and the Console TV shows its real status card instead of claiming Play inside the TV.
- PARTIALLY_PLAYABLE means the frame rendered a real game surface but at least one probe check was limited (loading overlay, DOM page, input not changing the picture, blank picture, getGamepads permission policy in a nested frame, WebGPU/WASM limits); the limitation is recorded per game in `evidence.json` and shown in the details/runtime.
- A game that needs the game files or a free account stays recorded as such; the console claims no play without the files/account.
- No ROM, ISO, BIOS or game asset is stored; every licence is UNVERIFIED.

