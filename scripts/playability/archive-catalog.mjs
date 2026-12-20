// Reads the AIGAMERIA HTML5 Game Archive's own validated datasets from its
// repository (the static API files the archive itself serves on GitHub) and
// writes the playability audit's catalog: every game, every web port, the
// counts computed again from the real files, and the branches that carry newer
// games. No count is typed in here and nothing is invented: every number is
// computed from the datasets this script just fetched.
//
// Run with: node scripts/playability/archive-catalog.mjs [--out <file>] [--doc <file>]

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const project = fileURLToPath(new URL('../..', import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const at = args.indexOf('--' + name);
  return at >= 0 && args[at + 1] !== undefined ? args[at + 1] : fallback;
};

const REPO = process.env.ARCHIVE_REPO || 'pedrammokarrami/AIGAMERIA-HTML5-Game-Archive';
const REF = opt('ref', process.env.ARCHIVE_REF || 'mission/aaa-graphics-discovery-2026-12-19');
const COMPARE = (
  opt(
    'compare',
    process.env.ARCHIVE_COMPARE_REFS ||
      [
        'main',
        'mission/aaa-graphics-discovery-2026-12-19',
        'runtime/universal-gaming-v4',
        'mission/aaa-real-playability-2026-12-19',
        'feature/universal-playability-expansion',
      ].join(',')
  )
)
  .split(',')
  .map((one) => one.trim())
  .filter(Boolean);
const OUT = opt('out', join(project, 'tests/playability/catalog.json'));
const DOC = opt('doc', join(project, 'docs/game-playability/CATALOG.md'));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const list = (value) => (Array.isArray(value) ? value : []);
const up = (value) => text(value).toUpperCase();
const encodeRef = (ref) => String(ref).split('/').map(encodeURIComponent).join('/');
const rawUrl = (ref, file) =>
  `https://raw.githubusercontent.com/${REPO}/${encodeRef(ref)}/${file}`;

async function getJson(ref, file, { optional = false } = {}) {
  const url = rawUrl(ref, file);
  let lastError = null;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json', 'User-Agent': 'aigameria-playability-audit' },
        signal: AbortSignal.timeout(60_000),
      });
      if (!response.ok) {
        if (optional && response.status === 404) return null;
        throw new Error(`${file} HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await sleep(1200 * attempt);
    }
  }
  if (optional) return null;
  throw new Error(`${ref} ${file}: ${text(lastError && lastError.message) || lastError}`);
}

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

// Every count of one archive's datasets, computed from the files themselves.
function summarize(datasets) {
  const platforms = list(datasets.platforms && datasets.platforms.platforms);
  const games = list(datasets.games && datasets.games.games);
  const playable = list(datasets.playable && datasets.playable.games);
  const aaa = list(datasets.aaa && datasets.aaa.games);
  const ports = [];
  for (const game of games) {
    for (const port of list(game && game.web_ports)) ports.push({ game, port });
  }
  const byStatus = {};
  const byLegal = {};
  let noPort = 0;
  let noId = 0;
  let noTitle = 0;
  let noPlatform = 0;
  let portsWithoutUrl = 0;
  let portsWithoutStatus = 0;
  let needsFiles = 0;
  for (const game of games) {
    if (!text(game && game.id)) noId += 1;
    if (!text(game && game.title)) noTitle += 1;
    if (!text(game && game.original_platform)) noPlatform += 1;
    if (!list(game && game.web_ports).length) noPort += 1;
    const legal = up(game && game.legal_status) || 'UNVERIFIED';
    byLegal[legal] = (byLegal[legal] || 0) + 1;
  }
  for (const { game, port } of ports) {
    const status = up(port && (port.verification_status || port.status)) || 'UNVERIFIED';
    byStatus[status] = (byStatus[status] || 0) + 1;
    if (!text(port && port.launch_url)) portsWithoutUrl += 1;
    if (!text(port && (port.verification_status || port.status))) portsWithoutStatus += 1;
    const requires = list(port && port.asset_requirements).length;
    const strategy = text(game && game.aaa_runtime_strategy);
    if (requires || status === 'NEEDS_ASSETS' || status === 'NEEDS_USER_ASSETS' || /BYOG/i.test(strategy)) {
      needsFiles += 1;
    }
  }
  const aaaByStatus = {};
  for (const one of aaa) {
    const status = up(one && (one.status || one.effective_status)) || 'UNVERIFIED';
    aaaByStatus[status] = (aaaByStatus[status] || 0) + 1;
  }
  return {
    platforms: platforms.length,
    games: games.length,
    webPorts: ports.length,
    playableGames: playable.length,
    aaaGames: aaa.length,
    aaaByStatus,
    portsByStatus: byStatus,
    gamesByLegalStatus: byLegal,
    portsNeedingGameFiles: needsFiles,
    problems: {
      gamesWithoutId: noId,
      gamesWithoutTitle: noTitle,
      gamesWithoutPlatform: noPlatform,
      gamesWithoutWebPort: noPort,
      portsWithoutLaunchUrl: portsWithoutUrl,
      portsWithoutStatus: portsWithoutStatus,
    },
  };
}

async function datasetsOf(ref) {
  const [platforms, games, playable, genres, aaa] = await Promise.all([
    getJson(ref, 'api/v1/platforms.json'),
    getJson(ref, 'api/v1/games.json'),
    getJson(ref, 'api/v1/playable-games.json', { optional: true }),
    getJson(ref, 'api/v1/genres.json', { optional: true }),
    getJson(ref, 'api/v1/aaa-games.json', { optional: true }),
  ]);
  if (!platforms || !games) throw new Error(`${ref} did not answer its platforms and games`);
  const datasets = { platforms, games, playable, genres, aaa };
  const stats = await getJson(ref, 'api/v1/stats.json', { optional: true });
  return { datasets, stats, counts: summarize(datasets), sha256: digest(datasets) };
}

function mismatchLines(counts, stats) {
  const lines = [];
  if (!stats || !stats.metrics) return lines;
  const games = stats.metrics.games || {};
  const webPorts = stats.metrics.web_ports || {};
  if (Number(games.total) !== counts.games) {
    lines.push(`stats.json games.total=${games.total}, datasets read ${counts.games}`);
  }
  if (webPorts.total !== undefined && Number(webPorts.total) !== counts.webPorts) {
    lines.push(`stats.json web_ports.total=${webPorts.total}, datasets read ${counts.webPorts}`);
  }
  if (webPorts.playable !== undefined && Number(webPorts.playable) !== (counts.portsByStatus.PLAYABLE || 0)) {
    lines.push(
      `stats.json web_ports.playable=${webPorts.playable}, datasets read ${counts.portsByStatus.PLAYABLE || 0} PLAYABLE ports`
    );
  }
  return lines;
}

function branchTableRow(one) {
  const c = one.counts;
  const aaaTotal = c.aaaByStatus.PLAYABLE_VERIFIED ? `${c.aaaGames} (${c.aaaByStatus.PLAYABLE_VERIFIED} PLAYABLE_VERIFIED)` : `${c.aaaGames}`;
  return `| \`${one.ref}\` | ${c.platforms} | ${c.games} | ${c.webPorts} | ${c.portsByStatus.PLAYABLE || 0} | ${c.portsByStatus.PARTIALLY_PLAYABLE || 0} | ${c.portsByStatus.EXTERNAL_ONLY || 0} | ${c.portsByStatus.NEEDS_ASSETS || 0} + ${c.portsByStatus.NEEDS_USER_ASSETS || 0} | ${c.portsByStatus.BROKEN || 0} | ${aaaTotal} |`;
}

function docText(catalog) {
  const main = catalog.counts;
  const lines = [];
  lines.push('# The Game Archive catalog, computed from the archive itself');
  lines.push('');
  lines.push(
    `Read from \`${catalog.repo}\` at its own static API files on ${catalog.generatedAt}. Nothing here is typed in: every count is computed from the datasets the archive serves (sha256 of the datasets: \`${catalog.sha256}\`).`
  );
  lines.push('');
  lines.push('## Branches seen');
  lines.push('');
  lines.push('| branch | platforms | games | web ports | PLAYABLE | PARTIALLY_PLAYABLE | EXTERNAL_ONLY | NEEDS_ASSETS + NEEDS_USER_ASSETS | BROKEN | AAA Discovery |');
  lines.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const one of catalog.compare) {
    if (one.error) {
      lines.push(`| \`${one.ref}\` | — | — | — | — | — | — | — | — | not read: ${one.error} |`);
    } else {
      lines.push(branchTableRow(one));
    }
  }
  lines.push('');
  lines.push('## The catalog this audit uses');
  lines.push('');
  lines.push(`- repository: \`${catalog.repo}\``);
  lines.push(`- branch: \`${catalog.ref}\``);
  lines.push(`- games: **${main.games}**`);
  lines.push(`- web ports: **${main.webPorts}**`);
  lines.push(`- platforms: **${main.platforms}**`);
  lines.push(`- ports by verification status: ${JSON.stringify(main.portsByStatus)}`);
  lines.push(`- games by legal status: ${JSON.stringify(main.gamesByLegalStatus)}`);
  lines.push(`- ports whose browser build needs the original game files: ${main.portsNeedingGameFiles}`);
  lines.push(`- AAA Discovery entries: ${main.aaaGames}, by status: ${JSON.stringify(main.aaaByStatus)}`);
  lines.push('');
  lines.push('## The branch with the largest catalog');
  lines.push('');
  const widest = catalog.compare
    .filter((one) => !one.error)
    .slice()
    .sort((a, b) => b.counts.games - a.counts.games)[0];
  if (widest) {
    lines.push(
      `\`${widest.ref}\` holds **${widest.counts.games}** games in ${widest.counts.webPorts} web ports and **${widest.counts.aaaGames}** AAA Discovery entries; it is reported beside this catalog and is not mixed into the audit until it is its own mission (the main catalog keeps its own ids and statuses).`
    );
  }
  lines.push('');
  lines.push('## Problems found in the datasets');
  lines.push('');
  lines.push('| problem | count |');
  lines.push('|---|---|');
  for (const [name, value] of Object.entries(main.problems)) {
    lines.push(`| ${name} | ${value} |`);
  }
  lines.push('');
  const mismatches = catalog.compare.flatMap((one) =>
    (one.mismatches || []).map((line) => `- \`${one.ref}\`: ${line}`)
  );
  lines.push('## stats.json against the datasets');
  lines.push('');
  lines.push(mismatches.length ? mismatches.join('\n') : '- Every branch\'s stats.json agrees with the counts read from its own datasets.');
  lines.push('');
  lines.push('The next step is `tests/playability/probe.mjs`: one shard per agent, every game opened inside the AIGAMERIA Console TV page.');
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const refs = Array.from(new Set([REF, ...COMPARE]));
  const read = {};
  for (const ref of refs) {
    try {
      read[ref] = await datasetsOf(ref);
      const c = read[ref].counts;
      console.log(`READ ${ref}: ${c.games} games, ${c.webPorts} web ports, ${c.aaaGames} AAA Discovery entries`);
    } catch (error) {
      read[ref] = { error: text(error && error.message) || String(error) };
      console.log(`FAIL ${ref}: ${read[ref].error}`);
    }
  }
  if (!read[REF] || read[REF].error) throw new Error(`the catalog branch ${REF} could not be read`);

  const chosen = read[REF];
  const compare = refs.map((ref) => {
    const one = read[ref];
    if (one.error) return { ref, error: one.error };
    return {
      ref,
      sha256: one.sha256,
      counts: one.counts,
      mismatches: mismatchLines(one.counts, one.stats),
    };
  });

  const catalog = {
    schema: 'aigameria-playability-catalog/1',
    generatedAt: new Date().toISOString(),
    repo: REPO,
    ref: REF,
    sha256: chosen.sha256,
    counts: chosen.counts,
    datasets: {
      platforms: chosen.datasets.platforms,
      games: chosen.datasets.games,
      playable: chosen.datasets.playable,
      genres: chosen.datasets.genres,
      aaa: chosen.datasets.aaa,
    },
    compare,
  };

  await mkdir(dirname(OUT), { recursive: true });
  await mkdir(dirname(DOC), { recursive: true });
  await writeFile(OUT, JSON.stringify(catalog, null, 2));
  await writeFile(DOC, docText(catalog));
  console.log(`WROTE ${OUT}`);
  console.log(`WROTE ${DOC}`);
  console.log(`COUNTS ${JSON.stringify(chosen.counts)}`);
}

main().catch((error) => {
  console.error('CATALOG FAILED', text(error && error.message) || error);
  process.exitCode = 1;
});
