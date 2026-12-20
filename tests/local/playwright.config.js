// Console TV's local runtime tests: the repo's own files served by
// scripts/serve-web.mjs, with the AIGAMERIA HTML5 Game Archive read over the
// network by the page itself (as it is in production). Nothing is deployed by
// this suite.

const { defineConfig, devices } = require('@playwright/test');
const path = require('node:path');

const PORT = Number(process.env.CONSOLE_TV_PORT || 4173);

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: /.*\.local\.spec\.js/,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(__dirname, 'report/results.json') }],
  ],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node ../../scripts/serve-web.mjs ${PORT}`,
    cwd: __dirname,
    url: `http://127.0.0.1:${PORT}/console-tv.html`,
    reuseExistingServer: true,
    timeout: 30_000,
  },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
    { name: 'pixel-7', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'iphone-13', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
  ],
});
