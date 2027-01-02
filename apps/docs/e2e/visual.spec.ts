import { expect, test, type Page } from "@playwright/test";

const THEMES = ["light", "dark"] as const;
const LOOPING_COMPONENTS = ["chat", "skeleton", "progress"] as const;

/**
 * Scroll through the page so lazy media loads, wait for visible images to
 * decode, then return to the top before a full-page capture.
 */
async function settlePage(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(400, Math.round(window.innerHeight * 0.8));
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() =>
    [...document.images]
      .filter((img) => getComputedStyle(img).display !== "none")
      .every((img) => img.complete && img.naturalWidth > 0),
  );
  await page.waitForFunction(() => {
    const preview = document.querySelector("[data-template-preview]");
    if (!preview) return true;
    if (preview.hasAttribute("data-ready")) return true;
    // Small viewports intentionally keep the poster link instead of loading the live iframe.
    return !window.matchMedia("(min-width: 768px)").matches;
  });
  await page.evaluate(() => document.fonts.ready);
}

for (const theme of THEMES) {
  for (const slug of LOOPING_COMPONENTS) {
    test(`${slug} page — ${theme}`, async ({ page }) => {
      // These demos contain loops (shimmer, dots, spinner). Reduced motion gives
      // a deterministic, static frame while still exercising the static path.
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(`/docs/components/${slug}/`, { waitUntil: "networkidle" });
      await page.waitForFunction(
        (dark) => document.documentElement.classList.contains("dark") === dark,
        theme === "dark",
      );
      await page.evaluate(() => document.fonts.ready);
      // The full component page is over 10,000px tall; give the screenshot
      // generator time to stabilise the frame.
      await expect(page).toHaveScreenshot(`${slug}-${theme}.png`, {
        fullPage: true,
        timeout: 20_000,
      });
    });
  }
}

for (const theme of THEMES) {
  test(`landing page — ${theme}`, async ({ page }) => {
    // Reduced motion stops the showcase loops, so the full-page capture is deterministic.
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await settlePage(page);
    await expect(page).toHaveScreenshot(`landing-${theme}.png`, {
      fullPage: true,
      timeout: 20_000,
    });
  });
}

test.describe("landing page — mobile light", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("matches the touch layout baseline", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await settlePage(page);
    await expect(page).toHaveScreenshot("landing-mobile-light.png", {
      fullPage: true,
      timeout: 20_000,
    });
  });
});

test("landing page — Chinese light", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await settlePage(page);
  await expect(page).toHaveScreenshot("landing-zh-light.png", {
    fullPage: true,
    timeout: 20_000,
  });
});

for (const theme of THEMES) {
  test(`button page — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`button-${theme}.png`, { fullPage: true });
  });

  test(`dialog open — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/docs/components/dialog/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await page.getByRole("button", { name: "Open dialog" }).click();
    const dialog = page.getByRole("dialog", { name: "About bdesign" });
    await expect(dialog).toBeVisible();
    await page.waitForFunction(() => {
      const popup = document.querySelector('[role="dialog"]');
      return popup !== null && !popup.hasAttribute("data-starting-style");
    });
    await expect(page).toHaveScreenshot(`dialog-open-${theme}.png`);
  });

  test(`foundations color — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/docs/foundations/color/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await expect(page).toHaveScreenshot(`foundations-color-${theme}.png`, { fullPage: true });
  });

  test(`foundations elevation — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/docs/foundations/elevation/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await expect(page).toHaveScreenshot(`foundations-elevation-${theme}.png`, { fullPage: true });
  });
}

test("button page — Chinese light", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/zh/docs/components/button/", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("button-zh-light.png", { fullPage: true });
});
