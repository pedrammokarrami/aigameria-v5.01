// The gaming manufacturers of the wall's first view, each with its own drawn
// company mark (original artwork, no copied logos or stock images) and the
// consoles that belong to it. Every console of the catalog belongs to one
// manufacturer, so every console stays reachable from here.

const MARK_ATTR = 'viewBox="0 0 240 80" fill="none" aria-hidden="true" focusable="false"';

export const MAKERS = [
  {
    id: 'sony',
    name: 'Sony PlayStation',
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
    accent: '#59b947',
    consoles: ['xbox', 'xbox360', 'xboxone', 'xboxseries', 'msx'],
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
    accent: '#66c0f4',
    consoles: ['steam', 'steambigpicture', 'steamdeck', 'pcdesktop', 'gog', 'epicgames'],
    mark: `<svg ${MARK_ATTR}>
      <circle cx="112" cy="32" r="22" stroke="currentColor" stroke-width="3.4"/>
      <circle cx="132" cy="20" r="9" stroke="currentColor" stroke-width="3.4"/>
      <path d="M96 44 L123 29" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="96" cy="44" r="5" fill="currentColor"/>
      <text x="120" y="74" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="6" fill="currentColor">STEAM</text>
    </svg>`,
  },
  {
    id: 'nec',
    name: 'NEC PC Engine',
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
    accent: '#8fdcff',
    consoles: ['c64', 'amiga', '3do', 'wonderswan'],
    mark: `<svg ${MARK_ATTR}>
      <text x="120" y="34" text-anchor="middle" font-family="'Courier New', monospace" font-size="22" font-weight="700" letter-spacing="3" fill="currentColor">Commodore</text>
      <text x="120" y="64" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="20" font-weight="700" font-style="italic" fill="currentColor">Amiga</text>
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
