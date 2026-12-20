// Merges the parallel playability audit shards into the one report and the one
// evidence module the AIGAMERIA Console TV reads. Every number here comes from
// the shard files the real Playwright probe wrote (tests/playability/report/
// shard-*.json) and from the timing files each job wrote; nothing is typed in.
//
// It writes:
//   docs/game-playability/AUDIT-REPORT.md   the audit and its table
//   docs/game-playability/audit.json        the whole audit, one row per game
//   docs/game-playability/TIMING.md         the measured time of every job
//   docs/game-playability/timing.json       the same numbers for a script
//   docs/game-playability/reports/<id>.md    GTA San Andreas, Max Payne 1 and 2
//                                           and every priority game
//   apps/web/game-library/playability-audit.js  the evidence the TV reads
//
// Run with: node scripts/playability/report.mjs [--shards <dir>] [--timing <dir>]

import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const at = args.indexOf('--' + name);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

const OUT = opt('out', join(project, 'docs/game-playability'));
const SHARDS = opt('shards', join(project, 'tests/playability/report'));
const TIMING = opt('timing', join(project, 'timing'));
const EVIDENCE = opt('evidence', join(project, 'apps/web/game-library/playability-audit.js'));
const CATALOG = opt('catalog', join(project, 'tests/playability/catalog.json'));
const REPORT_STARTED = Number(process.env.JOB_STARTED_AT || 0);
const RUN_ID = process.env.GITHUB_RUN_ID || '';
const RUN_URL =
  RUN_ID && process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${RUN_ID}`
    : '';
const HEAD_SHA = process.env.GITHUB_SHA || '';
const BRANCH = process.env.GITHUB_REF_NAME || '';

const STATUSES = [
  'FULLY_PLAYABLE_IN_AIGAMERIA',
  'PLAYABLE_WITH_LIMITATIONS',
  'BROKEN',
  'NOT_PLAYABLE',
  'LEGAL_ASSETS_REQUIRED',
];
const PLAYABLE = ['FULLY_PLAYABLE_IN_AIGAMERIA', 'PLAYABLE_WITH_LIMITATIONS'];
const LEGACY_VERIFIED = ['chrome-dino', 'battle-city', 'river-raid'];
const REQUIRED_REPORTS = ['grand-theft-auto-san-andreas', 'max-payne', 'max-payne-2'];
const PRIORITY = [
  'grand-theft-auto-iii',
  'grand-theft-auto-vice-city',
  'grand-theft-auto-san-andreas',
  'grand-theft-auto-iv',
  'grand-theft-auto-v',
  'max-payne',
  'max-payne-2',
  'nfs-underground',
  'nfs-underground-2',
  'need-for-speed-most-wanted',
  'nfs-carbon',
  'prince-of-persia',
  'prince-of-persia-the-sands-of-time',
  'prince-of-persia-warrior-within',
  'prince-of-persia-the-two-thrones',
  'prince-of-persia-2008',
  'prince-of-persia-the-forgotten-sands',
  'quake',
  'quake-ii',
  'quake-iii-arena',
  'unreal-tournament',
  'unreal-tournament-2004',
];
const LEGAL_PATH = {
  'grand-theft-auto-iii':
    'the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game) or the player\'s own PlayStation 2 disc; the port reads data exported from that copy',
  'grand-theft-auto-vice-city':
    'the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game) or the player\'s own PlayStation 2 disc; the port reads data exported from that copy',
  'grand-theft-auto-san-andreas':
    'the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game) or the player\'s own PlayStation 2 disc; the browser port reads the data files exported from that copy and the archive holds none of them',
  'grand-theft-auto-iv':
    'the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game) or the player\'s own console disc',
  'grand-theft-auto-v':
    'the original game files must come from a legally owned copy: the PC release (Rockstar Games Launcher / Steam key of the game; the enhanced and legacy editions) or the player\'s own console disc',
  'max-payne':
    'the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player\'s own PlayStation 2 / Xbox disc; the browser port reads data exported from that copy',
  'max-payne-2':
    'the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player\'s own PlayStation 2 / Xbox disc; the browser port reads data exported from that copy',
  'nfs-underground':
    'the original game files must come from a legally owned copy: the PC release (EA app / Steam key of the game) or the player\'s own console disc',
  'nfs-underground-2':
    'the original game files must come from a legally owned copy: the PC release (EA app / Steam key of the game) or the player\'s own console disc',
  'need-for-speed-most-wanted':
    'the original game files must come from a legally owned copy: the PC release (EA app / Steam key of the game) or the player\'s own console disc',
  'nfs-carbon':
    'the original game files must come from a legally owned copy: the PC release (EA app / Steam key of the game) or the player\'s own console disc',
  'prince-of-persia':
    'the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player\'s own floppy / console release',
  'prince-of-persia-the-sands-of-time':
    'the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player\'s own console disc',
  'prince-of-persia-warrior-within':
    'the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player\'s own console disc',
  'prince-of-persia-the-two-thrones':
    'the original game files must come from a legally owned copy: the PC release (Steam / GOG.com key of the game) or the player\'s own console disc',
  'prince-of-persia-2008':
    'the original game files must come from a legally owned copy: the PC release (Steam / Ubisoft store key of the game) or the player\'s own console disc',
  'prince-of-persia-the-forgotten-sands':
    'the original game files must come from a legally owned copy: the PC release (Steam / Ubisoft store key of the game) or the player\'s own console disc',
  'quake':
    'the shareware episode 1 is free to download from id Software\'s own distribution; the full game data needs a legally owned copy (Steam / GOG.com key of the game)',
  'quake-ii':
    'the demo data is free from id Software\'s own distribution; the full game data needs a legally owned copy (Steam / GOG.com key of the game)',
  'quake-iii-arena':
    'the original game files must come from a legally owned copy (Steam / GOG.com key of the game) or the free open-source data of the game\'s own release',
  'unreal-tournament':
    'the original game files must come from a legally owned copy (Steam / GOG.com key of the game); the archive holds none of them',
  'unreal-tournament-2004':
    'the original game files must come from a legally owned copy (Steam / GOG.com key of the game); the archive holds none of them',
};
const DEFAULT_LEGAL_PATH =
  'the original game files must come from a legally owned copy of the game (the publisher\'s own store or the player\'s own disc); the archive holds none of them';

const list = (value) => (Array.isArray(value) ? value : []);
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const pct = (value) => `${Math.round((Number(value) || 0) * 1000) / 10}%`;
const sec = (ms) => `${(Math.round(Number(ms) || 0) / 1000).toFixed(1)} s`;
const cell = (value) => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');

async function readJsonDir(dir, pattern) {
  let names = [];
  try {
    names = await readdir(dir);
  } catch (error) {
    return [];
  }
  const out = [];
  for (const name of names) {
    if (!pattern.test(name)) continue;
    try {
      out.push(JSON.parse(await readFile(join(dir, name), 'utf8')));
    } catch (error) {
      console.log(`WARN ${name}: ${text(error && error.message)}`);
    }
  }
  return out;
}

function desktopCell(row) {
  const d = row.desktop;
  if (!d) return 'not probed';
  if (row.archive && !row.archive.launchUrl) return 'no launch URL';
  if (d.error) return `probe error: ${d.error}`;
  if (!d.loaded) return 'not loaded';
  if (d.errorPage) return `error page (${d.frameBlocked ? 'frame blocked' : 'load failed'})`;
  return `${d.rendered ? 'renders' : 'no picture'}, framed ${d.loadMs} ms`;
}
function mobileCell(row) {
  const m = row.mobile;
  const l = row.landscape;
  if (!m) return 'not probed';
  if (m.error) return `probe error: ${m.error}`;
  if (!m.loaded) {
    return l && l.rendered ? 'landscape renders' : 'not loaded';
  }
  if (m.errorPage) return `error page${l && l.rendered ? '; landscape renders' : ''}`;
  return `${m.rendered ? 'renders' : 'no picture'}${l ? `; landscape ${l.rendered ? 'renders' : 'no picture'}` : ''}`;
}
function fpsCell(row) {
  const r = row.desktop && row.desktop.rate;
  if (!r) return '—';
  return `${r.rafHz} rAF, ${r.changedFrames}/${r.sampleFrames}`;
}
function controlsCell(row) {
  const d = row.desktop && row.desktop.inputEffect;
  const m = row.mobile && row.mobile.inputEffect;
  const l = row.landscape && row.landscape.inputEffect;
  return `key/mouse ${d ? 'yes' : 'no'}, touch ${m ? 'yes' : l ? 'landscape yes' : 'no'}`;
}
function audioCell(row) {
  const a = row.desktop && row.desktop.audio;
  if (!a) return '—';
  if (!a.contexts && !a.playCalls) return 'none observed';
  return `${a.running}/${a.contexts} running ctx, ${a.playResolved}/${a.playCalls} media play`;
}
function saveCell(row) {
  const s = row.desktop && row.desktop.save;
  if (!s) return '—';
  if (!s.keys || s.keys < 0) return 'no storage';
  if (!s.keys) return '0 keys';
  return `${s.keys} keys, reload ${s.persisted ? 'kept them' : 'lost them'}`;
}
function runtimeCell(row) {
  const archive = row.archive || {};
  const ports = list(archive.ports);
  if (!ports.length) return 'no web port in the archive';
  const one = ports[0];
  const tech = list(one.technology).slice(0, 2).join('+');
  return `${one.status} · ${tech || one.engine || one.name || 'web port'}${ports.length > 1 ? ` · ${ports.length} ports` : ''}`;
}

function tableRow(row) {
  return `| ${cell(row.title)} \`${row.id}\` | ${cell(row.console)} | ${cell(runtimeCell(row))} | ${cell(desktopCell(row))} | ${cell(mobileCell(row))} | ${cell(fpsCell(row))} | ${cell(controlsCell(row))} | ${cell(audioCell(row))} | ${cell(saveCell(row))} | **${row.finalStatus}** |`;
}

function detailLines(row) {
  const archive = row.archive || {};
  const lines = [];
  lines.push(`| final status | **${row.finalStatus}** |`);
  lines.push(`| reason | ${cell(row.reason || '—')} |`);
  lines.push(`| measured evidence | ${cell(row.evidence || '—')} |`);
  lines.push(`| console / platforms | ${cell(row.console)} / ${cell((row.platforms || []).join(', '))} |`);
  lines.push(`| year / genres | ${row.year || '—'} / ${cell((row.genres || []).join(', '))} |`);
  lines.push(`| archive status | ${cell(archive.status)} (needs game files: ${archive.needsGameFiles ? 'yes' : 'no'}) |`);
  lines.push(`| launch URL | ${cell(archive.launchUrl || '—')} |`);
  if (archive.assetRequirements && archive.assetRequirements.length) {
    lines.push(`| asset requirements | ${cell(archive.assetRequirements.slice(0, 6).join('; '))} |`);
  }
  if (archive.legalStatus) lines.push(`| archive legal status | ${cell(archive.legalStatus)} |`);
  const headers = row.headers;
  if (headers) {
    lines.push(
      `| framing headers read from the site | ${headers.error ? cell('fetch failed: ' + headers.error) : cell(`HTTP ${headers.status}; X-Frame-Options: ${headers.xFrameOptions || 'none'}; CSP frame-ancestors: ${/frame-ancestors/i.test(headers.contentSecurityPolicy || '') ? 'present' : 'none'}`)} |`
    );
  }
  lines.push(`| probe time | ${sec(row.durationMs)} |`);
  if (row.limitations && row.limitations.length) {
    for (const limit of row.limitations.slice(0, 6)) lines.push(`| limitation | ${cell(limit)} |`);
  }
  for (const port of list(archive.ports).slice(0, 4)) {
    lines.push(
      `| web port | ${cell(`${port.name || 'port'}: ${port.status}; ${port.launchUrl || 'no URL'}; ${list(port.technology).join('+') || port.engine || 'unknown technology'}; license: ${port.license || 'not recorded'}`)} |`
    );
  }
  if (row.desktop && row.desktop.fatalErrors && row.desktop.fatalErrors.length) {
    for (const error of row.desktop.fatalErrors.slice(0, 4)) lines.push(`| game error | ${cell(error)} |`);
  }
  if (row.desktop && row.desktop.badResponses && row.desktop.badResponses.length) {
    lines.push(`| failed responses on its origin | ${cell(row.desktop.badResponses.slice(0, 4).join('; '))} |`);
  }
  if (row.shotBefore) lines.push(`| screenshot | \`${row.shotBefore}\` |`);
  if (row.shotAfter) lines.push(`| screenshot after input | \`${row.shotAfter}\` |`);
  if (row.video) lines.push(`| video | \`${row.video}\` |`);
  return lines;
}

function detailReport(row, catalog) {
  const archive = row.archive || {};
  const lines = [];
  lines.push(`# ${row.title} (\`${row.id}\`) — playability audit`);
  lines.push('');
  lines.push(
    `Measured by the real Playwright probe on the AIGAMERIA Console TV page against the archive catalog \`${catalog.ref}\` (${catalog.counts.games} games), run ${catalog.generatedAt}${RUN_URL ? ` (${RUN_URL})` : ''}.`
  );
  lines.push('');
  lines.push('| measured | value |');
  lines.push('|---|---|');
  for (const line of detailLines(row)) lines.push(line.replace(/^\| /, '| ').replace(/\|$/, '|'));
  lines.push('');
  const desktop = row.desktop;
  if (desktop) {
    lines.push('## What was measured inside AIGAMERIA');
    lines.push('');
    if (desktop.first) {
      lines.push(
        `- picture: ${desktop.first.colors} colours, ${pct(desktop.first.nonBlankRatio)} lit pixels, brightness ${desktop.first.mean} ± ${desktop.first.stdDev}`
      );
    }
    if (desktop.idleDiff) lines.push(`- idle change (no input): ${pct(desktop.idleDiff.diffRatio)} of pixels`);
    if (desktop.inputDiff) lines.push(`- change after real input: ${pct(desktop.inputDiff.diffRatio)} of pixels`);
    if (desktop.rate) {
      lines.push(
        `- frame rate: ${desktop.rate.rafHz} rAF per second; ${desktop.rate.changedFrames} of ${desktop.rate.sampleFrames} sampled frames changed in ${desktop.rate.elapsedMs} ms`
      );
    }
    if (desktop.dom) {
      lines.push(
        `- page inside the frame: "${cell(desktop.dom.title || '')}", ${desktop.dom.canvases} canvas(es), ${desktop.dom.controls} control(s), ${desktop.dom.textLength} characters of text`
      );
    }
    if (desktop.audio) {
      lines.push(
        `- audio: ${desktop.audio.running} running AudioContext(s) of ${desktop.audio.contexts}; ${desktop.audio.playResolved} media play promise(s) resolved of ${desktop.audio.playCalls} call(s)${desktop.audio.note ? `; ${desktop.audio.note}` : ''}`
      );
    }
    if (desktop.save) {
      lines.push(
        `- save: ${desktop.save.keys} local storage key(s); reopening the game ${desktop.save.persisted ? 'kept' : 'did not keep'} them`
      );
    }
    if (desktop.fatalErrors && desktop.fatalErrors.length) {
      lines.push(`- errors from the game: ${desktop.fatalErrors.map(cell).join('; ')}`);
    }
    if (desktop.badResponses && desktop.badResponses.length) {
      lines.push(`- failed responses on its origin: ${desktop.badResponses.map(cell).join('; ')}`);
    }
  }
  if (row.mobile) {
    lines.push(
      `- phone 390x844: ${row.mobile.loaded ? (row.mobile.errorPage ? 'error page' : row.mobile.rendered ? 'rendered' : 'no picture') : 'not loaded'}; input effect: ${row.mobile.inputEffect ? 'yes' : 'no'}`
    );
  }
  if (row.landscape) {
    lines.push(
      `- phone landscape 844x390: ${row.landscape.loaded ? (row.landscape.errorPage ? 'error page' : row.landscape.rendered ? 'rendered' : 'no picture') : 'not loaded'}; input effect: ${row.landscape.inputEffect ? 'yes' : 'no'}`
    );
  }
  if (row.topLevel) {
    lines.push(
      `- on its own site: ${row.topLevel.ok ? `HTTP ${row.topLevel.httpStatus}` : row.topLevel.error || 'failed'}; ${row.topLevel.rendered ? 'rendered' : 'no picture'}; input effect: ${row.topLevel.inputEffect ? 'yes' : 'no'}`
    );
  }
  lines.push('');
  if (row.finalStatus === 'LEGAL_ASSETS_REQUIRED') {
    lines.push('## The legal path to the original game files');
    lines.push('');
    lines.push(`- ${LEGAL_PATH[row.id] || DEFAULT_LEGAL_PATH}.`);
    if (archive.assetRequirements && archive.assetRequirements.length) {
      lines.push(`- what the port itself asks for: ${archive.assetRequirements.join('; ')}.`);
    }
    lines.push('- Nothing from the game itself is copied into the archive by this audit.');
    lines.push('');
  }
  if (row.finalStatus === 'NOT_PLAYABLE' || row.finalStatus === 'BROKEN' || row.finalStatus === 'PLAYABLE_WITH_LIMITATIONS') {
    lines.push('## What stands between it and PLAYABLE in AIGAMERIA');
    lines.push('');
    if (row.finalStatus === 'PLAYABLE_WITH_LIMITATIONS') {
      for (const limit of row.limitations || []) lines.push(`- ${limit}`);
    } else {
      lines.push(`- ${row.reason}`);
      const ports = list(archive.ports);
      for (const port of ports.slice(0, 4)) {
        lines.push(
          `- option on record: ${port.name || 'web port'} (${port.status}) at ${port.launchUrl || 'no URL'}${port.sourceRepository ? `, source ${port.sourceRepository}` : ''}`
        );
      }
    }
    lines.push('');
  }
  lines.push('## Verdict');
  lines.push('');
  lines.push(`**${row.finalStatus}** — ${row.reason || 'every measured check passed.'}`);
  lines.push('');
  return lines.join('\n');
}

function evidenceModule(audit, rows, catalog) {
  const inAigameria = {};
  const notInAigameria = {};
  const statuses = {};
  for (const row of rows) {
    statuses[row.id] = row.finalStatus;
    if (PLAYABLE.includes(row.finalStatus)) {
      inAigameria[row.id] = {
        status: row.finalStatus,
        url: (row.archive && row.archive.launchUrl) || '',
        evidence: row.evidence || '',
        limitations: row.limitations || [],
        fps: (row.desktop && row.desktop.rate && row.desktop.rate.rafHz) || 0,
        loadMs: (row.desktop && row.desktop.loadMs) || 0,
      };
    } else {
      notInAigameria[row.id] = {
        status: row.finalStatus,
        reason: row.reason || '',
      };
    }
  }
  const head = [];
  head.push('// The evidence the AIGAMERIA Console TV and the game runtime read.');
  head.push('//');
  head.push('// Generated by scripts/playability/report.mjs from the real Playwright');
  head.push(`// audit of every game of the AIGAMERIA HTML5 Game Archive (${catalog.ref}:`);
  head.push(`// ${catalog.counts.games} games, ${catalog.counts.webPorts} web ports), run ${audit.at}.`);
  head.push(`//${RUN_URL ? ` Run: ${RUN_URL}.` : ''} Do not edit by hand.`);
  head.push('//');
  head.push('// A game is Playable in AIGAMERIA only when the audit measured it');
  head.push('// playing inside the AIGAMERIA Console TV page: a frame of the page at the');
  head.push('// game\'s own launch URL, a real picture, real input, its own frame rate,');
  head.push('// audio and its own storage. A link to the game\'s own site is not Playable.');
  head.push('');
  head.push(`export const AUDIT = ${JSON.stringify(audit, null, 2)};`);
  head.push('');
  head.push(`export const STATUSES = ${JSON.stringify(statuses, null, 2)};`);
  head.push('');
  head.push(`export const IN_AIGAMERIA = ${JSON.stringify(inAigameria, null, 2)};`);
  head.push('');
  head.push(`export const NOT_IN_AIGAMERIA = ${JSON.stringify(notInAigameria, null, 2)};`);
  head.push('');
  head.push('// The verdict on one game as the runtime asks it when Play is pressed.');
  head.push('// When the audit has not run yet, null is returned and the runtime keeps');
  head.push('// the earlier single-probe answer so nothing is claimed ahead of evidence.');
  head.push('export function auditStatus(gameId, launchUrl) {');
  head.push('  if (!AUDIT.ran) return null;');
  head.push("  const id = String(gameId === null || gameId === undefined ? '' : gameId);");
  head.push('  const playable = IN_AIGAMERIA[id];');
  head.push('  if (playable) {');
  head.push('    if (!launchUrl || !playable.url || playable.url === launchUrl) {');
  head.push('      return {');
  head.push('        playable: true,');
  head.push('        status: playable.status,');
  head.push('        url: playable.url || launchUrl,');
  head.push('        evidence: playable.evidence,');
  head.push('        limitations: Array.isArray(playable.limitations) ? playable.limitations : [],');
  head.push('      };');
  head.push('    }');
  head.push('    return {');
  head.push('      playable: false,');
  head.push("      status: 'NOT_PLAYABLE',");
  head.push("      reason: 'the launch URL changed since the audit, so this build has not been re-verified inside AIGAMERIA',");
  head.push('    };');
  head.push('  }');
  head.push('  const no = NOT_IN_AIGAMERIA[id];');
  head.push('  return {');
  head.push('    playable: false,');
  head.push("    status: (no && no.status) || 'NOT_PLAYABLE',");
  head.push("    reason: (no && no.reason) || 'no audit evidence shows it playing inside AIGAMERIA',");
  head.push('  };');
  head.push('}');
  head.push('');
  head.push('// Whether one game belongs in the Console TV catalog that is shown:');
  head.push('// only a game that plays inside AIGAMERIA. Unplayable games leave the');
  head.push('// showable catalog and their audit row stays in docs/game-playability.');
  head.push('export function auditShowable(gameId) {');
  head.push('  if (!AUDIT.ran) return true;');
  head.push("  return Boolean(IN_AIGAMERIA[String(gameId === null || gameId === undefined ? '' : gameId)]);");
  head.push('}');
  head.push('');
  head.push('// Splits one console\'s games into the ones the TV shows and the ones the');
  head.push('// audit hid, with the count the TV states honestly beside the games.');
  head.push('export function auditCatalogFilter(games) {');
  head.push('  const all = Array.isArray(games) ? games : [];');
  head.push('  if (!AUDIT.ran) return { games: all, hidden: 0, hiddenIds: [] };');
  head.push('  const shown = [];');
  head.push('  const hiddenIds = [];');
  head.push('  for (const game of all) {');
  head.push('    const id = String((game && game.id) || "");');
  head.push('    if (auditShowable(id)) shown.push(game);');
  head.push('    else hiddenIds.push(id);');
  head.push('  }');
  head.push('  return { games: shown, hidden: hiddenIds.length, hiddenIds };');
  head.push('}');
  head.push('');
  head.push('export function auditSummary() {');
  head.push('  return AUDIT;');
  head.push('}');
  head.push('');
  return head.join('\n');
}

function medians(values) {
  if (!values.length) return { min: 0, max: 0, avg: 0, median: 0, p95: 0, total: 0 };
  const sorted = values.slice().sort((a, b) => a - b);
  const total = sorted.reduce((sum, one) => sum + one, 0);
  return {
    min: sorted[0],
    max: sorted[sorted.length - 1],
    avg: Math.round(total / sorted.length),
    median: sorted[Math.floor(sorted.length / 2)],
    p95: sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))],
    total,
  };
}

async function main() {
  const catalog = JSON.parse(await readFile(CATALOG, 'utf8'));
  const shardFiles = await readJsonDir(SHARDS, /^shard-\d+\.json$/);
  const timings = await readJsonDir(TIMING, /^timing.*\.json$/);
  const rows = [];
  const seen = new Set();
  for (const shard of shardFiles) {
    for (const row of list(shard.results)) {
      if (!row || !row.id || seen.has(row.id)) continue;
      seen.add(row.id);
      rows.push(row);
    }
  }
  const expected = list(catalog.datasets && catalog.datasets.games && catalog.datasets.games.games)
    .map((game) => text(game && game.id))
    .filter(Boolean);
  const missing = expected.filter((id) => !seen.has(id));
  rows.sort((a, b) => {
    const order = (row) => STATUSES.indexOf(row.finalStatus);
    return order(a) - order(b) || String(a.title).localeCompare(String(b.title));
  });

  const totals = {};
  for (const status of STATUSES) totals[status] = rows.filter((row) => row.finalStatus === status).length;
  const playable = totals.FULLY_PLAYABLE_IN_AIGAMERIA + totals.PLAYABLE_WITH_LIMITATIONS;
  const repaired = rows.filter((row) => PLAYABLE.includes(row.finalStatus) && !LEGACY_VERIFIED.includes(row.id));
  const lost = rows.filter((row) => !PLAYABLE.includes(row.finalStatus) && LEGACY_VERIFIED.includes(row.id));
  const hiddenFromCatalog = rows.length - playable;
  const at = new Date().toISOString();
  const audit = {
    schema: 'aigameria-playability-audit/1',
    ran: true,
    at,
    run: RUN_URL,
    runId: RUN_ID,
    head: HEAD_SHA,
    branch: BRANCH,
    catalog: {
      repo: catalog.repo,
      ref: catalog.ref,
      sha256: catalog.sha256,
      games: expected.length,
      webPorts: catalog.counts.webPorts,
      aaaGames: catalog.counts.aaaGames,
      compare: list(catalog.compare).map((one) => ({
        ref: one.ref,
        error: one.error || '',
        games: one.counts ? one.counts.games : 0,
        webPorts: one.counts ? one.counts.webPorts : 0,
        aaaGames: one.counts ? one.counts.aaaGames : 0,
        platforms: one.counts ? one.counts.platforms : 0,
        playablePorts: one.counts ? one.counts.portsByStatus.PLAYABLE || 0 : 0,
      })),
    },
    totals: {
      audited: rows.length,
      expected: expected.length,
      missing: missing.length,
      fullyPlayable: totals.FULLY_PLAYABLE_IN_AIGAMERIA,
      withLimitations: totals.PLAYABLE_WITH_LIMITATIONS,
      broken: totals.BROKEN,
      notPlayable: totals.NOT_PLAYABLE,
      legalAssetsRequired: totals.LEGAL_ASSETS_REQUIRED,
      playableInAigameria: playable,
      hiddenFromCatalog,
      repairedBeforeAudit: repaired.length,
      repairedIds: repaired.map((row) => row.id),
      lostFromBeforeAudit: lost.map((row) => row.id),
    },
    rows,
  };

  const games = rows.map((row) => row.durationMs || 0);
  const gameStats = medians(games);
  const jobTimings = timings
    .filter((one) => typeof one.startedAt === 'number' && typeof one.endedAt === 'number')
    .map((one) => ({
      job: text(one.job) || 'job',
      shard: one.shard === undefined ? null : one.shard,
      startedAt: one.startedAt,
      endedAt: one.endedAt,
      durationMs: one.endedAt - one.startedAt,
    }));
  const reportStarted = REPORT_STARTED || Math.min(...jobTimings.map((one) => one.startedAt), Date.now());
  const reportEnded = Date.now();
  jobTimings.push({ job: 'report', shard: null, startedAt: reportStarted, endedAt: reportEnded, durationMs: reportEnded - reportStarted });
  const earliest = jobTimings.length ? Math.min(...jobTimings.map((one) => one.startedAt)) : reportStarted;
  const latest = Math.max(...jobTimings.map((one) => one.endedAt));
  const totalWallMs = latest - earliest;
  const shardJobs = jobTimings.filter((one) => one.job === 'probe').sort((a, b) => (a.shard || 0) - (b.shard || 0));
  const shardStats = medians(shardJobs.map((one) => one.durationMs));
  const workMs = jobTimings.reduce((sum, one) => sum + one.durationMs, 0);
  const timing = {
    schema: 'aigameria-playability-timing/1',
    at,
    run: RUN_URL,
    runId: RUN_ID,
    branch: BRANCH,
    head: HEAD_SHA,
    catalog: { ref: catalog.ref, games: expected.length, webPorts: catalog.counts.webPorts },
    totals: {
      jobs: jobTimings.length,
      probeJobs: shardJobs.length,
      shards: shardJobs.length,
      parallelJobs: shardJobs.length + 2,
      totalWallMs,
      sumOfJobDurationsMs: workMs,
      observedConcurrency: totalWallMs > 0 ? Math.round((workMs / totalWallMs) * 100) / 100 : 0,
      slowestShardMs: shardStats.max,
      fastestShardMs: shardStats.min,
      averageShardMs: shardStats.avg,
      medianShardMs: shardStats.median,
      p95ShardMs: shardStats.p95,
    },
    games: {
      total: rows.length,
      measuredMs: gameStats.total,
      averageMs: gameStats.avg,
      medianMs: gameStats.median,
      p95Ms: gameStats.p95,
      slowestMs: gameStats.max,
      fastestMs: gameStats.min,
    },
    jobs: jobTimings.slice().sort((a, b) => a.startedAt - b.startedAt),
    slowestGames: rows
      .slice()
      .sort((a, b) => (b.durationMs || 0) - (a.durationMs || 0))
      .slice(0, 10)
      .map((row) => ({ id: row.id, title: row.title, status: row.finalStatus, durationMs: row.durationMs || 0 })),
    fastestGames: rows
      .slice()
      .sort((a, b) => (a.durationMs || 0) - (b.durationMs || 0))
      .slice(0, 10)
      .map((row) => ({ id: row.id, title: row.title, status: row.finalStatus, durationMs: row.durationMs || 0 })),
  };

  await mkdir(OUT, { recursive: true });
  await mkdir(join(OUT, 'reports'), { recursive: true });
  await mkdir(join(EVIDENCE, '..'), { recursive: true });

  const lines = [];
  lines.push('# AIGAMERIA playability audit — the measured report');
  lines.push('');
  lines.push(
    `Run ${at}${RUN_URL ? ` ([the run](${RUN_URL}), #${RUN_ID})` : ''} on branch \`${BRANCH || 'unknown'}\` at \`${HEAD_SHA || 'unknown'}\`.`
  );
  lines.push('');
  lines.push(
    `The audit read the AIGAMERIA HTML5 Game Archive's own static API on \`${catalog.repo}\` branch \`${catalog.ref}\`: **${catalog.counts.games} games, ${catalog.counts.webPorts} web ports, ${catalog.counts.platforms} platforms, ${catalog.counts.aaaGames} AAA Discovery entries**. Counts were computed again from the datasets (sha256 \`${catalog.sha256}\`), not taken from an earlier note.`
  );
  lines.push('');
  lines.push('The rule applied to every game is the one Console TV owns: a game is Playable in AIGAMERIA only when it plays inside AIGAMERIA — a frame of the Console TV page at the game\'s own launch URL, a real picture, real input, the frame\'s own frame rate, its audio and its own storage. A link to the game\'s own site is not Playable.');
  lines.push('');
  lines.push('## Totals');
  lines.push('');
  lines.push('| what | count |');
  lines.push('|---|---|');
  lines.push(`| games in the catalog | ${expected.length} |`);
  lines.push(`| games audited in this run | ${rows.length} |`);
  lines.push(`| games a shard did not report | ${missing.length} |`);
  lines.push(`| **FULLY_PLAYABLE_IN_AIGAMERIA** | **${totals.FULLY_PLAYABLE_IN_AIGAMERIA}** |`);
  lines.push(`| PLAYABLE_WITH_LIMITATIONS | ${totals.PLAYABLE_WITH_LIMITATIONS} |`);
  lines.push(`| BROKEN | ${totals.BROKEN} |`);
  lines.push(`| NOT_PLAYABLE | ${totals.NOT_PLAYABLE} |`);
  lines.push(`| LEGAL_ASSETS_REQUIRED | ${totals.LEGAL_ASSETS_REQUIRED} |`);
  lines.push(`| playable inside AIGAMERIA (fully + with limitations) | ${playable} |`);
  lines.push(`| removed from the showable Console TV catalog | ${hiddenFromCatalog} |`);
  lines.push(`| repaired by this audit (playable now, Not Playable before) | ${repaired.length} |`);
  lines.push(`| regressed (Not Playable now, Playable before) | ${lost.length} |`);
  lines.push('');
  lines.push('## Branches of the archive, counted again from their own files');
  lines.push('');
  lines.push('| branch | games | web ports | platforms | PLAYABLE ports | AAA Discovery |');
  lines.push('|---|---|---|---|---|---|');
  for (const one of audit.catalog.compare) {
    if (one.error) lines.push(`| \`${one.ref}\` | — | — | — | — | — | not read: ${cell(one.error)} |`);
    else lines.push(`| \`${one.ref}\` | ${one.games} | ${one.webPorts} | ${one.platforms} | ${one.playablePorts} | ${one.aaaGames} | |`);
  }
  lines.push('');
  lines.push('The audit catalog is the 152-game branch the mission names. The other branches are reported beside it and are not mixed into this audit: their new games keep their own ids and statuses until their own audit runs.');
  lines.push('');
  if (repaired.length) {
    lines.push(`Repaired by this audit: ${repaired.map((row) => `\`${row.id}\``).join(', ')}.`);
    lines.push('');
  }
  if (lost.length) {
    lines.push(`No longer playable since the earlier single-probe record: ${lost.map((row) => `\`${row.id}\``).join(', ')}.`);
    lines.push('');
  }
  if (missing.length) {
    lines.push(`**Games a shard did not report in this run:** ${missing.map((id) => `\`${id}\``).join(', ')}.`);
    lines.push('');
  }
  lines.push('## Time of this task');
  lines.push('');
  lines.push('| measured | value |');
  lines.push('|---|---|');
  lines.push(`| jobs in the run | ${timing.totals.jobs} (${shardJobs.length} probe shards + catalog + report) |`);
  lines.push(`| wall clock, first job start to report end | **${sec(totalWallMs)}** |`);
  lines.push(`| sum of every job duration (the work done) | ${sec(workMs)} |`);
  lines.push(`| observed speed-up (work / wall clock) | ${timing.totals.observedConcurrency}× |`);
  lines.push(`| probe shards | min ${sec(shardStats.min)}, median ${sec(shardStats.median)}, average ${sec(shardStats.avg)}, p95 ${sec(shardStats.p95)}, max ${sec(shardStats.max)} |`);
  lines.push(`| one game | min ${sec(gameStats.min)}, median ${sec(gameStats.median)}, average ${sec(gameStats.avg)}, p95 ${sec(gameStats.p95)}, max ${sec(gameStats.max)} |`);
  lines.push('');
  lines.push('Every number above is read from `timing.json`, which each job writes from its own clock, and from the per-game timings the probe wrote. The full table is in [TIMING.md](./TIMING.md).');
  lines.push('');
  lines.push('## Every game');
  lines.push('');
  lines.push('| Game | Console | Runtime | Desktop | Mobile | FPS | Controls | Audio | Save | Final Status |');
  lines.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const row of rows) lines.push(tableRow(row));
  lines.push('');
  lines.push('## Priority games and the separate evidence');
  lines.push('');
  lines.push('| priority game | final status | report |');
  lines.push('|---|---|---|');
  for (const id of PRIORITY) {
    const row = rows.find((one) => one.id === id);
    if (row) lines.push(`| ${cell(row.title)} \`${row.id}\` | **${row.finalStatus}** | [reports/${row.id}.md](./reports/${row.id}.md) |`);
    else lines.push(`| \`${id}\` | not in this catalog | — |`);
  }
  lines.push('');
  lines.push('## What the Console TV and the runtime now read');
  lines.push('');
  lines.push('- `apps/web/game-library/playability-audit.js` is generated from this report\'s evidence; the runtime (`game-player/runtime.js`), `inner-verified.js`, `store-adapter.js` and `catalog-source.js` read it.');
  lines.push('- Playable games: the TV keeps them, with the audit\'s own evidence sentence and its limitations. Unplayable games leave the showable catalog, and their row stays here and in `audit.json`.');
  lines.push('- The audit rows of every game, including the evidence of every measurement, are in [audit.json](./audit.json).');
  lines.push('');
  lines.push('## What this audit did not do');
  lines.push('');
  lines.push('- It did not deploy, merge into main, or touch production.');
  lines.push('- It did not copy a copyrighted game into the archive: a game marked LEGAL_ASSETS_REQUIRED keeps its legal path and is not counted as playable.');
  lines.push('- It did not record video for every game: video and screenshots are recorded for the required and priority games, and the per-game evidence is in `audit.json`.');
  lines.push('');

  const timingLines = [];
  timingLines.push('# The time of the playability audit');
  timingLines.push('');
  timingLines.push(`Run ${at}${RUN_URL ? ` ([the run](${RUN_URL}), #${RUN_ID})` : ''} on branch \`${BRANCH || 'unknown'}\`.`);
  timingLines.push('');
  timingLines.push('Every value is written by the job itself from its own clock (`date +%s%3N` on the runner, then the JSON the job wrote): no duration is estimated by hand.');
  timingLines.push('');
  timingLines.push('| measured | value |');
  timingLines.push('|---|---|');
  timingLines.push(`| probe shards running at the same time | ${shardJobs.length} |`);
  timingLines.push(`| total wall clock (first job start → report end) | **${sec(totalWallMs)}** |`);
  timingLines.push(`| sum of every job duration | ${sec(workMs)} |`);
  timingLines.push(`| observed speed-up (sum of durations / wall clock) | ${timing.totals.observedConcurrency}× |`);
  timingLines.push(`| per-shard time | min ${sec(shardStats.min)}, median ${sec(shardStats.median)}, average ${sec(shardStats.avg)}, p95 ${sec(shardStats.p95)}, max ${sec(shardStats.max)} |`);
  timingLines.push(`| per-game time | min ${sec(gameStats.min)}, median ${sec(gameStats.median)}, average ${sec(gameStats.avg)}, p95 ${sec(gameStats.p95)}, max ${sec(gameStats.max)} |`);
  timingLines.push('');
  timingLines.push('## Every job');
  timingLines.push('');
  timingLines.push('| job | shard | started (ms since epoch) | ended (ms since epoch) | duration |');
  timingLines.push('|---|---|---|---|---|');
  for (const one of timing.jobs.slice().sort((a, b) => a.startedAt - b.startedAt)) {
    timingLines.push(`| ${one.job} | ${one.shard === null ? '—' : one.shard} | ${one.startedAt} | ${one.endedAt} | ${sec(one.durationMs)} |`);
  }
  timingLines.push('');
  timingLines.push('## The slowest games');
  timingLines.push('');
  timingLines.push('| game | status | duration |');
  timingLines.push('|---|---|---|');
  for (const one of timing.slowestGames) timingLines.push(`| ${cell(one.title)} \`${one.id}\` | ${one.status} | ${sec(one.durationMs)} |`);
  timingLines.push('');
  timingLines.push('## The fastest games');
  timingLines.push('');
  timingLines.push('| game | status | duration |');
  timingLines.push('|---|---|---|');
  for (const one of timing.fastestGames) timingLines.push(`| ${cell(one.title)} \`${one.id}\` | ${one.status} | ${sec(one.durationMs)} |`);
  timingLines.push('');

  const auditForFile = { ...audit, totals: { ...audit.totals, timing: timing.totals, gamesTime: timing.games } };
  await writeFile(join(OUT, 'audit.json'), JSON.stringify(auditForFile, null, 2));
  await writeFile(join(OUT, 'AUDIT-REPORT.md'), lines.join('\n'));
  await writeFile(join(OUT, 'TIMING.md'), timingLines.join('\n'));
  await writeFile(join(OUT, 'timing.json'), JSON.stringify(timing, null, 2));
  await writeFile(join(OUT, 'CATALOG.json'), JSON.stringify({ at, ref: catalog.ref, counts: catalog.counts, compare: audit.catalog.compare }, null, 2));
  await writeFile(EVIDENCE, evidenceModule(audit, rows, catalog));

  for (const id of Array.from(new Set([...REQUIRED_REPORTS, ...PRIORITY]))) {
    const row = rows.find((one) => one.id === id);
    if (!row) continue;
    await writeFile(join(OUT, 'reports', `${id}.md`), detailReport(row, catalog));
  }

  console.log(`AUDITED ${rows.length} of ${expected.length} games; missing ${missing.length}`);
  console.log(`STATUSES ${JSON.stringify(totals)}`);
  console.log(`WALL ${totalWallMs} ms, WORK ${workMs} ms, observed ${timing.totals.observedConcurrency}x`);
  console.log(`WROTE ${OUT}/AUDIT-REPORT.md, audit.json, TIMING.md, timing.json and ${EVIDENCE}`);
  if (missing.length) {
    console.error(`MISSING ${missing.length} games were not reported by any shard: ${missing.slice(0, 20).join(', ')}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('REPORT FAILED', String((error && error.stack) || error));
  process.exitCode = 1;
});
