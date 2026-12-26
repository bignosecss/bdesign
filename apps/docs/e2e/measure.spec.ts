import { expect, test } from "@playwright/test";

const READING_COLUMN_MAX_WIDTH = 48 * 16;

async function readMeasure(page: import("@playwright/test").Page, token: string) {
  return page
    .locator("main .bd-measure-prose")
    .first()
    .evaluate((node, tokenName) => {
      const style = getComputedStyle(node);
      return {
        maxWidth: style.maxWidth,
        token: getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim(),
      };
    }, token);
}

test("prose blocks use the language-aware measure tokens inside the reading column", async ({
  page,
}) => {
  await page.goto("/docs/", { waitUntil: "networkidle" });
  const en = await readMeasure(page, "--spacing-measure-prose");
  expect(en.token).toBe("65ch");
  const enWidth = Number.parseFloat(en.maxWidth);
  expect(enWidth).toBeGreaterThan(0);
  expect(enWidth).toBeLessThan(READING_COLUMN_MAX_WIDTH);

  await page.goto("/zh/docs/", { waitUntil: "networkidle" });
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  const zh = await readMeasure(page, "--spacing-measure-prose-cjk");
  expect(zh.token).toBe("40ic");
  const zhWidth = Number.parseFloat(zh.maxWidth);
  expect(zhWidth).toBeGreaterThan(0);
  expect(zhWidth).toBeLessThan(READING_COLUMN_MAX_WIDTH);
  expect(zhWidth).not.toBe(enWidth);
});
