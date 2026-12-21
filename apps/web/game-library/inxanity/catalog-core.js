// The INXANITY Games acquisition core: one pure, dependency-free mapping from
// the INXANITY Games snapshot (https://www.inxanitylabs.com/games) into the
// AIGAMERIA HTML5 Game Archive schema.
//
// It reads the source's own fields only (title, tags, sources, descriptions,
// phone/multiplayer/saves flags and the data-* attributes of the category
// cards), and the archive's own base records for duplicate matching. It never
// downloads a game, a ROM, an ISO or a BIOS, never copies code and never
// rewrites an archive game: the existing 22 games only receive the new source
// ports and aliases, and the rest become new game records.
//
// The same module runs in the Node importer (scripts/inxanity-import.mjs), in
// the browser tests and in the console's browser merge, so every screen reads
// the same answer.

export const MANIFEST_SCHEMA = 'aigameria.inxanity-manifest/1';
export const EVIDENCE_SCHEMA = 'aigameria.inxanity-evidence/1';
export const PAYLOAD_SCHEMA = 'aigameria.inxanity-archive-payload/1';
export const EVIDENCE_PATH = 'apps/web/game-library/inxanity/evidence.json';

export const INXANITY_SOURCE = {
  name: 'INXANITY Games',
  url: 'https://www.inxanitylabs.com/games',
  data_url: 'https://www.inxanitylabs.com/assets/data/games.3cee31b625b2.json',
  game_url: 'https://www.inxanitylabs.com/games/',
  captured_at: '2026-12-21',
  legal:
    'INXANITY Games links to fan ports and web builds made and hosted by their creators. ' +
    'AIGAMERIA records the links only: it bundles no ROM, ISO, BIOS or game asset and ' +
    'no port license is stated by INXANITY, so every port is legal_status UNVERIFIED.',
};

// The archive platform a source platform token of INXANITY names. A token the
// archive does not know is left out, never mapped to another company's line.
const PLATFORM_BY_TOKEN = {
  pc: 'windows-classic',
  ps2: 'playstation-2',
  psp: 'psp',
  gba: 'game-boy-advance',
  gc: 'nintendo-gamecube',
  gamecube: 'nintendo-gamecube',
  n64: 'nintendo-64',
  wii: 'nintendo-wii',
  xbox360: 'xbox-360',
  xbox: 'xbox-classic',
  nds: 'nintendo-ds',
  ps1: 'playstation',
  dos: 'ms-dos',
  flash: 'browser-html5',
  web: 'browser-html5',
  mobile: 'browser-html5',
};

// A console release named by INXANITY wins over a bare browser token when a
// game names several source platforms.
const TOKEN_PRIORITY = [
  'ps2', 'psp', 'ps1', 'gc', 'wii', 'n64', 'xbox360', 'xbox', 'nds', 'gba',
  'dos', 'pc', 'mobile', 'flash', 'web',
];

// The two console platforms the archive does not hold yet but INXANITY games
// really shipped on. They are additions to the archive's taxonomy, with their
// real hardware facts and zero playable claims until a probe passes.
export const NEW_PLATFORMS = [
  {
    id: 'nintendo-gamecube',
    name: 'Nintendo GameCube',
    aliases: ['GameCube', 'NGC'],
    family: 'Nintendo',
    manufacturer: 'Nintendo',
    release_year: 2001,
    generation: 6,
    handheld: false,
    browser_track: 'browser_candidate',
    notes:
      'Added for the INXANITY Games acquisition: its GameCube browser ports are WebAssembly ' +
      'rebuilds that boot files the player owns; no browser-playable title is claimed until a probe passes.',
  },
  {
    id: 'nintendo-wii',
    name: 'Nintendo Wii',
    aliases: ['Wii'],
    family: 'Nintendo',
    manufacturer: 'Nintendo',
    release_year: 2006,
    generation: 7,
    handheld: false,
    browser_track: 'browser_candidate',
    notes:
      'Added for the INXANITY Games acquisition: its Wii browser ports are WebAssembly rebuilds; ' +
      'no browser-playable title is claimed until a probe passes.',
  },
];

// The 22 INXANITY entries that are the same game as an existing archive record
// (matched by id, title or alias). Their archive record is kept and the
// INXANITY ports are appended to it. The two entries that share a slug or
// title with an archive game but are a different game are in NEW_IDS below.
export const MERGE_INTO = {
  'binding-of-isaac': 'the-binding-of-isaac-repentance-plus',
  'counter-strike': 'counter-strike-1-6',
  'crash-bash': 'crash-bash',
  'diablo': 'diablo',
  'doom-classic': 'doom',
  'f1-06': 'formula-one-06',
  'gta-3': 'grand-theft-auto-iii',
  'god-of-war-chains-of-olympus': 'god-of-war-chains-of-olympus',
  'half-life': 'half-life',
  'halo-ce': 'halo-combat-evolved',
  'lego-island': 'lego-island',
  'minecraft': 'minecraft-1-8-8',
  'nfs-most-wanted': 'need-for-speed-most-wanted',
  'quake': 'quake',
  'quake-2': 'quake-ii',
  'quake-3': 'quake-iii-arena',
  'rtcw': 'return-to-castle-wolfenstein',
  'simpsons-hit-and-run': 'the-simpsons-hit-and-run',
  'ssx-3': 'ssx-3',
  'tekken-5': 'tekken-5',
  'tomb-raider': 'tomb-raider',
  'warcraft-2': 'warcraft-ii',
};

// The INXANITY entries that share a slug with an existing archive game but
// are a different game: DOOM II Multiplayer is not Doom (1993), and Tekken 5:
// Dark Resurrection is not Tekken 5. They get their own game id.
export const NEW_IDS = {
  doom: 'doom-ii-multiplayer',
  'tekken-5-dark-resurrection': 'tekken-5-dark-resurrection',
};

// Two INXANITY entries share an alias whose normalized form is another new
// game's alias on the same platform: 'Portable Ops +' and 'MGSPO+' normalize
// to 'portable ops' and 'mgspo' (the archived deduplicator strips punctuation),
// which belong to Metal Gear Solid: Portable Ops. They are dropped from Plus so
// both games stay distinct records and the archive deduplicator passes.
export const DROP_ALIASES = {
  'metal-gear-solid-portable-ops-plus': ['Portable Ops +', 'MGSPO+'],
};

// exenu hosts both Halo: Combat Evolved and Halo CE Mobile; the archive's
// deduplicator allows only one game per launch URL (except its approved
// WebXash shared launcher). The Halo: Combat Evolved merge owns exenu; the
// mobile game keeps its own hcemobile.com port, so exenu is not duplicated.
export const PORT_CONFLICT_DROP = {
  'halo-ce-mobile': ['https://halo.exenu.co.uk/'],
};

const PLATFORM_ORDER = [
  'windows-classic', 'ms-dos', 'playstation', 'playstation-2', 'playstation-3',
  'playstation-4', 'psp', 'playstation-vita', 'nes', 'snes', 'nintendo-64',
  'nintendo-gamecube', 'nintendo-wii', 'game-boy-advance', 'nintendo-ds',
  'xbox-classic', 'xbox-360', 'sg-1000', 'master-system', 'mega-drive',
  'game-gear', 'sega-saturn', 'atari-2600', 'browser-html5',
];

const TAG_GENRE = {
  action: 'action',
  'action adventure': 'action-adventure',
  'action-adventure': 'action-adventure',
  'action rpg': 'action-adventure',
  adventure: 'adventure',
  'american football': 'sports',
  'anime fighting': 'fighting',
  arcade: 'arcade',
  'basketball': 'sports',
  'battle royale': 'action',
  'boss rush': 'action',
  'bosses': 'action',
  'card game': 'card-game',
  casual: 'casual',
  'city builder': 'simulation',
  'climbing': 'platformer',
  'classic': 'classic',
  'co-op': 'action',
  'colony sim': 'simulation',
  'comedy': 'casual',
  'cozy': 'casual',
  'cricket': 'sports',
  'destructible': 'action',
  'destruction': 'action',
  'dice': 'puzzle',
  'disney': 'adventure',
  'driving': 'racing',
  'escape': 'adventure',
  'falling sand': 'sandbox',
  'fan game': 'action',
  'fan recreation': 'action',
  'fan remake': 'action',
  'farming': 'simulation',
  'fighting': 'fighting',
  'fishing': 'casual',
  'football': 'sports',
  'fps': 'first-person-shooter',
  'hack and slash': 'action',
  'horror': 'horror',
  'indie': 'indie',
  'kart': 'racing',
  'kart racing': 'racing',
  'life sim': 'simulation',
  'management': 'simulation',
  'mashup': 'sandbox',
  'metroidvania': 'metroidvania',
  'mmo': 'role-playing',
  'motorbikes': 'racing',
  'movie game': 'action',
  'movement': 'action',
  'multiplayer': 'multiplayer',
  'music': 'music',
  'need for speed': 'racing',
  'open world': 'open-world',
  'open-world': 'open-world',
  'party': 'party',
  'physics': 'puzzle',
  'pinball': 'arcade',
  'pirates': 'action-adventure',
  'platformer': 'platformer',
  'point and click': 'point-and-click',
  'point-and-click': 'point-and-click',
  'pokémon': 'role-playing',
  'police chase': 'racing',
  'puzzle': 'puzzle',
  'racing': 'racing',
  'racing sim': 'racing',
  'ragdoll': 'puzzle',
  'retro': 'classic',
  'rhythm': 'music',
  'roguelike': 'roguelike',
  'roguelite': 'roguelike',
  'rpg': 'role-playing',
  'run and gun': 'action',
  'runner': 'action',
  'sandbox': 'sandbox',
  'sci-fi': 'action-adventure',
  'sega': 'arcade',
  'shooter': 'first-person-shooter',
  'simulation': 'simulation',
  'skateboarding': 'sports',
  'snowboarding': 'sports',
  'social deduction': 'party',
  'sports': 'sports',
  'story': 'adventure',
  'strategy': 'strategy',
  'superhero': 'action',
  'surf': 'sports',
  'survival': 'survival',
  'survival horror': 'horror',
  'survival-horror': 'horror',
  'tactical': 'strategy',
  'tennis': 'sports',
  'turn-based': 'strategy',
  'tycoon': 'simulation',
  'visual novel': 'adventure',
  'warcraft': 'strategy',
  'wrestling': 'sports',
  'zombies': 'horror',
};

const GENRE_NAMES = {
  action: 'Action',
  'action-adventure': 'Action-adventure',
  adventure: 'Adventure',
  arcade: 'Arcade',
  'card-game': 'Card Game',
  casual: 'Casual',
  classic: 'Classic',
  fighting: 'Fighting',
  'first-person-shooter': 'First-person shooter',
  horror: 'Horror',
  indie: 'Indie',
  metroidvania: 'Metroidvania',
  music: 'Music',
  multiplayer: 'Multiplayer',
  'open-world': 'Open World',
  other: 'Other',
  party: 'Party',
  platformer: 'Platformer',
  'point-and-click': 'Point-and-click adventure',
  puzzle: 'Puzzle',
  racing: 'Racing',
  'role-playing': 'Role-playing game',
  roguelike: 'Roguelike',
  sandbox: 'Sandbox',
  simulation: 'Simulation',
  sports: 'Sports',
  strategy: 'Strategy',
  survival: 'Survival',
};

const STATUSES = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'UNVERIFIED',
  'BROKEN',
  'UNAVAILABLE',
];

const TECHNICAL_TAGS = [
  'needs webgpu',
  'phone + pc',
  'needs your disc',
  'needs a free account',
  'saves',
  'open source',
  'isolated',
  'smooth 60 fps',
  'touch controls',
];

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}
function array(value) {
  return Array.isArray(value) ? value : [];
}
function unique(list) {
  return Array.from(new Set(list.filter(Boolean)));
}
function hostOf(url) {
  const match = /^https?:\/\/([^/?#]+)/i.exec(text(url));
  return match ? match[1].toLowerCase().replace(/^www\./, '') : '';
}
function isYearTag(tag) {
  return /^(19|20)\d{2}$/.test(text(tag));
}
function hasTag(tags, name) {
  return array(tags).some((tag) => text(tag).toLowerCase() === name.toLowerCase());
}
function archiveYear(value) {
  const year = Number(value);
  return Number.isInteger(year) && year >= 1950 && year <= 2026 ? year : null;
}
function parseYear(game) {
  for (const tag of array(game.tags)) {
    if (isYearTag(tag)) {
      const year = archiveYear(tag);
      if (year) return year;
    }
  }
  const hay = [
    game.desc,
    game.blurb,
    ...array(game.about),
  ].join(' ');
  const patterns = [
    /\b(?:the\s+|a\s+)?((?:19|20)\d{2})\s+(?:game|release|original|classic|PC|PS2|PSP|PS1|Wii|GameCube|N64|GBA|Xbox|DOS|PlayStation|flight|racer|shooter|rpg|adventure|fighter|puzzle|platformer)\b/i,
    /\bfrom\s+((?:19|20)\d{2})\b/i,
    /\b((?:19|20)\d{2})\s+(?:slow-motion|top-down|street|noir)\b/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(hay);
    if (match) {
      const year = archiveYear(match[1]);
      if (year) return year;
    }
  }
  return null;
}

// The category pages of INXANITY list one <a class="card" href="/games/slug">
// per game of that category. The slug is read exactly as the page writes it.
export function cardsOf(html) {
  const out = [];
  const tags = /<a\b[^>]*>/g;
  let match;
  while ((match = tags.exec(String(html || '')))) {
    const open = match[0];
    if (!/class="[^"]*\bcard\b/.test(open)) continue;
    const href = /href="\/games\/([^"#?]+)"/.exec(open);
    if (!href) continue;
    const slug = href[1].replace(/\/+$/, '');
    if (slug && !out.includes(slug)) out.push(slug);
  }
  return out;
}

export function categorySets(categoryPages) {
  const pages = categoryPages || {};
  const sets = {
    pc: new Set(cardsOf(pages.pc)),
    ps2: new Set(cardsOf(pages.ps2)),
    psp: new Set(cardsOf(pages.psp)),
    phone: new Set(cardsOf(pages.phone)),
    multiplayer: new Set(cardsOf(pages.multiplayer)),
  };
  return sets;
}

function sourcesOf(game) {
  const out = [];
  const seen = new Set();
  const add = (one) => {
    const url = text(one && one.url);
    if (!url || seen.has(url)) return;
    seen.add(url);
    out.push({
      name: text(one.name) || hostOf(url),
      url,
      platform: text(one.platform),
      down: text(one.down),
      extra: text(one.extra),
      embed: one.embed,
      phone: one.phone === true,
      mp: one.mp === true,
      pad: one.pad === true,
      saves: one.saves === true,
    });
  };
  array(game.sources).forEach(add);
  if (game.url) {
    add({
      name: text(game.by) || hostOf(game.url),
      url: game.url,
      platform: text(game.primaryHub),
      down: game.down ? 'listed by INXANITY as down' : '',
      extra: text(game.availabilityNote),
      embed: game.embed,
      phone: game.phone === true,
      mp: game.mp === true,
      pad: game.pad === true,
      saves: game.saves === true,
    });
  }
  return out;
}

// The live URLs a probe can open for one game: the primary URL first, then the
// other live sources. A source INXANITY marks down is never tested as live.
export function liveCandidatesOf(game) {
  const out = [];
  const add = (url, name, platform) => {
    const value = text(url);
    if (!value || !/^https?:\/\//i.test(value)) return;
    if (out.some((one) => one.url === value)) return;
    out.push({ url: value, name: text(name) || hostOf(value), platform: text(platform) || null });
  };
  const downAll = text(game.down) !== '' && !array(game.sources).some((one) => one && one.url && !text(one.down));
  if (game.url && !downAll) add(game.url, game.by || hostOf(game.url), game.primaryHub);
  for (const source of array(game.sources)) {
    if (!source || !source.url || text(source.down)) continue;
    add(source.url, source.name, source.platform);
  }
  return out;
}

function sourcePlatformTokens(game) {
  const tokens = [];
  const add = (value) => {
    const token = text(value).toLowerCase();
    if (token && !tokens.includes(token)) tokens.push(token);
  };
  array(game.sources).forEach((source) => add(source && source.platform));
  if (game.primaryHub) add(game.primaryHub);
  return tokens;
}

function originalPlatformOf(game, sets) {
  const slug = text(game.slug);
  const tokens = sourcePlatformTokens(game);
  for (const token of TOKEN_PRIORITY) {
    if (!tokens.includes(token)) continue;
    const platform = PLATFORM_BY_TOKEN[token];
    if (platform) return platform;
  }
  if (sets.ps2.has(slug)) return 'playstation-2';
  if (sets.psp.has(slug)) return 'psp';
  if (sets.pc.has(slug)) return 'windows-classic';
  return 'browser-html5';
}

function platformReleasesOf(game, originalPlatform, sets) {
  const slug = text(game.slug);
  const found = new Set();
  for (const token of sourcePlatformTokens(game)) {
    const platform = PLATFORM_BY_TOKEN[token];
    if (platform) found.add(platform);
  }
  if (sets.ps2.has(slug)) found.add('playstation-2');
  if (sets.psp.has(slug)) found.add('psp');
  if (found.size === 0 && sets.pc.has(slug)) found.add('windows-classic');
  found.add(originalPlatform);
  const ordered = Array.from(found).sort(
    (a, b) =>
      (PLATFORM_ORDER.indexOf(a) === -1 ? 99 : PLATFORM_ORDER.indexOf(a)) -
      (PLATFORM_ORDER.indexOf(b) === -1 ? 99 : PLATFORM_ORDER.indexOf(b)) ||
      a.localeCompare(b)
  );
  return ordered.map((platform) => ({
    platform,
    release_year: null,
    is_original: platform === originalPlatform,
    region: null,
    notes: null,
  }));
}

export function genresOf(game) {
  const found = [];
  for (const tag of array(game.tags)) {
    const key = text(tag).toLowerCase();
    if (TECHNICAL_TAGS.includes(key)) continue;
    const genre = TAG_GENRE[key];
    if (genre && !found.includes(genre)) found.push(genre);
  }
  if (!found.length) found.push('other');
  return found;
}

function searchText(game, source) {
  return [
    game.title,
    game.desc,
    game.seo,
    game.blurb,
    ...array(game.about),
    ...array(game.tags),
    ...array(game.kw),
    game.note,
    game.availabilityNote,
    source && source.name,
    source && source.extra,
    source && source.engine,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function runtimeOf(game, source, sets) {
  const slug = text(game.slug);
  const hay = searchText(game, source);
  const tags = array(game.tags).map((tag) => text(tag).toLowerCase());
  const enginePhrase =
    /on (?:the )?([A-Za-z0-9][\w .+-]{1,40}?) engine/i.exec(hay) ||
    /(?:built|rebuilt|ported) (?:from|on) (?:its |the )?([A-Za-z0-9][\w .+-]{1,40}?) (?:decompilation|source)/i.exec(hay);
  const webgpu = tags.includes('needs webgpu') || /\bwebgpu\b/i.test(hay);
  const webassembly =
    /\bwebassembly\b|\bwasm\b|wasm\.rip|wasmarcade|recomp|decompil|emulator|emulation|pcsx2|js-dos|dosbox/i.test(hay) ||
    /wasm/i.test(text(source && source.name));
  const webgl = /\bwebgl2?\b/i.test(hay);
  const canvas = /\bcanvas\b/i.test(hay);
  const needsDisc = tags.includes('needs your disc');
  const needsAccount = tags.includes('needs a free account') || /\bfree account\b|\bneeds? (?:a |an )?account\b/i.test(hay);
  const needsFiles =
    needsDisc ||
    /\bneeds? (?:the )?(?:original )?game files\b|\brequires? (?:the )?(?:original )?game files\b|\bthe files? (?:of|from) (?:the )?copy you own\b|\byour own copy\b|\bown copy\b|\bneeds? (?:your )?own files\b/i.test(hay);
  const saves = game.saves === true || tags.includes('saves');
  const size = /(\d+(?:\.\d+)?)\s*(mb|gb)\b/i.exec(hay);
  const memoryHint = size ? `${size[1]} ${size[2].toUpperCase()}` : null;
  const keyboard =
    /\bkeyboard\b|\bwasd\b|\barrow keys\b/i.test(hay) || Object.prototype.hasOwnProperty.call(game, 'keys');
  const gamepad =
    game.pad === true || (source && source.pad === true) || /\bcontroller\b|\bgamepad\b/i.test(hay);
  const touch =
    sets.phone.has(slug) || game.phone === true || /\btouch\b|\bon (?:a |your )?phone\b/i.test(hay);
  const fullscreen = /\bfullscreen\b|\bfull-screen\b/i.test(hay);
  const mobile = sets.phone.has(slug) || game.phone === true;
  const multiplayer = sets.multiplayer.has(slug) || game.mp === true || (source && source.mp === true);
  const technology = ['HTML5', 'JavaScript'];
  if (webassembly) technology.push('WebAssembly');
  if (webgpu) technology.push('WebGPU');
  if (webgl) technology.push('WebGL');
  if (canvas) technology.push('Canvas');
  if (multiplayer && /\bwebsocket\b/i.test(hay)) technology.push('WebSockets');
  let engine = enginePhrase ? `${enginePhrase[1].trim()} engine` : null;
  if (!engine && /pcsx2/i.test(hay)) engine = 'PCSX2 (WebAssembly)';
  if (!engine && /\bjs-dos\b|\bdosbox\b/i.test(hay)) engine = 'DOSBox (WebAssembly)';
  if (!engine && /\bemulator\b|\bemulation\b|playtab/i.test(hay)) engine = 'browser emulator';
  if (!engine && /\brecompil/i.test(hay)) engine = 'static recompilation (WebAssembly)';
  if (!engine && /\bdecompil/i.test(hay)) engine = 'decompilation rebuild (WebAssembly)';
  if (!engine && /\bruffle\b/i.test(hay)) engine = 'Ruffle (Flash)';
  return {
    engine,
    technology,
    webassembly,
    webgpu,
    webgl,
    canvas,
    needsFiles,
    needsDisc,
    needsAccount,
    saves,
    memoryHint,
    keyboard,
    gamepad,
    touch,
    mobile,
    multiplayer,
    fullscreen,
  };
}

function portOf(game, source, runtime, sets, pageUrl) {
  const slug = text(game.slug);
  const live = Boolean(source && source.url);
  const url = live ? source.url : '';
  const needsAssets = live && runtime.needsFiles;
  const technology = runtime.technology.slice();
  const controller = [];
  if (runtime.keyboard) controller.push('keyboard');
  if (runtime.gamepad) controller.push('gamepad');
  if (runtime.mobile) controller.push('touch');
  if (/\bmouse\b|\bclick\b|\baim\b/i.test(searchText(game, source))) controller.push('mouse');
  const knownIssues = [];
  if (hasTag(game.tags, 'Needs WebGPU')) {
    knownIssues.push('INXANITY marks this port as needing WebGPU in the browser.');
  }
  if (runtime.needsAccount) {
    knownIssues.push('INXANITY says this port needs a free account on the game\'s own site.');
  }
  if (runtime.needsFiles) {
    knownIssues.push(
      runtime.needsDisc
        ? 'INXANITY marks this port "Needs your disc": the game files from the copy you own are required.'
        : 'INXANITY says this port needs the game files from the copy you own.'
    );
  }
  if (source && source.down) knownIssues.push(`INXANITY marks this source down: ${source.down}`);
  const notes = [`Imported from INXANITY Games (${pageUrl}).`];
  if (source && source.extra) notes.push(source.extra);
  const assetRequirements = runtime.needsFiles
    ? [
        runtime.needsDisc
          ? 'The game disc and files from the copy you own (INXANITY marks this port "Needs your disc").'
          : 'The game files from the copy you own; AIGAMERIA bundles none of them.',
      ]
    : [];
  const status = live ? (needsAssets ? 'NEEDS_ASSETS' : 'EXTERNAL_ONLY') : 'UNAVAILABLE';
  return {
    name: (source && source.name) || text(game.by) || hostOf(url) || 'INXANITY Games page',
    source_url: url || pageUrl,
    source_repository: null,
    technology: technology.length ? technology : ['HTML5', 'JavaScript'],
    engine: runtime.engine || null,
    launch_url: live ? url : null,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: controller,
    keyboard_support: runtime.keyboard ? true : null,
    gamepad_support: runtime.gamepad ? true : null,
    touch_support: runtime.touch ? true : null,
    fullscreen_supported: runtime.fullscreen ? true : null,
    mobile_support: runtime.mobile ? true : null,
    desktop_support: live ? true : null,
    requires_internet: live ? true : null,
    license: 'UNVERIFIED',
    legal_status: 'UNVERIFIED',
    asset_requirements: assetRequirements,
    verification_status: status,
    last_verified: null,
    known_issues: unique(knownIssues),
    test_report: null,
    web_port_release_year: null,
    notes: unique(notes),
  };
}

function repositoryHints(game) {
  const out = [];
  for (const source of array(game.sources)) {
    const url = text(source && source.url);
    if (!url) continue;
    const github = /^https:\/\/github\.com\/([^/]+)\/([^/#?]+)/i.exec(url);
    if (github) {
      const repo = `https://github.com/${github[1]}/${github[2].replace(/\.git$/i, '')}`;
      if (!out.some((one) => one.repository === repo)) {
        out.push({ repository: repo, source_url: url, kind: 'listed on GitHub' });
      }
      continue;
    }
    const pages = /^https:\/\/([a-z0-9-]+)\.github\.io\/([^/#?]+)/i.exec(url);
    if (pages) {
      const path = pages[2].replace(/\.html?$/i, '');
      const repo = `https://github.com/${pages[1]}/${path || pages[1] + '.github.io'}`;
      if (!out.some((one) => one.repository === repo)) {
        out.push({ repository: repo, source_url: url, kind: 'GitHub Pages candidate' });
      }
    }
  }
  return out;
}

function targetIdOf(slug, baseGameIds) {
  if (NEW_IDS[slug]) return NEW_IDS[slug];
  if (MERGE_INTO[slug]) return MERGE_INTO[slug];
  return slug;
}

function aliasSetOf(game, slug, title) {
  const aliases = [];
  const drop = array(DROP_ALIASES[slug]).map((one) => one.toLowerCase());
  const add = (value) => {
    const one = text(value);
    if (!one) return;
    const lower = one.toLowerCase();
    if (drop.includes(lower)) return;
    if (lower === text(title).toLowerCase()) return;
    if (lower === slug.toLowerCase()) return;
    if (!aliases.some((seen) => seen.toLowerCase() === lower)) aliases.push(one);
  };
  array(game.aka).forEach(add);
  return aliases;
}

export function evidenceFor(evidence, gameId) {
  const games = evidence && evidence.games && typeof evidence.games === 'object' ? evidence.games : {};
  return games[gameId] || null;
}

// The one place a real probe result changes a port: only the URL the probe
// opened is upgraded, and only to the verdict it measured. Nothing is invented.
export function applyEvidenceToPort(port, gameId, evidence, at) {
  const record = evidenceFor(evidence, gameId);
  if (!record || !text(record.url)) return port;
  const tested = text(record.url);
  if (tested !== text(port.launch_url) && tested !== text(port.source_url)) return port;
  const verifiedAt = text(record.at) || text(evidence && evidence.at) || text(at);
  const report = text(record.report) || EVIDENCE_PATH;
  const verdict = text(record.verdict).toUpperCase();
  const reason = text(record.reason);
  if (verdict === 'PLAYABLE' || verdict === 'PARTIALLY_PLAYABLE') {
    const notes = verdict === 'PLAYABLE' ? [] : [`Probe note: ${reason || 'the frame rendered the game, but not every check passed.'}`];
    const limitations = array(record.limitations).map(text).filter(Boolean);
    return {
      ...port,
      launch_url: tested,
      verification_status: verdict,
      iframe_supported: record.iframe_supported === true ? true : record.iframe_supported === false ? false : true,
      last_verified: verifiedAt || port.last_verified || null,
      test_report: report,
      known_issues: unique([...array(port.known_issues), ...notes, ...limitations]),
    };
  }
  if (verdict === 'BROKEN' || verdict === 'FAILED') {
    return {
      ...port,
      verification_status: 'BROKEN',
      last_verified: verifiedAt || port.last_verified || null,
      test_report: report,
      known_issues: unique([
        ...array(port.known_issues),
        `Playwright probe failed: ${reason || 'the page did not play inside AIGAMERIA'}`,
      ]),
    };
  }
  if (verdict === 'EXTERNAL_ONLY') {
    return {
      ...port,
      verification_status: 'EXTERNAL_ONLY',
      launch_url: tested,
      launch_method: 'external',
      iframe_supported: record.iframe_supported === false ? false : port.iframe_supported,
      last_verified: verifiedAt || port.last_verified || null,
      test_report: report,
      known_issues: unique([
        ...array(port.known_issues),
        `Frame probe: ${reason || 'the game did not render inside a frame of AIGAMERIA'}`,
      ]),
    };
  }
  if (verdict === 'NEEDS_ASSETS') {
    return {
      ...port,
      verification_status: 'NEEDS_ASSETS',
      last_verified: verifiedAt || port.last_verified || null,
      test_report: report,
      asset_requirements: array(port.asset_requirements).length
        ? port.asset_requirements
        : ['The game files from the copy you own.'],
      known_issues: unique([
        ...array(port.known_issues),
        `Playwright probe: ${reason || 'the port asks for the game files before it plays.'}`,
      ]),
    };
  }
  if (verdict === 'UNAVAILABLE') {
    return {
      ...port,
      launch_url: null,
      verification_status: 'UNAVAILABLE',
      iframe_supported: null,
      last_verified: verifiedAt || port.last_verified || null,
      test_report: report,
      known_issues: unique([
        ...array(port.known_issues),
        `Playwright probe: ${reason || 'the source is unavailable.'}`,
      ]),
    };
  }
  return port;
}

function bump(counts, key) {
  counts[key] = (counts[key] || 0) + 1;
}

function sortObject(object) {
  return Object.fromEntries(Object.keys(object).sort().map((key) => [key, object[key]]));
}

function platformEntry(id, base) {
  const template = NEW_PLATFORMS.find((one) => one.id === id);
  if (!template) return base;
  return {
    ...template,
    stats: {
      id: template.id,
      name: template.name,
      family: template.family,
      release_year: template.release_year,
      browser_track: template.browser_track,
      game_count: 0,
      web_port_count: 0,
      browser_playable_games: 0,
      browser_playable_web_ports: 0,
      browser_partial_games: 0,
      browser_partial_web_ports: 0,
    },
  };
}

export function buildInxanityCatalog(options = {}) {
  const snapshot = options.snapshot || {};
  const sourceGames = Array.isArray(snapshot.games) ? snapshot.games : [];
  const archive = options.archive || {};
  const basePlatforms = Array.isArray(archive.platforms) ? archive.platforms : [];
  const baseGames = Array.isArray(archive.games) ? archive.games : [];
  const baseGenres = Array.isArray(archive.genres) ? archive.genres : [];
  const evidence = options.evidence || null;
  const fetchedAt = text(options.fetchedAt) || text(INXANITY_SOURCE.captured_at);
  const sets = categorySets(options.categories);

  const basePlatformIds = new Set(basePlatforms.map((one) => text(one && one.id)));
  const baseGameIds = new Set(baseGames.map((one) => text(one && one.id)));
  const baseGenreIds = new Set(baseGenres.map((one) => text(one && (one.id || one.name))));
  const baseGamesById = new Map(baseGames.map((one) => [text(one && one.id), one]));

  const games = [];
  const merges = [];
  const analysis = [];
  const targets = [];
  const usedPlatforms = new Set();
  const genreUse = new Map();
  const runtimeCounts = {};
  const requirementCounts = {};
  const statusCounts = {};
  const categoryCounts = {
    pc: sets.pc.size,
    ps2: sets.ps2.size,
    psp: sets.psp.size,
    phone: sets.phone.size,
    multiplayer: sets.multiplayer.size,
  };
  const categorySlugs = {
    pc: new Set(sets.pc),
    ps2: new Set(sets.ps2),
    psp: new Set(sets.psp),
    phone: new Set(sets.phone),
    multiplayer: new Set(sets.multiplayer),
  };

  let newCount = 0;
  let mergeCount = 0;
  let livePortCount = 0;
  let unavailablePortCount = 0;
  let needsAssetCount = 0;

  for (const game of sourceGames) {
    const slug = text(game && game.slug);
    if (!slug) continue;
    const title = text(game.title) || slug;
    const pageUrl = `${INXANITY_SOURCE.game_url}${slug}`;
    const targetId = targetIdOf(slug, baseGameIds);
    const isMerge = !NEW_IDS[slug] && baseGameIds.has(targetId);
    const liveCandidates = liveCandidatesOf(game);
    const originalPlatform = originalPlatformOf(game, sets);
    const platformReleases = platformReleasesOf(game, originalPlatform, sets);
    const genres = genresOf(game);
    const year = parseYear(game);
    const portList = [];
    const candidateRuntime = liveCandidates.map((candidate) => ({
      candidate,
      runtime: runtimeOf(game, candidate, sets),
    }));
    const primaryRuntime = candidateRuntime[0];
    const fallbackRuntime = runtimeOf(game, null, sets);
    const runtime = primaryRuntime ? primaryRuntime.runtime : fallbackRuntime;
    let madePorts = candidateRuntime.length
      ? candidateRuntime.map(({ candidate, runtime: one }) =>
          applyEvidenceToPort(
            portOf(game, candidate, one, sets, pageUrl),
            targetId,
            evidence,
            fetchedAt
          )
        )
      : [
          applyEvidenceToPort(
            portOf(game, null, fallbackRuntime, sets, pageUrl),
            targetId,
            evidence,
            fetchedAt
          ),
        ];
    const dropUrls = PORT_CONFLICT_DROP[targetId] || [];
    if (dropUrls.length) {
      const kept = madePorts.filter(
        (port) => !dropUrls.includes(text(port.launch_url)) && !dropUrls.includes(text(port.source_url))
      );
      if (kept.length) madePorts = kept;
    }
    for (const port of madePorts) {
      if (port.verification_status === 'UNAVAILABLE') unavailablePortCount += 1;
      else {
        livePortCount += 1;
        if (port.verification_status === 'NEEDS_ASSETS') needsAssetCount += 1;
      }
      bump(statusCounts, port.verification_status);
      if (port.engine) bump(runtimeCounts, port.engine);
      if (runtime.webassembly) bump(runtimeCounts, 'WebAssembly');
      if (runtime.webgpu) bump(runtimeCounts, 'WebGPU');
      if (runtime.webgl) bump(runtimeCounts, 'WebGL');
      if (runtime.needsFiles) bump(requirementCounts, 'required_files');
      if (runtime.needsAccount) bump(requirementCounts, 'free_account');
      if (runtime.saves) bump(requirementCounts, 'saves');
    }

    for (const platform of platformReleases) usedPlatforms.add(platform.platform);
    for (const genre of genres) genreUse.set(genre, (genreUse.get(genre) || 0) + 1);

    const aliasList = aliasSetOf(game, slug, title);
    const evidenceRecord = evidenceFor(evidence, targetId);
    const analysisEntry = {
      slug,
      game_id: targetId,
      title,
      action: isMerge ? 'merge' : 'new',
      page_url: pageUrl,
      categories: {
        pc: sets.pc.has(slug),
        ps2: sets.ps2.has(slug),
        psp: sets.psp.has(slug),
        phone: sets.phone.has(slug),
        multiplayer: sets.multiplayer.has(slug),
      },
      flags: {
        datasetPhone: game.phone === true,
        datasetMultiplayer: game.mp === true,
        saves: game.saves === true,
        isolated: game.isolated === true || text(game.isolated),
        needsWebgpu: hasTag(game.tags, 'Needs WebGPU'),
        needsDisc: hasTag(game.tags, 'Needs your disc'),
        needsAccount: hasTag(game.tags, 'Needs a free account'),
        webgpu: runtime.webgpu,
        webassembly: runtime.webassembly,
        webgl: runtime.webgl,
        requiredFiles: runtime.needsFiles,
        account: runtime.needsAccount,
        mobileSupport: runtime.mobile,
        multiplayerSupport: runtime.multiplayer,
      },
      version: null,
      runtime: {
        engine: runtime.engine,
        technology: runtime.technology,
        memoryHint: runtime.memoryHint,
        launchMethod: 'external',
        keyboard: runtime.keyboard,
        gamepad: runtime.gamepad,
        touch: runtime.touch,
        fullscreen: runtime.fullscreen,
        saves: runtime.saves,
      },
      source: {
        by: text(game.by),
        url: text(game.url),
        down: text(game.down),
        availabilityNote: text(game.availabilityNote),
        note: text(game.note),
        sources: sourcesOf(game).map((one) => ({
          name: one.name,
          url: one.url,
          platform: one.platform || null,
          down: one.down || null,
          embed: one.embed === false ? false : one.embed === true ? true : null,
          phone: one.phone || null,
          mp: one.mp || null,
          pad: one.pad || null,
          saves: one.saves || null,
        })),
      },
      repository_hints: repositoryHints(game),
      description: text(game.desc),
      blurb: text(game.blurb),
      about: array(game.about).map(text).filter(Boolean),
      tags: array(game.tags).map(text).filter(Boolean),
      aliases: aliasList,
      original_platform: originalPlatform,
      platform_releases: platformReleases.map((release) => release.platform),
      original_release_year: year,
      genre: genres,
      candidates: liveCandidates,
      probe: evidenceRecord
        ? {
            verdict: text(evidenceRecord.verdict),
            url: text(evidenceRecord.url),
            reason: text(evidenceRecord.reason),
            screenshot: text(evidenceRecord.screenshot),
            mobile: evidenceRecord.mobile || null,
          }
        : null,
    };
    analysis.push(analysisEntry);

    const targetJson = {
      slug,
      game_id: targetId,
      title,
      action: isMerge ? 'merge' : 'new',
      urls: liveCandidates.map((one) => one.url),
      phone: runtime.mobile,
      multiplayer: runtime.multiplayer,
      saves: runtime.saves,
      needs_assets: runtime.needsFiles || !liveCandidates.length,
      unavailable: liveCandidates.length === 0,
      down: text(game.down) || null,
    };
    targets.push(targetJson);

    if (isMerge) {
      const base = baseGamesById.get(targetId) || {};
      const existingUrls = new Set([
        ...array(base.web_ports).flatMap((port) => [text(port && port.launch_url), text(port && port.source_url)]),
      ]);
      const addedPorts = madePorts.filter((port) => {
        const urls = [text(port.launch_url), text(port.source_url)].filter(Boolean);
        return urls.some((url) => !existingUrls.has(url));
      });
      const aliases = aliasList.filter((alias) => {
        const lower = alias.toLowerCase();
        if (lower === text(base.title).toLowerCase()) return false;
        if (lower === text(base.id).toLowerCase()) return false;
        return !array(base.aliases).some((one) => text(one).toLowerCase() === lower);
      });
      const merge = {
        game_id: targetId,
        slug,
        title,
        page_url: pageUrl,
        aliases,
        web_ports: addedPorts,
        notes: [`INXANITY Games: ${pageUrl} (${title}) adds this source port to the existing archive game.`],
      };
      merges.push(merge);
      mergeCount += 1;
    } else {
      const record = {
        id: targetId,
        title,
        aliases: unique([...(targetId !== slug && !baseGameIds.has(slug) ? [slug] : []), ...aliasList]),
        developer: null,
        publisher: null,
        original_release_year: year,
        genre: genres,
        original_platform: originalPlatform,
        platform_releases: platformReleases,
        web_ports: madePorts,
        artwork: [],
        legal_status: 'UNVERIFIED',
        notes: [
          `Imported from INXANITY Games: ${pageUrl}`,
          ...(text(game.note) ? [text(game.note)] : []),
          ...(text(game.blurb) ? [text(game.blurb)] : []),
        ],
      };
      games.push(record);
      newCount += 1;
    }
  }

  const platformAdditions = Array.from(usedPlatforms)
    .filter((id) => !basePlatformIds.has(id))
    .map((id) => platformEntry(id, null))
    .filter(Boolean);
  const genreAdditions = Array.from(genreUse.keys())
    .filter((id) => !baseGenreIds.has(id))
    .sort()
    .map((id) => ({
      id,
      name: GENRE_NAMES[id] || id.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
      game_count: genreUse.get(id) || 0,
    }));

  // The platform stats of the two additions count the INXANITY games the
  // merged catalog really carries, after the evidence upgraded their ports.
  const allCatalogGames = [
    ...games,
    ...merges.map((merge) => ({
      id: merge.game_id,
      web_ports: merge.web_ports,
      platform_releases: array(baseGamesById.get(merge.game_id) && baseGamesById.get(merge.game_id).platform_releases),
    })),
  ];
  for (const platform of platformAdditions) {
    const onPlatform = allCatalogGames.filter((game) => {
      const releases = array(game.platform_releases).map((one) => text(one && one.platform));
      if (releases.includes(platform.id)) return true;
      const base = baseGamesById.get(game.id);
      const baseReleases = array(base && base.platform_releases).map((one) => text(one && one.platform));
      return baseReleases.includes(platform.id);
    });
    const ports = onPlatform.flatMap((game) => array(game.web_ports));
    platform.stats.game_count = onPlatform.length;
    platform.stats.web_port_count = ports.length;
    platform.stats.browser_playable_games = onPlatform.filter((game) =>
      array(game.web_ports).some((port) => port.verification_status === 'PLAYABLE')
    ).length;
    platform.stats.browser_playable_web_ports = ports.filter((port) => port.verification_status === 'PLAYABLE').length;
    platform.stats.browser_partial_games = onPlatform.filter((game) =>
      array(game.web_ports).some((port) => port.verification_status === 'PARTIALLY_PLAYABLE')
    ).length;
    platform.stats.browser_partial_web_ports = ports.filter((port) => port.verification_status === 'PARTIALLY_PLAYABLE').length;
  }

  const evidenceGames = evidence && evidence.games && typeof evidence.games === 'object' ? evidence.games : {};
  const evidenceRows = Object.values(evidenceGames).filter((row) => row && typeof row === 'object');
  const evidenceEntries = Object.keys(evidenceGames);
  const evidenceSummary = {
    present: evidenceRows.length > 0,
    at: text(evidence && evidence.at) || null,
    run: evidence && evidence.run ? evidence.run : null,
    targets: evidenceRows.length,
    tested: evidenceRows.filter(
      (row) => text(row.url) || array(row.attempts).length > 0
    ).length,
    playable: 0,
    partially_playable: 0,
    external_only: 0,
    broken: 0,
    unavailable: 0,
    needs_assets: 0,
    mobile_tested: 0,
    mobile_playable: 0,
    with_screenshot: 0,
  };
  for (const record of evidenceRows) {
    const verdict = text(record.verdict).toUpperCase();
    if (verdict === 'PLAYABLE') evidenceSummary.playable += 1;
    else if (verdict === 'PARTIALLY_PLAYABLE') evidenceSummary.partially_playable += 1;
    else if (verdict === 'EXTERNAL_ONLY') evidenceSummary.external_only += 1;
    else if (verdict === 'BROKEN' || verdict === 'FAILED') evidenceSummary.broken += 1;
    else if (verdict === 'UNAVAILABLE') evidenceSummary.unavailable += 1;
    else if (verdict === 'NEEDS_ASSETS') evidenceSummary.needs_assets += 1;
    if (record.mobile && record.mobile.tested) {
      evidenceSummary.mobile_tested += 1;
      if (record.mobile.verdict === 'PLAYABLE' || record.mobile.verdict === 'PARTIALLY_PLAYABLE') {
        evidenceSummary.mobile_playable += 1;
      }
    }
    if (text(record.screenshot)) evidenceSummary.with_screenshot += 1;
  }
  void evidenceEntries;

  const counts = {
    source_games: sourceGames.length,
    categories: categoryCounts,
    archive_base_platforms: basePlatforms.length,
    archive_base_games: baseGames.length,
    matched_existing_games: mergeCount,
    new_games: newCount,
    catalog_games: newCount + mergeCount,
    archive_games_after_merge: baseGames.length + newCount,
    platform_additions: platformAdditions.length,
    genre_additions: genreAdditions.length,
    live_web_ports: livePortCount,
    unavailable_web_ports: unavailablePortCount,
    needs_assets_web_ports: needsAssetCount,
    total_web_ports_added: livePortCount + unavailablePortCount,
    source_no_url: targets.filter((one) => one.unavailable).length,
    phone_games: targets.filter((one) => one.phone).length,
    multiplayer_games: targets.filter((one) => one.multiplayer).length,
    saves_games: targets.filter((one) => one.saves).length,
    needs_webgpu_games: analysis.filter((one) => one.flags.needsWebgpu).length,
    required_files_games: analysis.filter((one) => one.flags.requiredFiles).length,
    free_account_games: analysis.filter((one) => one.flags.account).length,
    probe_targets: targets.filter((one) => one.urls.length > 0).length,
    probe_urls: targets.reduce((sum, one) => sum + one.urls.length, 0),
  };

  const statusAfter = sortObject(statusCounts);
  const catalogs = {
    schema_version: MANIFEST_SCHEMA,
    generated_at: fetchedAt,
    source: { ...INXANITY_SOURCE },
    counts,
    platforms: platformAdditions,
    genres: genreAdditions,
    games,
    merges,
    targets,
    evidence: evidenceSummary,
    statuses: statusAfter,
    runtimes: sortObject(runtimeCounts),
    requirements: sortObject(requirementCounts),
  };

  const report = {
    schema_version: 'aigameria.inxanity-acquisition-report/1',
    generated_at: fetchedAt,
    source: { ...INXANITY_SOURCE },
    counts,
    category_counts: categoryCounts,
    statuses: statusAfter,
    runtimes: sortObject(runtimeCounts),
    requirements: sortObject(requirementCounts),
    evidence: evidenceSummary,
    analysis,
    merges: merges.map((merge) => ({
      game_id: merge.game_id,
      slug: merge.slug,
      title: merge.title,
      aliases: merge.aliases,
      added_ports: merge.web_ports.length,
    })),
    new_game_ids: games.map((game) => game.id),
    platform_additions: platformAdditions,
    genre_additions: genreAdditions,
  };

  return { catalog: catalogs, report };
}

export function inxanityProblems(catalog, base) {
  const problems = [];
  const basePlatformIds = new Set(array(base && base.platforms).map((one) => text(one && one.id)));
  const baseGameIds = new Set(array(base && base.games).map((one) => text(one && one.id)));
  const platforms = new Set([
    ...basePlatformIds,
    ...array(catalog && catalog.platforms).map((one) => text(one && one.id)),
  ]);
  const ids = new Set();
  const titles = new Map();
  const checkPort = (owner, port, index) => {
    const status = text(port && port.verification_status).toUpperCase();
    if (!STATUSES.includes(status)) problems.push(`${owner} port ${index} has status ${status || '(none)'}`);
    if (!array(port && port.technology).length) problems.push(`${owner} port ${index} has no technology`);
    if ((status === 'PLAYABLE' || status === 'PARTIALLY_PLAYABLE') && !text(port && port.launch_url)) {
      problems.push(`${owner} port ${index} claims ${status} with no launch URL`);
    }
    if (status === 'PLAYABLE' || status === 'PARTIALLY_PLAYABLE') {
      if (!text(port && port.last_verified)) problems.push(`${owner} port ${index} claims ${status} with no verification date`);
      if (!text(port && port.test_report)) problems.push(`${owner} port ${index} claims ${status} with no test report`);
    }
    if (status === 'EXTERNAL_ONLY' && !text(port && port.launch_url)) {
      problems.push(`${owner} port ${index} is EXTERNAL_ONLY with no launch URL`);
    }
    if (status === 'NEEDS_ASSETS' && !array(port && port.asset_requirements).length) {
      problems.push(`${owner} port ${index} is NEEDS_ASSETS with no asset requirement`);
    }
  };
  for (const game of array(catalog && catalog.games)) {
    const id = text(game && game.id);
    if (!id) problems.push('a new game has no id');
    else if (ids.has(id)) problems.push(`${id} is listed twice`);
    else if (baseGameIds.has(id)) problems.push(`${id} collides with an existing archive game id`);
    ids.add(id);
    const title = text(game && game.title);
    if (!title) problems.push(`${id} has no title`);
    else {
      const key = title.toLowerCase();
      if (titles.has(key)) problems.push(`${id} repeats the title of ${titles.get(key)}`);
      titles.set(key, id);
    }
    if (!array(game && game.genre).length) problems.push(`${id} has no genre`);
    const on = new Set();
    const add = (value) => {
      const one = text(value);
      if (one) on.add(one);
    };
    array(game && game.platform_releases).forEach((release) => add(release && release.platform));
    add(game && game.original_platform);
    if (!on.size) problems.push(`${id} names no platform`);
    on.forEach((platform) => {
      if (!platforms.has(platform)) problems.push(`${id} names platform ${platform}, which neither the archive nor the additions list`);
    });
    if (!on.has(text(game && game.original_platform))) {
      problems.push(`${id} has no original_platform release line`);
    }
    array(game && game.web_ports).forEach((port, index) => checkPort(id, port, index));
  }
  for (const merge of array(catalog && catalog.merges)) {
    const id = text(merge && merge.game_id);
    if (!baseGameIds.has(id)) problems.push(`${id} merge target is not an existing archive game`);
    array(merge && merge.web_ports).forEach((port, index) => checkPort(`${id} merge`, port, index));
  }
  const evidence = catalog && catalog.evidence;
  if (evidence && evidence.present) {
    if (evidence.playable > 0 && !evidence.with_screenshot && evidence.tested === 0) {
      problems.push('the evidence claims playable games without a test');
    }
  }
  const counts = (catalog && catalog.counts) || {};
  if (Number(counts.source_games) !== Number(counts.new_games) + Number(counts.matched_existing_games)) {
    problems.push('the source games are not the sum of the new and matched games');
  }
  if (counts.source_games !== 306) problems.push(`the INXANITY snapshot holds ${counts.source_games} games, not 306`);
  return problems;
}
