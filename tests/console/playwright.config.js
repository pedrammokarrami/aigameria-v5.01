// Playwright configuration for the AIGAMERIA console wall.
//
// The suite runs against the real files in apps/web, served by
// tools/serve.mjs, with the AIGAMERIA game list replayed from a recorded
// response so the store's contract is tested without the live host.
//
// It is deliberately outside apps/web: the published page stays a zero-build
// static site, and nothing here ships to a visitor.

import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT || 4173);
const BASE = process.env.CONSOLE_BASE_URL || `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests',
  // Each console boots with a timed startup; a generous timeout keeps a slow
  // CI runner from failing a console that works.
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['json', { outputFile: 'reports/results.json' }],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
  ],
  use: {
    baseURL: BASE,
    viewport: { width: 1280, height: 800 },
    // A console error or a failed request is a test failure, not a warning:
    // the fixtures below assert on both.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      // A phone run of every console would double a run that already takes
      // most of a CI budget for no extra coverage: the console layouts are the
      // same, and what differs on a phone is the wall itself. So the phone
      // project runs the wall suite plus the three Xbox journeys only.
      name: 'phone-chromium',
      use: { ...devices['Pixel 7'] },
      testMatch: /(wall|wall-hub|xbox-mobile)\.spec\.js/,
    },
  ],
  webServer: process.env.CONSOLE_BASE_URL
    ? undefined
    : {
        command: 'node tools/serve.mjs',
        port: PORT,
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});
