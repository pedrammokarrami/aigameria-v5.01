// The AIGAMERIA homepage, in a real browser.
//
// site/hub is a static page: the tests serve it with the site's own paths
// (/js/…, /css/…, /ai/…), so the page is exercised exactly as the deployment
// serves it, not as a file on disk. Anything a browser can answer — a failed
// request, a console error, a real touch, a real viewport — is asserted here.

const { defineConfig, devices } = require('@playwright/test');

const PORT = Number(process.env.SITE_PORT || 4317);

module.exports = defineConfig({
  testDir: '.',
  // a page that hangs is a failure worth reading, not a run worth waiting on
  timeout: 30_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'report', open: 'never' }],
    ['json', { outputFile: 'report/results.json' }],
  ],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  webServer: {
    // The static server mirrors the deployment's file map: site/hub is the
    // root, apps/web is /ai. See tests/stage/serve-static.js.
    command: `node serve-static.js --port ${PORT}`,
    port: PORT,
    reuseExistingServer: false,
    timeout: 30_000,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      // the phone the redesign is judged on: its viewport, scale and touch,
      // in the browser this runner can install
      name: 'iphone-15-pro-max',
      use: { ...devices['iPhone 15 Pro Max'], browserName: 'chromium' },
    },
    {
      name: 'iphone-se',
      use: { ...devices['iPhone SE'], browserName: 'chromium' },
    },
  ],
});
