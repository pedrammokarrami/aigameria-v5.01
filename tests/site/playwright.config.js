// The whole live site, in a real browser and against the real API.
//
// Every test talks to the deployed origin (https://aigameria.com unless
// SITE_BASE_URL says otherwise). Nothing is mocked here: the JSON contracts,
// the pages, their scripts, their media and their real destinations are the
// ones the server serves. Writes are limited to validation requests that
// cannot change production data.
//
// The desktop and phone projects run the frontend pages; the API contract
// runs once on desktop. WebKit runs the homepage on a phone, because the
// homepage is the page whose WebKit loop was fixed and must stay fixed.

const { defineConfig, devices } = require('@playwright/test');

const BASE_URL = (process.env.SITE_BASE_URL || 'https://aigameria.com').replace(/\/+$/, '');

module.exports = defineConfig({
  testDir: '.',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  // One retry separates a real failure from a single dropped live request;
  // every row in the report is the final attempt.
  retries: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'report', open: 'never' }],
    ['json', { outputFile: 'report/results.json' }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    navigationTimeout: 45_000,
    actionTimeout: 15_000,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      testMatch: /.*\.live\.spec\.js/,
    },
    {
      name: 'iphone-15-pro-max',
      use: { ...devices['iPhone 15 Pro Max'], browserName: 'chromium' },
      testMatch: /(homepage|frontend)\.live\.spec\.js/,
    },
    {
      name: 'webkit-iphone-15-pro-max',
      use: { ...devices['iPhone 15 Pro Max'], browserName: 'webkit' },
      testMatch: /homepage\.live\.spec\.js/,
    },
  ],
});
