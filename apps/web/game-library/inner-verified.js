// What really runs inside AIGAMERIA. The evidence is the inner-runtime probe
// (GitHub Actions job 156211674285, Chromium, every playable Game Archive
// game loaded in a frame of a page — the way Console TV runs it): a game is
// Playable in AIGAMERIA only when the frame rendered a real game, was not an
// error page, and real input or the game's own play changed the picture.
//
// A link to the game's own site is not a Playable status: a game that cannot
// be played inside AIGAMERIA is Not Playable here, with the reason recorded.
//
// The INXANITY games have their own real Chromium probe evidence
// (apps/web/game-library/inxanity/evidence.json): a game is Playable here only
// when that file records a passing frame probe for the exact URL being played.

import inxanityEvidence from './inxanity/evidence.json' with { type: 'json' };

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}
function list(value) {
  return Array.isArray(value) ? value : [];
}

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

// The INXANITY probe evidence of one game, for the exact URL the TV plays.
function inxanityInner(gameId, launchUrl) {
  const row = inxanityEvidence && inxanityEvidence.games ? inxanityEvidence.games[gameId] : null;
  if (!row) return null;
  const url = text(row.url);
  if (!url) {
    return {
      playable: false,
      reason: text(row.reason) || 'the INXANITY probe recorded no launch URL for this game',
    };
  }
  if (launchUrl && url !== launchUrl) return null;
  const verdict = text(row.verdict).toUpperCase();
  if (verdict === 'PLAYABLE') {
    return {
      playable: true,
      url,
      evidence: text(row.evidence) || 'frame rendered a real game surface and real input changed the picture',
    };
  }
  if (verdict === 'PARTIALLY_PLAYABLE') {
    return {
      playable: true,
      url,
      status: 'PLAYABLE_WITH_LIMITATIONS',
      evidence: text(row.evidence) || 'frame rendered a real game surface; not every probe check passed',
      limitations: list(row.limitations).map(text).filter(Boolean).length
        ? list(row.limitations).map(text).filter(Boolean)
        : [text(row.reason) || 'the probe recorded a limitation'],
    };
  }
  return {
    playable: false,
    reason:
      text(row.reason) ||
      (verdict === 'EXTERNAL_ONLY'
        ? 'the game plays on its own site but did not render inside a frame of AIGAMERIA'
        : `the INXANITY probe recorded ${verdict || 'no result'}`),
  };
}

// Whether one game can be played inside AIGAMERIA, and why not when it cannot.
export function innerStatus(gameId, launchUrl) {
  const ok = VERIFIED_IN_TV[gameId];
  if (ok && (!launchUrl || ok.url === launchUrl)) {
    return { playable: true, url: ok.url, evidence: ok.evidence };
  }
  const inx = inxanityInner(gameId, launchUrl);
  if (inx) return inx;
  return {
    playable: false,
    reason: NOT_PLAYABLE_IN_TV[gameId] || 'no probe has verified that it runs inside AIGAMERIA',
  };
}
