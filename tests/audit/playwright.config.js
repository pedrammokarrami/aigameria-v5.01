// The deployed PETROSUB page in real browsers. No mock API, no local fixture
// backend and no hard-coded game: every test talks to https://aigameria.com.
const { defineConfig, devices } = require('@playwright/test');

const CAPTURE_ARGS = [
  '--use-fake-ui-for-media-stream',
  '--use-fake-device-for-media-stream',
  '--auto-select-desktop-capture-source=Entire screen',
];

module.exports = defineConfig({
  testDir: '.',
  testMatch: /petrosub-(audit|tuning|p0|p1)\.spec\.js/,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['json', { outputFile: 'report/results.json' }],
  ],
  use: {
    baseURL: process.env.AUDIT_BASE_URL || 'https://aigameria.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
    navigationTimeout: 45_000,
    actionTimeout: 20_000,
  },
  projects: [
    {
      name: 'desktop-chrome',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        launchOptions: { args: CAPTURE_ARGS },
      },
    },
    {
      name: 'android-chrome',
      use: {
        ...devices['Pixel 7'],
        // Pixel 7 is Playwright's Android Chrome profile, not a physical phone.
        launchOptions: { args: CAPTURE_ARGS },
      },
    },
    {
      name: 'iphone-safari',
      use: {
        ...devices['iPhone 15 Pro Max'],
        browserName: 'webkit',
      },
    },
  ],
});
