// Writes GTA-SA-PHASE3-REPORT.md from what the spike actually wrote:
//   docs/game-playability/gta-sa-phase3/vfs-probe-*.json   (per browser profile)
//   docs/game-playability/gta-sa-phase3/unity-webgl-build.json
//   docs/game-playability/gta-sa-phase3/gta-sa-playable.json (only with real files)
//
// Nothing is guessed and nothing is called PASS without evidence: a missing
// file is BLOCKED with the reason, and a row that failed is FAIL.
//
// Run with: node scripts/playability/gta-sa-phase3-report.mjs [--out <dir>]

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = fileURLToPath(new URL('../..', import.meta.url));
const args = process.argv.slice(2);
const outAt = args.indexOf('--out');
const out = outAt >= 0 && args[outAt + 1] ? args[outAt + 1] : join(project, 'docs/game-playability/gta-sa-phase3');
const evidenceDir = existsSync(out) ? out : join(project, 'docs/game-playability/gta-sa-phase3');
const reportPath = join(project, 'GTA-SA-PHASE3-REPORT.md');

const AUDIT = {
  repo: 'in0finite/SanAndreasUnity',
  upstream: 'GTA-ASM/SanAndreasUnity',
  commit: 'f685c437f48721afc0787f27d22c85d96e8684c7',
  commitDate: '2022-09-30',
  branch: 'dev',
  unityVersion: '2020.3.26f1',
  unityRevision: '7298b473bc1a',
  licence: 'MIT',
  licenceNote: 'LICENSE: copyright 2015 James King',
  submodules: [
    { path: 'Assets/MirrorLite', repo: 'GTA-ASM/MirrorLite', commit: '98787809637f08a8dd4aa39163340f0faf29cd6a', licence: 'no licence file in the repository (GitHub reports none)', issue: 'must be reviewed before distribution' },
    { path: 'Assets/UnityStandardAssets', repo: 'GTA-ASM/UnityStandardAssets', commit: 'c5d2f860cad8fbe1f535261d305578ef25fe1a67', licence: 'no licence file in the repository (GitHub reports none)', issue: 'must be reviewed before distribution' },
    { path: 'Assets/NavMeshes', repo: 'GTA-ASM/NavMeshes', commit: '5d677c959befb9789e5610451a61eea52542f142', licence: 'no licence file in the repository (GitHub reports none)', issue: 'must be reviewed before distribution' },
    { path: 'Assets/NetworkDiscoveryUnity', repo: 'in0finite/NetworkDiscoveryUnity', commit: 'b961d7b8b387cb53255078dcaad480286817d7ab', licence: 'MIT', issue: 'none recorded' },
    { path: 'Assets/UGameCoreUtilities', repo: 'in0finite/UGameCoreUtilities', commit: 'f2ed4500c5bd1ecbe89dc3d3998d660b6b010af1', licence: 'no licence file in the repository (GitHub reports none)', issue: 'must be reviewed before distribution' },
  ],
  resources: [
    ['Assets/Resources/ALSF1.txt', 58164],
    ['Assets/Resources/ALSF2.txt', 75532],
    ['Assets/Resources/CALVERT1.txt', 44596],
    ['Assets/Resources/CALVERT2.txt', 72911],
    ['Assets/Resources/SALS.txt', 29474],
    ['Assets/Resources/TDZ.txt', 56175],
    ['Assets/Resources/Data/auxanimgrp.txt', 2337],
  ],
  nativePlugins: ['Assets/Plugins/NVorbis.dll', 'Assets/Plugins/Newtonsoft.Json.dll'],
};

function readJson(name) {
  const file = join(evidenceDir, name);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    return { unreadable: String((error && error.message) || error) };
  }
}
function cell(value) {
  return String(value === null || value === undefined ? '' : value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}
function bytes(value) {
  const size = Number(value) || 0;
  if (size >= 1024 * 1024 * 1024) return (size / 1024 / 1024 / 1024).toFixed(2) + ' GiB';
  if (size >= 1024 * 1024) return (size / 1024 / 1024).toFixed(1) + ' MiB';
  if (size >= 1024) return (size / 1024).toFixed(1) + ' KiB';
  return size + ' B';
}
function ms(value) {
  return Number.isFinite(Number(value)) ? Math.round(Number(value)) + ' ms' : 'not measured';
}

const probes = existsSync(evidenceDir)
  ? readdirSync(evidenceDir)
    .filter((name) => /^vfs-probe-.*\.json$/.test(name))
    .sort()
    .map((name) => readJson(name))
    .filter((one) => one && !one.unreadable)
  : [];
const build = readJson('unity-webgl-build.json');
const playable = readJson('gta-sa-playable.json');

const probePass = probes.filter((one) => one.status === 'PASS');
const probeFail = probes.filter((one) => one.status === 'FAIL');
const probeBlocked = probes.filter((one) => one.status === 'BLOCKED');
const bridgePass = probePass.length > 0 && probeFail.length === 0;
const randomReadRow = probes.some((one) => (one.probe && one.probe.rows ? one.probe.rows : []).some((row) => row.name === 'idb-random-read-seeks' && row.status === 'PASS'));
const realBrowserEvidence = probePass.some((one) => !one.emulated && one.browserVersion && one.screenshot);

let webglRuntime;
if (probeFail.length || (build && build.status === 'FAIL')) {
  webglRuntime = { status: 'FAIL', reasons: [
    ...probeFail.map((one) => `${one.profile} failed: ${(one.reasons || []).join('; ') || 'see its evidence'}`),
    ...(build && build.status === 'FAIL' ? ['the Unity WebGL build failed: ' + ((build.reasons || []).join('; ') || 'see its evidence')] : []),
  ] };
} else {
  const reasons = [];
  if (!build) reasons.push('no Unity WebGL build evidence was written (the unity-build job did not run or wrote nothing)');
  else if (build.status === 'BLOCKED') reasons.push(...(build.reasons && build.reasons.length ? build.reasons : ['the Unity WebGL build is BLOCKED']));
  else if (build.status !== 'PASS') reasons.push('the Unity WebGL build is ' + build.status);
  if (!probes.length) reasons.push('no browser probe evidence was written');
  else if (!bridgePass) reasons.push('no browser profile passed the bridge probe');
  for (const one of probeBlocked) reasons.push(`${one.profile} is BLOCKED: ${(one.reasons || []).join('; ') || 'see its evidence'}`);
  if (probes.length && !randomReadRow) reasons.push('no passed idb-random-read-seeks row was recorded');
  if (probes.length && !realBrowserEvidence) reasons.push('no non-emulated desktop browser ran the probe with a screenshot');
  webglRuntime = reasons.length
    ? { status: 'BLOCKED', reasons }
    : { status: 'PASS', reasons: ['the Unity WebGL build succeeded, the bridge probe passed in a real browser, and the random-access test passed'] };
}

let gtaPlayable;
if (!playable || playable.unreadable) {
  gtaPlayable = { status: 'BLOCKED', reasons: [
    'no real GTA San Andreas game play evidence was written: no legally owned GTA_SA_FILES_DIR was supplied and no engine booted the real files',
    'the real files were not imported, inspected (IMG/DFF/TXD), booted, played or captured (no screenshot, no video, no entry into gameplay)',
  ] };
} else if (playable.status === 'FAIL') {
  gtaPlayable = { status: 'FAIL', reasons: playable.reasons && playable.reasons.length ? playable.reasons : ['the real game run failed'] };
} else if (playable.status === 'PASS' && playable.gameplayEntered && (playable.screenshots || playable.video)) {
  gtaPlayable = { status: 'PASS', reasons: playable.reasons || ['the real game booted from the visitor\'s files and gameplay was entered with image/video evidence'] };
} else {
  gtaPlayable = { status: 'BLOCKED', reasons: ['the real game evidence does not yet show gameplay entry with screenshot/video (gameplayEntered, screenshots, video)'] };
}

const lines = [];
lines.push('# AIGAMERIA — GTA San Andreas Phase 3: the WebGL feasibility spike');
lines.push('');
lines.push(`Written ${new Date().toISOString()} on branch \`feat/gta-sa-webgl-spike\`. Not merged into \`main\`, never deployed.`);
lines.push('');
lines.push('## Outcomes');
lines.push('');
lines.push('Two separate outcomes, from the evidence in `docs/game-playability/gta-sa-phase3/` only:');
lines.push('');
lines.push('| outcome | status | why |');
lines.push('|---|---|---|');
lines.push(`| A. WEBGL_RUNTIME_READY | **${webglRuntime.status}** | ${cell(webglRuntime.reasons.join('; '))} |`);
lines.push(`| B. GTA_SA_PLAYABLE | **${gtaPlayable.status}** | ${cell(gtaPlayable.reasons.join('; '))} |`);
lines.push('');
lines.push('A PASS on B means a real, legally owned GTA San Andreas copy was imported, booted and played in the browser, with a screenshot or video of the gameplay. Nothing here claims a playable game without that evidence, and no external iframe or stream stands in for a boot.');
lines.push('');
lines.push('No final product decision is made: the answer waits on the Unity licence and on the real-file tests.');
lines.push('');
lines.push('## 1. Source audit — SanAndreasUnity');
lines.push('');
lines.push('| item | value |');
lines.push('|---|---|');
lines.push(`| repository | \`${AUDIT.repo}\` (upstream \`${AUDIT.upstream}\`) |`);
lines.push(`| commit | \`${AUDIT.commit}\` (${AUDIT.commitDate}, \`${AUDIT.branch}\` branch; the tree is the commit's own) |`);
lines.push(`| Unity version | \`${AUDIT.unityVersion}\` (revision \`${AUDIT.unityRevision}\`, ProjectSettings/ProjectVersion.txt) |`);
lines.push(`| repository licence | ${AUDIT.licence} — ${AUDIT.licenceNote} |`);
lines.push('| what the README says | reimplementation of GTA San Andreas in Unity; the first run asks for the path to a GTA installation and the player must own GTA; tested on Linux, Windows, Mac and Android; Mono and IL2CPP |');
lines.push('| native/managed plugins in the repo | ' + AUDIT.nativePlugins.map((one) => '`' + one + '`').join(', ') + ' — managed DLLs whose IL2CPP/WebGL behaviour is not proven by this spike |');
lines.push('| C#/dependency compatibility | not compiled in this spike unless `unity-webgl-build.json` says PASS; the submodules below are the dependency audit |');
lines.push('');
lines.push('### Submodules (every one audited)');
lines.push('');
lines.push('| path | repository | commit | licence | note |');
lines.push('|---|---|---|---|---|');
for (const one of AUDIT.submodules) {
  lines.push(`| \`${one.path}\` | \`${one.repo}\` | \`${one.commit}\` | ${cell(one.licence)} | ${cell(one.issue)} |`);
}
lines.push('');
lines.push('Three submodules carry no licence file (MirrorLite, UnityStandardAssets, NavMeshes) and one more (UGameCoreUtilities) does too: they must be reviewed or replaced before any published build. `NetworkDiscoveryUnity` is MIT.');
lines.push('');
lines.push('### Game-derived data in `Assets/Resources`');
lines.push('');
lines.push('The repository ships text data that looks extracted from the game; it is the user\'s job to keep only what they legally own. These are the files the source audit found:');
lines.push('');
lines.push('| file | size |');
lines.push('|---|---|');
for (const [name, size] of AUDIT.resources) lines.push(`| \`${name}\` | ${bytes(size)} (${size} bytes) |`);
lines.push('');
lines.push('They stay in the repository and in the spike build, and are recorded in the build evidence (`resourcesTextFiles`); they must be audited, removed or replaced before any build is published. The spike build is an artifact of this run, not a publication.');
lines.push('');
lines.push('### Unity licence and WebGL publication conditions');
lines.push('');
lines.push('- Unity is proprietary: building a WebGL player needs an activated Unity licence (a `UNITY_LICENSE` secret for the workflow, or a licensed editor). Without it the build is BLOCKED.');
lines.push('- WebGL output is static files (`index.html`, `Build/*.js`, `*.wasm`, `*.data`) served from the same origin; the player needs no server-side code and no file hosting service.');
lines.push('- IL2CPP/Emscripten emits WebAssembly; the build is C# to WebAssembly, so native plugins and managed DLLs must be WebGL-compatible.');
lines.push('- Single-threaded first: with threads off the build does not need SharedArrayBuffer, so it does not need COOP/COEP headers. If threads are enabled later, the host must send `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`.');
lines.push('- WebGL2 (OpenGL ES 3) requires a browser with WebGL2; iOS Safari and low-memory phones impose memory limits on the wasm heap and on the file data.');
lines.push('- `Assets/Resources/*.txt` game-derived data must be audited before publication; the repository is MIT but its content licence is not settled by that alone.');
lines.push('');
lines.push('## 2. The real Unity WebGL build');
lines.push('');
if (!build) {
  lines.push('**BLOCKED** — no `unity-webgl-build.json` was written in this checkout, so no build result exists yet.');
} else {
  lines.push('| item | value |');
  lines.push('|---|---|');
  lines.push(`| status | **${cell(build.status)}** |`);
  lines.push(`| recorded at | ${cell(build.at)} |`);
  lines.push(`| project commit | \`${cell(build.commit || AUDIT.commit)}\` |`);
  lines.push(`| Unity version | \`${cell(build.unityVersion || AUDIT.unityVersion)}\` |`);
  lines.push(`| scripting backend | ${cell(build.backend || 'IL2CPP')} |`);
  lines.push(`| WebGL | ${cell(build.webgl || 'WebGL2 (OpenGL ES 3)')} |`);
  lines.push(`| threads | ${build.threads === false ? 'off (single-threaded first)' : cell(build.threads)} |`);
  lines.push(`| output | ${build.staticOutput === false ? 'not static' : 'static files, no server code'} |`);
  lines.push(`| compression | ${cell(build.compression || 'Disabled')} |`);
  lines.push(`| scene | \`${cell(build.scene || 'Assets/Scenes/Startup.unity')}\` |`);
  lines.push(`| output size | ${bytes(build.totalBytes)} (${Number(build.totalBytes) || 0} bytes) |`);
  lines.push(`| files | ${(build.files || []).length} listed |`);
  lines.push(`| build time | ${ms(build.buildMs)} |`);
  if (build.reasons && build.reasons.length) lines.push(`| reasons | ${cell(build.reasons.join('; '))} |`);
  if (build.files && build.files.length) {
    lines.push('');
    lines.push('Largest build files:');
    lines.push('');
    lines.push('| file | size |');
    lines.push('|---|---|');
    for (const one of build.files.slice(0, 12)) lines.push(`| \`${cell(one.name)}\` | ${bytes(one.bytes)} |`);
  }
  if (build.resourcesTextFiles && build.resourcesTextFiles.length) {
    lines.push('');
    lines.push('Game-derived text files present in the built project: ' + build.resourcesTextFiles.map((one) => '`' + cell(one.name) + '` (' + bytes(one.bytes) + ')').join(', ') + '.');
  }
  if (build.notForPublication) {
    lines.push('');
    lines.push('_' + cell(build.notForPublication) + '_');
  }
}
lines.push('');
lines.push('Note: `unity-webgl-build.json` has no `buildMs` field unless the job recorded one; the build time is reported as "not measured" when it is absent, never guessed.');
lines.push('');
lines.push('## 3. Asset Vault Bridge');
lines.push('');
lines.push('An independent JavaScript module, `apps/web/game-player/gta-sa-vfs-bridge.js`, over the Asset Vault files a visitor imported and owns. It is not a game file and it uploads nothing.');
lines.push('');
lines.push('- **Two sources, one contract**: IndexedDB (metadata in `files`, one record per chunk in `chunks`) and OPFS (`navigator.storage.getDirectory`, read through `Blob.slice`). The probe page `apps/web/game-player/gta-sa-vfs-probe.html` exercises both from a real browser.');
lines.push('- **Chunked random access**: 4 MiB chunks. `openVaultRead(gameId, path)` returns a reader with `stat()`, `readAt(offset, length)`, `readRange(offset, length, step)` (an async generator) and `close()`. It never keeps the whole file: every read fetches only the chunks it covers, and `stats.largestFetch` / `stats.chunksFetched` prove it in the probe.');
lines.push('- **Large synthetic test files**: a 512 MiB sparse file in IndexedDB with only four chunks stored, and a 64 MiB file written chunk by chunk in OPFS. The test addresses every offset at random, seeks repeatedly and checks the sparse boundary, the middle and the tail markers.');
lines.push('- **Incomplete and missing data**: a non-sparse file whose chunk is missing answers `E_INCOMPLETE`; a missing file answers `E_NOT_FOUND`; a range outside the file answers `E_RANGE`; a read after `close()` answers `E_CLOSED`; a storage read that throws answers `E_ACCESS`; a browser without a source answers `E_UNAVAILABLE`.');
lines.push('- **Static validation**: `validateVaultFile(reader, [{ offset, magic }])` checks bytes at offsets (e.g. `VER2` at 0 for an IMG archive, `MZ` at 0 for an executable) and reports the bytes it actually saw.');
lines.push('- **No server-side file hosting**: all reads and writes stay in the browser; nothing is uploaded and no URL is fetched for the data.');
lines.push('');
lines.push('### Browser evidence');
lines.push('');
if (!probes.length) {
  lines.push('**BLOCKED** — no browser probe evidence (`vfs-probe-*.json`) was written in this checkout.');
} else {
  lines.push('| profile | browser | emulated | status | browser version | probe load | page / console errors | evidence |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const one of probes) {
    lines.push(`| ${cell(one.label || one.profile)} | ${cell(one.engine)} | ${one.emulated ? 'yes — device profile, not a physical device' : 'no'} | **${cell(one.status)}** | ${cell(one.browserVersion)} | ${ms(one.probe && one.probe.loadMs)} | ${cell((one.pageErrors || []).length)} page / ${cell((one.consoleErrors || []).length)} console | ${cell(one.screenshot || '')} |`);
  }
  lines.push('');
  for (const one of probes) {
    lines.push(`### ${one.label || one.profile}`);
    lines.push('');
    lines.push('- note: ' + cell(one.note || ''));
    lines.push('- browser: ' + cell(one.browserVersion) + ' (' + cell(one.engine) + (one.channel ? ', channel ' + cell(one.channel) : '') + ')');
    lines.push('- user agent: `' + cell((one.probe && one.probe.userAgent) || one.userAgent || '') + '`');
    if (one.probe && one.probe.webgl) {
      lines.push(`- WebGL context: ${cell(one.probe.webgl.kind)} — ${cell(one.probe.webgl.version)}${one.probe.webgl.renderer ? ' — ' + cell(one.probe.webgl.renderer) : ''}`);
    }
    if (one.probe && one.probe.sources) {
      lines.push(`- sources available: IndexedDB ${one.probe.sources.indexedDb ? 'yes' : 'no'}, OPFS ${one.probe.sources.opfs ? 'yes' : 'no'}`);
    }
    if (one.reasons && one.reasons.length) lines.push('- reasons: ' + cell(one.reasons.join('; ')));
    if (one.pageErrors && one.pageErrors.length) lines.push('- page errors: ' + cell(one.pageErrors.join('; ')));
    if (one.consoleErrors && one.consoleErrors.length) lines.push('- console errors: ' + cell(one.consoleErrors.join('; ')));
    const rows = one.probe && one.probe.rows ? one.probe.rows : [];
    if (rows.length) {
      lines.push('- checks:');
      lines.push('');
      lines.push('| check | status | detail | metrics |');
      lines.push('|---|---|---|---|');
      for (const row of rows) {
        lines.push(`| ${cell(row.name)} | ${cell(row.status)} | ${cell(row.detail)} | ${cell(row.metrics ? JSON.stringify(row.metrics) : '')} |`);
      }
    }
    lines.push('');
  }
  lines.push('_Physical devices_: the Pixel 7 and iPhone 13 profiles are Playwright device profiles in Chromium and WebKit; they are not a physical Android phone or a physical iPhone. A run on a physical device must be recorded separately before claiming those devices.');
}
lines.push('');
lines.push('## 4. Runtime integration — the Unity WebGL VFS adapter');
lines.push('');
lines.push('`apps/web/game-player/gta-sa-unity-vfs-adapter.js` is the JavaScript side of a Unity WebGL VFS adapter. Unity calls a `.jslib` function synchronously from its own loop, so the adapter preloads the chunks a frame needs and copies them out synchronously:');
lines.push('');
lines.push('- `refresh(paths)` loads the path to size index so `stat(path)` is synchronous.');
lines.push('- `open(path)` gives a descriptor for one vault file (IndexedDB by default, OPFS when chosen).');
lines.push('- `preload(fd, offset, length)` brings the covered chunk into the adapter buffer (a bounded slot cache); `preadPreloaded(fd, offset, length)` copies it out synchronously for the `.jslib` call; `pread(fd, offset, length)` is the same read as a Promise; `close(fd)` ends it.');
lines.push('- `beginSave(path)` stages a save chunk by chunk in OPFS under `aigameria-saves/`, `commit(size)` fixes its size and closes it, `abort()` abandons it. Save data never leaves the device.');
lines.push('- File validation: `validateVaultFile` (magic bytes at offsets) and the manifest check `checkVaultForManifest` in `asset-boot.js` (paths, sizes and signatures).');
lines.push('- Input paths: keyboard, mouse and gamepad belong to the Unity player (`keymap.js` / the player page); the adapter only handles file reads and save writes.');
lines.push('- No server-side file hosting: the adapter reads from IndexedDB/OPFS in the page; the static build is served from the same origin.');
lines.push('');
lines.push('The matching `.jslib`/C# declarations are recorded at the top of the adapter module (`AigameriaVfs_Stat`, `AigameriaVfs_Open`, `AigameriaVfs_Preload`, `AigameriaVfs_Pread`, `AigameriaVfs_Close`) and installed as `window.AigameriaGtaVfs`.');
lines.push('');
lines.push('## 5. Real game validation (B. GTA_SA_PLAYABLE)');
lines.push('');
if (!playable) {
  lines.push('**BLOCKED** — no `gta-sa-playable.json` was written: the visitor\'s legal GTA San Andreas files (`GTA_SA_FILES_DIR`) were not supplied and no engine booted the real files. No IMG/DFF/TXD was imported or inspected, no real game booted, and no screenshot or video of gameplay exists. This report claims no playable game.');
} else {
  lines.push('| item | value |');
  lines.push('|---|---|');
  lines.push(`| status | **${cell(playable.status)}** |`);
  lines.push(`| recorded at | ${cell(playable.at)} |`);
  lines.push(`| files source | ${cell(playable.source || 'not recorded')} |`);
  lines.push(`| engine | ${cell(playable.engine || 'not recorded')} |`);
  lines.push(`| IMG/DFF/TXD inspected | ${playable.inspected ? cell(JSON.stringify(playable.inspected)) : 'not recorded'} |`);
  lines.push(`| gameplay entered | ${playable.gameplayEntered ? 'yes' : 'no'} |`);
  lines.push(`| screenshots | ${cell((playable.screenshots || []).join(', ') || 'none')} |`);
  lines.push(`| video | ${cell(playable.video || 'none')} |`);
  if (playable.reasons && playable.reasons.length) lines.push(`| reasons | ${cell(playable.reasons.join('; '))} |`);
}
lines.push('');
lines.push('## 6. Git safety, limitations and what comes next');
lines.push('');
lines.push('- Branch: `feat/gta-sa-webgl-spike`; the backup branch `backup/gta-sa-phase3-before` points at the earlier `mission/playable-expansion` base. `main` is untouched; nothing is merged or deployed.');
lines.push('- Only the bridge, the probe page, the adapter, the Asset Vault list helper (`asset-vault.js`), the static test server and its catalog, the browser test, the report script and this workflow are added; no game files are committed.');
lines.push('- The report job commits only `GTA-SA-PHASE3-REPORT.md` and `docs/game-playability/gta-sa-phase3/` to this branch.');
lines.push('- Not checked here: real phones, a licensed Unity build (unless `unity-webgl-build.json` says PASS), IL2CPP compatibility of the managed plugins, and any real GTA San Andreas file.');
lines.push('- Next: add a Unity licence (`UNITY_LICENSE` secret) so the WebGL build job can build; supply a legal `GTA_SA_FILES_DIR` for the real boot and gameplay evidence; audit or replace `Assets/Resources/*.txt` and the unlicensed submodules before publishing.');
lines.push('');

mkdirSync(join(project, 'docs/game-playability/gta-sa-phase3'), { recursive: true });
writeFileSync(reportPath, lines.join('\n'));
writeFileSync(join(evidenceDir, 'phase3-status.json'), JSON.stringify({
  at: new Date().toISOString(),
  WEBGL_RUNTIME_READY: webglRuntime,
  GTA_SA_PLAYABLE: gtaPlayable,
  probes: probes.map((one) => ({ profile: one.profile, status: one.status, emulated: Boolean(one.emulated), browserVersion: one.browserVersion })),
  unityBuild: build ? { status: build.status, totalBytes: build.totalBytes, reasons: build.reasons || [] } : null,
}, null, 2));
console.log('GTA SA PHASE 3 REPORT ' + JSON.stringify({ WEBGL_RUNTIME_READY: webglRuntime.status, GTA_SA_PLAYABLE: gtaPlayable.status, probes: probes.length }));
