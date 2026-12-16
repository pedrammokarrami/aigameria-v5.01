// The console app: wall -> startup -> console environment -> player, and
// back. Each environment is mounted from its own module and nothing here
// knows what a particular console's interface looks like.

import { ConsoleWall } from './wall.js';
import { createGamepadNav } from './input.js';
import { runBoot, hasBoot } from '../console-boot/boot.js';
import { isMuted, prepareConsole, setActiveConsole } from '../console-boot/sound.js';
import { mountPs5 } from '../console-os/playstation/ps5/ps5.js';
import { mountPs4 } from '../console-os/playstation/ps4/ps4.js';
import { mountPs3 } from '../console-os/playstation/ps3/ps3.js';
import { mountPs2 } from '../console-os/playstation/ps2/ps2.js';
import { mountPs1 } from '../console-os/playstation/ps1/ps1.js';
import { mountPsp } from '../console-os/playstation/psp/psp.js';
import { mountPsvita } from '../console-os/playstation/psvita/psvita.js';
import { mountWii } from '../console-os/nintendo/wii/wii.js';
import { mountNes } from '../console-os/nintendo/nes/nes.js';
import { mountSnes } from '../console-os/nintendo/snes/snes.js';
import { mountN64 } from '../console-os/nintendo/n64/n64.js';
import { mountGamecube } from '../console-os/nintendo/gamecube/gamecube.js';
import { mountWiiu } from '../console-os/nintendo/wiiu/wiiu.js';
import { mountSwitch } from '../console-os/nintendo/switch/switch.js';
import { mountSwitch2 } from '../console-os/nintendo/switch2/switch2.js';
import { mountGameboy } from '../console-os/nintendo/gameboy/gameboy.js';
import { mountGbc } from '../console-os/nintendo/gbc/gbc.js';
import { mountGba } from '../console-os/nintendo/gba/gba.js';
import { mountDs } from '../console-os/nintendo/ds/ds.js';
import { mountThreeDs } from '../console-os/nintendo/3ds/3ds.js';
import { mountSg1000 } from '../console-os/sega/sg1000/sg1000.js';
import { mountMasterSystem } from '../console-os/sega/mastersystem/mastersystem.js';
import { mountGenesis } from '../console-os/sega/genesis/genesis.js';
import { mountMegaDrive } from '../console-os/sega/megadrive/megadrive.js';
import { mountSegaCd } from '../console-os/sega/segacd/segacd.js';
import { mountSega32x } from '../console-os/sega/sega32x/sega32x.js';
import { mountSaturn } from '../console-os/sega/saturn/saturn.js';
import { mountGameGear } from '../console-os/sega/gamegear/gamegear.js';
import { mountAtari2600 } from '../console-os/atari/atari2600/atari2600.js';
import { mountAtari5200 } from '../console-os/atari/atari5200/atari5200.js';
import { mountAtari7800 } from '../console-os/atari/atari7800/atari7800.js';
import { mountLynx } from '../console-os/atari/lynx/lynx.js';
import { mountJaguar } from '../console-os/atari/jaguar/jaguar.js';
import { mountPcEngine } from '../console-os/other/pcengine/pcengine.js';
import { mountTurboGrafx16 } from '../console-os/other/turbografx16/turbografx16.js';
import { mountNeoGeo } from '../console-os/other/neogeo/neogeo.js';
import { mountNeoGeoPocket } from '../console-os/other/neogeopocket/neogeopocket.js';
import { mountThreeDo } from '../console-os/other/3do/3do.js';
import { mountWonderSwan } from '../console-os/other/wonderswan/wonderswan.js';
import { mountC64 } from '../console-os/other/c64/c64.js';
import { mountAmiga } from '../console-os/other/amiga/amiga.js';
import { mountMsx } from '../console-os/other/msx/msx.js';
import { mountDreamcast } from '../console-os/sega/dreamcast/dreamcast.js';
import { mountXbox } from '../console-os/xbox/xbox/xbox.js';
import { mountXboxOne } from '../console-os/xbox/xboxone/xboxone.js';
import { mountXboxSeries } from '../console-os/xbox/xboxseries/xboxseries.js';
import { mountXbox360 } from '../console-os/xbox/xbox360/xbox360.js';
import { mountSteam } from '../console-os/pc/steam/steam.js';
import { mountSteamBigPicture } from '../console-os/pc/steambigpicture/steambigpicture.js';
import { mountSteamDeck } from '../console-os/pc/steamdeck/steamdeck.js';
import { mountGog } from '../console-os/pc/gog/gog.js';
import { mountEpicGames } from '../console-os/pc/epicgames/epicgames.js';
import { mountPcDesktop } from '../console-os/pc/pcdesktop/pcdesktop.js';
import { Player } from '../game-player/player.js';
import { rememberPlayed } from '../game-library/library.js';
import { loadConsoleCatalog, registerRetry } from '../game-library/catalog-source.js';
import { toggleFavouriteButton } from '../game-library/favourites.js';
import { createWallClock } from './wall-clock.js';
import { createWallHelp } from './wall-help.js';
import { rememberConsole, rememberGame } from './memory.js';

const ENVIRONMENTS = {
  ps5: mountPs5,
  ps4: mountPs4,
  ps3: mountPs3,
  ps2: mountPs2,
  ps1: mountPs1,
  psp: mountPsp,
  psvita: mountPsvita,
  wii: mountWii,
  nes: mountNes,
  snes: mountSnes,
  n64: mountN64,
  gamecube: mountGamecube,
  wiiu: mountWiiu,
  switch: mountSwitch,
  switch2: mountSwitch2,
  gameboy: mountGameboy,
  gbc: mountGbc,
  gba: mountGba,
  ds: mountDs,
  '3ds': mountThreeDs,
  sg1000: mountSg1000,
  mastersystem: mountMasterSystem,
  genesis: mountGenesis,
  megadrive: mountMegaDrive,
  segacd: mountSegaCd,
  sega32x: mountSega32x,
  saturn: mountSaturn,
  gamegear: mountGameGear,
  atari2600: mountAtari2600,
  atari5200: mountAtari5200,
  atari7800: mountAtari7800,
  lynx: mountLynx,
  jaguar: mountJaguar,
  pcengine: mountPcEngine,
  turbografx16: mountTurboGrafx16,
  neogeo: mountNeoGeo,
  neogeopocket: mountNeoGeoPocket,
  '3do': mountThreeDo,
  wonderswan: mountWonderSwan,
  c64: mountC64,
  amiga: mountAmiga,
  msx: mountMsx,
  dreamcast: mountDreamcast,
  xbox: mountXbox,
  xbox360: mountXbox360,
  xboxone: mountXboxOne,
  xboxseries: mountXboxSeries,
  steam: mountSteam,
  steambigpicture: mountSteamBigPicture,
  steamdeck: mountSteamDeck,
  gog: mountGog,
  epicgames: mountEpicGames,
  pcdesktop: mountPcDesktop,
};

const wallRoot = document.getElementById('wall');
const bootLayer = document.getElementById('bootLayer');
const osLayer = document.getElementById('osLayer');
const playerLayer = document.getElementById('playerLayer');
const notice = document.getElementById('notice');

let wall = null;
let environment = null;
let player = null;
let currentEntry = null;
let booting = false;
let noticeTimer = 0;
// The honest note shown while a console whose server catalog is empty (or
// whose read failed) stays open. It is cleared when the wall returns.
let catalogNotice = '';

function showNotice(text, duration = 3000) {
  if (!text) {
    notice.hidden = true;
    return;
  }
  notice.textContent = text;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  if (duration > 0) {
    noticeTimer = window.setTimeout(() => {
      notice.hidden = true;
    }, duration);
  }
}

function setView(view) {
  document.body.dataset.view = view;
}

function canStart(entry) {
  return Boolean(entry && entry.os && ENVIRONMENTS[entry.os] && hasBoot(entry.boot));
}

function teardownEnvironment() {
  if (environment && typeof environment.destroy === 'function') environment.destroy();
  environment = null;
  osLayer.hidden = true;
  osLayer.innerHTML = '';
}

function restoreWall(consoleId) {
  teardownEnvironment();
  setActiveConsole('');
  if (catalogNotice) {
    catalogNotice = '';
    showNotice('');
  }
  wallRoot.hidden = false;
  wall.restore(consoleId || null);
  setView('wall');
}

async function handlePower(entry, startGameId = null) {
  if (booting) return;
  booting = true;
  currentEntry = entry;
  // Only this console's own cue notes are prepared for its stay open.
  setActiveConsole(entry.id);
  prepareConsole(entry.id);
  showNotice('');
  setView('boot');
  bootLayer.hidden = false;
  bootLayer.innerHTML = '';
  // The console whose startup began, readable after the startup layer has
  // already handed over to the home (used by the hub journey test).
  window.__bootEntry = entry.id;
  document.body.dataset.boot = entry.id;

  // Startup modules may listen for a gamepad press to skip themselves.
  // The press that powered the console on is ignored for a moment.
  const bootStart = performance.now();
  let padHandler = null;
  const bootNav = createGamepadNav((event) => {
    if (performance.now() - bootStart < 600) return;
    if (padHandler) padHandler(event);
  });
  bootNav.start();
  const subscribePad = (handler) => {
    padHandler = handler;
    return () => {
      if (padHandler === handler) padHandler = null;
    };
  };

  // A console's own startup video, if a licensed file is supplied, plays in
  // the boot layer with its audio, aspect ratio and a Skip button; without
  // one the reconstructed startup runs and is labelled as such.
  async function probeBootVideo(id) {
    try {
      const url = `./console-boot/videos/${encodeURIComponent(id)}.mp4`;
      const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      const type = response.headers.get('content-type') || '';
      return response.ok && type.startsWith('video/') ? url : null;
    } catch (error) {
      return null;
    }
  }

  function playBootVideo(layer, url) {
    return new Promise((resolve) => {
      layer.innerHTML = '';
      const video = document.createElement('video');
      video.className = 'boot-video';
      video.src = url;
      video.autoplay = true;
      video.playsInline = true;
      video.muted = isMuted();
      video.setAttribute('playsinline', '');
      const skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'boot-skip';
      skip.textContent = 'Skip';
      let done = false;
      const finish = (played) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try {
          video.pause();
        } catch (error) {
          /* the element may already be gone */
        }
        resolve(played);
      };
      // A video that never ends must not trap the visitor.
      const timer = window.setTimeout(() => finish(false), 30000);
      video.addEventListener('ended', () => finish(true));
      video.addEventListener('error', () => finish(false));
      skip.addEventListener('click', () => finish(true));
      layer.appendChild(video);
      layer.appendChild(skip);
      const attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
    });
  }

  let ran = false;
  try {
    const videoUrl = await probeBootVideo(entry.id);
    if (videoUrl && (await playBootVideo(bootLayer, videoUrl))) {
      document.body.dataset.bootSource = 'video';
      ran = true;
    } else {
      document.body.dataset.bootSource = 'synth';
      ran = await runBoot(bootLayer, entry, { muted: isMuted(), subscribePad });
    }
  } catch (error) {
    ran = false;
  } finally {
    bootNav.stop();
    padHandler = null;
    bootLayer.hidden = true;
    bootLayer.innerHTML = '';
  }

  if (!ran) {
    currentEntry = null;
    restoreWall(entry.id);
    showNotice(`${entry.name} has no startup sequence in this prototype yet.`);
    booting = false;
    return;
  }

  try {
    // The home reads the same catalog source as the store: the AIGAMERIA
    // server in production, the local fixtures only when asked for. A
    // console with no server games mounts honestly empty instead of
    // showing games its store would deny.
    const catalog = await loadConsoleCatalog(entry);
    const games = catalog.games;
    // A game chosen in search or remembered from the last visit moves to the
    // front so every console environment mounts with it already highlighted.
    const ordered = startGameId
      ? [
          ...games.filter((game) => game.id === startGameId),
          ...games.filter((game) => game.id !== startGameId),
        ]
      : games;
    rememberConsole(entry.id, startGameId || null);
    booting = false;
    osLayer.hidden = false;
    environment = ENVIRONMENTS[entry.os]({
      root: osLayer,
      entry,
      games: ordered,
      startGameId: startGameId || null,
      onLaunch: handleLaunch,
      onExit: handleExit,
    });
    setView('os');
    catalogNotice = catalog.note;
    showNotice(catalogNotice, 0);
  } catch (error) {
    booting = false;
    currentEntry = null;
    restoreWall(entry.id);
    showNotice(`${entry.name} could not start. Please try again.`, 0);
  }
}

function handleLaunch(entry, game) {
  rememberPlayed(entry.id, game.id);
  rememberGame(entry.id, game.id);
  // The catalog note belongs to the console, not to the player on top of it.
  if (catalogNotice) showNotice('');
  if (environment && typeof environment.setActive === 'function') environment.setActive(false);
  playerLayer.hidden = false;
  setView('player');
  player = new Player({
    root: playerLayer,
    entry,
    game,
    onExit: () => {
      player = null;
      playerLayer.hidden = true;
      setView('os');
      if (catalogNotice) showNotice(catalogNotice, 0);
      if (environment && typeof environment.refocus === 'function') environment.refocus();
    },
  });
  player.start();
}

function handleExit() {
  if (player) return;
  const id = currentEntry ? currentEntry.id : null;
  currentEntry = null;
  restoreWall(id);
}

async function main() {
  // The Favourite button inside every console's own details card.
  document.addEventListener('click', (event) => {
    const button = event.target && event.target.closest ? event.target.closest('[data-act="fav"]') : null;
    if (button) toggleFavouriteButton(button);
  });
  // A screen's Retry button: read the server again and remount the console.
  registerRetry((entry) => {
    if (!entry || booting) return;
    teardownEnvironment();
    handlePower(entry);
  });
  wall = new ConsoleWall({
    root: wallRoot,
    canStart,
    onPower: handlePower,
    onNotice: (text) => showNotice(text),
  });
  try {
    await wall.start();
  } catch (error) {
    showNotice('The console catalog could not be loaded. Please reload.', 0);
    return;
  }
  createWallClock({ root: wallRoot });
  wall.help = createWallHelp({
    root: wallRoot,
    canOpen: () =>
      Boolean(
        wall &&
          wall.active &&
          !wall.busy &&
          !(wall.search && wall.search.isOpen) &&
          !(wall.settings && wall.settings.isOpen) &&
          !(wall.padTest && wall.padTest.isOpen) &&
          !(wall.history && wall.history.isOpen) &&
          !(wall.chooser && wall.chooser.isOpen)
      ),
  });
}

main();
