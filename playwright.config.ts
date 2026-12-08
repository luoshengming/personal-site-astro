import { defineConfig, devices } from "@playwright/test";

const port = 4357;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm preview --ignore-lock --port ${port}`,
    // The command builds first; reusing a leftover preview would test stale output.
    reuseExistingServer: false,
    timeout: 120_000,
    url: `http://localhost:${port}`,
  },
});
