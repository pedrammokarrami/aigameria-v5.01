// The runtime really reads the audit evidence: in a real Chromium the AIGAMERIA
// Console TV page loads the archive, the runtime and the evidence module, and
// for every archive game the runtime's answer must agree with the audit. The
// showable catalog is split the same way: every game the audit called not
// playable is hidden from the TV's list and counted.
//
// Run with: AUDIT_BASE_URL=http://127.0.0.1:4173 node tests/playability/verify-runtime.mjs

import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = String(process.env.AUDIT_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(String((error && error.message) || error).slice(0, 160)));

try {
  await page.goto(`${BASE}/console-tv.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => Boolean(document.body), null, { timeout: 30000 });

  const report = await page.evaluate(async () => {
    const source = await import('./game-library/archive-source.js');
    const runtime = await import('./game-player/runtime.js');
    const evidence = await import('./game-library/playability-audit.js');
    const archive = await source.loadArchive();
    const entry = { id: 'atari2600', name: 'Atari 2600', brand: 'atari', accent: '#ff7a1a' };
    const mapped = archive.games.map((game) => source.fromArchive(game, entry)).filter(Boolean);
    const mismatches = [];
    let playable = 0;
    let notPlayable = 0;
    const samples = [];
    for (const game of mapped) {
      const info = runtime.gameRuntime(game);
      const want = evidence.auditShowable(game.id);
      if (info.kind !== 'vault' && Boolean(info.embeddable) !== Boolean(want)) {
        mismatches.push(`${game.id}: runtime embeddable ${info.embeddable}, audit ${want}`);
      }
      if (want) {
        playable += 1;
        if (samples.length < 3) {
          samples.push({
            id: game.id,
            label: info.label,
            kind: info.kind,
            auditStatus: info.auditStatus,
            evidence: String(info.evidence || '').slice(0, 120),
            limitations: (info.limitations || []).length,
          });
        }
      } else {
        notPlayable += 1;
      }
    }
    const filtered = evidence.auditCatalogFilter(mapped);
    const notSamples = mapped
      .filter((game) => !evidence.auditShowable(game.id))
      .slice(0, 2)
      .map((game) => ({ id: game.id, verdict: runtime.gameRuntime(game) }));
    return {
      error: archive.error || '',
      games: archive.games.length,
      audit: evidence.AUDIT,
      playable,
      notPlayable,
      mismatches,
      samples,
      notSamples,
      filtered: { shown: filtered.games.length, hidden: filtered.hidden },
    };
  });

  console.log(`ARCHIVE ${report.games} games; audit ran: ${report.audit.ran}; playable: ${report.playable}; not playable: ${report.notPlayable}`);
  console.log(`MATCH ${report.mismatches.length === 0 ? 'yes' : 'no'} — the runtime agrees with the audit for every archive game`);
  console.log(`FILTER shown ${report.filtered.shown}, hidden ${report.filtered.hidden}`);
  for (const sample of report.samples) console.log(`SAMPLE ${JSON.stringify(sample)}`);

  assert.equal(report.error, '', 'the archive answered in the Console TV page');
  assert.equal(report.audit.ran, true, 'the evidence module holds a finished audit');
  assert.equal(report.audit.totals.playableInAigameria, report.playable, 'the evidence module agrees with the audit rows');
  assert.equal(report.mismatches.length, 0, `the runtime disagrees with the audit: ${report.mismatches.slice(0, 4).join('; ')}`);
  assert.equal(report.filtered.shown, report.playable, 'the showable catalog keeps exactly the playable games');
  assert.equal(report.filtered.hidden, report.notPlayable, 'the hidden count is exactly the not playable games');
  assert.equal(pageErrors.length, 0, `the Console TV page reported errors: ${pageErrors.slice(0, 2).join('; ')}`);
  console.log('RUNTIME VERIFIED: the TV and the runtime read the audit evidence');
} finally {
  await browser.close().catch(() => {});
}
