// Turn the Playwright JSON report into a Markdown table on the run's summary,
// so the console-by-console result is readable without downloading anything.
// A console that failed is named; a run is never summarised as one pass.

import { readFile } from 'node:fs/promises';

const REPORT = 'reports/results.json';

function walk(suites, out = []) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const last = test.results[test.results.length - 1] || {};
        // Playwright reports 'expected' for a pass, 'unexpected' for a failure,
        // 'flaky' for a pass on retry and 'skipped' for a skip. The first
        // version only knew the first, so the 12 failures of the desktop run
        // were printed as "0 failed" — a summary that hides failures is worse
        // than none.
        const status =
          test.status === 'expected'
            ? 'passed'
            : test.status === 'unexpected'
              ? 'failed'
              : test.status;
        out.push({
          title: spec.title,
          file: suite.file || '',
          status,
          duration: test.results.reduce((sum, result) => sum + (result.duration || 0), 0),
          error: last.error && last.error.message ? last.error.message.split('\n')[0] : '',
        });
      }
    }
    walk(suite.suites, out);
  }
  return out;
}

function markdown(rows) {
  const passed = rows.filter((row) => row.status === 'passed').length;
  const failed = rows.filter((row) => row.status === 'failed').length;
  const flaky = rows.filter((row) => row.status === 'flaky').length;
  const skipped = rows.filter((row) => row.status === 'skipped').length;

  const lines = [
    `**${passed} passed, ${failed} failed, ${flaky} flaky, ${skipped} skipped** of ${rows.length}`,
    '',
    '| Result | Test | Time |',
    '|---|---|---|',
  ];
  for (const row of rows.sort((a, b) => a.title.localeCompare(b.title))) {
    const mark = row.status === 'passed' ? 'pass' : row.status === 'failed' ? '**FAIL**' : row.status;
    lines.push(`| ${mark} | ${row.title.replace(/\|/g, '\\|')} | ${Math.round(row.duration / 100) / 10}s |`);
  }
  if (failed) {
    lines.push('', '### Failures', '');
    for (const row of rows.filter((item) => item.status === 'failed')) {
      lines.push(`- **${row.title}** — ${row.error || 'see the report'}`);
    }
  }
  return lines.join('\n');
}

try {
  const report = JSON.parse(await readFile(REPORT, 'utf8'));
  const rows = walk(report.suites);
  const text = markdown(rows);
  console.log(text);
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary) {
    const { appendFile } = await import('node:fs/promises');
    await appendFile(summary, `## Console tests\n\n${text}\n`);
  }
} catch (error) {
  console.log('No JSON report was written: the suite did not get far enough to produce one.');
  console.log(String(error && error.message ? error.message : error));
}
