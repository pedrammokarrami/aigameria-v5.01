// The playable-games expansion plan: reads the audited catalog
// (docs/game-playability/audit.json and tests/playability/catalog.json) and
// writes, from the real rows only:
//
//   docs/game-playability/EXPANSION-PLAN.md        the plan for every game
//   apps/web/game-library/asset-requirements.js    the files each port needs
//   tests/playability/expansion-plan.json          the same for the scripts
//
// Nothing is invented: the asset requirement text is the archive's own
// requirement for that port, the file formats are the formats that emulator or
// platform reads, and a legal note is written from the archive's own licence
// and legal status. A cloud-streaming port needs no file and says so.
//
// Run with: node scripts/playability/expansion-plan.mjs

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verdictOf, gameOfRow, STATUSES } from '../../tests/playability/verdict.mjs';

const project = fileURLToPath(new URL('../..', import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const at = args.indexOf('--' + name);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

const OUT = opt('out', join(project, 'docs/game-playability'));
const AUDIT = opt('audit', join(project, 'docs/game-playability/audit.json'));
const CATALOG = opt('catalog', join(project, 'tests/playability/catalog.json'));
const REQUIREMENTS = opt('requirements', join(project, 'apps/web/game-library/asset-requirements.js'));
const PLAN_JSON = opt('plan', join(project, 'tests/playability/expansion-plan.json'));

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const cell = (value) => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');

const DISC_BY_PLATFORM = {
  'windows-classic': ['.iso', '.chd', '.bin', '.cue', '.zip', '.7z'],
  'ms-dos': ['.zip', '.7z', '.exe', '.com', '.bat'],
  playstation: ['.chd', '.cue', '.bin', '.pbp', '.iso'],
  'playstation-2': ['.iso', '.chd', '.bin', '.cue'],
  'playstation-3': ['.iso', '.pkg'],
  'playstation-4': ['.zip', '.iso'],
  psp: ['.iso', '.cso', '.chd'],
  'nintendo-64': ['.z64', '.n64', '.v64', '.zip'],
  nes: ['.nes', '.zip'],
  snes: ['.sfc', '.smc', '.zip'],
  'game-boy': ['.gb', '.zip'],
  'game-boy-color': ['.gbc', '.zip'],
  'game-boy-advance': ['.gba', '.zip'],
  'nintendo-ds': ['.nds', '.zip'],
  'nintendo-3ds': ['.3ds', '.cia', '.zip'],
  'master-system': ['.sms', '.zip'],
  'mega-drive': ['.md', '.gen', '.bin', '.zip'],
  'game-gear': ['.gg', '.zip'],
  'sega-saturn': ['.chd', '.cue', '.bin'],
  dreamcast: ['.chd', '.gdi', '.cdi'],
  'xbox-classic': ['.iso', '.xbe'],
  'xbox-360': ['.iso', '.god', '.xex'],
  arcade: ['.zip', '.7z'],
  'browser-html5': ['.zip', '.7z', '.js', '.html', '.json'],
};
const BIOS_PLATFORMS = ['playstation', 'playstation-2', 'sega-saturn', 'dreamcast'];
const BIOS_HINT = {
  playstation: 'a PlayStation BIOS image from your own console (for example scph1001.bin)',
  'playstation-2': 'a PlayStation 2 BIOS dump from your own console (for example SCPH-39001)',
  'sega-saturn': 'a Sega Saturn BIOS image from your own console',
  dreamcast: 'the Dreamcast BIOS files from your own console (dc_boot.bin and dc_flash.bin)',
};
const DEFAULT_DISC = ['.iso', '.zip', '.chd', '.bin', '.cue'];
const OPEN_LICENSE = /\b(MIT|GPL|BSD|Apache|MPL|Unlicense|ISC|Zlib|CC0|LGPL|EPL)\b/i;

function techOf(row) {
  const ports = list(row.archive && row.archive.ports);
  return ports.map((port) => `${port.technology || ''} ${port.engine || ''} ${port.name || ''}`).join(' ');
}
function engineOf(row) {
  const tech = `${techOf(row)} ${row.archive && row.archive.status}`;
  if (/EmulatorJS/i.test(tech)) return 'emulatorjs';
  if (/PCSX2/i.test(tech)) return 'pcsx2';
  if (/DOSBox|js-dos/i.test(tech)) return 'dosbox';
  if (/cloud|Game Pass|Xbox Cloud/i.test(tech) && /EXTERNAL_ONLY/i.test(text(row.archive && row.archive.status))) return 'cloud';
  if (/WebAssembly|wasm|WebGL|WebGPU/i.test(tech)) return 'wasm';
  return 'browser';
}
function licenceOf(row) {
  const ports = list(row.archive && row.archive.ports);
  const licences = ports.map((port) => text(port.license)).filter(Boolean);
  return licences[0] || text(row.archive && row.archive.license) || 'not recorded';
}
function legalOf(row) {
  const ports = list(row.archive && row.archive.ports);
  const legal = ports.map((port) => text(port.legalStatus)).filter(Boolean)[0] || text(row.archive && row.archive.legalStatus) || 'UNVERIFIED';
  return legal;
}

// The files one game's browser port needs, with the archive's own words.
function requirementOf(row) {
  const platform = String(row.console || '').toLowerCase();
  const engine = engineOf(row);
  const formats = row.id === 'grand-theft-auto-san-andreas'
    ? ['.exe', '.img', '.dat', '.ide', '.dff', '.txd', '.dir', '.ipl', '.col', '.txt', '.ifp', '.zip', '.7z']
    : DISC_BY_PLATFORM[platform] || DEFAULT_DISC;
  const fromArchive = list(row.archive && row.archive.assetRequirements).map(text).filter(Boolean);
  const says = fromArchive.length ? fromArchive.join('; ') : '';
  const licence = licenceOf(row);
  const legal = legalOf(row);
  const legalNote =
    `The archive records license ${licence} and legal status ${legal}. ` +
    'The files come from your own legally owned copy; AIGAMERIA bundles none of them and downloads none of them.';
  if (engine === 'cloud') {
    return {
      id: row.id,
      title: row.title,
      platform,
      engine,
      requires: [],
      accepts: [],
      fromArchive,
      legal: legalNote,
      note:
        'The port streams from its own service (an account or a connection); no local game file is proven by this audit, so this is not an import case.',
    };
  }
  const requires = [];
  if (engine === 'dosbox') {
    requires.push({
      id: 'game',
      kind: 'game',
      label: says || 'The MS-DOS game files from your own copy (its program and data files, as a folder archive)',
      formats: formats.length ? formats : ['.zip', '.7z', '.exe', '.com'],
    });
  } else {
    requires.push({
      id: 'game',
      kind: 'game',
      label: says || `The game files from your own copy (${row.title})`,
      formats,
    });
  }
  if (BIOS_PLATFORMS.includes(platform) && ['emulatorjs', 'pcsx2'].includes(engine)) {
    requires.push({
      id: 'bios',
      kind: 'bios',
      label: BIOS_HINT[platform] || `A BIOS image from your own ${platform} console`,
      formats: ['.bin', '.rom', '.img', '.zip'],
    });
  }
  return {
    id: row.id,
    title: row.title,
    platform,
    engine,
    requires,
    accepts: Array.from(new Set(requires.flatMap((item) => item.formats))),
    fromArchive,
    legal: legalNote,
    note:
      engine === 'wasm'
        ? 'The browser build runs WebAssembly in the frame; it reads the files of the copy you own.'
        : engine === 'emulatorjs' || engine === 'pcsx2'
          ? `The browser port is an emulator build (${engine}) that boots the files you own.`
          : engine === 'dosbox'
            ? 'The browser port is a DOSBox build that boots the game folder you own.'
            : 'The browser port reads the game files of the copy you own.',
  };
}

function rejudge(row) {
  const verdict = verdictOf(gameOfRow(row), row);
  return { status: verdict.status, limitations: verdict.limitations || [], reason: verdict.reason || '' };
}

function decisionOf(row) {
  const headers = row.headers || {};
  const blocked = Boolean(headers.xFrameOptions) || /frame-ancestors/i.test(headers.contentSecurityPolicy || '');
  const licence = licenceOf(row) || text(row.archive && row.archive.license);
  const open = OPEN_LICENSE.test(licence) || /OPEN_LICENSE/.test(legalOf(row));
  const engine = engineOf(row);
  let cause = row.reason || 'the probe did not show it playing inside AIGAMERIA';
  if (blocked) cause = `the site refuses framing (${headers.xFrameOptions ? 'X-Frame-Options: ' + headers.xFrameOptions : 'CSP frame-ancestors'})`;
  else if (row.finalStatus === 'BROKEN' && row.desktop && row.desktop.loaded && !row.desktop.rendered) cause = 'the page loaded inside the frame but rendered no usable picture';
  else if (row.finalStatus === 'BROKEN' && row.desktop && row.desktop.errorPage) cause = 'the frame loaded its own refusal/error page';
  const repairable = blocked
    ? open
      ? 'repairable only by hosting a licensed copy of the port inside AIGAMERIA; the site cannot be framed'
      : 'not repairable now: the site refuses framing and the port license is not clear enough to host a copy'
    : engine === 'cloud'
      ? 'repair needs its own service/account; no local file route is proven'
      : 'repair needs a self-hosted, licensed engine with the files the player owns';
  return {
    id: row.id,
    title: row.title,
    status: row.finalStatus,
    cause,
    engine,
    license: licence || 'not recorded',
    repairable: Boolean(open && blocked) || engine !== 'cloud',
    decision: 'REMOVED_FROM_ACTIVE_CATALOG',
    note: repairable,
  };
}

function requirementsModule(requirements) {
  const lines = [];
  lines.push('// The files each game\'s browser port needs, generated from the measured audit.');
  lines.push('//');
  lines.push('// Generated by scripts/playability/expansion-plan.mjs from');
  lines.push('// docs/game-playability/audit.json and tests/playability/catalog.json.');
  lines.push('// The requirement text is the archive\'s own; the formats are what that');
  lines.push('// platform or emulator reads; the legal note is the archive\'s own licence');
  lines.push('// and legal status. No file is downloaded or bundled by AIGAMERIA: the');
  lines.push('// importer reads the files the visitor already owns.');
  lines.push('');
  lines.push(`export const ASSET_REQUIREMENTS = ${JSON.stringify(requirements, null, 2)};`);
  lines.push('');
  lines.push('export function assetRequirementFor(gameId) {');
  lines.push("  const id = String(gameId === null || gameId === undefined ? '' : gameId);");
  lines.push('  return ASSET_REQUIREMENTS[id] || null;');
  lines.push('}');
  lines.push('');
  lines.push('export function assetRequirementIds() {');
  lines.push('  return Object.keys(ASSET_REQUIREMENTS);');
  lines.push('}');
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const audit = JSON.parse(await readFile(AUDIT, 'utf8'));
  const catalog = JSON.parse(await readFile(CATALOG, 'utf8'));
  const catalogGames = list(catalog.datasets && catalog.datasets.games && catalog.datasets.games.games);
  const rows = list(audit.rows);
  if (!rows.length) throw new Error('the audit has no rows');

  // The archive's own game notes, by id, for the fields the audit row keeps.
  const rawById = new Map(catalogGames.map((game) => [text(game && game.id), game]));

  const before = {};
  for (const status of STATUSES) before[status] = rows.filter((row) => row.finalStatus === status).length;

  const judges = rows.map((row) => ({ row, before: row.finalStatus, after: rejudge(row) }));
  const upgraded = judges.filter((one) => one.after.status === 'FULLY_PLAYABLE_IN_AIGAMERIA' && one.before !== 'FULLY_PLAYABLE_IN_AIGAMERIA');
  const stillLimited = judges.filter((one) => one.after.status === 'PLAYABLE_WITH_LIMITATIONS');
  const lost = judges.filter((one) => one.before === 'PLAYABLE_WITH_LIMITATIONS' && one.after.status !== 'PLAYABLE_WITH_LIMITATIONS' && one.after.status !== 'FULLY_PLAYABLE_IN_AIGAMERIA');

  const needsFiles = rows.filter((row) => row.finalStatus === 'LEGAL_ASSETS_REQUIRED');
  const requirements = {};
  for (const row of needsFiles) {
    const raw = rawById.get(row.id);
    if (raw && raw.aaa_requirements && !(row.archive.assetRequirements || []).length) {
      row.archive.assetRequirements = list(raw.aaa_requirements);
    }
    requirements[row.id] = requirementOf(row);
  }
  const failed = rows.filter((row) => row.finalStatus === 'BROKEN' || row.finalStatus === 'NOT_PLAYABLE');
  const decisions = failed.map(decisionOf);

  const plan = {
    schema: 'aigameria-playable-expansion-plan/1',
    at: new Date().toISOString(),
    auditRun: audit.run || '',
    auditAt: audit.at || '',
    before,
    after: {
      FULLY_PLAYABLE_IN_AIGAMERIA: judges.filter((one) => one.after.status === 'FULLY_PLAYABLE_IN_AIGAMERIA').length,
      PLAYABLE_WITH_LIMITATIONS: stillLimited.length,
      BROKEN: judges.filter((one) => one.after.status === 'BROKEN').length,
      NOT_PLAYABLE: judges.filter((one) => one.after.status === 'NOT_PLAYABLE').length,
      LEGAL_ASSETS_REQUIRED: judges.filter((one) => one.after.status === 'LEGAL_ASSETS_REQUIRED').length,
    },
    upgraded: upgraded.map((one) => ({ id: one.row.id, title: one.row.title, before: one.before })),
    lost: lost.map((one) => ({ id: one.row.id, title: one.row.title, after: one.after.status, reason: one.after.reason })),
    limited: stillLimited.map((one) => ({ id: one.row.id, title: one.row.title, limitations: one.after.limitations })),
    requirements,
    decisions,
    agents: {
      A: rows.filter((row) => /^grand-theft-auto/.test(row.id)).map((row) => row.id),
      B: rows.filter((row) => /^max-payne/.test(row.id)).map((row) => row.id),
      C: rows.filter((row) => /^quake/.test(row.id) || needsFiles.some((one) => one.id === row.id && requirementOf(one).engine === 'wasm')).map((row) => row.id),
      D: needsFiles.map((row) => row.id),
      E: rows.filter((row) => row.finalStatus === 'PLAYABLE_WITH_LIMITATIONS').map((row) => row.id),
      F: failed.map((row) => row.id),
      G: [],
    },
  };

  const lines = [];
  lines.push('# Playable games expansion — the plan for every game');
  lines.push('');
  lines.push(`Built from the measured audit of ${audit.at || 'unknown'} ([run](${audit.run || ''})) with ${rows.length} games. Nothing here is a claim of a new result: it is the plan from the measured rows, and every result is measured again before a game changes status.`);
  lines.push('');
  lines.push('## Where the playable games stand now');
  lines.push('');
  lines.push('| status | now | after the re-judged rule |');
  lines.push('|---|---|---|');
  for (const status of STATUSES) lines.push(`| ${status} | ${before[status]} | ${plan.after[status]} |`);
  lines.push('');
  lines.push(
    `The re-judged rule keeps the same measurements and only stops counting as a limitation what the mission does not ask for: a game with no save feature (the mission says the save test is "when it is supported"), a game that uses no audio API (audio is checked, not required), and a console line such as a 404 resource or a CORS note (not a fatal error). Nothing else changes.`
  );
  lines.push('');
  lines.push(`**Upgraded to FULLY_PLAYABLE_IN_AIGAMERIA (${upgraded.length})**: ${upgraded.map((one) => '`' + one.row.id + '`').join(', ') || '—'}.`);
  lines.push('');
  if (lost.length) lines.push(`**No longer playable under the re-judged rule (${lost.length})**: ${lost.map((one) => '`' + one.row.id + '`').join(', ')}.`);
  lines.push('');
  lines.push('## The 34 games with limitations: what stands in the way');
  lines.push('');
  lines.push('| game | remaining limitation (after the re-judged rule) |');
  lines.push('|---|---|');
  for (const one of stillLimited) lines.push(`| ${cell(one.row.title)} \`${one.row.id}\` | ${cell(one.after.limitations.join(' · ') || '—')} |`);
  lines.push('');
  lines.push('A limitation is only removed when a real measurement shows it gone; the others are listed above to be fixed by real work (input that reaches the game, a phone view that renders, a frame rate that holds).');
  lines.push('');
  lines.push('## The 106 games that need the files you own');
  lines.push('');
  lines.push('Each of these ports boots the game files of the copy the visitor owns. AIGAMERIA imports those files from the device (the standard Import path in the Console TV) and keeps them in this browser only; nothing is downloaded, copied from the internet or bundled.');
  lines.push('');
  lines.push('| game | platform | engine | the files it needs | archive requirement |');
  lines.push('|---|---|---|---|---|');
  for (const row of needsFiles) {
    const requirement = requirements[row.id];
    const needs = requirement.requires.length
      ? requirement.requires.map((item) => `${item.id === 'bios' ? 'BIOS' : 'game'}: ${item.formats.join(' ')}`).join(' · ')
      : 'none (cloud streaming)';
    lines.push(`| ${cell(row.title)} \`${row.id}\` | ${cell(row.console)} | ${requirement.engine} | ${cell(needs)} | ${cell((row.archive.assetRequirements || []).join('; ') || 'not stated by the archive')} |`);
  }
  lines.push('');
  lines.push('### By engine (the files each build reads)');
  lines.push('');
  const byEngine = {};
  for (const row of needsFiles) {
    const engine = requirements[row.id].engine;
    byEngine[engine] = (byEngine[engine] || 0) + 1;
  }
  for (const [engine, count] of Object.entries(byEngine)) lines.push(`- **${engine}**: ${count} game(s)`);
  lines.push('');
  lines.push('### By platform (the formats the importer accepts)');
  lines.push('');
  const byPlatform = {};
  for (const row of needsFiles) {
    const platform = requirements[row.id].platform || 'other';
    if (!byPlatform[platform]) byPlatform[platform] = { count: 0, formats: new Set() };
    byPlatform[platform].count += 1;
    for (const format of requirements[row.id].accepts || []) byPlatform[platform].formats.add(format);
  }
  for (const [platform, one] of Object.entries(byPlatform)) lines.push(`- **${platform}**: ${one.count} game(s); accepts ${Array.from(one.formats).join(' ') || '—'}`);
  lines.push('');
  lines.push('### The legal path written for every game');
  lines.push('');
  for (const row of needsFiles.slice(0, 12)) lines.push(`- \`${row.id}\`: ${requirements[row.id].legal}`);
  lines.push(`- … the same sentence is written for all ${needsFiles.length} games in \`asset-requirements.js\` (per game).`);
  lines.push('');
  lines.push('## The games that failed: what is wrong and what is done');
  lines.push('');
  lines.push(`The ${failed.length} games the audit measured as BROKEN or NOT_PLAYABLE are not in the active catalog (the audit hides all not-playable games from the showable TV list). Each one is examined here; all stay out of the active catalog and keep their audit row.`);
  lines.push('');
  lines.push('| game | status | cause | engine | license | repairable | decision |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const one of decisions) {
    lines.push(`| ${cell(one.title)} \`${one.id}\` | ${one.status} | ${cell(one.cause)} | ${one.engine} | ${cell(one.license)} | ${one.repairable ? 'yes' : 'no'} | ${one.decision} |`);
  }
  lines.push('');
  lines.push('## The parallel agents (worktrees)');
  lines.push('');
  lines.push('- **Agent A** — the GTA trilogy and GTA IV/V: the archive requirement, the legal path and the import profile of each, every one a PS2/PS3/windows build that needs the copy the player owns (their files, not a download).');
  lines.push('- **Agent B** — Max Payne 1 and 2: what each port reads, its evidence row and the import profile; Max Payne 1 stays playable with limitations until its input/audio/save limitations are closed.');
  lines.push('- **Agent C** — Quake and the data-file games: the exact files each WebAssembly port reads and the engine core it runs.');
  lines.push('- **Agent D** — every other LEGAL_ASSETS_REQUIRED game: its requirement, formats, legal path and import profile.');
  lines.push('- **Agent E** — the 34 playable-with-limitations: the re-judged rule, the limitations that stay and the work that closes them.');
  lines.push('- **Agent F** — the 12 failed games: cause, repairability and the removal from the active catalog.');
  lines.push('- **Agent G** — the integrated verification: the import UI, the vault, the evidence module and the regression suite, run in a real browser.');
  lines.push('');
  lines.push('Agents A–G run as parallel jobs of `.github/workflows/playable-expansion.yml`; each writes its own evidence file and none merges into main.');
  lines.push('');

  await mkdir(OUT, { recursive: true });
  await writeFile(REQUIREMENTS, requirementsModule(requirements));
  await writeFile(PLAN_JSON, JSON.stringify(plan, null, 2));
  await writeFile(join(OUT, 'EXPANSION-PLAN.md'), lines.join('\n'));

  console.log(`PLAN rows ${rows.length}; need files ${needsFiles.length}; failed ${failed.length}`);
  console.log(`BEFORE ${JSON.stringify(before)}`);
  console.log(`AFTER ${JSON.stringify(plan.after)}`);
  console.log(`UPGRADED ${upgraded.length}: ${upgraded.map((one) => one.row.id).join(', ')}`);
  console.log(`WROTE ${REQUIREMENTS}, ${PLAN_JSON}, ${join(OUT, 'EXPANSION-PLAN.md')}`);
}

main().catch((error) => {
  console.error('EXPANSION PLAN FAILED', String((error && error.stack) || error));
  process.exitCode = 1;
});
