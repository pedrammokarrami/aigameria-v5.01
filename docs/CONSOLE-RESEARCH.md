# Console UI research record

Before this milestone's interfaces were written, GitHub was searched for
existing browser-based recreations of console dashboards, as the brief asked.
Every project below was opened and read on GitHub on the day of this phase;
what the search found and what was done with each one is recorded here.

| Repository | Stack | Licence found | Used? |
|---|---|---|---|
| `Manav-Sonawane/Playstation-Revamp` | React 19, Vite, Tailwind, GSAP, React Three Fiber, a Node WebSocket server and a 3D controller model | MIT | No. It needs a framework, a build step and a server, while this page is static vanilla HTML/CSS/JS with no build step; its bundled assets are not original to the project. |
| `majedkarimi/ps5` | Plain HTML/CSS/JS | None (no LICENSE file) | No. No licence means no reuse is allowed. |
| `ZivvoZ/dashx360` | C# / WPF desktop application for Windows, ships original Xbox 360 sounds and graphics | No open-source licence | No. Wrong platform, no licence, contains third-party assets. |
| `menonparik/xmb-on-web` | Vanilla JS + SCSS | None (no LICENSE file) | No. No licence means no reuse is allowed. |
| `andrewplus/Wii.JS` | HTML/CSS/JS | GPL-3.0 | No. Copyleft would bind this repository, and its README says it targets desktop only and does not work on phones. |

Other projects the search surfaced, only skimmed because they are native or
out of scope for this milestone: `leolobato/ps5-homebrew-ui` (OpenGL C++ for
jailbroken PS5 hardware), `singharyan006/ps5-console` (CSS-only console
model), `gilbert-p/xbox_dashboard`, `tarmo1/360css` (Xbox 360 CSS library),
`TheGammaSqueeze/xmb-web`, `iMoDzF4N4T1K/PlayStation-3-XMB-Web`,
`mustafaHTP/ps3-xmb-menu`.

## Result

No third-party code, audio, fonts or images were copied into this
repository. Every module under `console-catalog/`, `console-themes/`,
`console-boot/`, `console-os/`, `game-library/`, `game-player/` and
`assets/` is an original implementation written for this project: original
CSS/Canvas animation, synthesised Web Audio startup sound, procedurally
generated SVG cover art, and line-drawn console glyphs. Console names are
trademarks of their owners and are used here only to label catalog entries.

Whenever a later milestone wants to lean on one of the projects above, its
licence must be compatible with this repository and the copied parts must be
attributed in this file.
