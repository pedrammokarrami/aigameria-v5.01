// The whole live site, in a real browser and against the real API.
//
// Every test talks to the deployed origin (https://aigameria.com unless
// SITE_BASE_URL says otherwise). Nothing is mocked here: the JSON contracts,
// the pages, their scripts, their media and their real destinations are the
// ones the server serves. Writes are limited to validation requests that
// cannot change production data.
//
// The desktop and phone projects run the frontend pages; the API contract
// runs once on desktop. Both projects run on Chromium because the runner's
// current Ubuntu image has no installable WebKit system packages; the phone
// profile still checks the real phone viewport, touch targets and layout.

const { defineConfig, devices } = require('@playwright/test');

const BASE_URL = (process.env.SITE_BASE_URL || 'https://aigameria.com').replace(/\/+$/, '');
const CAPTURE_ARGS = [
  '--use-fake-ui-for-media-stream',
  '--use-fake-device-for-media-stream',
  '--auto-select-desktop-capture-source=Entire screen',
];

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
      testMatch: /(console-tv|.*)\.live\.spec\.js/,
    },
    // Game Sub is its own page: one Chromium project with a fake display, so the
    // Share screen button receives a real stream from the browser, and the OCR,
    // the translation, the voice and the second display window are all exercised
    // as they are on a desktop.
    {
      name: 'game-sub',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        permissions: ['microphone'],
        launchOptions: { args: CAPTURE_ARGS },
      },
      testMatch: /game-sub\.live\.spec\.js/,
    },
    {
      name: 'game-sub-pixel-7',
      use: {
        ...devices['Pixel 7'],
        permissions: ['microphone'],
        launchOptions: { args: CAPTURE_ARGS },
      },
      testMatch: /game-sub\.live\.spec\.js/,
    },
    {
      name: 'game-sub-iphone',
      use: {
        ...devices['iPhone 15 Pro Max'],
        browserName: 'webkit',
        permissions: ['microphone'],
      },
      testMatch: /game-sub\.live\.spec\.js/,
    },
    {
      name: 'game-sub-small',
      use: {
        ...devices['Pixel 7'],
        viewport: { width: 320, height: 568 },
        permissions: ['microphone'],
        launchOptions: { args: CAPTURE_ARGS },
      },
      testMatch: /game-sub\.live\.spec\.js/,
    },
    {
      name: 'iphone-15-pro-max',
      use: { ...devices['iPhone 15 Pro Max'], browserName: 'chromium' },
      testMatch: /(console-tv|homepage|frontend|frontend\.coach|qa-regression)\.live\.spec\.js/,
    },
    {
      name: 'pixel-7',
      use: { ...devices['Pixel 7'] },
      testMatch: /(console-tv|homepage|frontend|frontend\.coach|qa-regression)\.live\.spec\.js/,
    },
    // Firefox and WebKit where the runner can install them: the phone profile
    // runs the homepage and the regressions in each engine, so a page that
    // only works in Chromium is a failure and not a surprise.
    {
      name: 'desktop-firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } },
      testMatch: /(homepage|frontend|frontend\.coach|qa-regression)\.live\.spec\.js/,
    },
    {
      name: 'iphone-15-pro-max-webkit',
      use: { ...devices['iPhone 15 Pro Max'], browserName: 'webkit' },
      testMatch: /(homepage|qa-regression)\.live\.spec\.js/,
    },
  ],
});
