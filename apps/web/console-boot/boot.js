// Boot sequences: one independent module per console under console-boot/.
// A console without its own module has no startup yet; the wall says so
// and nothing generic is played in its place.

import {
  loadConsoleSounds,
  playEvent as playConsoleSound,
  preload as preloadConsoleSound,
} from './console-audio.js';

import { ps5Boot } from './playstation/ps5-boot.js';
import { ps4Boot } from './playstation/ps4-boot.js';
import { ps3Boot } from './playstation/ps3-boot.js';
import { ps2Boot } from './playstation/ps2-boot.js';
import { ps1Boot } from './playstation/ps1-boot.js';
import { pspBoot } from './playstation/psp-boot.js';
import { psvitaBoot } from './playstation/psvita-boot.js';
import { wiiBoot } from './nintendo/wii-boot.js';
import { nesBoot } from './nintendo/nes-boot.js';
import { snesBoot } from './nintendo/snes-boot.js';
import { n64Boot } from './nintendo/n64-boot.js';
import { gamecubeBoot } from './nintendo/gamecube-boot.js';
import { wiiuBoot } from './nintendo/wiiu-boot.js';
import { switchBoot } from './nintendo/switch-boot.js';
import { switch2Boot } from './nintendo/switch2-boot.js';
import { gameboyBoot } from './nintendo/gameboy-boot.js';
import { gbcBoot } from './nintendo/gbc-boot.js';
import { gbaBoot } from './nintendo/gba-boot.js';
import { dsBoot } from './nintendo/ds-boot.js';
import { threeDsBoot } from './nintendo/3ds-boot.js';
import { dreamcastBoot } from './sega/dreamcast-boot.js';
import { sg1000Boot } from './sega/sg1000-boot.js';
import { mastersystemBoot } from './sega/mastersystem-boot.js';
import { genesisBoot } from './sega/genesis-boot.js';
import { megadriveBoot } from './sega/megadrive-boot.js';
import { segacdBoot } from './sega/segacd-boot.js';
import { sega32xBoot } from './sega/sega32x-boot.js';
import { saturnBoot } from './sega/saturn-boot.js';
import { gamegearBoot } from './sega/gamegear-boot.js';
import { atari2600Boot } from './atari/atari2600-boot.js';
import { atari5200Boot } from './atari/atari5200-boot.js';
import { atari7800Boot } from './atari/atari7800-boot.js';
import { lynxBoot } from './atari/lynx-boot.js';
import { jaguarBoot } from './atari/jaguar-boot.js';
import { pcengineBoot } from './other/pcengine-boot.js';
import { turbografx16Boot } from './other/turbografx16-boot.js';
import { neogeoBoot } from './other/neogeo-boot.js';
import { neogeopocketBoot } from './other/neogeopocket-boot.js';
import { threeDoBoot } from './other/3do-boot.js';
import { wonderswanBoot } from './other/wonderswan-boot.js';
import { c64Boot } from './other/c64-boot.js';
import { amigaBoot } from './other/amiga-boot.js';
import { msxBoot } from './other/msx-boot.js';
import { xboxBoot } from './xbox/xbox-boot.js';
import { xboxOneBoot } from './xbox/xboxone-boot.js';
import { xboxSeriesBoot } from './xbox/xboxseries-boot.js';
import { xbox360Boot } from './xbox/xbox360-boot.js';
import { steamBoot } from './pc/steam-boot.js';
import { steambigpictureBoot } from './pc/steambigpicture-boot.js';
import { steamdeckBoot } from './pc/steamdeck-boot.js';
import { gogBoot } from './pc/gog-boot.js';
import { epicgamesBoot } from './pc/epicgames-boot.js';
import { pcdesktopBoot } from './pc/pcdesktop-boot.js';

const BOOTS = {
  ps5: ps5Boot,
  ps4: ps4Boot,
  ps3: ps3Boot,
  ps2: ps2Boot,
  ps1: ps1Boot,
  psp: pspBoot,
  psvita: psvitaBoot,
  wii: wiiBoot,
  nes: nesBoot,
  snes: snesBoot,
  n64: n64Boot,
  gamecube: gamecubeBoot,
  wiiu: wiiuBoot,
  switch: switchBoot,
  switch2: switch2Boot,
  gameboy: gameboyBoot,
  gbc: gbcBoot,
  gba: gbaBoot,
  ds: dsBoot,
  '3ds': threeDsBoot,
  sg1000: sg1000Boot,
  mastersystem: mastersystemBoot,
  genesis: genesisBoot,
  megadrive: megadriveBoot,
  segacd: segacdBoot,
  sega32x: sega32xBoot,
  saturn: saturnBoot,
  gamegear: gamegearBoot,
  atari2600: atari2600Boot,
  atari5200: atari5200Boot,
  atari7800: atari7800Boot,
  lynx: lynxBoot,
  jaguar: jaguarBoot,
  pcengine: pcengineBoot,
  turbografx16: turbografx16Boot,
  neogeo: neogeoBoot,
  neogeopocket: neogeopocketBoot,
  '3do': threeDoBoot,
  wonderswan: wonderswanBoot,
  c64: c64Boot,
  amiga: amigaBoot,
  msx: msxBoot,
  dreamcast: dreamcastBoot,
  xbox: xboxBoot,
  xboxone: xboxOneBoot,
  xboxseries: xboxSeriesBoot,
  xbox360: xbox360Boot,
  steam: steamBoot,
  steambigpicture: steambigpictureBoot,
  steamdeck: steamdeckBoot,
  gog: gogBoot,
  epicgames: epicgamesBoot,
  pcdesktop: pcdesktopBoot,
};

export function hasBoot(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(BOOTS, id);
}

// Runs the console's startup module inside layer. Resolves with true when
// the sequence ran (finished or skipped), false when there is no module.
export async function runBoot(layer, entry, options = {}) {
  const boot = BOOTS[entry.boot];
  if (!boot) return false;
  layer.innerHTML = '';

  // The chosen console's own startup and boot audio come from the sound
  // library. The boot module keeps its own synthesised chime quiet when that
  // library answered, so two startup cues never overlap; when the library
  // cannot be read, the console still starts on its own chime or in silence.
  let library = false;
  if (typeof window !== 'undefined') {
    try {
      await Promise.race([
        loadConsoleSounds().then(() => {
          library = true;
        }),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]);
    } catch (error) {
      library = false;
    }
  }
  let muted = options.muted;
  if (library && entry && entry.id) {
    preloadConsoleSound(entry.id);
    playConsoleSound(entry.id, 'startup');
    muted = true;
  }

  await boot(layer, entry, { ...options, muted });
  return true;
}
