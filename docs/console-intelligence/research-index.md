# Console intelligence — research index

What this folder is: the research record made **before** any console
interface in AIGAMERIA is implemented or changed. It reverse-engineers the
interaction systems of six consoles — PlayStation 1, PlayStation 2,
PlayStation 3, PlayStation 4, Xbox 360 and Nintendo Wii — so that a separate
implementation agent can reproduce the experience without inventing its own UX.

It is a **research-only** record. Nothing in this mission changed application
code, CSS, UI, the existing PS2 implementation, `main`, or any commit history.

## What is in this folder

| Path | Holds |
|---|---|
| `research-index.md` | this file: method, evidence legend, what was actually read, per-console coverage |
| `source-registry.json` | every source with its id, URL, console, reliability, origin, licence and what it explains |
| `architecture/universal-data-schema.json` | the schema every console folder's JSON follows, with the evidence and source fields |
| `architecture/console-comparison.md` | the six consoles side by side |
| `architecture/implementation-readiness.md` | what each console's evidence can and cannot support yet |
| `ps1/ … wii/` | one folder per console, each with the eleven files the mission asks for |

## Evidence legend (used in every file)

- **VERIFIED** — directly supported by a source that was actually read (an
  official guide's own page text, or a repository's source/licence read over
  HTTPS). A demo that rendered in a browser is VERIFIED for *what rendered*,
  never for interaction behaviour or transition timing.
- **INFERRED** — strongly inferred from several sources, or from the
  recorded behaviour of contemporary/related consoles, without a direct read.
- **APPROXIMATION** — a proposed implementation behaviour that is *not*
  confirmed original behaviour. Every line marked APPROXIMATION is a choice a
  future implementer may take, never a claim about the console.
- **UNKNOWN** — insufficient evidence. Named as a gap in `evidence-gaps.md`
  or on the field itself; never filled with a guess.

## What was executed for this mission (and what was not)

**Executed (read over HTTPS or in the browser, 2026-12-16):**

- GitHub REST records for `t1mdurden/ps2ui`, `d4v1-sudo/Ps4-UI`,
  `ZivvoZ/dashx360`, `zuvv/WiiMenu`, `iMoDzF4N4T1K/PlayStation-3-XMB-Web`
  and `noxelisdev/PS1_Startup_Remake` (licence, language, last push,
  stars, default branch, published homepage).
- A web search for the official PS3 User's Guide on `manuals.playstation.net`
  and the search result's own listing of the manual's XMB pages (category
  names) plus an AI-written search summary of the XMB structure and button
  roles. That summary is recorded as LOW reliability (source S23).
- The project's own earlier research records (`docs/console-research/`,
  `docs/console-authenticity/`) were re-read so that facts already recorded
  are carried over with their original reading dates, not re-claimed as new.

**Not executed, and therefore never claimed anywhere:**

- No repository was cloned, built or run; this device has no shell. No
  Playwright or other suite was run.
- No original console footage, original manuals (other than the search
  result's listing from the PS3 manual), or firmware captures were opened
  for this mission. No console was captured. No screenshot is used as
  proof of interaction behaviour.
- The PS3 manual page path guessed from the URL pattern returned HTTP 404
  and was not retried with a second guess.
- No boot video, no licensed sound recording and no firmware asset was
  sought or added.

## Per-console coverage at a glance

Counts are of the items written in each console's JSON files; "verified"
means carrying the VERIFIED label (see the legend). No percentage, score or
completion figure is claimed anywhere in this folder.

| Console | Screens identified | Verified transitions | Controller mapping entries | Animation entries | Audio events | Version differences |
|---|---|---|---|---|---|---|
| PS1 | 5 | 0 | 6 (0 verified) | 5 (0 verified) | 4 (0 verified) | 4 |
| PS2 | 7 | 0 | 7 (0 verified) | 7 (0 verified) | 5 (0 verified) | 7 |
| PS3 | 11 | 0 | 8 (0 verified) | 6 (0 verified) | 6 (0 verified) | 8 |
| PS4 | 11 | 0 | 7 (0 verified) | 6 (0 verified) | 5 (0 verified) | 5 |
| Xbox 360 | 9 | 0 | 7 (0 verified) | 5 (0 verified) | 6 (0 verified) | 7 |
| Wii | 11 | 0 | 7 (0 verified) | 6 (0 verified) | 6 (0 verified) | 7 |

The zeros are the honest core of this record: no source read in this
mission shows an original transition happening, so every transition in every
state machine is INFERRED or UNKNOWN.

## Where the current project stands (not evidence of original behaviour)

The six consoles already have environments in `apps/web/console-os/` and boot
modules in `apps/web/console-boot/` (branch `feature/ps2-structure`, head
`18ad7ab`). Those modules are this project's own APPROXIMATIONS and are
cited here only as project records (S25), never as evidence of what the
original console did. `architecture/implementation-readiness.md` names the
gap between them and this record.

## Rule for anyone extending this folder

1. A new fact needs a source id in `source-registry.json`; without one it is UNKNOWN.
2. A recreation (open-source project, screenshot, video) is recorded as a
   recreation and never as original evidence.
3. A demo that loaded proves only what rendered; never a transition, a sound
   or a timing.
4. A behaviour seen on one console is never copied onto another console.
5. A duration, easing or sound without a measurement stays UNKNOWN.
