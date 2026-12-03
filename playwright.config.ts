import { defineConfig, devices } from "@playwright/test";

/**
 * E2E-Tests gegen einen eigenen Server (Port 3200) mit separatem, frisch angelegtem Datenverzeichnis.
 * Start:  npm run test:e2e
 * Gegen einen Produktions-Build:  E2E_PROD=1 npm run test:e2e  (setzt vorheriges `npm run build` voraus)
 */
const PORT = 3200;
const DATA = ".e2e-data";
export const E2E_PASSWORD = "e2e-testpasswort-2026";

const seed = `rm -rf ${DATA} && DATA_DIR=${DATA} DALTON_DEMO_PASSWORD=${E2E_PASSWORD} node --experimental-strip-types --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/seed-demo.ts`;
const serve = process.env.E2E_PROD ? `next start -p ${PORT}` : `NEXT_DIST_DIR=.next-e2e next dev -p ${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1, // Stunden sind serverseitiger Zustand pro Raum → Tests laufen nacheinander
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 8_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    locale: "de-DE",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `${seed} && DATA_DIR=${DATA} ${serve}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
