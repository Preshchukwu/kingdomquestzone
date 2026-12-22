import { defineConfig, devices } from "@playwright/test";

/** PW_CHANNEL=msedge (or chrome) runs against an installed browser instead of Playwright's download. */
const channel = process.env.PW_CHANNEL;
const PORT = Number(process.env.PW_PORT ?? 3000);

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry", ...(channel ? { channel } : {}) },
  projects: [
    // Primary audience: mid-range Android.
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: { command: `pnpm dev -p ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI },
});
