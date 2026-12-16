# Scope correction — boot = video only, post-boot = authentic UI shell

Acknowledged. **No game emulator, BIOS loader, ROM runner or execution
engine is built or planned.** The console experience is: the console's
startup **video** (HTML5 `<video>`, full-bleed, original audio and aspect
ratio, Skip button) → a smooth hand-over → an **interactive UI shell**
replica of that console's home (navigation, sound effects, icons, cards,
keyboard/pad D-pad). Where a real boot MP4 is available it is played as
the video; Canvas/CSS boot animations are no longer the target and stay
only as a clearly labelled fallback until licensed video files exist.

**Boot video files are missing from the repository today** — no
`Sony_PS1_Boot.mp4`, `Sony_PS2_Boot.mp4`, `Sony_PS5_Boot.mp4`,
`Xbox_360_Boot.mp4` or any other startup video is present, and none was
searched for or downloaded here (no new internet research). Until the user
supplies licensed files, each console keeps its current synthesised startup
and the UI says so.

## Open-source console UI repositories — what will be adapted

Everything below comes from the research already recorded in
`docs/console-research/` and `docs/console-authenticity/research.md`; no
new searches were made for this update. Nothing is vendored: the compatible
ones are read for structure and tokens, and no code, font, artwork or sound
is copied unless its licence covers it.

| Console family | Repository | Licence | What will be adapted |
|---|---|---|---|
| PS2 | `t1mdurden/ps2ui` | MIT (clean-room) | Reference of record: screen structure (boot, Browser, System Configuration, Version Information, memory card), colour tokens (`--ps2-ground-*`, title `#e0e84a`, focus `#4fc3f0`); React, so tokens and structure only |
| PS3 | `iMoDzF4N4T1K/PlayStation-3-XMB-Web` | MIT | XMB layout ideas only if its demo is verified (not opened in phase 1) |
| PS3 | `menonparik/xmb-on-web`, `TheGammaSqueeze/xmb-web`, `mustafaHTP/ps3-xmb-menu` | none | Read for structure knowledge only — nothing copied |
| PS4 | `d4v1-sudo/Ps4-UI` | MIT code only | Boot gate, header, tile row and navigation structure; its SST font, artwork and recorded sounds are **not** covered and not used |
| PS5 | `forzayt/PS5_Web_UI` | MIT | Nothing until its demo exists (404 in phase 1) |
| PS1 | — (the startup remake `noxelisdev/PS1_Startup_Remake` has no licence) | — | Own original shell; no reference to adapt yet |
| PSP, PS Vita | — none found | — | Own original shells |
| Xbox 360 | `tarmo1/360css` | MIT | Drop-in control chrome (buttons, focus glow, input field) — the only zero-build stylesheet found |
| Xbox 360 | `mfrafael/xenia-dashboard` | MIT code only | NXE structure ideas; its artwork and sounds are not covered |
| Xbox 360 | `ZivvoZ/dashx360`, `gilbert-p/xbox_dashboard` | none | Read only for structure knowledge — nothing copied; Blades stays our own |
| Xbox / One / Series | — none found | — | Own original shells |
| Wii | `Tomoeko/Wii_Menu_HTML` | CC0 code | Nothing usable without a user-supplied console WAD; reference only |
| Wii | `zuvv/WiiMenu`, `billyx86/wii-home-menu` (none), `andrewplus/Wii.JS` (GPL-3.0), `MauroProto/wii-tv` (Other; original faces/icons/sounds not covered) | mixed | Not reusable: none, copyleft, or assets not covered |
| NES, SNES, N64, GameCube, Wii U, Switch, handhelds | — none found | — | Own original shells |
| SEGA, Atari, historical | no licensed web UI found (SWIRL/openmenu is C for GDEMU) | — | Own original shells; RetroArch/Pegasus/ES-DE themes are emulator front-ends, not console shells |

## The one architecture this implies

1. `console-boot/` gains a video source: when `<assets>/boot/<id>.mp4`
   exists, play it in the `<video>` player with audio, aspect ratio and a
   Skip control, then hand over to the console's home; otherwise run the
   existing synthesised startup and report the missing asset.
2. `console-os/` homes stay UI shells only — no emulator, no ROM runner.
3. Reuse before writing: `ps2ui` tokens/structure (PS2), `360css` chrome
   (Xbox 360), `Ps4-UI` structure (PS4) — licence-compatible; everything
   else is our own implementation informed by documented structure.
