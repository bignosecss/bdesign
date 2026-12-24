import { execFileSync } from "node:child_process";
import { defineConfig, devices } from "@playwright/test";

/**
 * Visual baselines render with system fonts, and macOS major versions ship
 * slightly different font metrics: a line sitting at a wrap boundary can break
 * one character earlier or later. Key the baselines by macOS major so the
 * macOS CI runner and developer machines each compare against their own
 * rendering instead of drifting when either side updates.
 */
function platformTag(): string {
  if (process.platform !== "darwin") return process.platform;
  const version = execFileSync("sw_vers", ["-productVersion"], { encoding: "utf8" }).trim();
  return `darwin${version.split(".")[0]}`;
}

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Several tests traverse every conversation or overflow page serially; 30 s left too little
  // headroom for the static export on slower CI runners.
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  snapshotPathTemplate: `{testDir}/{testFilePath}-snapshots/{arg}-{projectName}-${platformTag()}{ext}`,
  use: {
    baseURL: "http://127.0.0.1:4173",
    colorScheme: "light",
    viewport: { width: 1280, height: 900 },
  },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } }],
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
