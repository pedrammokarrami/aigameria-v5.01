const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: /.*\.local\.spec\.js/,
  timeout: 600_000,
  retries: 0,
  workers: 1,
  reporter: [['list']],
  use: { browserName: 'chromium', viewport: { width: 1024, height: 700 } },
});
