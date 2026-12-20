# PlayStation 2 — version differences

The PS2 browser changed between OSDSYS releases; nothing here is
assumed to hold for every model.

| Area | Difference recorded | Evidence | Source |
|---|---|---|---|
| Browser (OSDSYS) | An early browser (2000, recorded as 1.0) and a later one (recorded as 1.2, adding the `PlayStation 2` logo); the exact screen differences are UNKNOWN | INFERRED | S24 |
| Model numbers | SCPH-30001 (fat), 5000x, 7000x (slim), 9000x — hardware differences; UI differences UNKNOWN | UNKNOWN | — |
| Memory card sizes | 8 MB cards recorded; 16 MB cards exist as hardware — whether the browser changes its block counting is UNKNOWN | INFERRED / UNKNOWN | S24 |
| Network adaptor / HDD | Whether the browser showed HDD or network items on those models is UNKNOWN | UNKNOWN | — |
| Region | Whether the browser text is localised per region is UNKNOWN | UNKNOWN | — |
| PS1 disc handling | Whether a PS1 disc appears in the browser list is UNKNOWN as of the start of the browser | UNKNOWN | — |
| Project implementation | The current module is one PS2 environment (`apps/web/console-os/playstation/ps2/`) with no revision switch (S25, project record — not PS2 evidence) | APPROXIMATION | S25 |

**Rule:** if a future source names an OSDSYS version and shows what
differs, split the screen records in `screen-inventory.json` by version
before adapting any implementation.
