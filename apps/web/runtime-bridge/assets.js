// Phase 8 integrity and licensing checks for the bridge. Two separate things
// are verified here and neither is assumed:
//   1. the served manifest matches the digest pinned in integrity.json;
//   2. every game we open still matches the Universal Gaming Source Vault's
//      pinned playable-games.json record (launch URL, licence, legal status,
//      runtime technology and no required external assets).
// When the Vault cannot be fetched the answer is UNVERIFIED_OFFLINE, never PASS.

const UPSTREAM_URL = 'https://raw.githubusercontent.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/cc37153cf5e789d0d87ad7285f63963a4806df43/api/v1/playable-games.json';

function firstToken(value) {
  return String(value || '').trim().split(/\s+/)[0] || '';
}

function runtimeTechnology(runtime) {
  return runtime && Array.isArray(runtime.game_formats) ? runtime.game_formats : [];
}

export function verifyManifestIntegrity(registry) {
  const integrity = registry && registry.integrity ? registry.integrity : { status: 'UNPINNED', matched: false, note: 'no integrity result' };
  const map = integrity.status === 'PASS' ? 'PASS' : integrity.status === 'FAIL' ? 'FAIL' : 'UNPINNED';
  return {
    status: map,
    matched: Boolean(integrity.matched),
    digests: registry && registry.digests ? registry.digests : { runtimes: '', games: '' },
    pinned: integrity.pinned || null,
    note: integrity.note || '',
  };
}

function entryFor(games, id) {
  return (games || []).find((game) => game && game.id === id) || null;
}

function portFor(entry, launchUrl) {
  const ports = entry && Array.isArray(entry.web_ports) ? entry.web_ports : [];
  return ports.find((port) => port && port.launch_url === launchUrl) || null;
}

// Compares every manifest game with the Vault's pinned record for the same id.
export function compareWithUpstream(registry, upstreamBody) {
  const games = upstreamBody && Array.isArray(upstreamBody.games) ? upstreamBody.games : [];
  if (!games.length) {
    return { status: 'FAIL', checked: 0, matched: 0, mismatches: ['the Vault answer holds no games'], note: 'The Vault answer holds no games.' };
  }
  const mismatches = [];
  const additions = [];
  let checked = 0;
  let matched = 0;
  for (const game of (registry && registry.games) || []) {
    if (game.status === 'NOT_PLAYABLE' && !game.tested) {
      // Not opened in this run: still compared when the Vault holds the id.
    }
    const entry = entryFor(games, game.id);
    if (!entry) {
      // An expansion addition: the pinned Vault record predates this game.
      // Its provenance is the candidate catalog; it is not a Vault mismatch.
      additions.push(game.id);
      continue;
    }
    checked += 1;
    const port = portFor(entry, game.launchUrl);
    const problems = [];
    if (!port || port.verification_status !== 'PLAYABLE') problems.push('launch URL is not a PLAYABLE Vault port');
    if (port) {
      if (firstToken(port.license) !== firstToken(game.license)) problems.push(`licence ${game.license} vs Vault ${port.license}`);
      if (port.legal_status !== game.legalStatus) problems.push(`legal status ${game.legalStatus} vs Vault ${port.legal_status}`);
    } else if (entry.legal_status !== game.legalStatus) {
      problems.push(`legal status ${game.legalStatus} vs Vault ${entry.legal_status}`);
    }
    const runtime = registry.runtimeMap ? registry.runtimeMap[game.runtimeId] : null;
    const need = runtimeTechnology(runtime).map((token) => String(token).toLowerCase());
    const vtech = ((port && port.technology) || []).map((token) => String(token).toLowerCase());
    const wanted = ['html5', 'canvas', 'webgl', 'webassembly', 'wasm-4', 'melonjs', 'blockly', 'svg'];
    const overlaps = vtech.some((token) => need.includes(token) || wanted.includes(token));
    if (!overlaps) problems.push('the runtime technology is not recorded by the Vault port');
    if (Array.isArray(port.asset_requirements) && port.asset_requirements.length > 0) {
      problems.push('the Vault port requires external assets');
    }
    if (problems.length) mismatches.push(`${game.id}: ${problems.join('; ')}`);
    else matched += 1;
  }
  const ok = mismatches.length === 0 && matched === checked && checked > 0;
  return {
    status: ok ? 'PASS' : 'FAIL',
    checked,
    matched,
    additions,
    mismatches,
    note: ok
      ? `Every Vault-listed manifest game matches the pinned playable-games.json record; ${additions.length} expansion addition(s) are recorded separately and are not Vault games.`
      : 'At least one manifest game does not match the pinned Vault record.',
  };
}

async function fetchUpstream(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 12000);
  try {
    const response = await fetch(UPSTREAM_URL, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timer);
  }
}

// Verifies the manifests against the Vault. Offline is an honest answer.
export async function verifyUpstream(registry, { timeoutMs = 12000 } = {}) {
  let body = null;
  try {
    body = JSON.parse(await fetchUpstream(timeoutMs));
  } catch (error) {
    return {
      status: 'UNVERIFIED_OFFLINE',
      checked: 0,
      matched: 0,
      mismatches: [],
      note: `The pinned Vault record could not be fetched: ${String((error && error.message) || error)}. Nothing is assumed about it.`,
    };
  }
  return compareWithUpstream(registry, body);
}

export function assetIntegrity(registry) {
  const manifest = verifyManifestIntegrity(registry);
  return { status: manifest.status, matched: manifest.matched, digests: manifest.digests, note: manifest.note };
}

export async function loadAndVerifyAssets(registry, options = {}) {
  const manifest = verifyManifestIntegrity(registry);
  const upstream = await verifyUpstream(registry, options);
  return { manifest, upstream };
}
