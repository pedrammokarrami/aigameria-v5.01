// The look the coach's hologram wears, chosen by the game being coached.
//
// The core is not one shape: a football game gets a pitch with passing lanes and
// formation nodes, a shooter gets a tactical radar with waypoints, a MOBA gets
// its arena with lanes and the crystal. Nothing here is invented per answer —
// the game name the room already knows decides which body the core takes, and a
// room without a game keeps the neutral tactical core.

const FOOTBALL = /\b(fc\s?2\d|fc\s?m|fifa|ea\s?fc|eafc|football|soccer|fut|efootball|pes|pes\s?2\d|fc\s?online)\b/i;
const FPS = /\b(valorant|call\s?of\s?duty|cod|codm|codmw|cod\s?warzone|warzone|counter[-\s]?strike|cs\s?2|cs2|csgo|fortnite|apex(\s?legends)?|pubg|battlegrounds|overwatch|rainbow\s?six|r6|siege|battlefield|destiny|halo|titanfall|delta\s?force|marvel\s?rivals|rivals|the\s?finals|escape\s?from\s?tarkov|tarkov|hunt\s?showdown|splitgate)\b/i;
const MOBA = /\b(dota(\s?2)?|league\s?of\s?legends|lol|mobile\s?legends|mlbb|honor\s?of\s?kings|smite|heroes\s?of\s?the\s?storm|hots|wild\s?rift|predecessor|paragon|brawl\s?stars)\b/i;

export const THEMES = {
  football: {
    id: 'football',
    label: 'Football',
    // electric cyan, neon blue, deep violet
    primary: '#00f0ff',
    secondary: '#2e7bff',
    accent: '#7a5cff',
    warm: '#9ef8ff',
    rgb: { primary: '0, 240, 255', secondary: '46, 123, 255', accent: '122, 92, 255' },
  },
  fps: {
    id: 'fps',
    label: 'Tactical shooter',
    // neon amber and military cyan
    primary: '#ffb020',
    secondary: '#00e5ff',
    accent: '#ff6a2b',
    warm: '#ffd27a',
    rgb: { primary: '255, 176, 32', secondary: '0, 229, 255', accent: '255, 106, 43' },
  },
  moba: {
    id: 'moba',
    label: 'Arena strategy',
    // neon violet and emerald
    primary: '#a06bff',
    secondary: '#2be8a4',
    accent: '#6f7bff',
    warm: '#d9c2ff',
    rgb: { primary: '160, 107, 255', secondary: '43, 232, 164', accent: '111, 123, 255' },
  },
  generic: {
    id: 'generic',
    label: 'Tactical core',
    primary: '#58dcff',
    secondary: '#7a5cff',
    accent: '#2bd4ff',
    warm: '#bfefff',
    rgb: { primary: '88, 220, 255', secondary: '122, 92, 255', accent: '43, 212, 255' },
  },
};

export function themeForGame(name) {
  const said = String(name || '').trim();
  if (!said) return THEMES.generic;
  if (FOOTBALL.test(said)) return THEMES.football;
  if (FPS.test(said)) return THEMES.fps;
  if (MOBA.test(said)) return THEMES.moba;
  return THEMES.generic;
}
