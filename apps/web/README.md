# Aigameria — Morphing AI Core

A living, non-human 3D AI identity: a blue glass body of slow light on black,
which beats, and which becomes the image or film it is asked to show. While it
is idle it also takes the shape of the twenty biggest game companies' marks,
each one drawn in points. It is a chat: text, voice notes, images and video.

## The console wall

`console.html` is the Universal Console Wall. It is served beside the AI core
page at `/ai/console.html` (and from a local serve as `index.html`), and its
back link returns to the site's hub at `/`. The hub keeps its own page at `/`
and its Console node opens the wall; `index.html` also has a small glass pill
that opens it. The chat and the 3D core are not involved. It is the same static,
no-build setup and it reads only local JSON.

```
console.html                   the wall page (its own document and layers)
console-catalog/
  catalog.json                 every console and family, chronological
  catalog.js                   loads the catalog once, joins families
  logos.js                     wordmark markup and drawn family glyphs
  models.js                    each console's models and its family's generations
  makers.js                    the manufacturers, their marks and their consoles
console-themes/
  app.js                       wall -> startup -> environment -> player
  wall.js                      the wall: makers, list, stage, selection, collapse
  wall-makers.js               the picker popup: only the makers' marks, no text
  wall-maker-line.js           a maker's options and the launch into its console
  wall-products.js              a company's consoles as marks only, no facts
  wall-list.js                 every console as one row of the left list
  wall-chooser.js               generation and model popup for a console
  wall-collapse.js              the logo flight from the list into the startup
  wall-search.js               search every console's games from the wall
  wall-favourites.js           the Favourites card under the stage
  wall-attract.js              idle attract mode: drift, fade, wake on input
  wall-history.js              play history screen from the wall
  wall-help.js                 shortcut reference sheet (keys and pad caps)
  wall-clock.js                clock card and world-clock sheet in the top bar
  wall-settings.js             the settings drawer: switches and clear actions
  pad-test.js                  controller test and remap screen
  padmap.js                    per-controller button maps in localStorage
  settings.js                  preferences and data clearing, localStorage backed
  backup.js                    one-file export and validated import of all data
  memory.js                    last console, focused item and last game per console
  input.js                     gamepad presses shared by every view
  base.css, logos.css, wall.css, wall-makers.css, wall-products.css, wall-chooser.css, wall-favourites.css, wall-search.css, wall-settings.css, pad-test.css, wall-attract.css, wall-history.css, wall-help.css, wall-clock.css, entry.css
console-store/
  console-store.js              bridge: Store item, catalog adapter, keys and pad
  playstation-store.js/.css     PlayStation Store: features, pill tabs, grid, page
  xbox-store.js/.css            Xbox Store: vertical rail, spotlight, tiles, page
  nintendo-eshop.js/.css        Nintendo eShop: bright shop, chips, cards, page
  steam-store.js/.css           Steam Store: text tabs, spotlight, tiles, page
  sega-legacy.js/.css           SEGA Legacy Catalog: marquee, boxed tabs, page
  store-shell.css               the store fills the console below its top bar
console-boot/
  boot.js                      one boot module per console, never shared
  sound.js                     synthesised startup chime (Web Audio)
  playstation/ps5-boot.js      PS5 startup: light, beam, shapes, wordmark
  playstation/ps4-boot.js      PS4 startup: rising blue light, particles
  playstation/ps3-boot.js      PS3 startup: studio card, wave, wordmark
  playstation/ps2-boot.js      PS2 startup: rising blue towers, wordmark
  playstation/ps1-boot.js      PS1 startup: studio card, ribbon logo
  playstation/psp-boot.js      PSP startup: blue wave, PSP wordmark
  playstation/psvita-boot.js   PS Vita startup: drifting dots, thin line
  nintendo/wii-boot.js         Wii startup: wordmark, health & safety card
  nintendo/*-boot.js           NES..3DS startup modules (12, via boot-kit)
  nintendo/nintendo-boots.css  their 12 startup stylesheets in one file
  sega/dreamcast-boot.js       Dreamcast startup: swirl, wordmark, self-boot
  sega/*-boot.js               SG-1000..Saturn, Game Gear boots (8, boot-kit)
  sega/sega-boots.css          their 8 startup stylesheets in one file
  atari/*-boot.js              Atari 2600/5200/7800, Lynx, Jaguar boots
  other/*-boot.js              PC Engine..MSX historical boots (9, boot-kit)
  historic-boots.css           their 14 startup stylesheets in one file
  xbox/xbox360-boot.js         Xbox 360 startup: green orb, ring, wordmark
  xbox/xbox-boot.js            Original Xbox startup: green field, sphere draw
  xbox/xboxone-boot.js         Xbox One startup: flat orb, sweep, wordmark
  xbox/xboxseries-boot.js      Xbox Series X|S: single stroke, pillars, sheen
  xbox/xbox-boots.css          those three startup stylesheets in one file
  pc/*-boot.js                 Steam, Big Picture, Steam Deck, GOG, Epic, PC BIOS (6)
  pc/pc-boots.css              their 6 startup stylesheets in one file
  boot-kit.js                  shared boot plumbing (chime, skip, timer)
console-os/
  playstation/ps5/ps5.js       PS5 home: cinematic rail, search, details
  playstation/ps5/ps5-markup.js
  playstation/ps5/ps5.css
  playstation/ps4/ps4.js       PS4 home row: tiles, info strip
  playstation/ps4/ps4.css
  playstation/ps3/ps3.js       PS3 XMB: wave, category bar, item columns
  playstation/ps3/ps3-markup.js
  playstation/ps3/ps3-categories.js
  playstation/ps3/ps3.css
  playstation/ps2/ps2.js       PS2 browser: icon row, disc grid, cubes
  playstation/ps2/ps2.css
  playstation/ps1/ps1.js       PS1 menu: CD player, memory card, navy grid
  playstation/ps1/ps1.css
  playstation/psp/psp.js       PSP handheld XMB: compact icon rail, items
  playstation/psp/psp.css
  playstation/psvita/psvita.js PS Vita LiveArea: bubble grid, status bar
  playstation/psvita/psvita.css
  nintendo/wii/wii.js          Wii Menu: channel grid, hand pointer, clock
  nintendo/wii/wii-markup.js
  nintendo/wii/wii.css
  nintendo/{nes,snes,n64,gamecube,wiiu,switch,switch2,gameboy,gbc,gba,ds,3ds}/
                               one module per home layout, fed by console-kit
  nintendo/nintendo-homes-1.css  NES, SNES, N64, GameCube, Wii U, Switch
  nintendo/nintendo-homes-2.css  Switch 2, Game Boy, GBC, GBA, DS, 3DS
  sega/dreamcast/dreamcast.js  Dreamcast menu: sections, list, spinning disc
  sega/dreamcast/dreamcast-markup.js
  sega/dreamcast/dreamcast.css
  sega/{sg1000,mastersystem,genesis,megadrive,segacd,sega32x,saturn,gamegear}/
                               one module per Sega home layout, via console-kit
  sega/sega-homes-1.css        SG-1000, Master System, Genesis, Mega Drive
  sega/sega-homes-2.css        Sega CD, 32X, Saturn, Game Gear
  atari/{atari2600,atari5200,atari7800,lynx,jaguar}/
                               one module per Atari home layout
  other/{pcengine,turbografx16,neogeo,neogeopocket,3do,wonderswan,c64,amiga,msx}/
                               one module per historical home layout
  historic-homes-1.css         the five Atari homes, PC Engine, TurboGrafx-16
  historic-homes-2.css         Neo Geo, NG Pocket, 3DO, WonderSwan, C64, Amiga, MSX
  xbox/xbox360/xbox360.js      Xbox 360: switcher, details, search, launch
  xbox/xbox360/xbox360-markup.js
  xbox/xbox360/xbox360-blades.js   Blades dashboard
  xbox/xbox360/xbox360-nxe.js      NXE dashboard
  xbox/xbox360/xbox360-metro.js    Metro dashboard
  xbox/xbox360/xbox360.css         shared chrome and overlays
  xbox/xbox360/xbox360-dashboards.css  the three dashboard layouts
  xbox/xbox/xbox.js            Original Xbox: green band, text menu, art panel
  xbox/xbox/xbox.css
  xbox/xboxone/xboxone.js      Xbox One: pinned hero, recents, bottom pin strip
  xbox/xboxone/xboxone.css
  xbox/xboxseries/xboxseries.js  Series X|S: backdrop, headline, one shelf
  xbox/xboxseries/xboxseries.css
  pc/{steam,steambigpicture,steamdeck,gog,epicgames,pcdesktop}/
                               one module per PC and Steam home layout, via console-kit
  pc-homes-1.css               Steam Desktop, Steam Big Picture, Steam Deck
  pc-homes-2.css               GOG Galaxy, Epic Games Launcher, PC desktop
console-themes/console-kit.js  shared details/search/launch layers + input
console-themes/console-gallery.js  the cover gallery shared by every console
console-themes/console-genres.js   genre filter chips for the kit's search
console-themes/console-stats.js    library statistics screen, shared
console-themes/gallery.css      its styles (env accent through --cg-accent)
console-themes/console-kit.css their shared base styles and .ck-* theme hooks
game-library/
  games.json                   mock games per platform, never mixed
  library.js                   per-platform list, search, recently played
  cover-art.js                 original SVG cover art per game
  favourites.js                favourite games in localStorage + star toggle
  store-adapter.js              reads the server's game list (/api/v1/games) for the stores;
                                ?fixtures=1 uses the local mock games as development fixtures
game-player/
  player.js                    fullscreen player, saves, settings, touch
  mock-game.js                 mock canvas gameplay (no emulator runs)
  keymap.js                    the player's six keyboard actions, localStorage
  keytest.js                   keyboard test and remap panel
  photo.js                     photo mode: freeze, zoom, frames, PNG capture
  ambience.js                  synthesised ambience loop from the palette
  player.css, keytest.css, photo.css, ambience.css
assets/holo-grid.svg           the wall's holographic backdrop
```

Consoles whose startup module is not written yet stay selectable on the wall
and say so in the stage; no generic animation is played for them. The
repository search and licence record for these interfaces is in
`docs/CONSOLE-RESEARCH.md`.

## Run

The app is plain static files (no build step). Serve the folder at the repo
root; `index.html` loads `src/main.js` as an ES module and maps `three` to the
vendored copy.

## Architecture

```
src/
  main.js                 conversation, composer, voice notes, lightbox, wiring
  styles.css              liquid-glass shell, conversation, composer, media HUD
  chat/aigameria-adapter.js   the one place an API is connected
  ai/
    ai-core-scene.js      renderer, camera rig, palette, render loop, perf
    ai-core-geometry.js   indexed icosphere + display extents per aspect
    shaders/core.js       body morph (glass <-> rounded box) + shading
    shaders/particles.js  the swarm that draws a mark in points
    shaders/media.js      picture/video surface, rounded corners, glare
    logo-art.js           the twenty marks, drawn once into a mask
    logo-cycle.js         the idle gallery: one mark at a time
    particles.js          one Points draw call
    media-frame.js        image/video textures, playback, projected HUD rect
    morph-controller.js   phase machine + springs + shader uniforms
    animation-state.js    AIState and subscriptions
    performance.js        adaptive DPR and particle budget
    pulse.js              the heartbeat the shape, light and particles share
    springs.js            fixed-step springs
    glare.js              generated textures
  ui/media-hud.js         player controls anchored to the 3D frame
```

### How it is built

The core is one indexed icosphere whose vertices are directions. Its shape is
`dir * (1 + simplex noise)`: a blue glass body of slow light, never exactly a
sphere. The display is the ray/rounded-box hit: the exact per-axis extents with
an exponential smooth-min, so the corners and edges form as the rounding term
rises. The vertex shader blends the two and recomputes normals by finite
differences, so shading is continuous through the whole transition.

The glass is in the fragment shader: layered light inside, a chrome rim, and a
bezel that flows around the media. The material is solid for both shapes, so
nothing is rebuilt when it becomes the display.

`logo-cycle.js` is the idle gallery. One mark at a time, for a few seconds,
drawn by the same swarm: `logo-art.js` holds the twenty biggest game companies'
current marks (paths from Simple Icons, CC0; Xbox, Nintendo, Epic and Godot are
drawn as shapes), and the particles sample every point inside the glyph, so the
mark is a cloud of points and not a plate. The body is hidden while a mark is
up, and it is always square to the camera.

`pulse.js` is one heartbeat for everything: a double thump followed by a rest.
Its rate rises with the AI's energy and audio, and the same number swells the
body, flares the particles and drives the status dot in the interface.

## States

`IDLE, LISTENING, THINKING, PROCESSING, SPEAKING, TEXT_RESPONSE,
IMAGE_PREPARATION, MORPHING_TO_IMAGE, IMAGE_DISPLAY, VIDEO_PREPARATION,
MORPHING_TO_VIDEO, VIDEO_PLAYING, MEDIA_PAUSED, MORPHING_TO_CORE, ERROR`

The state is semantic only; the visual mode (core / preparing / media /
returning) lives in the morph controller.

## The conversation

The chat is part of the page, not a form under it: the turns grow up from the
composer (`#thread`), the newest one kept in reach, and an answer is written the
way a model writes it (headings, lists, code and links), with everything in it
escaped first. While the model works, three dots beat at the pace of the status
light inside an answer bubble; what went wrong is a turn of its own.

The composer is one glass pill: attach, the message, a voice note, send. The send
is greyed until there is something to send, and `Enter` sends. The stack takes 36
to 46 percent of the height at every size, so the core keeps the room above it;
on a phone on its side the status pill stands aside for the conversation.

## The local server in this browser

`local-server.html` is the site's own version of the AI Petros API's `/get-ai`
page. It starts a **local server inside the visitor's browser** — a service
worker (`petros-local/sw.js`, scope `/ai/petros-local/`) that answers an
OpenAI-compatible API on this origin: `GET /v1/models`,
`POST /v1/chat/completions` (streaming too), at
`/ai/petros-local/u/<instance>/v1` with a key made on the device
(`pk_local_…`). Nothing goes through the site's backend, so its limit is never
what stops an answer.

Each request is sent from the device to the **AI Petros API** first and, behind
it, to the keyless backends the Petros local server itself uses. `policy.js`
holds that rule: an upstream that answers a limit (402/403/429) or a server
error rests for its `Retry-After` (a minute for a limit, a quarter of one for a
server error) and the **next upstream answers the same request**; when every
upstream has rested, the pool starts again from the top and asks once more —
so a limit never becomes the answer. The rests are kept in Cache Storage, so
they survive the browser stopping the worker.

The page starts it on its own, and starts it again whenever it is missing: on
every load it registers the worker, hands it the instance's config and reads
its `/models`; a worker the browser stopped, a config it lost or a web page
that moved to the background is met with another start (a reload once on the
local-server page). The chat page calls the same `ensureLocalServer()` quietly
on boot, so the server is always running on `/ai/` and `/coach/` too; the
address and key are on `./local-server.html`, linked from the room shelf.

## Connecting an API

Nothing is called until you connect one. The page only needs an object with a
`send` method, set before or after load:

```js
window.AigameriaAPI = {
  async send({ text, attachments }) {
    // attachments: [{ kind: 'image' | 'video' | 'audio' | 'file',
    //                 name, url, file }]
    return { text: 'the answer', media: { kind: 'image', url } }; // media optional
  },
};
```

The answer may also be a plain string. Until one is set, sending says so.

The built-in client posts to the coach's `POST /api/v1/ask`. A photo attached
to the message is scaled to 1024 px on the page and sent with the question as
one base64 JPEG data URL in `image` (a `blob:` URL stays in the page and the
backend cannot fetch it). A photo sent with no words asks how to pass the level
(`چطور این مرحله را رد کنم؟`, or `How do I pass this level?` when the page is
set to another language), so the coach reads the screen and answers from it.

`window.Aigameria` exposes `submit`, `presentMedia` and `dismissMedia` for a
host page that wants to drive the core directly.

## Notes and limits

- No server or model is bundled.
- Voice is written, not just recorded: the mic sends the speech in short pieces
  to the site's own backend (`POST /aigameria-ai/api/v1/voice`, faster-whisper
  on our own server — no outside voice service, no key). A clear pause closes a
  piece, so the words appear in the message box while the sentence is still
  being said, and the hearing picks the language from the speech itself, so
  every language is answered (`window.AIGAMERIA_SPEECH_LANG` names one when a
  host page wants it fixed). A browser that cannot record falls back to its own
  speech recognition. A host page may name a voice service of its own with
  `window.AIGAMERIA_VOICE_URL`.
- Images and videos must be CORS-enabled to be used as WebGL textures.
- Video sound starts muted (muted autoplay); the HUD unmutes.
- WebGL failure falls back to a message; chat and the lightbox keep working.
