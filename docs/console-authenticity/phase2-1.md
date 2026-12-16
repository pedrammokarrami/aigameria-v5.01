# Phase 2.1 — PS2 / PS3 fidelity completion

Branch `feature/console-authenticity`, HEAD `7cff37c` (code) + this doc.
Nothing merged, nothing deployed.

## 1. Git integrity

- `feature/console-authenticity` started at `c3358ce` (the head of
  `feature/console-audit`). **`feature/console-audit` is not merged into
  main**, so no merge SHA exists for it; `main` and `origin/main` are at
  `1b4c0bb`. Because of that, the pair's ancestry is phase 1 → phase 2, and
  `main` holds neither.
- Backup: `backup/console-audit-c3358ce` (on origin). No history was rewritten.
- Commits stay separate by phase: `d759ae4` (phase 2 code + tests),
  `6d23398` (phase 2 docs), `7cff37c` (phase 2.1 code + tests), this doc.

## 2. The preview and screenshot problem

What was investigated: there is no root `package.json` and no Vite config;
the repository is a monorepo whose app is `apps/web/console.html`, served
by `tests/console/tools/serve.mjs` in CI and copied to `/ai/` by the
publish workflow. `publish_preview` refused because there was no top-level
`index.html`.

What changed: a top-level `index.html` now forwards to
`./apps/web/console.html` (the publish workflow does not copy it, so the
live site is unchanged). The preview then published:
https://aigameria-v5-01-gv5z--preview.freemilk.app — and **Run opens it**.

What was captured there: `ps2-home-after-skipping-the-boot-phase-2-1-preview-fixtures.jpg`
shows the PS2 home against the preview server (the API 404ed there, so the
honest note "The AIGAMERIA server could not be read (HTTP 404)." and
"BROWSER · 0 DISCS" appear, with the Memory Card entry).

**Limitation of the preview browser:** it paints in the background without a
screen, so after a script opened the config and memory screens (confirmed in
the DOM: config hidden=false; memory rows 2, none hidden), the next pictures
still showed the home — the static paint did not redraw. The CI browser has a
screen, and `tests/console/tests/capture.spec.js` attaches PNGs as artifacts:

- PS2 home, config, memory and PS3 home, settings panel at **1280×800,
  1920×1080 and 390×844** — 15 PNGs, in the run artifact.

## 3. PS2 changes this phase

| Change | Detail |
|---|---|
| Slot selection | Memory Card rows are selectable (arrows, click) and paint `is-selected` / `aria-current` |
| Block estimate | Each save shows `~n blocks` at 8 192 bytes per block, capped at 15; labelled negotiated, not a real card |
| Delete one save | Delete key on the selected slot, or the row's Delete button; the other saves stay |
| Storage label | "Saves are kept in local browser storage, not on a real memory card" |
| Bug fixed | a leftover `paintRow()` call (renamed `paintScreen`) would have thrown on the config screen |
| Disc selection | the browser's disc grid and the icon focus are unchanged (already tested) |

## 4. PS3 this phase

Unchanged from phase 2: the submenu panel, the local profile name and the
typing guard. Still open: Users avatar, Settings values, Photo/Music/Video
placeholders, Network honesty text — see `ps3.md`.

## 5. Reference research and grades

`research.md` records that no licence-compatible implementation was found for
PS2 or PS3 (the best PS2 reference `ps2ui` is MIT React; the PS3 XMB
references are unlicensed). No side-by-side capture exists, so **no reference
comparison is claimed**. **PS2 stays C, PS3 stays C.**

## 6. Tests and CI

- `authenticity.spec.js`: 7 tests (new: slot selection, Delete key, Delete
  button, honest empty state).
- `capture.spec.js`: 6 tests, all three viewports, attachments uploaded.
- Run 49843802664 on `7cff37c`: **desktop 109 passed, 0 failed, 0 flaky,
  2 skipped of 111** (11.0 m, job `153584205830`; artifact 17 files,
  9,376,146 bytes, ID 17023366558); phone job `153584205170` passed
  (1 m 15 s); coach's tests passed. The 2 skipped are the recorded NOT
  TESTED items (physical gamepad, human listening).

## 7. Remaining limitations

1. Config and memory screens were seen in the preview only as DOM state; the
   pictures came from the CI capture spec's artifacts, not from here.
2. No physical gamepad; synthetic pad only. No listening test.
3. No firmware capture; no side-by-side reference.
4. PS1, PS4, Xbox 360 and Wii are not started: the mission allows them only
   after PS2 and PS3 pass this phase's acceptance, which is the next decision.
