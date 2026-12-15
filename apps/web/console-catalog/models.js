// Each console's models (its own variants) and the generations of its family,
// for the wall's chooser popup. Mock data, like the catalog and the games.

const MODELS = {
  ps1: ['SCPH-1001 (Original)', 'SCPH-5501', 'PS one'],
  ps2: ['SCPH-30001 (Fat)', 'SCPH-70001 (Slim)', 'SCPH-90001'],
  ps3: ['CECHA (Fat)', 'CECH-2000 (Slim)', 'CECH-4000 (Super Slim)'],
  ps4: ['Original', 'Slim', 'Pro'],
  ps5: ['Disc Edition', 'Digital Edition', 'Slim', 'Slim Digital', 'Pro'],
  psp: ['PSP-1000', 'PSP-2000', 'PSP-3000', 'PSP Go'],
  psvita: ['PS Vita (PCH-1000)', 'PS Vita Slim (PCH-2000)', 'PS TV'],

  nes: ['Front-loader (NES-001)', 'Top-loader (NES-101)', 'Famicom'],
  snes: ['Original (SNS-001)', 'SNES Jr.', 'Super Famicom'],
  n64: ['Original (NUS-001)', 'Funtastic colours', 'iQue Player'],
  gamecube: ['Indigo (DOL-001)', 'Platinum', 'Panasonic Q'],
  wii: ['Original (RVL-001)', 'Family Edition', 'Wii Mini'],
  wiiu: ['Basic Set', 'Deluxe Set', 'Premium Set'],
  switch: ['Original', 'OLED Model', 'Lite'],
  switch2: ['Standard', 'Bundle'],
  gameboy: ['DMG-01 (Original)', 'Pocket', 'Light'],
  gbc: ['Game Boy Color', 'Atomic Purple'],
  gba: ['AGB-001 (Original)', 'GBA SP', 'Game Boy Micro'],
  ds: ['NTR-001 (Original)', 'DS Lite', 'DSi', 'DSi XL'],
  '3ds': ['CTR-001 (Original)', '3DS XL', 'New 3DS', 'New 3DS XL'],

  xbox: ['Original (2001)', 'Crystal'],
  xbox360: ['Original (Arcade)', 'Elite', 'Slim (S)', 'E'],
  xboxone: ['Original', 'One S', 'One X'],
  xboxseries: ['Series S', 'Series X'],

  sg1000: ['SG-1000', 'SG-1000 II'],
  mastersystem: ['Master System', 'Master System II'],
  genesis: ['Model 1 (HDG-0001)', 'Model 2', 'Genesis 3'],
  megadrive: ['Model 1', 'Model 2'],
  gamegear: ['Game Gear', 'Game Gear (VA1)'],
  segacd: ['Sega CD Model 1', 'Sega CD Model 2'],
  sega32x: ['32X', '32X with Sega CD'],
  saturn: ['Model 1 (HST-3200)', 'Model 2'],
  dreamcast: ['Original (HKT-3020)', 'Rev A', 'Sports'],

  atari2600: ['Heavy Sixer', 'Four-Switch', 'Darth Vader', '2600 Jr.'],
  atari5200: ['4-port', '2-port'],
  atari7800: ['Atari 7800'],
  lynx: ['Lynx I', 'Lynx II'],
  jaguar: ['Jaguar', 'Jaguar CD'],

  c64: ['Breadbin (Original)', 'C64C', 'C64 Mini'],
  msx: ['MSX', 'MSX2'],
  amiga: ['Amiga 500', 'Amiga 600', 'Amiga 1200'],
  pcengine: ['PC Engine', 'CoreGrafx', 'PC Engine Duo'],
  turbografx16: ['TurboGrafx-16', 'TurboDuo'],
  neogeo: ['Neo Geo AES', 'Neo Geo CD'],
  neogeopocket: ['Neo Geo Pocket', 'Neo Geo Pocket Color'],
  '3do': ['FZ-1', 'FZ-10', 'GoldStar 3DO'],
  wonderswan: ['WonderSwan', 'WonderSwan Color', 'SwanCrystal'],

  steam: ['Desktop client', 'Steam on Windows', 'Steam on Linux'],
  steambigpicture: ['Big Picture (Full-screen)', 'Big Picture (SteamOS)'],
  steamdeck: ['Steam Deck (LCD)', 'Steam Deck OLED'],
  pcdesktop: ['Windows 11', 'Windows 10', 'Linux desktop'],
  gog: ['Galaxy 2.0', 'Galaxy Classic'],
  epicgames: ['Epic Games Launcher'],
};

export function modelsFor(entry) {
  const list = entry ? MODELS[entry.id] : null;
  if (Array.isArray(list) && list.length) return list;
  return entry ? [entry.name] : [];
}

// The generations of a console are the other systems of its family, oldest
// first, so the popup can move a PlayStation from PS1 to PS5 and back.
export function generationsFor(entry, catalog) {
  if (!entry) return [];
  if (!catalog || !Array.isArray(catalog.consoles)) return [entry];
  const family = catalog.consoles.filter((other) => other.family === entry.family);
  return family.length ? family.slice().sort((a, b) => a.year - b.year) : [entry];
}
