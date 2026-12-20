// The evidence the AIGAMERIA Console TV and the game runtime read.
//
// This file starts without an audit: nothing is claimed before real evidence
// exists. The parallel playability audit (scripts/playability/report.mjs in its
// GitHub Actions run) replaces this file with the measured evidence of every
// game: FULLY_PLAYABLE_IN_AIGAMERIA, PLAYABLE_WITH_LIMITATIONS, BROKEN,
// NOT_PLAYABLE or LEGAL_ASSETS_REQUIRED, one row per game.
//
// While AUDIT.ran is false the runtime keeps the earlier single-probe answer
// (game-library/inner-verified.js). When AUDIT.ran is true the audit evidence
// is the only answer the TV and the runtime read.

export const AUDIT = {
  ran: false,
  at: '',
  run: '',
  totals: {
    audited: 0,
    fullyPlayable: 0,
    withLimitations: 0,
    broken: 0,
    notPlayable: 0,
    legalAssetsRequired: 0,
    playableInAigameria: 0,
    hiddenFromCatalog: 0,
  },
};

export const STATUSES = {};

export const IN_AIGAMERIA = {};

export const NOT_IN_AIGAMERIA = {};

// The verdict on one game as the runtime asks it when Play is pressed. When
// the audit has not run yet, null is returned and the runtime falls back to
// the earlier single-probe answer.
export function auditStatus(gameId, launchUrl) {
  if (!AUDIT.ran) return null;
  const id = String(gameId === null || gameId === undefined ? '' : gameId);
  const playable = IN_AIGAMERIA[id];
  if (playable) {
    if (!launchUrl || !playable.url || playable.url === launchUrl) {
      return {
        playable: true,
        status: playable.status,
        url: playable.url || launchUrl,
        evidence: playable.evidence,
        limitations: Array.isArray(playable.limitations) ? playable.limitations : [],
      };
    }
    return {
      playable: false,
      status: 'NOT_PLAYABLE',
      reason: 'the launch URL changed since the audit, so this build has not been re-verified inside AIGAMERIA',
    };
  }
  const no = NOT_IN_AIGAMERIA[id];
  return {
    playable: false,
    status: (no && no.status) || 'NOT_PLAYABLE',
    reason: (no && no.reason) || 'no audit evidence shows it playing inside AIGAMERIA',
  };
}

// Whether one game belongs in the showable Console TV catalog: only a game
// that plays inside AIGAMERIA. Unplayable games leave the showable catalog
// and their audit row stays in docs/game-playability.
export function auditShowable(gameId) {
  if (!AUDIT.ran) return true;
  return Boolean(IN_AIGAMERIA[String(gameId === null || gameId === undefined ? '' : gameId)]);
}

// Splits one console's games into the ones the TV shows and the ones the audit
// hid, with the count the TV states honestly beside the games.
export function auditCatalogFilter(games) {
  const all = Array.isArray(games) ? games : [];
  if (!AUDIT.ran) return { games: all, hidden: 0, hiddenIds: [] };
  const shown = [];
  const hiddenIds = [];
  for (const game of all) {
    const id = String((game && game.id) || '');
    if (auditShowable(id)) shown.push(game);
    else hiddenIds.push(id);
  }
  return { games: shown, hidden: hiddenIds.length, hiddenIds };
}

export function auditSummary() {
  return AUDIT;
}
