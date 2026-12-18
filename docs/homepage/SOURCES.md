# The AIGAMERIA homepage — sources, licences and what was used

This record covers the redesign of `site/hub/` (the AIGAMERIA homepage). The
page remains plain HTML, CSS and JavaScript: no React, no Next.js, no GSAP, no
Three.js and no new runtime dependency were added. The console wall in
`apps/web/`, the console sounds and every console environment were left alone.

## Templates examined before writing code

| Source | Licence | Files read | What was taken |
| --- | --- | --- | --- |
| [Lumen — free SaaS landing page template](https://github.com/MiddleSugar7000/lumen-saas-landing-page-template) by MiddleSugar7000 / Vantle | **MIT** — Copyright (c) 2026 MiddleSugar7000 (https://middlesugar7000.xyz). Full text in the repository's `LICENSE` file. | `LICENSE`, `README.md`, `llms.txt`, `js/main.js`, `css/style.css` | Motion and layout patterns: word-by-word masked hero entrance; scroll-fill statement text; the pinned three-stage morph with dwell holds at 14–42–58–86% of its scroll; a feather-masked marquee to loop one set of things; a pointer-tracked spotlight and light tilt; stacking cards; reduced-motion fallbacks. The code written for AIGAMERIA is a native implementation: CSS transitions and small `requestAnimationFrame` scroll readers instead of GSAP/Lenis/SplitText. The hold map's share points are the same idea, written here in `depthMap()`. |
| [VOLT Arc — free landing page template](https://github.com/MiddleSugar7000/volt-arc-landing-page-template) by MiddleSugar7000 / Vantle | **MIT** — Copyright (c) 2026 MiddleSugar7000 (https://middlesugar7000.xyz). Full text in the repository's `LICENSE` file. | `LICENSE`, `llms.txt`, `README.md`, `index.html` (the single-file page: tokens, word-line masks, pinned exploded stage, manifesto, reveal, horizontal gallery, bento, marquee, launch control, reserve, footer and reduced-motion rules) | Structure and art-direction patterns: one continuous full-viewport film per section; a masked line-wide display title; a pin that holds a stage while scroll passes through its parts; a rule line (manifesto) that fills as it is read; a large footer wordmark; an honest form that guards real state. No VOLT Arc code, copy, images or copywriting were copied; AIGAMERIA's own rooms, wording and capabilities are used. |
| [GSAP MacBook landing](https://github.com/adrianhajdin/gsap_macbook_landing) by Adrian Hajdin / JavaScript Mastery | **No licence file** — the GitHub licence API answers 404 for `main`, and the README states no licence. Treated as a **reference only**; no code, assets or copy were copied. The libraries it uses carry their own licences: GSAP (GreenSock standard "no charge" licence), React (MIT), Three.js (MIT), Tailwind CSS (MIT), Vite (MIT), Zustand (MIT), CodeRabbit and Hostinger marks belong to their owners. | `README.md`, `package.json`, `src/App.jsx`, `src/index.css`, `src/constants/index.js`, `src/components/Hero.jsx`, `ProductViewer.jsx`, `Showcase.jsx`, `Highlights.jsx`, `Features.jsx`, `Performance.jsx` | Motion concepts only: a pinned product stage where one scene is scrubbed through features; a mask that expands with scroll; staggered feature copy appearing at its own scroll point. The AIGAMERIA implementation is native: the pinned three-depth stage, the scroll-fill rule, the doors' pointer light and the module line are written in `site/hub/app.js` and `site/hub/hub.css` with no GSAP, React or Three.js. |

## AIGAMERIA's own work in this change

- **`site/hub/index.html`** — the homepage's new content: word-level hero title,
  the four true readings under the hero (`#worldClock`, `#worldAccess`,
  `#worldDoors`, `#worldServer`), the module line (`#worldline`), the rule
  (`#manifesto`), the three depths (`#depths`), the seven doors (`#doors`) and
  the reworked footer. The existing header, search form, stage, boot, footer
  destinations and Game Sub button are preserved, as are all element IDs the
  account, search and stage engines use.
- **`site/hub/hub.css`** — the new homepage styles: native word masks, the facts
  strip, the masked line, the scroll-fill rule, the sticky three-depth stage,
  the tetromino-sized door field and the footer. Every new animation has a
  `prefers-reduced-motion: reduce` rule; every new region is clipped to the page
  width so no section can scroll the page sideways.
- **`site/hub/app.js`** — the homepage's native readings and scroll: device
  clock, account and door states from the same `aigameria.token` and
  `aigameria.user` keys `account.js` writes; the archive line mirrored from the
  real `#gameCount` the server gives the games module; the module line built
  from the real `.mod-title` elements `stage.js` registers; the scroll-fill rule;
  the pinned depth hold map; the search and door interactions. The account
  sheet, Game Sub panel, global search overlay and model stage registration are
  still the existing `account.js`, `agc.js` and `stage.js`.
- **`site/hub/sw.js`** — cache name and the homepage's two asset versions
  moved on, so a visitor is served this homepage and not an older one.

## Things that were deliberately not invented

- The four facts under the hero are read from the page: the device clock, the
  account keys, the number of real doors and the server's own `#gameCount`
  line. With the API offline they read `Guest`, `07` and `Server unavailable`
  rather than a made-up number.
- Every door opens a real destination or a real control: `/social/`, `/coach/`,
  `/arena/`, `/ai/console.html`, the existing Game Sub panel
  (`data-open-game-sub`), the existing account card (`data-ag-profile`) and the
  existing header search (`data-world-search`).
- The module line repeats the module titles the engine actually registered; it is
  `aria-hidden` decoration with no links of its own.
- Missing fields, empty catalogues and failed reads keep their existing honest
  wording; none was replaced with sample content.

## Licence duties kept

- The Lumen and VOLT Arc MIT notices are reproduced in this record and named in
  the comments of `hub.css` and `app.js`. No new copy of their files, images,
  fonts or copy was added to the repository.
- The MacBook landing has no licence file; only its ideas were studied and no
  code was copied.
- No external libraries were added; the page has no new script or font request.
  The existing Google Fonts (`Chakra Petch` and `Michroma`) and the existing
  `/media/` films stay as they were.
