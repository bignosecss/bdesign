import { expect, test } from "@playwright/test";

test.describe("site shell", () => {
  test("desktop header and footer expose the shared navigation", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "bdesign" })).toHaveAttribute("href", "/");
    await expect(header.getByRole("link", { name: /版本 v.+ 更新日志/ })).toHaveAttribute(
      "href",
      "/docs/resources/changelog/",
    );

    const nav = header.getByRole("navigation", { name: "主导航" });
    await expect(nav.getByRole("link", { name: "文档" })).toHaveAttribute("href", "/docs/");
    await expect(nav.getByRole("link", { name: "组件" })).toHaveAttribute(
      "href",
      "/docs/components/",
    );
    await expect(nav.getByRole("link", { name: "基础" })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );
    await expect(nav.getByRole("link", { name: "AI 元素" })).toHaveAttribute(
      "href",
      "/docs/components/chat/",
    );

    await expect(header.getByRole("button", { name: /搜索文档…/ })).toBeVisible();
    await expect(header.getByRole("link", { name: "GitHub 仓库" })).toHaveAttribute(
      "href",
      "https://github.com/bignosecss/bdesign",
    );
    // The approved prototype simplifies the desktop header: quick start lives in
    // the hero and the mobile menu, not as a second header CTA.
    await expect(header.getByRole("link", { name: "快速开始", exact: true })).toHaveCount(0);

    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "快速开始" })).toHaveAttribute(
      "href",
      "/docs/getting-started/",
    );
    await expect(footer.getByRole("link", { name: "AI 元素" })).toHaveAttribute(
      "href",
      "/docs/components/chat/",
    );
    await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/bignosecss/bdesign",
    );
    await expect(footer.getByText("built with bdesign")).toBeVisible();
  });

  test("search capsule and Cmd+K open the Pagefind dialog", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    await expect(dialog).toBeVisible();
    const input = dialog.locator(".pagefind-ui__search-input");
    await expect(input).toBeVisible({ timeout: 10_000 });
    await expect(input).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.keyboard.press("Meta+k");
    await expect(dialog).toBeVisible();
    await expect(input).toBeVisible({ timeout: 10_000 });
    await expect(input).toBeFocused();
    await dialog.getByRole("button", { name: "关闭搜索" }).click();
    await expect(dialog).toBeHidden();
  });

  test("search retries after a failed Pagefind load", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    let failOnce = true;
    await page.route("**/pagefind/pagefind-ui.js", (route) => {
      if (failOnce) {
        failOnce = false;
        return route.abort();
      }
      return route.continue();
    });

    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    await expect(dialog.getByRole("alert")).toContainText("pnpm docs:build", { timeout: 10_000 });
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: /搜索文档…/ }).click();
    await expect(dialog.locator(".pagefind-ui__search-input")).toBeVisible({ timeout: 10_000 });
  });

  test("search retries when the Pagefind script loads without PagefindUI", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    let serveEmpty = true;
    await page.route("**/pagefind/pagefind-ui.js", (route) => {
      if (serveEmpty) {
        serveEmpty = false;
        return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
      }
      return route.continue();
    });

    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    await expect(dialog.getByRole("alert")).toContainText("pnpm docs:build", { timeout: 10_000 });
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: /搜索文档…/ }).click();
    await expect(dialog.getByRole("alert")).toBeHidden();
    await expect(dialog.locator(".pagefind-ui__search-input")).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("mobile shell", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("navigation dialog opens, closes with Escape and navigates", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await expect(page.getByRole("navigation", { name: "主导航" })).toBeHidden();
    const trigger = page.getByRole("button", { name: "打开菜单" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "站点导航" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "组件" })).toHaveAttribute(
      "href",
      "/docs/components/",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await trigger.click();
    await page.getByRole("button", { name: "关闭菜单" }).click();
    await expect(dialog).toBeHidden();

    await trigger.click();
    await dialog.getByRole("link", { name: "快速开始" }).click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/$/);
  });

  test("header fits 375px without horizontal overflow", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
