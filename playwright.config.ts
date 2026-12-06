import { defineConfig, devices } from "@playwright/test";

const port = 4321;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // --ignore-lock keeps astro in the foreground even when it detects a coding agent
    command: `npm run dev -- --port ${port} --ignore-lock`,
    url: `http://localhost:${port}`,
    reuseExistingServer: true,
  },
});
