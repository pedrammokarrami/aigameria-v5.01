const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: '*.spec.js',
  timeout: 60_000,
  retries: 0,
  fullyParallel: false,
  workers: 1,
  reporter: [['json', { outputFile: 'report/results.json' }], ['list']],
  use: {
    baseURL: 'http://127.0.0.1:4330',
    browserName: 'chromium',
    headless: true,
  },
  webServer: {
    command: 'node serve.js',
    port: 4330,
    reuseExistingServer: !process.env.CI,
    timeout: 20_000,
  },
  projects: [
    {
      name: 'desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'iphone-15-pro-max',
      use: { viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
    },
    {
      name: 'iphone-se',
      use: { viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    },
  ],
});
