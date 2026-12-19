# AIGAMERIA — UX & UI Audit

All observations are from the live site in a real browser (phone 394×669 / 430×932,
desktop 1280×800). Findings that only appeared with the page in the background were
re-checked with the screen on and are marked as such. Issues confirmed as defects carry
the id they have in `AIGAMERIA-FULL-QA-REPORT.md`.

## What holds up

- **The hub** is genuinely designed, not templated: the glass header, the lit orb and
  wordmark, one large "Your world." title, and a hairline fact strip reading real
  values (local time, access, rooms, archive). No invented numbers: the archive count
  came from the server and read "200 games" in every room.
- **The console wall** does what it promises: nine manufacturers as their own marks, no
  text cards, no emoji, no stock art. Selection with the arrow keys is unmistakable
  (the focused mark grows, glows in its own accent and the others dim).
- **Per-console identity is real.** Xbox 360 opens a true Blades dashboard with its own
  type, its own tone and its own wait states; Atari 5200 opens a cream 1980s system
  card with an orange focus ring that belongs to that era; the game detail card for
  "Grand Prix 52" is a dark glass card with the art on the left, the title and
  year at the top right, metadata rows below and Play / Gallery / Stats / Favourite /
  Back along the bottom — it looks like a designed product screen, not a debug view.
- **The mock player** is a complete screen, not a stub: score, timer, tagged D-pad,
  A/B, a bottom bar with the game's own thumbnail, state, controller, camera,
  fullscreen and exit.
- **The arena** is honest where it has no data: "Arena feed is empty — live matches
  appear here as soon as the API responds" and "No majors scheduled yet", rather than
  invented fixtures.
- **The social app** is the calmest thing here: text-first cards, 15 lounges, one
  clear empty sentence per lounge ("No message in this lounge yet: say the first one.").

## Defects, in order of what a visitor feels

### 1. The splash, again (QA-02) — 2.2 s of nothing, every visit
The first impression of the whole product is a black screen with a wordmark, held for
a fixed 2.2 s whether or not the page is ready. On a fast connection it is 2.2 s of
wait for content that had already rendered behind it 300 ms in. On a failed script it
is permanent. This is the highest-leverage UX fix on the list.

### 2. The global search loses half its own results (QA-01)
Searching "station" shows a card for Petros AI, then a heading promising "Console —
platforms and generations · 5 items" over empty space, then "Game Sub · 1 item" over
empty space. Nothing is clickable there: the user concludes the site has no consoles
and no subtitle feature, which is the opposite of the truth.

### 3. The bell lies (QA-07)
The bell in the header is the only notification affordance in the product and it opens
a list of lounges. Nothing in the product tells the user where their alerts live, and
the Alerts screen — reached only by guesswork — is a follower list with no event, no
count, no read state and no link to whatever happened.

### 4. The store repeats itself (QA-03, QA-04)
Inside Xbox 360's "Xbox Store", the third and fourth tiles are the same game
("Age of Empires IV" in the spotlight and again in the grid; "7 Days to Die" is both
the banner and the first grid tile). Scrolling on, "Hearts of Iron IV" appears twice
in a row, "Kingdom Come: Deliverance II" three times, "Total War: WARHAMMER III"
twice. The user reads this as a loading bug, not a data one.

### 5. Small things a careful reviewer would still fix
- **QA-05** "XB… SERIES X|S" is the only place the console's name is cut with an
  ellipsis; every other mark in the row is whole.
- **QA-09** the player's pause is a round button with the letter **B** in it, and its
  action button is **A**: on a phone, "B" is not a pause icon.
- **QA-08** "Type to filter" over a Modules list with nothing to type into.
- **QA-10** the coach select cuts across its own genre chip row on a phone, and the
  room's title is the AI page's.
- **QA-06** 246 games on the wall against 200 in the hub; a ★ favourite can be starred
  on the wall and absent from the store the same click opens.
- **QA-12** the hub and the wall show local time; the social app stamps messages in
  UTC — the same minute reads 12:16 in one room and 08:46 AM in the next.

## Page-by-page notes

| Page | Viewport | Note |
|---|---|---|
| `/` | phone | Rooms stack 2-across: readable, whole, no sideways scroll. Genre chips overflow to the right edge with no visible affordance that the row scrolls. |
| `/` | desktop | Rooms re-pack 4-across; headline and fact strip keep their proportions. The boot splash dominates the first 2.2 s (QA-02). |
| `/` + search sheet | phone | The sheet has no backdrop of its own: the page's cards show through between the sheet's sections, and the section headings are clipped at the sheet's top edge (QA-01). |
| `/ai/` | phone | The 3D core is WebGL and cannot be captured in the background. The composer is one clean pill; the footer chip reads "PLAYSTATION" (the console chip) with the attach and speak buttons. The title is "Aigameria". |
| `/ai/console.html` | desktop | The wall's centre stage is empty until a mark is focused — the first view is nine marks with one highlighted, and no sentence telling the visitor what to do with them. |
| `/ai/console.html` → Xbox | desktop | The product row's selected card enlarges and dims its neighbours exactly as designed; one mark is truncated (QA-05). |
| `/ai/console.html` → Xbox 360 | desktop | The Blades dashboard is convincing: tabs, LIVE tile, G gamerscore, its own eight games. The "Xbox Store" it opens is the shared 200-game store, so the room's own identity is dropped at the store door (QA-04). |
| Atari 5200 home | desktop | Four cover tiles, one orange focus ring — the era's tone is right. The covers are flat gradients with no title on them; a 5200 player would read the cards as empty tiles at first glance. |
| Atari 5200 detail | desktop | The best screen in the product: cover, genre rail, title, maker line, description, three metadata rows, five actions. |
| Mock player | desktop | Complete, but the touch pad shows on a desktop viewport (QA-09). |
| `/social/` | desktop | A centred 739 px column with a floating tab bar: the phone layout, unchanged, on a 1280-wide screen — it reads as a phone app shown on a monitor, not a desktop page. |
| `/social/` Alerts | phone | The empty sentence is good; the tab bar highlights Home while Alerts is showing (QA-07). |
| `/arena/` | phone | Strong, consistent hierarchy. The top of the scroll sits under two fixed bottom bars; content is reachable at max scroll (last card clears them by 16 px) — no defect, but nothing signals that the page scrolls. |
| `/coach/` | desktop | The lesson panel answers in Persian, right-aligned, as designed, after a 7 s wait with only a sentence to look at. |
| `/coach/` | phone | QA-10 overlap. |
| `/account/` | phone | Serves the hub, not an account page (QA-12). |

## Consistency

- Two different words for the same thing: the brand is everywhere **AIGAMERIA** except
  the Petros AI composer placeholder ("Message Aigameria…").
- Two clocks (QA-12).
- Two catalogs (QA-06).
- "Notifications" in the hub, "Alerts" in the social app.
