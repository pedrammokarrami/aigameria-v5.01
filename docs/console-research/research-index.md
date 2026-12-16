# Console research — index

What this folder is: the record of the mandatory source research that comes
before any further console interface is written, so that no interface is
invented from memory and no working project is thrown away for a weaker
rewrite.

| File | Holds |
|---|---|
| `research-index.md` | this file: method, the status legend, and what was and was not actually executed |
| `repository-audit.md` | every repository opened, with its real state and what happened when its demo was loaded |
| `license-audit.md` | code licence kept apart from asset rights, and the commercial decision for each |
| `asset-sources.md` | provenance rule for every kind of material this project may ship |
| `implementation-matrix.md` | console by console: the candidate, what is reusable, and the decision |

## The method used here

For each repository named in the brief, in this order: read the GitHub
record (existence, licence, last push, language, listed homepage), read the
actual source files over HTTPS, open the published demo in a real browser,
and record what rendered. Screenshots of the live demos are kept in the
chat's scratchpad alongside the turn that took them.

## What was executed, and what was not

This is the honest part, and it bounds every status below.

**Executed.** The GitHub API record of every repository below; the real
source of `Ps4-UI` (`index.html`, `assets/js/script.js`, `LICENSE`) and
`360css` (`styles.css`, `LICENSE`); the real `LICENSE` and `README.md` of
`ps2ui`, `Wii_Menu_HTML` and `xenia-dashboard`; and the live demos of
`xmb-web`, `WiiMenu`, `Ps4-UI`, `ps2ui`, `360css` and `ps3-xmb-menu` opened
in the chat's browser, plus the dead demo of `PS5_Web_UI` (HTTP 404
`DEPLOYMENT_NOT_FOUND`), each with a screenshot.

**Not executed, and therefore claimed nowhere.** No repository was cloned,
no dependency was installed, no project was built, and no Playwright or
other automated suite was run: this device has no shell, and the console
frontend is a zero-build static page with no test runner of its own. A
`VERIFIED` status below therefore means *"its published demo was loaded in a
real browser and rendered"*, never *"it was cloned and run locally"*. Running
each candidate locally, and running an automated acceptance suite against
our own page, are separate pieces of work and are named as such in the
roadmap rather than implied here.

## Status legend

- **VERIFIED** — published demo opened in a real browser and rendered.
- **PARTIAL** — it rendered, but a real part of it does not work, or it
  cannot run without material it does not ship.
- **BROKEN** — the published demo fails to open.
- **UNVERIFIED** — the source exists but its demo was not opened in this pass.
- **REJECTED** — out of scope, unlicensed, or not a working interface.
