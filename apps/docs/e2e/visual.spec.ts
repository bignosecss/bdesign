import { expect, test } from "@playwright/test";

const THEMES = ["light", "dark"] as const;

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
