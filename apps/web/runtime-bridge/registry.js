// Phase 8 runtime registry loading and validation. The registry is the
// machine-readable manifest in this folder (runtimes.json, games.json) plus
// integrity.json, which pins the canonical JSON digest of both. Nothing here
// trusts a manifest without checking its shape and its pinned digest.

export const REGISTRY_PATHS = {
  runtimes: './runtime-bridge/runtimes.json',
  games: './runtime-bridge/games.json',
  integrity: './runtime-bridge/integrity.json',
  upstream: 'https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/cc37153cf5e789d0d87ad7285f63963a4806df43/api/v1/playable-games.json',
};

export const GAME_STATUSES = ['UNVERIFIED', 'PASS', 'PARTIAL', 'BLOCKED', 'NOT_PLAYABLE'];
export const RUNTIME_REQUIRED = [
  'id', 'name', 'supported_platforms', 'supported_consoles', 'game_formats',
  'required_assets', 'bios_firmware', 'licensing_status', 'browser_compatibility',
  'mobile_compatibility', 'controller_support', 'audio_support', 'save_state_support',
  'known_limitations', 'adapter', 'game_ids', 'integrated',
];
export const GAME_REQUIRED = [
  'id', 'title', 'runtimeId', 'launchUrl', 'license', 'legalStatus',
  'assetRequirements', 'status',
];

export function canonicalJSON(text) {
  return JSON.stringify(JSON.parse(text));
}

export async function sha256Hex(text) {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('SHA-256 is not available in this browser');
}

function isHttpUrl(value) {
  return typeof value === 'string' && /^https:\/\//.test(value);
}

export function validateRegistry(runtimesBody, gamesBody) {
  const errors = [];
  const runtimes = runtimesBody && Array.isArray(runtimesBody.runtimes) ? runtimesBody.runtimes : null;
  const games = gamesBody && Array.isArray(gamesBody.games) ? gamesBody.games : null;
  if (!runtimes) errors.push('runtimes.json has no runtimes array');
  if (!games) errors.push('games.json has no games array');
  const runtimeIds = new Set();
  if (runtimes) {
    for (const runtime of runtimes) {
      const id = runtime && runtime.id ? String(runtime.id) : '(no id)';
      for (const field of RUNTIME_REQUIRED) {
        if (!runtime || runtime[field] === undefined || runtime[field] === null) {
          errors.push(`runtime ${id} is missing ${field}`);
        }
      }
      if (runtime && runtime.id) {
        if (runtimeIds.has(runtime.id)) errors.push(`runtime ${runtime.id} is listed twice`);
        runtimeIds.add(runtime.id);
      }
      if (!runtime || !Array.isArray(runtime.required_assets)) {
        errors.push(`runtime ${id} has no required_assets array`);
      } else if (runtime.required_assets.length > 0) {
        errors.push(`runtime ${id} declares bundled external assets, which Phase 8 does not send`);
      }
      if (runtime && !Array.isArray(runtime.game_ids)) errors.push(`runtime ${id} has no game_ids array`);
    }
  }
  const gameIds = new Set();
  if (games) {
    for (const game of games) {
      const id = game && game.id ? String(game.id) : '(no id)';
      for (const field of GAME_REQUIRED) {
        if (!game || game[field] === undefined || game[field] === null) {
          errors.push(`game ${id} is missing ${field}`);
        }
      }
      if (game && game.id) {
        if (gameIds.has(game.id)) errors.push(`game ${game.id} is listed twice`);
        gameIds.add(game.id);
      }
      if (game && !isHttpUrl(game.launchUrl)) errors.push(`game ${id} launchUrl is not https`);
      if (game && game.runtimeId && !runtimeIds.has(game.runtimeId)) {
        errors.push(`game ${id} points at unknown runtime ${game.runtimeId}`);
      }
      if (game && !Array.isArray(game.assetRequirements)) {
        errors.push(`game ${id} has no assetRequirements array`);
      } else if (game && game.assetRequirements.length > 0) {
        errors.push(`game ${id} declares external assets, which Phase 8 does not send`);
      }
      if (game && !GAME_STATUSES.includes(game.status)) {
        errors.push(`game ${id} has status ${game.status}`);
      }
    }
  }
  if (runtimes) {
    for (const runtime of runtimes) {
      for (const gameId of (runtime && runtime.game_ids) || []) {
        if (!gameIds.has(gameId)) errors.push(`runtime ${runtime.id} points at unknown game ${gameId}`);
        else {
          const game = games.find((one) => one.id === gameId);
          if (game && game.runtimeId !== runtime.id) {
            errors.push(`runtime ${runtime.id} lists ${gameId} but the game names runtime ${game.runtimeId}`);
          }
        }
      }
    }
  }
  return { ok: errors.length === 0, errors };
}

async function fetchText(url, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 12000);
  try {
    const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

// Loads the manifests, checks their shape and compares their canonical digest
// with the one pinned in integrity.json. The result says PASS only when the
// served bytes are exactly the pinned ones.
export async function loadRegistry(paths = REGISTRY_PATHS, { timeoutMs = 12000 } = {}) {
  const result = {
    errors: [],
    runtimes: [],
    games: [],
    runtimeMap: {},
    gameMap: {},
    digests: { runtimes: '', games: '' },
    integrity: { status: 'UNPINNED', matched: false, note: '', pinned: null },
    upstream: null,
    policy: null,
    ok: false,
  };
  let runtimesText = '';
  let gamesText = '';
  try {
    [runtimesText, gamesText] = await Promise.all([
      fetchText(paths.runtimes, timeoutMs),
      fetchText(paths.games, timeoutMs),
    ]);
  } catch (error) {
    result.errors.push(`the manifest could not be read: ${String((error && error.message) || error)}`);
    return result;
  }
  let runtimesBody = null;
  let gamesBody = null;
  try {
    runtimesBody = JSON.parse(runtimesText);
    gamesBody = JSON.parse(gamesText);
  } catch (error) {
    result.errors.push(`a manifest is not valid JSON: ${String((error && error.message) || error)}`);
    return result;
  }
  const shape = validateRegistry(runtimesBody, gamesBody);
  result.errors.push(...shape.errors);
  result.runtimes = runtimesBody.runtimes || [];
  result.games = gamesBody.games || [];
  result.upstream = runtimesBody.upstream || gamesBody.upstream || null;
  result.policy = runtimesBody.policy || null;
  for (const runtime of result.runtimes) result.runtimeMap[runtime.id] = runtime;
  for (const game of result.games) result.gameMap[game.id] = game;
  try {
    result.digests.runtimes = await sha256Hex(canonicalJSON(runtimesText));
    result.digests.games = await sha256Hex(canonicalJSON(gamesText));
  } catch (error) {
    result.errors.push(`the manifest digest could not be computed: ${String((error && error.message) || error)}`);
  }
  let pinned = null;
  try {
    pinned = JSON.parse(await fetchText(paths.integrity, timeoutMs));
  } catch (error) {
    result.integrity = {
      status: 'UNPINNED',
      matched: false,
      note: `integrity.json was not served: ${String((error && error.message) || error)}`,
      pinned: null,
    };
  }
  if (pinned) {
    const runtimesMatch = pinned.runtimes === result.digests.runtimes;
    const gamesMatch = pinned.games === result.digests.games;
    result.integrity = {
      status: runtimesMatch && gamesMatch ? 'PASS' : 'FAIL',
      matched: runtimesMatch && gamesMatch,
      runtimesMatch,
      gamesMatch,
      note: runtimesMatch && gamesMatch
        ? 'The served manifests match the SHA-256 digests pinned in integrity.json.'
        : 'The served manifests do not match the pinned SHA-256 digests.',
      pinned,
    };
    if (!result.integrity.matched) {
      result.errors.push('the served manifests do not match the pinned SHA-256 digests');
    }
  }
  result.ok = result.errors.length === 0;
  return result;
}

export function runtimeById(registry, id) {
  return registry && registry.runtimeMap ? registry.runtimeMap[id] || null : null;
}

export function gameById(registry, id) {
  return registry && registry.gameMap ? registry.gameMap[id] || null : null;
}
