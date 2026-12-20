// What really runs inside AIGAMERIA. The evidence is the inner-runtime probe
// (GitHub Actions job 156211674285, Chromium, every playable Game Archive
// game loaded in a frame of a page — the way Console TV runs it): a game is
// Playable in AIGAMERIA only when the frame rendered a real game, was not an
// error page, and real input or the game's own play changed the picture.
//
// A link to the game's own site is not a Playable status: a game that cannot
// be played inside AIGAMERIA is Not Playable here, with the reason recorded.
//
// The parallel playability audit (playability-audit.js, generated from the
// real Playwright probe of every archive game) answers first when its run has
// finished. The single-probe record below stays the answer only until then.

import { auditStatus } from './playability-audit.js';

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

// Whether one game can be played inside AIGAMERIA, and why not when it cannot.
// The audit's own measured evidence answers first: only a game the probe
// measured playing inside the AIGAMERIA Console TV page is Playable, with its
// measured evidence and the limitations the audit found. Until the audit has
// run, the earlier single-probe record stays the answer.
export function innerStatus(gameId, launchUrl) {
  const audited = auditStatus(gameId, launchUrl);
  if (audited) {
    if (audited.playable) {
      return {
        playable: true,
        url: audited.url,
        evidence: audited.evidence,
        status: audited.status,
        limitations: audited.limitations || [],
      };
    }
    return {
      playable: false,
      reason: audited.reason,
      status: audited.status || 'NOT_PLAYABLE',
    };
  }
  const ok = VERIFIED_IN_TV[gameId];
  if (ok && (!launchUrl || ok.url === launchUrl)) {
    return { playable: true, url: ok.url, evidence: ok.evidence };
  }
  return {
    playable: false,
    reason: NOT_PLAYABLE_IN_TV[gameId] || 'no probe has verified that it runs inside AIGAMERIA',
  };
}
