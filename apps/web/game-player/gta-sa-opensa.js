// The OpenSA runtime: an open-source, from-scratch RenderWare-compatible game
// engine (TypeScript, three.js, Rapier) that runs GTA San Andreas in the
// browser — DFF/TXD/COL/IMG/IPL/IDE world streaming with a physics player.
//
// It is a separate project in its own repository (AGPL-3.0) and AIGAMERIA only
// frames its browser build for GTA San Andreas. Neither project ships a game
// file: inside OpenSA the visitor picks their own installed GTA San Andreas
// folder and the files are read locally in the browser (File System Access
// API), never uploaded.

export const OPENSA = {
  id: 'opensa',
  name: 'OpenSA',
  label: 'Playable in AIGAMERIA with OpenSA (Gostown demo or your own game files)',
  launchUrl: 'https://opensa-ipqs--preview.freemilk.app/',
  repo: 'https://github.com/Avatarchik/opensa',
  license: 'AGPL-3.0',
  evidence:
    'the OpenSA preview built and published in FreeMilk: its menu, local-folder gate and disclaimer rendered in a phone viewport with no script errors; the world and the player need the visitor’s own game files',
  limitations: [
    'the San Andreas [local only] mode needs your own legally owned GTA San Andreas folder — files stay on your device and are never uploaded; the Gostown Paradise demo runs from its hosted archives',
    'the folder picker uses the File System Access API: Chrome on desktop and Chrome on Android; iOS Safari and Brave (unless enabled) do not provide it — if the frame blocks the picker, open the runtime in a new tab with a Chromium browser',
  ],
  notice:
    'Inside OpenSA choose Run San Andreas [local only], then Choose game folder and select your installed GTA San Andreas folder. Files stay on your device.',
};

const STORE_KEY = 'aigameria.gta-sa.opensa.v1';

function lower(value) {
  return String(value == null ? '' : value).trim().toLowerCase();
}

// Whether this game is GTA San Andreas, by the archive's id, slug, alias or title.
export function isGtaSa(game) {
  if (!game || typeof game !== 'object') return false;
  const aliases = Array.isArray(game.aliases) ? game.aliases : [];
  const ids = [game.id, game.slug, ...aliases].map(lower);
  if (ids.includes('gta-san-andreas')) return true;
  return lower(game.title) === 'gta san andreas';
}

// What pressing Play does for GTA San Andreas: AIGAMERIA frames the OpenSA
// browser build, and OpenSA reads the visitor's own game folder. Null for every
// other game, so the archive's own runtime answer stands for those.
export function opensaRuntimeFor(game) {
  if (!isGtaSa(game)) return null;
  return {
    kind: 'native',
    runtime: OPENSA.id,
    label: OPENSA.label,
    status: 'PARTIALLY_PLAYABLE',
    launchUrl: OPENSA.launchUrl,
    embeddable: true,
    reason: '',
    evidence: OPENSA.evidence,
    limitations: OPENSA.limitations.slice(),
    license: OPENSA.license,
  };
}

// Remember that the OpenSA runtime was the one opened for GTA San Andreas, so
// the console can tell which runtime ran last. Only this small record is kept
// here; the engine's own world state is kept by OpenSA on the device.
export function rememberOpensaSession(at) {
  const saved = {
    runtime: OPENSA.id,
    launchUrl: OPENSA.launchUrl,
    at: at || new Date().toISOString(),
  };
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(STORE_KEY, JSON.stringify(saved));
  } catch (error) {
    /* a browser that refuses storage keeps the session only in memory */
  }
  return saved;
}

// The last OpenSA session this browser recorded, or null when there is none.
export function savedOpensaSession() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    return saved && saved.runtime === OPENSA.id ? saved : null;
  } catch (error) {
    return null;
  }
}
