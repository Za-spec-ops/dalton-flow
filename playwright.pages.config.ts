import { defineConfig, devices } from "@playwright/test";

/**
 * E2E-Tests der statischen Version (GitHub Pages).
 * Voraussetzung: npm run build:pages   ·   Start: npm run test:pages
 */
const PORT = 4174;

export default defineConfig({
  testDir: "tests/e2e-pages",
  fullyParallel: true,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}/dalton-flow/`, trace: "off", locale: "de-DE" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobil", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `PORT=${PORT} node scripts/serve-pages.mjs`,
    url: `http://localhost:${PORT}/dalton-flow/`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
