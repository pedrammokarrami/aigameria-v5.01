// Every console's own environment module, by the console id the catalog names.
// The console wall (inside console.html) and Console TV (console-tv.html) both
// mount from this one map, so a console's interface is its own module and
// never a shared template with another console's logo.

import { mountPs5 } from './playstation/ps5/ps5.js';
import { mountPs4 } from './playstation/ps4/ps4.js';
import { mountPs3 } from './playstation/ps3/ps3.js';
import { mountPs2 } from './playstation/ps2/ps2.js';
import { mountPs1 } from './playstation/ps1/ps1.js';
import { mountPsp } from './playstation/psp/psp.js';
import { mountPsvita } from './playstation/psvita/psvita.js';
import { mountWii } from './nintendo/wii/wii.js';
import { mountNes } from './nintendo/nes/nes.js';
import { mountSnes } from './nintendo/snes/snes.js';
import { mountN64 } from './nintendo/n64/n64.js';
import { mountGamecube } from './nintendo/gamecube/gamecube.js';
import { mountWiiu } from './nintendo/wiiu/wiiu.js';
import { mountSwitch } from './nintendo/switch/switch.js';
import { mountSwitch2 } from './nintendo/switch2/switch2.js';
import { mountGameboy } from './nintendo/gameboy/gameboy.js';
import { mountGbc } from './nintendo/gbc/gbc.js';
import { mountGba } from './nintendo/gba/gba.js';
import { mountDs } from './nintendo/ds/ds.js';
import { mountThreeDs } from './nintendo/3ds/3ds.js';
import { mountSg1000 } from './sega/sg1000/sg1000.js';
import { mountMasterSystem } from './sega/mastersystem/mastersystem.js';
import { mountGenesis } from './sega/genesis/genesis.js';
import { mountMegaDrive } from './sega/megadrive/megadrive.js';
import { mountSegaCd } from './sega/segacd/segacd.js';
import { mountSega32x } from './sega/sega32x/sega32x.js';
import { mountSaturn } from './sega/saturn/saturn.js';
import { mountGameGear } from './sega/gamegear/gamegear.js';
import { mountAtari2600 } from './atari/atari2600/atari2600.js';
import { mountAtari5200 } from './atari/atari5200/atari5200.js';
import { mountAtari7800 } from './atari/atari7800/atari7800.js';
import { mountLynx } from './atari/lynx/lynx.js';
import { mountJaguar } from './atari/jaguar/jaguar.js';
import { mountPcEngine } from './other/pcengine/pcengine.js';
import { mountTurboGrafx16 } from './other/turbografx16/turbografx16.js';
import { mountNeoGeo } from './other/neogeo/neogeo.js';
import { mountNeoGeoPocket } from './other/neogeopocket/neogeopocket.js';
import { mountThreeDo } from './other/3do/3do.js';
import { mountWonderSwan } from './other/wonderswan/wonderswan.js';
import { mountC64 } from './other/c64/c64.js';
import { mountAmiga } from './other/amiga/amiga.js';
import { mountMsx } from './other/msx/msx.js';
import { mountDreamcast } from './sega/dreamcast/dreamcast.js';
import { mountXbox } from './xbox/xbox/xbox.js';
import { mountXboxOne } from './xbox/xboxone/xboxone.js';
import { mountXboxSeries } from './xbox/xboxseries/xboxseries.js';
import { mountXbox360 } from './xbox/xbox360/xbox360.js';
import { mountSteam } from './pc/steam/steam.js';
import { mountSteamBigPicture } from './pc/steambigpicture/steambigpicture.js';
import { mountSteamDeck } from './pc/steamdeck/steamdeck.js';
import { mountGog } from './pc/gog/gog.js';
import { mountEpicGames } from './pc/epicgames/epicgames.js';
import { mountPcDesktop } from './pc/pcdesktop/pcdesktop.js';
import { attachConsoleSounds } from '../console-boot/console-audio.js';
import { createConsoleSystem } from '../console-themes/console-system.js';

// The consoles whose own home modules do not use the shared console kit get the
// same console sounds through a delegated listener on their root.
const OWN_MODULES = new Set(['ps1', 'ps2', 'ps3', 'ps4', 'ps5', 'psp', 'psvita', 'wii', 'dreamcast', 'xbox360']);
function withSounds(id, mount) {
  if (!OWN_MODULES.has(id)) return mount;
  return (args) => {
    const handle = mount(args);
    if (args && args.root) attachConsoleSounds(args.root, id);
    if (!args || !args.root || !args.entry) return handle;
    const system = createConsoleSystem({
      host: args.root,
      entry: args.entry,
      games: args.games || [],
      covers: args.covers || new Map(),
      canOpen: () => Boolean(args.root && args.root.isConnected),
    });
    const onKey = (event) => {
      if (event.key !== 'F4' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      system.open();
    };
    window.addEventListener('keydown', onKey, true);
    const destroy = handle && typeof handle.destroy === 'function' ? handle.destroy.bind(handle) : null;
    return {
      ...(handle || {}),
      openSystem: () => system.open(),
      destroy() {
        window.removeEventListener('keydown', onKey, true);
        system.destroy();
        if (destroy) destroy();
      },
    };
  };
}

export const ENVIRONMENTS = {
  ps5: withSounds('ps5', mountPs5),
  ps4: withSounds('ps4', mountPs4),
  ps3: withSounds('ps3', mountPs3),
  ps2: withSounds('ps2', mountPs2),
  ps1: withSounds('ps1', mountPs1),
  psp: withSounds('psp', mountPsp),
  psvita: withSounds('psvita', mountPsvita),
  wii: withSounds('wii', mountWii),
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
  dreamcast: withSounds('dreamcast', mountDreamcast),
  xbox: mountXbox,
  xbox360: withSounds('xbox360', mountXbox360),
  xboxone: mountXboxOne,
  xboxseries: mountXboxSeries,
  steam: mountSteam,
  steambigpicture: mountSteamBigPicture,
  steamdeck: mountSteamDeck,
  gog: mountGog,
  epicgames: mountEpicGames,
  pcdesktop: mountPcDesktop,
};
