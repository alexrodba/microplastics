import { defineConfig, devices } from '@playwright/test';

// TEST_PORT keeps two checkouts on one machine from testing each other's build.
const port = process.env.TEST_PORT ?? '4174';
const origin = `http://127.0.0.1:${port}`;

// Runs against the built site in _site/, so what is tested is what gets published.
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: origin,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `node scripts/serve-site.mjs _site ${port}`,
    url: origin,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
