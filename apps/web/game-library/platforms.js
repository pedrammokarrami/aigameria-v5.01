// Which consoles a game is really on.
//
// One vocabulary of platforms for the whole console wall: a console's own id is
// its platform, and every PC store (Steam, Big Picture, Steam Deck, GOG, Epic,
// the PC desktop) is the PC. A console's store shows only the games whose
// platforms include that console's token, so the Xbox 360 Store never lists a
// PlayStation game and no store lists every title in the archive.
//
// The table below is the catalog's platform metadata, checked against each
// title's own releases. A game the server keeps under a different id is mapped
// by its canonical id (see catalog-integrity.js); a game this table does not
// know keeps the server's own platform list rather than losing its stores.

const PC = ['pc'];

// Each console of the wall and its platform tokens. A console is one platform;
// the five PC stores are one.
export const CONSOLE_PLATFORMS = {
  ps1: ['ps1'],
  ps2: ['ps2'],
  ps3: ['ps3'],
  ps4: ['ps4'],
  ps5: ['ps5'],
  psp: ['psp'],
  psvita: ['psvita'],
  xbox: ['xbox'],
  xbox360: ['xbox360'],
  xboxone: ['xboxone'],
  xboxseries: ['xboxseries'],
  sg1000: ['sg1000'],
  mastersystem: ['mastersystem'],
  genesis: ['genesis'],
  megadrive: ['megadrive'],
  gamegear: ['gamegear'],
  segacd: ['segacd'],
  sega32x: ['sega32x'],
  saturn: ['saturn'],
  dreamcast: ['dreamcast'],
  nes: ['nes'],
  snes: ['snes'],
  n64: ['n64'],
  gamecube: ['gamecube'],
  wii: ['wii'],
  wiiu: ['wiiu'],
  switch: ['switch'],
  switch2: ['switch2'],
  gameboy: ['gameboy'],
  gbc: ['gbc'],
  gba: ['gba'],
  ds: ['ds'],
  '3ds': ['3ds'],
  atari2600: ['atari2600'],
  atari5200: ['atari5200'],
  atari7800: ['atari7800'],
  lynx: ['lynx'],
  jaguar: ['jaguar'],
  steam: ['pc'],
  steambigpicture: ['pc'],
  steamdeck: ['pc'],
  pcdesktop: ['pc'],
  gog: ['pc'],
  epicgames: ['pc'],
  pcengine: ['pcengine'],
  turbografx16: ['turbografx16'],
  neogeo: ['neogeo'],
  neogeopocket: ['neogeopocket'],
  c64: ['c64'],
  amiga: ['amiga'],
  msx: ['msx'],
  '3do': ['3do'],
  wonderswan: ['wonderswan'],
};

const MODERN = ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'];

// A game's platforms, by its canonical id. PC only where it is PC only, the
// consoles it really shipped on where it shipped on them.
export const GAME_PLATFORMS = {
  '7-days-to-die': ['pc', 'ps4', 'xboxone'],
  'age-of-empires-4': PC,
  'alan-wake-2': ['pc', 'ps5', 'xboxseries'],
  'among-us': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  apex: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'arena-breakout-infinite': PC,
  ark: ['pc', 'ps5', 'xboxseries'],
  'ark-survival-evolved': ['pc', 'ps4', 'xboxone', 'switch'],
  'armored-core-6': ['pc', 'ps5', 'xboxseries'],
  "assassin's-creed": ['pc', 'ps3', 'xbox360'],
  'assetto-corsa': ['pc', 'ps4', 'ps5', 'xboxone'],
  avowed: ['pc', 'xboxseries'],
  balatro: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  "baldur's-gate-3": ['pc', 'ps5', 'xboxseries'],
  'battlefield-2042': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'battlefield-6': ['pc', 'ps5', 'xboxseries'],
  'beamng-drive': PC,
  'black-desert-online': PC,
  'black-myth-wukong': ['pc', 'ps5', 'xboxseries'],
  bloodborne: ['ps4'],
  'bongo-cat': PC,
  'borderlands-3': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'brawl-stars': ['ios', 'android'],
  brotato: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  chess: ['pc', 'ios', 'android'],
  'cities-skylines-2': ['pc', 'ps5', 'xboxseries'],
  'civilization-7': ['pc', 'ps5', 'xboxseries', 'switch'],
  'clash-of-clans': ['ios', 'android'],
  'clash-royale': ['ios', 'android'],
  cod: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'ios', 'android'],
  'cod-mobile': ['ios', 'android'],
  'crimson-desert': ['pc', 'ps5', 'xboxseries'],
  'crusader-kings-3': ['pc', 'ps5', 'xboxseries'],
  cs2: PC,
  cyberpunk: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch2'],
  'dark-souls-3': ['pc', 'ps4', 'xboxone'],
  dayz: ['pc', 'ps4', 'xboxone', 'xboxseries'],
  'dead-by-daylight': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  'dead-space': ['pc', 'ps5', 'xboxseries'],
  deadlock: PC,
  'death-stranding': ['pc', 'ps4', 'ps5'],
  'delta-force': ['pc', 'ps5', 'xboxseries'],
  'demons-souls': ['ps5'],
  'destiny-2': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'diablo-4': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  "don-t-starve-together": ['pc', 'ps4', 'xboxone', 'switch'],
  'dota-2': PC,
  'dragon-age-the-veilguard': ['pc', 'ps5', 'xboxseries'],
  'dragon-ball-sparking-zero': ['pc', 'ps5', 'xboxseries'],
  'dune-awakening': PC,
  'ea-fc-25': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'ea-fc-26': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  efootball: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'ios', 'android'],
  'elden-ring': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch2'],
  enshrouded: ['pc', 'ps5', 'xboxseries'],
  'escape-from-tarkov': PC,
  'eternal-return': PC,
  'f1-24': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'f1-25': ['pc', 'ps5', 'xboxseries'],
  factorio: ['pc', 'switch', 'switch2'],
  'fall-guys': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'fallout-4': ['pc', 'ps4', 'xboxone'],
  'farming-simulator-25': ['pc', 'ps5', 'xboxseries', 'switch', 'switch2'],
  fc27: ['pc', 'ps5', 'xboxseries', 'switch', 'switch2'],
  fifa: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'final-fantasy-vii-rebirth': ['pc', 'ps5'],
  'final-fantasy-xiv-online': ['pc', 'ps4', 'ps5', 'xboxseries'],
  fortnite: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'],
  'forza-horizon-5': ['pc', 'ps5', 'xboxone', 'xboxseries'],
  'forza-horizon-6': ['pc', 'ps5', 'xboxseries'],
  fragpunk: ['pc', 'ps5', 'xboxseries'],
  'free-fire': ['ios', 'android'],
  'garry-s-mod': PC,
  genshin: ['pc', 'ps4', 'ps5', 'xboxseries', 'ios', 'android'],
  'geometry-dash': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  'ghost-of-tsushima': ['ps4', 'ps5'],
  'god-of-war': ['pc', 'ps4', 'ps5'],
  'gran-turismo-7': ['ps4', 'ps5'],
  'gta-v': ['pc', 'ps3', 'ps4', 'ps5', 'xbox360', 'xboxone', 'xboxseries'],
  'gta-vi': ['ps5', 'xboxseries'],
  'guilty-gear-strive': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'hades-2': ['pc', 'ps5', 'xboxseries', 'switch', 'switch2'],
  'halo-infinite': ['pc', 'xboxone', 'xboxseries'],
  hearthstone: ['pc', 'ios', 'android'],
  'hearts-of-iron-4': ['pc', 'ps5', 'xboxseries'],
  'helldivers-2': ['pc', 'ps5', 'xboxseries'],
  'hogwarts-legacy': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'hollow-knight': ['pc', 'ps4', 'xboxone', 'switch'],
  'honkai-star-rail': ['pc', 'ps5', 'ios', 'android'],
  'honor-of-kings': ['ios', 'android'],
  'horizon-forbidden-west': ['pc', 'ps4', 'ps5'],
  'hunt-showdown': ['pc', 'ps5', 'xboxseries'],
  'it-takes-two': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'kingdom-come-2': ['pc', 'ps5', 'xboxseries'],
  'left-4-dead-2': ['pc', 'xbox360'],
  'lethal-company': PC,
  'lies-of-p': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'like-a-dragon-infinite-wealth': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'limbus-company': ['pc', 'ios', 'android'],
  lol: PC,
  'madden-nfl-25': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'magic-arena': ['pc', 'ios', 'android'],
  maplestory: PC,
  'mario-kart-8': ['switch', 'switch2'],
  'marvel-rivals': ['pc', 'ps5', 'xboxseries'],
  'metaphor-refantazio': ['pc', 'ps4', 'ps5', 'xboxseries'],
  minecraft: ['pc', 'ps3', 'ps4', 'ps5', 'xbox360', 'xboxone', 'xboxseries', 'switch', 'switch2', 'psvita', 'wiiu', '3ds', 'ios', 'android'],
  mlb: ['ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  mlbb: ['ios', 'android'],
  'monster-hunter-wilds': ['pc', 'ps5', 'xboxseries'],
  'monster-hunter-world': ['pc', 'ps4', 'xboxone'],
  'mortal-kombat-1': ['pc', 'ps5', 'xboxseries', 'switch'],
  'naraka-bladepoint': ['pc', 'ps5', 'xboxseries'],
  nba2k: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'],
  'need-for-speed-unbound': ['pc', 'ps5', 'xboxseries'],
  'nhl-25': ['ps4', 'ps5', 'xboxone', 'xboxseries'],
  'no-mans-sky': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'old-school-runescape': ['pc', 'ios', 'android'],
  'once-human': ['pc', 'ps5', 'xboxseries'],
  'overwatch-2': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'oxygen-not-included': PC,
  palworld: ['pc', 'ps5', 'xboxone', 'xboxseries'],
  'path-of-exile': ['pc', 'xboxone'],
  'path-of-exile-2': ['pc', 'ps5', 'xboxseries'],
  'payday-2': ['pc', 'ps3', 'ps4', 'xbox360', 'xboxone', 'switch'],
  'payday-3': ['pc', 'ps5', 'xboxseries'],
  peak: PC,
  'persona-3-reload': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch2'],
  'pga-tour-2k23': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'phantom-blade-zero': ['pc', 'ps5'],
  phasmophobia: ['pc', 'ps5', 'xboxseries'],
  'pokemon-unite': ['switch', 'ios', 'android'],
  'project-zomboid': PC,
  pubg: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'pubg-mobile': ['ios', 'android'],
  'r-e-p-o': PC,
  'rainbow-six-siege': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'red-dead': ['pc', 'ps4', 'xboxone'],
  'resident-evil-4': ['pc', 'ps4', 'ps5', 'xboxseries', 'ios', 'switch2'],
  rimworld: ['pc', 'ps4', 'xboxone'],
  roblox: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  'rocket-league': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  rust: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  satisfactory: ['pc', 'ps5', 'xboxseries'],
  'sea-of-thieves': ['pc', 'ps5', 'xboxone', 'xboxseries'],
  sekiro: ['pc', 'ps4', 'xboxone'],
  'sid-meier-s-civilization-vi': ['pc', 'ps4', 'xboxone', 'switch', 'ios', 'android'],
  sifu: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch'],
  'silent-hill-2': ['pc', 'ps5', 'xboxseries'],
  'sims-4': ['pc', 'ps4', 'xboxone', 'ios', 'android'],
  skyrim: ['pc', 'ps3', 'ps4', 'ps5', 'xbox360', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'slay-the-spire': ['pc', 'ps4', 'xboxone', 'switch', 'ios', 'android'],
  'slay-the-spire-2': ['pc', 'ps5', 'xboxseries', 'switch', 'switch2'],
  'smash-bros-ultimate': ['switch', 'switch2'],
  'spider-man-2': ['pc', 'ps5'],
  'stalker-2': ['pc', 'ps5', 'xboxseries'],
  'standoff-2': ['ios', 'android'],
  starcraft: PC,
  'stardew-valley': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'],
  starfield: ['pc', 'xboxseries'],
  stellaris: ['pc', 'ps5', 'xboxseries'],
  'street-fighter-6': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch2'],
  subnautica: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'team-fortress-2': PC,
  'teamfight-tactics': ['pc', 'ios', 'android'],
  'tekken-8': ['pc', 'ps5', 'xboxseries'],
  terraria: ['pc', 'ps3', 'ps4', 'ps5', 'xbox360', 'xboxone', 'xboxseries', 'switch', 'switch2', 'ios', 'android'],
  'the-binding-of-isaac-rebirth': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios'],
  'the-crew-motorfest': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'the-finals': ['pc', 'ps5', 'xboxseries'],
  'the-isle': PC,
  'the-last-of-us-2': ['pc', 'ps4', 'ps5'],
  'the-witcher-3': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'switch2'],
  'titanfall-2': ['pc', 'ps4', 'xboxone'],
  'total-war-warhammer-3': ['pc', 'ps5', 'xboxseries'],
  'uncharted-4': ['pc', 'ps4', 'ps5'],
  valheim: ['pc', 'ps5', 'xboxone', 'xboxseries'],
  valorant: ['pc', 'ps5', 'xboxseries'],
  'valorant-mobile': ['ios', 'android'],
  vrchat: ['pc', 'ps5', 'xboxseries', 'ios', 'android'],
  'war-thunder': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'ios', 'android'],
  wardogs: PC,
  warframe: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  warzone: ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'ios', 'android'],
  'where-winds-meet': ['pc', 'ps5', 'xboxseries', 'ios', 'android'],
  'wild-rift': ['ios', 'android'],
  'world-of-tanks': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'ios', 'android'],
  'world-of-warcraft': PC,
  'world-of-warships': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'ios', 'android'],
  'wuthering-waves': ['pc', 'ps5', 'xboxseries', 'ios', 'android'],
  'wwe-2k24': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries'],
  'wz-mobile': ['ios', 'android'],
  'yu-gi-oh-master-duel': ['pc', 'ps4', 'ps5', 'xboxone', 'xboxseries', 'switch', 'ios', 'android'],
  'zenless-zone-zero': ['pc', 'ps5', 'xboxseries', 'ios', 'android'],
};

// The tokens of one console of the wall.
export function platformsOf(entry) {
  if (!entry || !entry.id) return [];
  return CONSOLE_PLATFORMS[entry.id] || [];
}

// The older server wrote "xbox" for every Xbox console. Where a game has no
// entry of its own, that word is read as the Xbox family it stood for, rather
// than as the original Xbox alone.
const LEGACY = { xbox: ['xbox', 'xboxone', 'xboxseries'] };

// A game's platforms: the catalog's own list when it has one, the server's own
// list read as it stands otherwise. Never a list the data does not give.
export function platformsForGame(gameId, serverPlatforms) {
  const known = GAME_PLATFORMS[String(gameId || '')];
  if (known) return known.slice();
  const given = Array.isArray(serverPlatforms) ? serverPlatforms.map((one) => String(one).toLowerCase()) : [];
  const out = [];
  given.forEach((one) => {
    const tokens = LEGACY[one] || [one];
    tokens.forEach((token) => {
      if (!out.includes(token)) out.push(token);
    });
  });
  return out;
}

// Every token the catalog knows, so a validation can prove each game's list is
// made of real platforms only.
export function knownPlatforms() {
  const all = new Set();
  Object.keys(CONSOLE_PLATFORMS).forEach((id) => CONSOLE_PLATFORMS[id].forEach((one) => all.add(one)));
  MODERN.forEach((one) => all.add(one));
  return Array.from(all).sort();
}
