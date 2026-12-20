'use strict';

const os = require('node:os');
const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const projectRoot = path.resolve(__dirname, '..', '..');
const port = String(process.env.CONSOLE_TRANSFORMATION_PORT || 4183);
const serverUrl = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: 'c64.spec.js',
  timeout: 120000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  outputDir: path.join(os.tmpdir(), 'console-transformation-playwright'),
  use: {
    baseURL: serverUrl,
    headless: true,
    locale: 'en-US',
    timezoneId: 'UTC',
    colorScheme: 'dark',
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    {
      name: 'desktop',
      use: { browserName: 'chromium', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
    },
    {
      name: 'mobile',
      use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
    },
  ],
  webServer: {
    command: `node scripts/serve-web.mjs ${port}`,
    cwd: projectRoot,
    url: `${serverUrl}/console-tv.html`,
    reuseExistingServer: false,
    timeout: 90000,
  },
});
