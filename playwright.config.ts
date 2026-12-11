import { defineConfig, devices } from '@playwright/test';

const port = 4357;
const configuredBase = process.env.BASE_PATH?.trim().replace(/^\/+|\/+$/g, '');
const basePath = configuredBase ? `/${configuredBase}/` : '/';
const localUrl = `http://localhost:${port}${basePath}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: localUrl,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --ignore-lock --port ${port}`,
    // The command builds first; reusing a leftover preview would test stale output.
    reuseExistingServer: false,
    timeout: 120_000,
    url: localUrl,
  },
});
