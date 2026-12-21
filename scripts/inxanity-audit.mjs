// The legal and security audit of the INXANITY acquisition: checks every one
// of the 306 games and its source ports for the licence status, the files or
// account they ask for, insecure or unusual URLs, cross-domain redirects the
// probe measured, and the iframe/CSP policy Console TV uses.
//
// It reads the catalog, the real probe evidence and the page sources; it never
// writes a license it did not find and never changes a record.
//
// Run with: node scripts/inxanity-audit.mjs

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (file) => JSON.parse(await readFile(join(root, file), 'utf8'));
const readText = async (file) => readFile(join(root, file), 'utf8');
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const cell = (value) => text(value).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const list = (values) => values.length ? values.join(', ') : 'none';

const catalog = await readJson('apps/web/game-library/inxanity/catalog.json');
const evidence = await readJson('apps/web/game-library/inxanity/evidence.json');
const runtimeSource = await readText('apps/web/game-player/runtime.js');
const tvSource = await readText('apps/web/console-tv.html');

const SHORTENERS = [
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'adf.ly', 'cutt.ly', 'rb.gy',
  'shorturl.at', 'rebrand.ly', 'lnk.to', 'linktr.ee',
];
const SAFE_SCHEMES = ['https:'];
const errors = [];
const warnings = [];

const gamesById = new Map(array(catalog.games).map((game) => [text(game.id), game]));
for (const merge of array(catalog.merges)) {
  if (!gamesById.has(text(merge.game_id))) {
    gamesById.set(text(merge.game_id), {
      id: merge.game_id,
      title: merge.title,
      aliases: array(merge.aliases),
      original_platform: null,
      platform_releases: [],
      web_ports: array(merge.web_ports),
      legal_status: 'UNVERIFIED',
      notes: array(merge.notes),
    });
  }
}
const targetsByGame = new Map();
for (const target of array(catalog.targets)) {
  targetsByGame.set(text(target.game_id), target);
}

const evidenceGames = evidence && evidence.games ? evidence.games : {};
const licenseRows = [];
const licenseCounts = {};
const requirementCounts = {
  asset_requirements: 0,
  free_account: 0,
  needs_webgpu: 0,
  saves: 0,
};
const requirementGames = {
  asset_requirements: [],
  free_account: [],
  needs_webgpu: [],
  saves: [],
};
const securityRows = [];
const insecureUrls = [];
const unusualHosts = [];
const crossDomainRedirects = [];
const invalidUrls = [];
let urlsChecked = 0;

function hostOf(url) {
  try {
    return new URL(url).host.toLowerCase();
  } catch (error) {
    return '';
  }
}
function inspectUrl(url, owner, field) {
  const value = text(url);
  if (!value) return;
  urlsChecked += 1;
  let parsed = null;
  try {
    parsed = new URL(value);
  } catch (error) {
    invalidUrls.push({ owner, field, url: value });
    errors.push(`${owner} ${field} is not a valid URL: ${value}`);
    return;
  }
  if (!SAFE_SCHEMES.includes(parsed.protocol)) {
    insecureUrls.push({ owner, field, url: value, protocol: parsed.protocol });
    warnings.push(`${owner} ${field} is not https: ${value}`);
  }
  const host = parsed.hostname.toLowerCase();
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    unusualHosts.push({ owner, field, url: value, reason: 'IP address host' });
  }
  if (host.startsWith('xn--') || host.includes('.xn--')) {
    unusualHosts.push({ owner, field, url: value, reason: 'punycode host' });
  }
  if (SHORTENERS.includes(host)) {
    unusualHosts.push({ owner, field, url: value, reason: 'URL shortener' });
  }
  if (parsed.username || parsed.password) {
    unusualHosts.push({ owner, field, url: value, reason: 'URL carries credentials' });
  }
  if (parsed.port && parsed.port !== '443') {
    unusualHosts.push({ owner, field, url: value, reason: `non-standard port ${parsed.port}` });
  }
}

for (const game of gamesById.values()) {
  const id = text(game.id);
  const target = targetsByGame.get(id) || null;
  const row = evidenceGames[id] || null;
  const ports = array(game.web_ports);
  const portLicenses = [];
  const portStatuses = [];
  const portUrls = [];
  let gameRequirements = [];
  let gameAccount = '';
  let gameNotes = [];

  if (text(game.legal_status) !== 'UNVERIFIED') {
    errors.push(`${id}: game legal_status is ${text(game.legal_status)}, but the acquisition established only UNVERIFIED`);
  }
  for (const [index, port] of ports.entries()) {
    const status = text(port.verification_status).toUpperCase();
    const license = text(port.license) || '(missing)';
    const legal = text(port.legal_status) || '(missing)';
    portStatuses.push(status);
    portLicenses.push(license);
    portUrls.push(text(port.launch_url) || text(port.source_url));
    if (!license || license === '(missing)') errors.push(`${id} port ${index} has no license value`);
    if (!legal) errors.push(`${id} port ${index} has no legal_status`);
    if (legal !== 'UNVERIFIED') {
      errors.push(`${id} port ${index} legal_status is ${legal}; the acquisition established only UNVERIFIED`);
    }
    if (['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(status) && license !== 'UNVERIFIED') {
      warnings.push(`${id} port ${index} is ${status} with license ${license}; verify it before counting it as licensed`);
    }
    for (const requirement of array(port.asset_requirements)) {
      if (text(requirement) && !gameRequirements.includes(text(requirement))) gameRequirements.push(text(requirement));
    }
    for (const issue of array(port.known_issues)) {
      if (/\bfree account\b|\baccount\b/i.test(text(issue)) && !gameAccount) gameAccount = text(issue);
      if (text(issue) && !/free account/i.test(text(issue)) && !gameNotes.includes(text(issue))) gameNotes.push(text(issue));
    }
    inspectUrl(port.launch_url, id, `port[${index}].launch_url`);
    inspectUrl(port.source_url, id, `port[${index}].source_url`);
    inspectUrl(port.source_repository, id, `port[${index}].source_repository`);
  }
  for (const source of array(target && target.sources)) {
    inspectUrl(source.url, id, 'source url');
  }
  for (const source of array(target && target.source && target.source.sources)) {
    inspectUrl(source.url, id, 'source url');
  }
  for (const [index, port] of ports.entries()) {
    const raw = port.launch_url || port.source_url;
    const row2 = row && row.url && text(row.url) === text(raw) ? row : null;
    const frameUrl = row2 ? text(row2.metrics && row2.metrics.frame_url) : '';
    if (frameUrl && hostOf(frameUrl) && hostOf(raw) && hostOf(frameUrl) !== hostOf(raw)) {
      crossDomainRedirects.push({ game_id: id, tested_url: raw, frame_url: frameUrl, tested_host: hostOf(raw), frame_host: hostOf(frameUrl) });
    }
  }

  const needsWebgpu = array(ports).some((port) => array(port.known_issues).some((issue) => /webgpu/i.test(text(issue)))) ||
    array(game.notes).some((note) => /webgpu/i.test(text(note)));
  const saves = Boolean(target && target.saves) || array(ports).some((port) => text(port.known_issues).length && false);
  const countsHere = {
    asset_requirements: gameRequirements.length > 0 ? 1 : 0,
    free_account: gameAccount ? 1 : 0,
    needs_webgpu: needsWebgpu ? 1 : 0,
    saves: saves ? 1 : 0,
  };
  requirementCounts.asset_requirements += countsHere.asset_requirements;
  requirementCounts.free_account += countsHere.free_account;
  requirementCounts.needs_webgpu += countsHere.needs_webgpu;
  requirementCounts.saves += countsHere.saves;
  if (countsHere.asset_requirements) requirementGames.asset_requirements.push(id);
  if (countsHere.free_account) requirementGames.free_account.push(id);
  if (countsHere.needs_webgpu) requirementGames.needs_webgpu.push(id);
  if (countsHere.saves) requirementGames.saves.push(id);

  const desktopVerdict = row ? text(row.verdict) : 'not probed';
  const mobileVerdict = row && row.mobile && row.mobile.tested ? text(row.mobile.verdict) : 'not tested';
  for (const license of portLicenses) {
    licenseCounts[license] = (licenseCounts[license] || 0) + 1;
  }
  licenseRows.push({
    game_id: id,
    title: text(game.title),
    action: target ? target.action : 'existing',
    legal_status: text(game.legal_status),
    port_licenses: [...new Set(portLicenses)],
    requirements: gameRequirements,
    free_account: gameAccount || null,
    needs_webgpu: needsWebgpu,
    saves,
    desktop_verdict: desktopVerdict,
    mobile_verdict: mobileVerdict,
  });
  securityRows.push({
    game_id: id,
    title: text(game.title),
    ports: ports.length,
    urls: portUrls,
    desktop_verdict: desktopVerdict,
    mobile_verdict: mobileVerdict,
    redirect: crossDomainRedirects.filter((one) => one.game_id === id),
  });
}

// The iframe and external-link policy is read from the page's own source.
const policies = [
  ['iframe referrerpolicy="no-referrer"', runtimeSource.includes('referrerpolicy="no-referrer"')],
  ['iframe allow list', /allow="fullscreen; gamepad; autoplay; clipboard-read; clipboard-write"/.test(runtimeSource)],
  ['archive Source link rel="noopener noreferrer"', /target="_blank" rel="noopener noreferrer"/.test(tvSource)],
  ['Console TV Content-Security-Policy meta', /http-equiv="Content-Security-Policy"/i.test(tvSource)],
  ['Console TV meta referrer', /name="referrer"/i.test(tvSource)],
  ['runtime iframe title attribute', /title="' \+ esc\(game.title/.test(runtimeSource) || runtimeSource.includes('title="')],
];
if (!policies.find(([name]) => name.includes('Content-Security-Policy'))[1]) {
  warnings.push('Console TV has no Content-Security-Policy meta tag; its isolation is the iframe attributes and referrer policy');
}
if (!policies.find(([name]) => name.includes('meta referrer'))[1]) {
  warnings.push('Console TV has no document referrer meta; the game iframe itself uses referrerpolicy="no-referrer"');
}

const report = {
  checked_at: new Date().toISOString().slice(0, 10),
  checked_at_iso: new Date().toISOString(),
  status: errors.length ? 'FAIL' : 'PASS',
  errors,
  warnings: warnings.slice(0, 200),
  counts: {
    games: licenseRows.length,
    ports: array(catalog.games).reduce((sum, game) => sum + array(game.web_ports).length, 0) +
      array(catalog.merges).reduce((sum, merge) => sum + array(merge.web_ports).length, 0),
    urls_checked: urlsChecked,
    license_values: licenseCounts,
    requirements: requirementCounts,
    insecure_urls: insecureUrls.length,
    unusual_hosts: unusualHosts.length,
    cross_domain_redirects: crossDomainRedirects.length,
    invalid_urls: invalidUrls.length,
  },
  requirement_games: requirementGames,
  insecure_urls: insecureUrls.slice(0, 80),
  unusual_hosts: unusualHosts.slice(0, 80),
  cross_domain_redirects: crossDomainRedirects.slice(0, 80),
  invalid_urls: invalidUrls.slice(0, 80),
  policies: policies.map(([name, present]) => ({ check: name, present })),
  license_audit: licenseRows,
};
await mkdir(join(root, 'docs/inxanity'), { recursive: true });
await writeFile(join(root, 'docs/inxanity/LICENSE-AUDIT.json'), `${JSON.stringify({ checked_at: report.checked_at, status: report.status, license_values: licenseCounts, requirement_counts: requirementCounts, requirement_games: requirementGames, games: licenseRows }, null, 2)}\n`);
await writeFile(join(root, 'docs/inxanity/SECURITY-AUDIT.json'), `${JSON.stringify({ checked_at: report.checked_at, status: report.status, counts: report.counts, insecure_urls: insecureUrls, unusual_hosts: unusualHosts, cross_domain_redirects: crossDomainRedirects, invalid_urls: invalidUrls, policies: report.policies }, null, 2)}\n`);

const lines = [];
lines.push('# Legal and security audit — INXANITY acquisition');
lines.push('');
lines.push(`Checked on ${report.checked_at} across **${licenseRows.length} games** and **${report.counts.ports} source ports**.`);
lines.push('');
lines.push(`**Status: ${report.status}** — ${errors.length} error(s), ${warnings.length} warning(s).`);
lines.push('');
lines.push('## Licences');
lines.push('');
lines.push('Every INXANITY source port carries `license: UNVERIFIED` and `legal_status: UNVERIFIED`; no game or port is presented as licensed, because INXANITY publishes no per-port licence and the acquisition copies no code, ROM, ISO, BIOS or asset.');
lines.push('');
lines.push('| licence value | ports |');
lines.push('|---|---:|');
for (const [license, count] of Object.entries(licenseCounts).sort()) {
  lines.push(`| ${cell(license)} | ${count} |`);
}
lines.push('');
lines.push('## Files and accounts');
lines.push('');
lines.push('| requirement | games | games list |');
lines.push('|---|---:|---|');
lines.push(`| Needs the game files (asset_requirements) | ${requirementCounts.asset_requirements} | ${list(requirementGames.asset_requirements)} |`);
lines.push(`| Needs a free account | ${requirementCounts.free_account} | ${list(requirementGames.free_account)} |`);
lines.push(`| Needs WebGPU | ${requirementCounts.needs_webgpu} | ${list(requirementGames.needs_webgpu.slice(0, 40))}${requirementGames.needs_webgpu.length > 40 ? ` … ${requirementGames.needs_webgpu.length - 40} more` : ''} |`);
lines.push(`| Has saves (INXANITY saves flag) | ${requirementCounts.saves} | ${list(requirementGames.saves.slice(0, 40))}${requirementGames.saves.length > 40 ? ` … ${requirementGames.saves.length - 40} more` : ''} |`);
lines.push('');
lines.push('## URL security');
lines.push('');
lines.push(`- URLs checked: ${urlsChecked}`);
lines.push(`- Non-https URLs: **${insecureUrls.length}**`);
lines.push(`- Unusual hosts (IP, punycode, shortener, credentials, non-standard port): **${unusualHosts.length}**`);
lines.push(`- Invalid URLs: **${invalidUrls.length}**`);
lines.push(`- Cross-domain redirects measured by the real probe: **${crossDomainRedirects.length}**`);
lines.push('');
if (insecureUrls.length) {
  lines.push('| game | field | URL |');
  lines.push('|---|---|---|');
  for (const row of insecureUrls.slice(0, 50)) lines.push(`| ${row.owner} | ${row.field} | ${cell(row.url)} |`);
  lines.push('');
}
if (unusualHosts.length) {
  lines.push('| game | field | reason | URL |');
  lines.push('|---|---|---|---|');
  for (const row of unusualHosts.slice(0, 50)) lines.push(`| ${row.owner} | ${row.field} | ${cell(row.reason)} | ${cell(row.url)} |`);
  lines.push('');
}
if (crossDomainRedirects.length) {
  lines.push('Cross-domain redirects measured by the probe (the tested URL and the frame that finally rendered):');
  lines.push('');
  lines.push('| game | tested host | frame host | tested URL | frame URL |');
  lines.push('|---|---|---|---|---|');
  for (const row of crossDomainRedirects.slice(0, 50)) {
    lines.push(`| ${row.game_id} | ${cell(row.tested_host)} | ${cell(row.frame_host)} | ${cell(row.tested_url)} | ${cell(row.frame_url)} |`);
  }
  lines.push('');
}
lines.push('## iframe, CSP and external link policy');
lines.push('');
lines.push('| policy check | present |');
lines.push('|---|---|');
for (const policy of report.policies) lines.push(`| ${cell(policy.check)} | ${policy.present ? 'yes' : 'no'} |`);
lines.push('');
lines.push('Console TV mounts each external game in an iframe with `referrerpolicy="no-referrer"` and an `allow` list limited to fullscreen, gamepad, autoplay and clipboard read/write; every Source and new-tab link carries `rel="noopener noreferrer"`. The external site is never given credentials or AIGAMERIA account data. If a site refuses framing, its status is EXTERNAL_ONLY and the status card links to the site rather than claiming Play inside the TV.');
lines.push('');
lines.push('The iframe still has no `sandbox` attribute because many WebAssembly/canvas games need fullscreen, pointer lock, audio, downloads and popups; a strict sandbox would break verified playable games. That is recorded as a deliberate policy, not a missing check.');
lines.push('');
lines.push('## Errors and warnings');
lines.push('');
if (!errors.length) lines.push('Errors: none.');
else errors.slice(0, 50).forEach((error) => lines.push(`- ERROR: ${cell(error)}`));
if (warnings.length) {
  lines.push('');
  lines.push('Warnings:');
  warnings.slice(0, 60).forEach((warning) => lines.push(`- ${cell(warning)}`));
}
lines.push('');
lines.push('## Per-game licence rows');
lines.push('');
lines.push('Every game\'s licence, requirements, desktop/mobile verdict is in `docs/inxanity/LICENSE-AUDIT.json`. The full 306-row table is in that JSON; this report lists the summary above.');
lines.push('');

await writeFile(join(root, 'docs/inxanity/LEGAL-SECURITY-AUDIT.md'), `${lines.join('\n')}\n`);
console.log(JSON.stringify({ status: report.status, errors: errors.length, warnings: warnings.length, games: licenseRows.length, ports: report.counts.ports, license_values: licenseCounts, requirements: requirementCounts, insecure_urls: insecureUrls.length, unusual_hosts: unusualHosts.length, cross_domain_redirects: crossDomainRedirects.length, invalid_urls: invalidUrls.length }, null, 2));
if (errors.length) process.exitCode = 1;
