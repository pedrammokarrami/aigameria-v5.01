# The AIGAMERIA homepage — sources, licences and what was used

This record covers the redesign of `site/hub/` (the AIGAMERIA homepage). The
page remains plain HTML, CSS and JavaScript: no React, no Next.js, no GSAP, no
Three.js and no new runtime dependency were added. The console wall in
`apps/web/`, the console sounds and every console environment were left alone.

## Templates examined before writing code

| Source | Licence | Files read | What was taken |
| --- | --- | --- | --- |
| [Lumen — free SaaS landing page template](https://github.com/MiddleSugar7000/lumen-saas-landing-page-template) by MiddleSugar7000 / Vantle | **MIT** — Copyright (c) 2026 MiddleSugar7000 (https://middlesugar7000.xyz). Full text in the repository's `LICENSE` file. | `LICENSE`, `README.md`, `llms.txt`, `js/main.js`, `css/style.css` | Motion and layout patterns: word-by-word masked hero entrance; scroll-fill statement text; a pinned multi-stage morph with dwell holds; a feather-masked marquee to loop one set of things; a pointer-tracked spotlight and light tilt; stacking cards; reduced-motion fallbacks. The code written for AIGAMERIA is a native implementation: CSS transitions and small `requestAnimationFrame` readers instead of GSAP/Lenis/SplitText. The final working-platform layout is AIGAMERIA's own adaptive spatial stage. |
| [VOLT Arc — free landing page template](https://github.com/MiddleSugar7000/volt-arc-landing-page-template) by MiddleSugar7000 / Vantle | **MIT** — Copyright (c) 2026 MiddleSugar7000 (https://middlesugar7000.xyz). Full text in the repository's `LICENSE` file. | `LICENSE`, `llms.txt`, `README.md`, `index.html` (the single-file page: tokens, word-line masks, pinned exploded stage, manifesto, reveal, horizontal gallery, bento, marquee, launch control, reserve, footer and reduced-motion rules) | Structure and art-direction patterns: one continuous full-viewport film per section; a masked line-wide display title; a stage held while scroll passes through its parts; a rule line that fills as it is read; a large footer wordmark; an honest form that guards real state. No VOLT Arc code, copy, images or copywriting were copied; AIGAMERIA's own rooms, wording and capabilities are used. |
| [GSAP MacBook landing](https://github.com/adrianhajdin/gsap_macbook_landing) by Adrian Hajdin / JavaScript Mastery | **No licence file** — the GitHub licence API answers 404 for `main`, and the README states no licence. Treated as a **reference only**; no code, assets or copy were copied. The libraries it uses carry their own licences: GSAP (GreenSock standard "no charge" licence), React (MIT), Three.js (MIT), Tailwind CSS (MIT), Vite (MIT), Zustand (MIT), CodeRabbit and Hostinger marks belong to their owners. | `README.md`, `package.json`, `src/App.jsx`, `src/index.css`, `src/constants/index.js`, `src/components/Hero.jsx`, `ProductViewer.jsx`, `Showcase.jsx`, `Highlights.jsx`, `Features.jsx`, `Performance.jsx` | Motion concepts only: a pinned product stage where one scene is scrubbed through features; a mask that expands with scroll; staggered feature copy appearing at its own scroll point. The AIGAMERIA implementation is native: the adaptive spatial stage and FLIP re-flow are written in `site/hub/app.js` and `site/hub/hub.css` with no GSAP, React or Three.js. |

## AIGAMERIA's own work in this change

- **`site/hub/index.html`** — the working platform itself, first on the page:
  the page's one heading, the four true readings of the page (device clock,
  account access, room count and the server's own archive line), the adaptive
  stage that holds the rooms, and the footer that opens the same rooms. The
  header, search form, film layer, boot line, Game Sub button and the account
  and search engines are the same ones the page already had.
- **`site/hub/stage.js`** — the adaptive spatial stage: nine registered rooms
  (Games, Petros AI, Console, Game Sub, Social, Arena, Coach, Search and
  Profile), each a different tetromino piece (square, horizontal and vertical
  rectangles, strips) at each width; a blend of the visitor's real recency and
  frequency that gives the most used room the lead shape and moves the pieces
  with a FLIP animation; the real account lock state; the live games list read
  from `/api/v1/games` with honest offline wording. A new app registers itself
  the same way and is packed into the same mosaic.
- **`site/hub/hub.css`** — the chrome around the rooms: the quiet depth layer,
  the floating glass header, the compact facts strip, the footer that reaches
  the same rooms, the search film and the boot line. The old poster sections
  (hero, manifesto, depths, doors) are gone; every new surface is glass, and
  every new animation has a `prefers-reduced-motion: reduce` rule.
- **`site/hub/stage.css`** — the modular spatial UI's glass pieces: tetromino
  shapes, a floating liquid-glass surface with lit rims, specular light and
  depth shadows, real keyboard/touch/gamepad-accessible controls and a board
  grid behind the pieces. Each piece's shape, type and packing adapt to the
  phone, tablet and desktop widths; nothing is one repeated card.
- **`site/hub/app.js`** — the page's live readings only: the device clock; the
  account line and the Profile piece's face and state from the same
  `aigameria.token` and `aigameria.user` keys `account.js` writes; the room
  count from the modules the engine registered; the archive line mirrored from
  the server's own `#gameCount`; the header's scroll state; lazy films; the
  search and Game Sub controls; the stage reset ("Arrange for me"). The account
  sheet, Game Sub panel, global search overlay and stage registration remain
  the existing `account.js`, `agc.js` and `stage.js`.
- **`site/hub/sw.js`** — cache name and the homepage's asset versions moved
  on, so a visitor is served this page and not an older one.

## Things that were deliberately not invented

- The readings in the strip under the heading are `#worldClock` (the device's
  own clock), `#worldAccess` (the account's own name or `Guest`), `#worldDoors`
  (the real modules the engine registered — 09) and `#worldServer` (the server's
  own `#gameCount`; with the API offline it says `Server unavailable`).
- Every room opens a real destination or a real control: Games (its own search
  and live archive list from `/api/v1/games`), `/ai/`, `/social/`, `/arena/`,
  `/ai/console.html`, the Game Sub panel (`data-open-game-sub`), `/coach/`, the
  header world search (`data-world-search`) and the account card
  (`data-ag-profile`).
- A locked room (Social and Arena for a guest) still opens the account's
  sign-in, never a dead end; after sign-in it opens its own destination.
- The most used room leads with its bigger piece because the visitor's own use
  is stored on the device (`aigameria.stage.usage.v1`); "Arrange for me" clears
  that weighting and returns the declared order.
- Missing fields, empty catalogues and failed reads keep their existing honest
  wording; none was replaced with sample games, room names or counts.

## Licence duties kept

- The Lumen and VOLT Arc MIT notices are reproduced in this record and named in
  the comments of `hub.css` and `app.js`. No new copy of their files, images,
  fonts or copy was added to the repository.
- The MacBook landing has no licence file; only its ideas were studied and no
  code was copied.
- No external libraries were added; the page has no new script or font request.
  The existing Google Fonts (`Chakra Petch` and `Michroma`) and the existing
  `/media/` films stay as they were.
