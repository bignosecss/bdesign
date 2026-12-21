import { expect, test, type Page } from "@playwright/test";

const TOAST_PATH = "/bdesign/docs/components/toast/";
const CLOSE_BUTTON = 'button[aria-label="关闭通知"]';
const STACK_TITLES = ["通知 3", "通知 4", "通知 5"];

async function openToastStack(page: Page) {
  await page.goto(TOAST_PATH, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "连续显示 5 条", exact: true }).click();
  for (const title of STACK_TITLES) {
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("通知 1", { exact: true })).toHaveCount(0);
  await expect(page.getByText("通知 2", { exact: true })).toHaveCount(0);
  await expect(page.locator(`${CLOSE_BUTTON}:visible`)).toHaveCount(3);
  await expect(page.locator('[role="dialog"][aria-labelledby]:visible')).toHaveCount(3);
  await expect(page.locator("[data-limited]:visible")).toHaveCount(0);
}

test.describe("Toast limit", () => {
  test("keeps the newest toasts visible and every close button hovers and closes", async ({
    page,
  }) => {
    await openToastStack(page);

    const remaining = [...STACK_TITLES];
    for (const title of STACK_TITLES) {
      const toast = page.locator('[role="dialog"]:visible').filter({ hasText: title });
      const close = toast.locator(CLOSE_BUTTON);

      // Move outside the viewport so the resting background is measured without :hover.
      await page.mouse.move(0, 0);
      const resting = await close.evaluate((node) => getComputedStyle(node).backgroundColor);
      await close.hover();
      await expect
        .poll(() => close.evaluate((node) => getComputedStyle(node).backgroundColor))
        .not.toBe(resting);

      await close.click();
      await expect(toast).toHaveCount(0);
      remaining.splice(remaining.indexOf(title), 1);
      await expect(page.locator(`${CLOSE_BUTTON}:visible`)).toHaveCount(remaining.length);
      for (const other of remaining) {
        await expect(page.getByText(other, { exact: true })).toBeVisible();
      }
    }
  });

  test("replaces an older error toast like any other toast", async ({ page }) => {
    await page.goto(TOAST_PATH, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "显示错误通知", exact: true }).click();
    await expect(page.getByText("同步失败", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "连续显示 5 条", exact: true }).click();
    await expect(page.getByText("同步失败", { exact: true })).toHaveCount(0);
    await expect(page.getByText("通知 1", { exact: true })).toHaveCount(0);
    await expect(page.getByText("通知 2", { exact: true })).toHaveCount(0);
    for (const title of STACK_TITLES) {
      await expect(page.getByText(title, { exact: true })).toBeVisible();
    }
    await expect(page.locator(`${CLOSE_BUTTON}:visible`)).toHaveCount(3);
  });
});
