import { defineConfig, devices } from "@playwright/test";

/**
 * Visual baselines are rendered on Linux (Ubuntu 24.04) with the Playwright
 * bundled Chromium pinned by the lockfile, and the CI visual job runs on
 * ubuntu-24.04 with the same browser and the explicit font packages installed
 * there. Snapshot filenames carry the `-chromium` project suffix and no OS tag
 * because every committed baseline targets that one runner; regenerate them with
 * `pnpm --filter @pterosaurscannotfly/docs exec playwright test e2e/visual.spec.ts
 * --update-snapshots` inside the pinned Linux environment.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Several tests traverse every conversation or overflow page serially; 30 s left too little
  // headroom for the static export on slower CI runners.
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  snapshotPathTemplate: "{testDir}/{testFilePath}-snapshots/{arg}-{projectName}{ext}",
  use: {
    baseURL: "http://127.0.0.1:4173",
    colorScheme: "light",
    viewport: { width: 1280, height: 900 },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node scripts/serve.mjs",
    url: "http://127.0.0.1:4173/",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01 },
  },
});
