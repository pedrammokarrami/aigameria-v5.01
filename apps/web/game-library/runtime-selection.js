// Shared runtime selection: one place turns a game's own metadata (status, technology, engine,
// asset requirements) into the runtime family that launches it and the diagnostics of that choice.
// The runtime families come from the existing Phase 8 registry; the Source Vault remains the
// upstream reference for runtime metadata. No game file is bundled and no test is run per game.

const PLAYABLE = ['PLAYABLE', 'PARTIALLY_PLAYABLE'];
const EMULATOR_TECH = /WebAssembly|Emscripten/i;
const EMULATOR_ENGINE = /emulator|js-dos|dosbox|mame|recomp/i;

const FAMILIES = [
  { id: 'wasm4', match: /wasm-?4/i, name: 'WASM-4' },
  { id: 'melonjs', match: /melonjs/i, name: 'MelonJS' },
  { id: 'blockly-games', match: /blockly/i, name: 'Blockly Games' },
  { id: 'html5-native', match: null, name: 'Browser-native HTML5' },
];

function list(value) {
  return Array.isArray(value) ? value : [];
}

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function up(value) {
  return text(value).toUpperCase();
}

/** The archive's best browser port for this game (the same record every Console TV screen reads). */
export function portFor(game) {
  const ports = list(game && game.webPorts);
  return (game && game.port) || ports[0] || null;
}

/** The runtime family id chosen from a game's metadata, before checking runtime integration. */
export function familyFor(game) {
  const port = portFor(game);
  const raw = port || {};
  const tech = list(raw.technology || (game && game.technology)).map(text).join('+');
  const engine = text(raw.engine || (game && game.engine));
  const assets = list(raw.asset_requirements || raw.assetRequirements || (game && game.assetRequirements));
  const metadata = [tech, engine].join(' ');
  const declared = FAMILIES.find((one) => one.id !== 'html5-native' && one.match && one.match.test(metadata));
  if (declared) return declared.id;
  const emulated = EMULATOR_TECH.test(tech) || EMULATOR_ENGINE.test(engine) || assets.length > 0;
  return emulated ? 'emulator' : 'html5-native';
}

function registryEntry(runtimes, id) {
  return list(runtimes).find((runtime) => runtime && runtime.id === id) || null;
}

function runtimeSupported(runtime, game) {
  if (!runtime) return { ok: false, reason: 'no runtime record in the registry' };
  if (runtime.integrated !== true) return { ok: false, reason: 'the runtime family is not integrated' };
  if (!runtime.requires || runtime.requires.iframe !== true) {
    return { ok: false, reason: 'the runtime family does not launch in a frame' };
  }
  const formats = list(runtime.supported_platforms);
  if (formats.length > 0 && !formats.includes('browser-html5')) {
    return { ok: false, reason: 'the runtime does not declare browser support' };
  }
  if (list(runtime.required_assets).length > 0) {
    return { ok: false, reason: 'the runtime bundles external assets' };
  }
  if (game && list(game.assetRequirements).length > 0) {
    return { ok: false, reason: 'the game needs external files before it can run' };
  }
  return { ok: true, reason: '' };
}

/**
 * Select the runtime family for one game.
 * Returns `embeddable: true` only for a PLAYABLE/PARTIALLY_PLAYABLE web port with a launch URL and an
 * integrated iframe runtime family. Everything else stays not playable / external, with a reason.
 */
export function selectRuntime(game, runtimes = []) {
  const port = portFor(game);
  const status = up((port && (port.verification_status || port.status)) || (game && game.status));
  const launchUrl = text((game && game.launchUrl) || (port && (port.launchUrl || port.launch_url)));
  const familyId = familyFor(game);
  const family = FAMILIES.find((one) => one.id === familyId) || null;
  const runtime = registryEntry(runtimes, familyId);
  const diagnostics = {
    gameId: text(game && game.id),
    status,
    launchUrl,
    familyId,
    familyName: family ? family.name : 'Unmatched emulator',
    metadata: {
      technology: list(port && port.technology || game && game.technology),
      engine: text(port && port.engine || game && game.engine),
      assetRequirements: list(game && game.assetRequirements),
    },
    candidates: FAMILIES.map((one) => ({
      id: one.id,
      selected: one.id === familyId,
      inRegistry: Boolean(registryEntry(runtimes, one.id)),
    })),
    checks: [],
  };
  if (!port || !launchUrl) {
    diagnostics.checks.push('no browser port with a launch URL');
    return { runtimeId: null, runtimeName: '', mode: 'none', embeddable: false, status, launchUrl, familyId, reason: 'No browser build with a launch URL is recorded.', diagnostics };
  }
  if (!PLAYABLE.includes(status)) {
    diagnostics.checks.push(`status ${status || 'UNKNOWN'} is not playable`);
    const mode = status === 'EXTERNAL_ONLY' ? 'external' : 'none';
    return { runtimeId: null, runtimeName: '', mode, embeddable: false, status, launchUrl, familyId, reason: `The archive records ${status || 'UNKNOWN'} for this build.`, diagnostics };
  }
  const supported = runtimeSupported(runtime, game);
  diagnostics.checks.push(supported.ok ? `runtime ${familyId} is integrated` : supported.reason);
  if (!supported.ok) {
    return { runtimeId: familyId, runtimeName: family ? family.name : '', mode: 'none', embeddable: false, status, launchUrl, familyId, reason: supported.reason, diagnostics };
  }
  return {
    runtimeId: familyId,
    runtimeName: family ? family.name : '',
    mode: 'iframe',
    embeddable: true,
    status,
    launchUrl,
    familyId,
    reason: '',
    diagnostics,
  };
}

/** Whether pressing Play should open the game inside AIGAMERIA. */
export function canPlayInAigameria(game, runtimes = []) {
  return selectRuntime(game, runtimes).embeddable;
}
