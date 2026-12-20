// The gaming manufacturers of the wall's first view, each with its own drawn
// company mark (original artwork, no copied logos or stock images) and the
// consoles that belong to it. Every console of the catalog belongs to one
// manufacturer and only one, so every console stays reachable from here and no
// console is shown under another company's name.
//
// A platform the maker did not build is its own maker here: MSX is ASCII /
// Microsoft's, the 3DO is Panasonic's, the WonderSwan is Bandai's, GOG is CD
// Projekt's, the Epic Games launcher is Epic's and the PC desktop is the PC's.

const MARK_ATTR = 'viewBox="0 0 240 80" fill="none" aria-hidden="true" focusable="false"';
const WORD = 'text-anchor="middle" font-family="\'Helvetica Neue\', Arial, sans-serif" font-weight="800" fill="currentColor"';

export const MAKERS = [
  {
    id: 'sony',
    name: 'Sony PlayStation',
    storeTitle: 'PlayStation',
    accent: '#3d7dff',
    consoles: ['ps1', 'ps2', 'ps3', 'ps4', 'ps5', 'psp', 'psvita'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="36" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" letter-spacing="8" fill="currentColor">SONY</text>
      <text x="120" y="66" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="18" font-weight="800" font-style="italic" letter-spacing="0.5" fill="currentColor">PlayStation</text>
    </svg>`,
  },
  {
    id: 'microsoft',
    name: 'Microsoft Xbox',
    storeTitle: 'Xbox',
    accent: '#59b947',
    consoles: ['xbox', 'xbox360', 'xboxone', 'xboxseries'],
    mark: `<svg ${MARK_ATTR}>
      <circle cx="120" cy="26" r="16" stroke="currentColor" stroke-width="3.2"/>
      <path d="M110 17 C115 21 118 24 120 27 C122 30 125 33 130 37" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M130 17 C125 21 122 24 120 27 C118 30 115 33 110 37" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
      <text x="120" y="70" text-anchor="middle" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="20" font-weight="800" letter-spacing="6" fill="currentColor">XBOX</text>
    </svg>`,
  },
  {
    id: 'sega',
    name: 'SEGA',
    storeTitle: 'SEGA',
    accent: '#2f7bff',
    consoles: ['sg1000', 'mastersystem', 'genesis', 'megadrive', 'gamegear', 'segacd', 'sega32x', 'saturn', 'dreamcast'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="54" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="40" font-weight="900" font-style="italic" letter-spacing="9" fill="currentColor">SEGA</text>
      <path d="M58 64 H182" stroke="currentColor" stroke-width="3"/>
    </svg>`,
  },
  {
    id: 'nintendo',
    name: 'Nintendo',
    storeTitle: 'Nintendo',
    accent: '#e3352b',
    consoles: ['nes', 'snes', 'n64', 'gamecube', 'wii', 'wiiu', 'switch', 'switch2', 'gameboy', 'gbc', 'gba', 'ds', '3ds'],
    mark: `<svg ${MARK_ATTR}>
      <rect x="14" y="16" width="212" height="48" rx="24" stroke="currentColor" stroke-width="3"/>
      <text x="120" y="51" text-anchor="middle" font-family="'Arial Rounded MT Bold', 'Hiragino Maru Gothic ProN', 'Trebuchet MS', Arial, sans-serif" font-size="30" font-weight="800" fill="currentColor">Nintendo</text>
    </svg>`,
  },
  {
    id: 'atari',
    name: 'Atari',
    storeTitle: 'ATARI',
    accent: '#ff7a1a',
    consoles: ['atari2600', 'atari5200', 'atari7800', 'lynx', 'jaguar'],
    mark: `<svg ${MARK_ATTR}>
      <path d="M120 8 V34 M120 18 L102 44 M120 18 L138 44" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
      <text x="120" y="72" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="20" font-weight="900" letter-spacing="7" fill="currentColor">ATARI</text>
    </svg>`,
  },
  {
    id: 'valve',
    name: 'Valve Steam',
    storeTitle: 'Steam',
    accent: '#66c0f4',
    consoles: ['steam', 'steambigpicture', 'steamdeck'],
    mark: `<svg ${MARK_ATTR}>
      <circle cx="112" cy="32" r="22" stroke="currentColor" stroke-width="3.4"/>
      <circle cx="132" cy="20" r="9" stroke="currentColor" stroke-width="3.4"/>
      <path d="M96 44 L123 29" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="96" cy="44" r="5" fill="currentColor"/>
      <text x="120" y="74" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="6" fill="currentColor">STEAM</text>
    </svg>`,
  },
  {
    id: 'pc',
    name: 'PC',
    storeTitle: 'PC',
    accent: '#a99bff',
    consoles: ['pcdesktop'],
    mark: `<svg ${MARK_ATTR}>
      <rect x="86" y="14" width="68" height="40" rx="3" stroke="currentColor" stroke-width="3"/>
      <path d="M108 66 H132 M120 54 V66" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <text x="120" y="41" text-anchor="middle" font-family="'Courier New', monospace" font-size="17" font-weight="700" letter-spacing="2" fill="currentColor">PC</text>
    </svg>`,
  },
  {
    id: 'cdprojekt',
    name: 'CD Projekt GOG',
    storeTitle: 'GOG',
    accent: '#a37cff',
    consoles: ['gog'],
    mark: `<svg ${MARK_ATTR}>
      <circle cx="120" cy="34" r="22" stroke="currentColor" stroke-width="3.2"/>
      <path d="M108 34 H132 M120 22 V46" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
      <text x="120" y="74" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="18" font-weight="900" letter-spacing="6" fill="currentColor">GOG</text>
    </svg>`,
  },
  {
    id: 'epic',
    name: 'Epic Games',
    storeTitle: 'Epic Games',
    accent: '#c7d5e0',
    consoles: ['epicgames'],
    mark: `<svg ${MARK_ATTR}>
      <path d="M120 8 L146 22 V50 L120 64 L94 50 V22 Z" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>
      <text x="120" y="77" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="16" font-weight="900" letter-spacing="3" fill="currentColor">EPIC</text>
    </svg>`,
  },
  {
    id: 'nec',
    name: 'NEC PC Engine',
    storeTitle: 'NEC',
    accent: '#c9a6ff',
    consoles: ['pcengine', 'turbografx16'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="30" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="8" fill="currentColor">NEC</text>
      <text x="120" y="62" text-anchor="middle" font-family="'Arial Black', 'Helvetica Neue', Arial, sans-serif" font-size="24" font-weight="900" letter-spacing="1" fill="currentColor">PC Engine</text>
    </svg>`,
  },
  {
    id: 'snk',
    name: 'SNK Neo Geo',
    storeTitle: 'SNK',
    accent: '#ff9f43',
    consoles: ['neogeo', 'neogeopocket'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="30" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="9" fill="currentColor">SNK</text>
      <text x="120" y="62" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="28" font-weight="900" letter-spacing="3" fill="currentColor">NEO&#183;GEO</text>
    </svg>`,
  },
  {
    id: 'commodore',
    name: 'Commodore Amiga',
    storeTitle: 'Commodore',
    accent: '#8fdcff',
    consoles: ['c64', 'amiga'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="34" text-anchor="middle" font-family="'Courier New', monospace" font-size="22" font-weight="700" letter-spacing="3" fill="currentColor">Commodore</text>
      <text x="120" y="64" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="700" font-style="italic" fill="currentColor">Amiga</text>
    </svg>`,
  },
  {
    id: 'ascii',
    name: 'ASCII MSX',
    storeTitle: 'MSX',
    accent: '#7ad0ff',
    consoles: ['msx'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="46" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="34" font-weight="900" letter-spacing="6" fill="currentColor">MSX</text>
      <path d="M70 56 H170" stroke="currentColor" stroke-width="3"/>
    </svg>`,
  },
  {
    id: 'panasonic',
    name: 'Panasonic 3DO',
    storeTitle: '3DO',
    accent: '#ffb03b',
    consoles: ['3do'],
    mark: `<svg ${MARK_ATTR}>
      <circle cx="88" cy="34" r="18" stroke="currentColor" stroke-width="3.2"/>
      <circle cx="126" cy="34" r="18" stroke="currentColor" stroke-width="3.2"/>
      <circle cx="164" cy="34" r="18" stroke="currentColor" stroke-width="3.2"/>
      <text x="120" y="74" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="6" fill="currentColor">3DO</text>
    </svg>`,
  },
  {
    id: 'bandai',
    name: 'Bandai WonderSwan',
    storeTitle: 'Bandai',
    accent: '#8fd4ff',
    consoles: ['wonderswan'],
    mark: `<svg ${MARK_ATTR}>
      <path d="M84 30 C100 12 140 12 156 30 C140 48 100 48 84 30 Z" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>
      <text x="120" y="74" ${WORD} font-size="14" letter-spacing="4">BANDAI</text>
    </svg>`,
  },
];

// The makers with only the consoles the catalog actually holds.
export function makersFor(catalog) {
  const ids = new Set((catalog && catalog.consoles ? catalog.consoles : []).map((entry) => entry.id));
  return MAKERS.map((maker) => ({ ...maker, consoles: maker.consoles.filter((id) => ids.has(id)) }));
}

export function makerOfConsole(consoleId) {
  if (typeof consoleId !== 'string' || !consoleId) return null;
  return MAKERS.find((maker) => maker.consoles.includes(consoleId)) || null;
}
