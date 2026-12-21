// What really runs inside AIGAMERIA. The evidence is the inner-runtime probe
// (GitHub Actions job 156211674285, Chromium, every playable Game Archive
// game loaded in a frame of a page — the way Console TV runs it) and the real
// INXANITY Chromium probe (apps/web/game-library/inxanity/evidence.json): a
// game is Playable in AIGAMERIA only when its own evidence records PLAYABLE
// or PARTIALLY_PLAYABLE for the exact launch URL the TV opens.
//
// A link to the game's own site is not a Playable status: a game that cannot
// be played inside AIGAMERIA is Not Playable here, with the reason recorded.

import inxanityEvidence from './inxanity/evidence.json' with { type: 'json' };

export const INNER_PROBE = {
  at: '2026-12-20',
  job: '156211674285',
  run: 'https://github.com/pedrammokarrami/aigameria-v5.01/actions/runs/50625253126',
};

export const VERIFIED_IN_TV = {
  'chrome-dino': {
    url: 'https://chromedino.com/',
    evidence: 'frame rendered (136 KB picture, canvas, 4 controls); real input changed the picture',
  },
  'battle-city': {
    url: 'https://battle-city.berrry.app/',
    evidence: 'frame rendered (canvas, 12 controls); the game kept animating inside the frame',
  },
  'river-raid': {
    url: 'https://plicerin.github.io/riverraid-rom-port/',
    evidence: 'frame rendered (302 KB picture, canvas); real input changed the picture',
  },
};

export const NOT_PLAYABLE_IN_TV = {
  'a-dark-room': 'it rendered inside the frame, but real input did not change the picture in the probe',
  astray: 'it rendered inside the frame, but real input did not change the picture in the probe',
  hextris: 'its site refuses framing (error page in the frame) and did not load top-level in the probe',
  'tomb-raider':
    'the archive records BROKEN (a blank surface in its own probe), and the BSD engine does not settle the demo data rights',
};

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

// Whether one game can be played inside AIGAMERIA, and why not when it cannot.
export function innerStatus(gameId, launchUrl) {
  const ok = VERIFIED_IN_TV[gameId];
  if (ok && (!launchUrl || ok.url === launchUrl)) {
    return { playable: true, url: ok.url, evidence: ok.evidence, partial: false, limitations: [] };
  }
  const games =
    inxanityEvidence && inxanityEvidence.games && typeof inxanityEvidence.games === 'object'
      ? inxanityEvidence.games
      : {};
  const row = games[gameId];
  if (row && typeof row === 'object') {
    const verdict = text(row.verdict).toUpperCase();
    const url = text(row.url);
    const tested = text(launchUrl);
    if ((verdict === 'PLAYABLE' || verdict === 'PARTIALLY_PLAYABLE') && url && url === tested) {
      return {
        playable: true,
        url,
        evidence: text(row.evidence),
        partial: verdict === 'PARTIALLY_PLAYABLE',
        limitations: Array.isArray(row.limitations)
          ? row.limitations.map(text).filter(Boolean)
          : [],
      };
    }
    if (verdict) {
      return {
        playable: false,
        reason:
          text(row.reason) ||
          text(row.evidence) ||
          `the real Chromium probe recorded ${verdict}`,
        partial: false,
      };
    }
  }
  return {
    playable: false,
    reason: NOT_PLAYABLE_IN_TV[gameId] || 'no probe has verified that it runs inside AIGAMERIA',
  };
}
