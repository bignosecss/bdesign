import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    __limitedVisible?: number;
  }
}

const TOAST_PATH = "/docs/components/toast/";
const TOAST_ROOT = 'div[role="dialog"][aria-labelledby].shadow-overlay';
const STACK_TITLES = ["Notification 3", "Notification 4", "Notification 5"];

/**
 * Count mutations where a `data-limited` toast is laid out; `data-[limited]:hidden` must keep
 * the pre-effect guard from ever painting before the effect closes those toasts.
 */
async function watchLimitedToasts(page: Page) {
  await page.evaluate(() => {
    window.__limitedVisible = 0;
    const observer = new MutationObserver(() => {
      for (const node of document.querySelectorAll("[data-limited]")) {
        const style = getComputedStyle(node);
        if (style.display !== "none" && node.getClientRects().length > 0) {
          window.__limitedVisible = (window.__limitedVisible ?? 0) + 1;
        }
      }
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-limited", "class"],
    });
  });
}

async function expectNoLimitedToastVisible(page: Page) {
  await expect(page.locator("[data-limited]:visible")).toHaveCount(0);
  expect(await page.evaluate(() => window.__limitedVisible)).toBe(0);
}

async function openToastStack(page: Page, trigger = "Show 5 in a row", titles = STACK_TITLES) {
  await page.goto(TOAST_PATH, { waitUntil: "networkidle" });
  await watchLimitedToasts(page);
  await page.getByRole("button", { name: trigger, exact: true }).click();
  // Hover the viewport immediately so Base UI pauses the 5 s auto-dismiss timers.
  await page.locator(`${TOAST_ROOT}:visible`).first().hover();
  for (const title of titles) {
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  }
  await expect(page.getByText("Notification 1", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Notification 2", { exact: true })).toHaveCount(0);
  await expect(page.locator(`${TOAST_ROOT}:visible button`)).toHaveCount(3);
  await expect(page.locator(`${TOAST_ROOT}:visible`)).toHaveCount(3);
  await expectNoLimitedToastVisible(page);
}

test.describe("Toast limit", () => {
  test("keeps the newest toasts visible and every close button hovers and closes", async ({
    page,
  }) => {
    await openToastStack(page);

    const remaining = [...STACK_TITLES];
    for (const title of STACK_TITLES) {
      const toast = page.locator(`${TOAST_ROOT}:visible`).filter({ hasText: title });
      const close = toast.getByRole("button").first();

      // Hover the toast body, not the close button: the viewport stays hovered (timers paused)
      // while the close button keeps its resting background.
      await toast.hover({ position: { x: 24, y: 16 } });
      const resting = await close.evaluate((node) => getComputedStyle(node).backgroundColor);
      await close.hover();
      await expect
        .poll(() => close.evaluate((node) => getComputedStyle(node).backgroundColor))
        .not.toBe(resting);

      await close.click();
      await expect(toast).toHaveCount(0);
      remaining.splice(remaining.indexOf(title), 1);
      await expect(page.locator(`${TOAST_ROOT}:visible button`)).toHaveCount(remaining.length);
      for (const other of remaining) {
        await expect(page.getByText(other, { exact: true })).toBeVisible();
      }
    }
  });

  test("replaces an older error toast like any other toast", async ({ page }) => {
    await page.goto(TOAST_PATH, { waitUntil: "networkidle" });
    await watchLimitedToasts(page);
    await page.getByRole("button", { name: "Show error notification", exact: true }).click();
    await expect(page.getByText("Sync failed", { exact: true })).toBeVisible();
    // Keep the viewport hovered so the error toast's 5 s timer stays paused while adding.
    await page.locator(`${TOAST_ROOT}:visible`).filter({ hasText: "Sync failed" }).hover();

    await page.getByRole("button", { name: "Show 5 in a row", exact: true }).click();
    await page.locator(`${TOAST_ROOT}:visible`).first().hover();
    await expect(page.getByText("Sync failed", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Notification 1", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Notification 2", { exact: true })).toHaveCount(0);
    for (const title of STACK_TITLES) {
      await expect(page.getByText(title, { exact: true })).toBeVisible();
    }
    await expect(page.locator(`${TOAST_ROOT}:visible button`)).toHaveCount(3);
    await expectNoLimitedToastVisible(page);
  });
});

test.describe("Toast Chinese demo", () => {
  test("Chinese demo labels and titles render under /zh", async ({ page }) => {
    await page.goto("/zh/docs/components/toast/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "连续显示 5 条", exact: true }).click();
    await page.locator(`${TOAST_ROOT}:visible`).first().hover();
    for (const title of ["通知 3", "通知 4", "通知 5"]) {
      await expect(page.getByText(title, { exact: true })).toBeVisible();
    }
    await expect(page.getByText("通知 1", { exact: true })).toHaveCount(0);
    await expect(page.locator(`${TOAST_ROOT}:visible`)).toHaveCount(3);
  });
});
