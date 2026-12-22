// Which platform of the AIGAMERIA HTML5 Game Archive each console of the wall
// is, and nothing else. The archive's catalog/platforms.json is the taxonomy:
// this file only translates a console id of the wall into the archive's own
// platform ids, so a game is shown under the console it really shipped on and
// never under another company's. No game and no platform fact lives here.

export const ARCHIVE_PLATFORM_OF_CONSOLE = {
  // Sony
  ps1: ['playstation'],
  ps2: ['playstation-2'],
  ps3: ['playstation-3'],
  ps4: ['playstation-4'],
  // The archive records PlayStation 5 as not browser-playable yet: no platform
  // of its own is in the archive, so its store is honestly empty until it is.
  ps5: [],
  psp: ['psp'],
  psvita: ['playstation-vita'],

  // Nintendo
  nes: ['nes'],
  snes: ['snes'],
  n64: ['nintendo-64'],
  gamecube: ['nintendo-gamecube'],
  wii: ['nintendo-wii'],
  wiiu: [],
  switch: [],
  switch2: [],
  gameboy: ['game-boy'],
  gbc: ['game-boy-color'],
  gba: ['game-boy-advance'],
  ds: ['nintendo-ds'],
  '3ds': ['nintendo-3ds'],

  // Microsoft
  xbox: ['xbox-classic'],
  xbox360: ['xbox-360'],
  xboxone: [],
  xboxseries: [],

  // Sega
  sg1000: ['sg-1000'],
  mastersystem: ['master-system'],
  genesis: ['mega-drive'],
  megadrive: ['mega-drive'],
  gamegear: ['game-gear'],
  segacd: ['sega-cd'],
  sega32x: [],
  saturn: ['sega-saturn'],
  dreamcast: [],

  // Atari
  atari2600: ['atari-2600'],
  atari5200: ['atari-5200'],
  atari7800: ['atari-7800'],
  lynx: ['atari-lynx'],
  jaguar: ['atari-jaguar'],

  // Historical systems: the archive holds Neo Geo only.
  pcengine: [],
  turbografx16: [],
  neogeo: ['neo-geo'],
  neogeopocket: [],
  '3do': [],
  wonderswan: [],
  c64: [],
  msx: [],
  amiga: [],

  // PC stores: the archive's PC platforms are Windows-era and MS-DOS games.
  steam: ['windows-classic', 'ms-dos'],
  steambigpicture: ['windows-classic', 'ms-dos'],
  steamdeck: ['windows-classic', 'ms-dos'],
  gog: ['windows-classic', 'ms-dos'],
  epicgames: ['windows-classic', 'ms-dos'],
  pcdesktop: ['windows-classic', 'ms-dos'],
};

// A console of the wall as a platform group a wall screen can hold: the mobile
// group is for games whose platforms are phones only. The archive records no
// mobile-only platform yet, so this group stays honestly empty.
export const MOBILE_GROUP = {
  id: 'mobile',
  name: 'Mobile (iOS / Android)',
  label: 'Mobile',
  family: 'other',
  familyLabel: 'Mobile',
  year: 0,
  maker: 'iOS / Android',
  brand: 'other',
  accent: '#7ad0ff',
  side: 'right',
  style: 'other',
  os: '',
  boot: '',
  archivePlatform: '',
};

// The archive platform ids of one console of the wall. A console that is itself
// an archive platform (one the wall took from the archive) names itself.
export function archivePlatformsOf(entry) {
  if (!entry || !entry.id) return [];
  const id = String(entry.id);
  if (entry.archivePlatform) return [String(entry.archivePlatform)];
  if (Object.prototype.hasOwnProperty.call(ARCHIVE_PLATFORM_OF_CONSOLE, id)) {
    return ARCHIVE_PLATFORM_OF_CONSOLE[id].slice();
  }
  return [id];
}

export function platformsOf(entry) {
  return archivePlatformsOf(entry);
}

export function isMobileOnly() {
  return false;
}
