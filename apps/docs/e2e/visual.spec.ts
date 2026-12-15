import { expect, test } from "@playwright/test";

const THEMES = ["light", "dark"] as const;
const LOOPING_COMPONENTS = ["chat", "skeleton", "progress"] as const;

for (const theme of THEMES) {
  for (const slug of LOOPING_COMPONENTS) {
    test(`${slug} page — ${theme}`, async ({ page }) => {
      // These demos contain loops (shimmer, dots, spinner). Reduced motion gives
      // a deterministic, static frame while still exercising the static path.
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(`/bdesign/components/${slug}/`, { waitUntil: "networkidle" });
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
  test(`ask-user-question page — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/bdesign/components/ask-user-question/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`ask-user-question-${theme}.png`, {
      fullPage: true,
      timeout: 20_000,
    });
  });
}

for (const theme of THEMES) {
  test(`button page — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/bdesign/components/button/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`button-${theme}.png`, { fullPage: true });
  });

  test(`dialog open — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/bdesign/components/dialog/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await page.getByRole("button", { name: "打开对话框" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page).toHaveScreenshot(`dialog-open-${theme}.png`);
  });

  test(`foundations color — ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto("/bdesign/foundations/color/", { waitUntil: "networkidle" });
    await page.waitForFunction(
      (dark) => document.documentElement.classList.contains("dark") === dark,
      theme === "dark",
    );
    await expect(page).toHaveScreenshot(`foundations-color-${theme}.png`, { fullPage: true });
  });
}
