import { expect, test } from "@playwright/test";

test.describe("docs information architecture", () => {
  test("getting started shows grouped sidebar, breadcrumb, TOC, pager and footer", async ({
    page,
  }) => {
    await page.goto("/bdesign/docs/getting-started/", { waitUntil: "networkidle" });

    await expect(page.getByRole("banner")).toHaveAttribute("data-pagefind-ignore", "true");
    await expect(page.locator("main [data-pagefind-body]")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveAttribute("data-pagefind-ignore", "true");

    const breadcrumb = page.getByRole("navigation", { name: "面包屑" });
    await expect(breadcrumb.getByRole("link", { name: "文档" })).toHaveAttribute(
      "href",
      "/bdesign/docs/",
    );
    await expect(breadcrumb.getByRole("link", { name: "快速开始" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "快速开始" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    for (const group of ["开始", "基础", "组件", "模式", "资源"]) {
      await expect(sidebar.getByText(group, { exact: true })).toBeVisible();
    }
    await expect(sidebar.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "href",
      "/bdesign/docs/components/button/",
    );
    await expect(sidebar.getByRole("link", { name: "表单", exact: true })).toHaveAttribute(
      "href",
      "/bdesign/docs/patterns/forms/",
    );

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await expect(toc).toBeVisible();
    await expect(toc.getByRole("link", { name: "环境要求" })).toHaveAttribute(
      "href",
      "#requirements",
    );
    await expect(toc.getByRole("link", { name: "验证命令" })).toBeVisible();

    const pager = page.getByRole("navigation", { name: "上一页和下一页" });
    await expect(pager.getByRole("link", { name: /上一页/ })).toHaveAttribute(
      "href",
      "/bdesign/docs/",
    );
    await expect(pager.getByRole("link", { name: /下一页/ })).toHaveAttribute(
      "href",
      "/bdesign/docs/foundations/",
    );

    await expect(page.getByRole("heading", { level: 1, name: "快速开始" })).toBeVisible();
    await expect(page.getByText(/v\d+\.\d+\.\d+/).first()).toBeVisible();
    await expect(page.locator("main")).toContainText(/bignosecss-bdesign-\d+\.\d+\.\d+\.tgz/);
    await expect(page.locator("main")).toContainText("Node.js ≥ 22");
    await expect(page.locator("main")).toContainText("pnpm 12");

    const copyLabels = await page
      .locator("main button[aria-label^='复制代码：']")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(copyLabels).toEqual(
      expect.arrayContaining([
        "复制代码：bash · 打包 tarball",
        "复制代码：bash · 安装 tarball",
        "复制代码：bash · 本地开发",
      ]),
    );
    expect(new Set(copyLabels).size).toBe(copyLabels.length);

    await toc.getByRole("link", { name: "验证命令" }).click();
    await expect(page).toHaveURL(/#verify$/);
    await expect(page.locator("#verify")).toBeInViewport();
  });

  test("component page shows breadcrumb, TOC anchors and previous/next pager", async ({ page }) => {
    await page.goto("/bdesign/docs/components/button/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: "主导航" });
    await expect(headerNav.getByRole("link", { name: "组件" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(headerNav.getByRole("link", { name: "文档" })).not.toHaveAttribute(
      "aria-current",
      /.+/,
    );

    const breadcrumb = page.getByRole("navigation", { name: "面包屑" });
    await expect(breadcrumb.getByRole("link", { name: "文档" })).toHaveAttribute(
      "href",
      "/bdesign/docs/",
    );
    await expect(breadcrumb.getByRole("link", { name: "组件" })).toHaveAttribute(
      "href",
      "/bdesign/docs/components/",
    );
    await expect(breadcrumb.getByRole("link", { name: "Button" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await expect(page.getByRole("complementary", { name: "文档导航" })).toBeVisible();
    await expect(page.getByRole("complementary", { name: "本页目录" })).toBeVisible();

    const landmarkNames = await page.evaluate(() =>
      [...document.querySelectorAll("aside[aria-label], nav[aria-label]")]
        .filter((element) => element.getClientRects().length > 0)
        .map((element) => element.getAttribute("aria-label")),
    );
    expect(new Set(landmarkNames).size).toBe(landmarkNames.length);

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    for (const label of [
      "什么时候用",
      "什么时候不用",
      "示例",
      "Variants",
      "Sizes",
      "Props",
      "使用的 token",
      "无障碍",
      "Do / Don't",
    ]) {
      await expect(toc.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(toc.getByRole("link", { name: "Tones", exact: true })).toHaveCount(0);
    await expect(toc.getByRole("link", { name: "Props" })).toHaveAttribute("href", "#props");
    await expect(page.locator("#props")).toBeVisible();

    const pager = page.getByRole("navigation", { name: "上一页和下一页" });
    await expect(pager.getByRole("link", { name: /上一页/ })).toHaveAttribute(
      "href",
      "/bdesign/docs/components/text/",
    );
    await expect(pager.getByRole("link", { name: /下一页/ })).toHaveAttribute(
      "href",
      "/bdesign/docs/components/icon-button/",
    );

    await toc.getByRole("link", { name: "使用的 token" }).click();
    await expect(page).toHaveURL(/#tokens$/);
    await expect(page.locator("#tokens")).toBeInViewport();
  });

  test("docs introduction keeps live demos and start links", async ({ page }) => {
    await page.goto("/bdesign/docs/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1, name: "bdesign 设计系统" })).toBeVisible();
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    for (const label of ["四个原则", "正在运行的组件", "运作方式", "质量从哪里来", "从哪里开始"]) {
      await expect(toc.getByRole("link", { name: label })).toBeVisible();
    }

    const main = page.getByRole("main");
    await expect(main).toContainText("颜色、字体、间距、布局、圆角、阴影和动效");
    await expect(main).toContainText("全幅外壳");
    await expect(main).toContainText("阅读列");
    await expect(main).toContainText("宽内容突破");
    for (const href of [
      "/bdesign/docs/getting-started/",
      "/bdesign/docs/foundations/",
      "/bdesign/docs/components/",
      "/bdesign/docs/patterns/ai-chat/",
      "/bdesign/docs/resources/design-md/",
    ]) {
      await expect(main.locator(`a[href="${href}"]`).first()).toBeVisible();
    }

    await page.getByLabel("项目名称").fill("移动端改版");
    await expect(page.getByLabel("项目名称")).toHaveValue("移动端改版");
    await page.getByRole("button", { name: "显示通知" }).click();
    await expect(page.getByText("已保存", { exact: true })).toBeVisible();
    await page.locator('button[aria-label="关闭通知"]').click();
    await page.getByRole("tab", { name: "周报月报" }).click();
    await expect(page.getByText("本周完成 12 项，较上周多 3 项。")).toBeVisible();
  });

  test("spacing foundation documents layout tokens, reading column and breakout", async ({
    page,
  }) => {
    await page.goto("/bdesign/docs/foundations/spacing/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 2, name: "页面布局" })).toBeVisible();
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await expect(toc.getByRole("link", { name: "页面布局" })).toHaveAttribute("href", "#layout");

    const section = page.locator("section").filter({ has: page.locator("#layout") });
    await expect(section).toHaveCount(1);
    for (const text of [
      "不设最大宽度",
      "spacing.page-gutter",
      "20px",
      "spacing.page-block",
      "24px",
      "spacing.content-max-width",
      "48rem",
      "阅读列",
      "突破",
      "侧栏",
      "本页目录",
    ]) {
      await expect(section, text).toContainText(text);
    }
  });

  test("DESIGN.md resource documents layout rules and canonical token naming", async ({ page }) => {
    await page.goto("/bdesign/docs/resources/design-md/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 2, name: "布局规则" })).toBeVisible();
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    const tocLabels = await toc.getByRole("link").allTextContents();
    expect(tocLabels).toEqual(["Token 概览", "布局规则", "生成管线"]);
    await expect(toc.getByRole("link", { name: "布局规则" })).toHaveAttribute("href", "#layout");

    const section = page.locator("section").filter({ has: page.locator("#layout") });
    await expect(section).toHaveCount(1);
    for (const text of [
      "不设最大宽度",
      "spacing.page-gutter",
      "20px",
      "spacing.page-block",
      "24px",
      "spacing.content-max-width",
      "48rem",
      "突破",
    ]) {
      await expect(section, text).toContainText(text);
    }
    await expect(section.getByRole("link", { name: "间距基础页" })).toHaveAttribute(
      "href",
      "/bdesign/docs/foundations/spacing/",
    );

    const main = page.getByRole("main");
    await expect(main).toContainText("Appendix — Token naming");
    await expect(main).toContainText(
      "Colors、Typography、Layout、Shapes、Motion & Micro-interaction 与 Components 给出 YAML token",
    );
    await expect(main).not.toContainText("每节同时给出");
    await expect(main).not.toContainText("迁移表");
  });

  test("search indexes docs content only and result links resolve", async ({ page }) => {
    await page.goto("/bdesign/docs/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    const input = dialog.locator(".pagefind-ui__search-input");
    await expect(input).toBeVisible({ timeout: 10_000 });
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("placeholder", "搜索文档…");
    const links = dialog.locator(".pagefind-ui__result-link");

    // "模式与完整目录" only appears on the landing page, which has no pagefind body.
    await input.fill("模式与完整目录");
    await expect.poll(async () => links.count(), { timeout: 10_000 }).toBe(0);
    await expect(dialog.getByText("没有找到 模式与完整目录 的结果")).toBeVisible();

    await input.fill("导航请用链接");
    const buttonResult = dialog.locator(
      'a.pagefind-ui__result-link[href="/bdesign/docs/components/button/"]',
    );
    await expect(buttonResult).toBeVisible({ timeout: 10_000 });
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(900 + 1);
    await buttonResult.click();
    await expect(page).toHaveURL(/\/bdesign\/docs\/components\/button\/$/);
  });

  test("search works from the marketing shell", async ({ page }) => {
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    const input = dialog.locator(".pagefind-ui__search-input");
    await expect(input).toBeVisible({ timeout: 10_000 });
    await input.fill("导航请用链接");
    await expect(
      dialog.locator('a.pagefind-ui__result-link[href="/bdesign/docs/components/button/"]'),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("component token chips link to the matching foundation", async ({ page }) => {
    await page.goto("/bdesign/docs/components/card/", { waitUntil: "networkidle" });
    await expect(
      page
        .locator('main a[href="/bdesign/docs/foundations/radius/"]')
        .filter({ hasText: "--card-radius" }),
    ).toBeVisible();
  });

  test("AI chat pattern links, including token build-with chips, resolve", async ({
    page,
    request,
  }) => {
    await page.goto("/bdesign/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    const elevation = page
      .locator('main a[href="/bdesign/docs/foundations/elevation/"]')
      .filter({ hasText: "--elevation-overlay" });
    await expect(elevation.first()).toBeVisible();

    const hrefs = await page
      .locator('main a[href^="/bdesign/"]')
      .evaluateAll((links) =>
        [...new Set(links.map((link) => link.getAttribute("href") ?? ""))].filter(
          (href) => href.length > 0 && !href.includes("#"),
        ),
      );
    expect(hrefs.length).toBeGreaterThan(5);
    for (const href of hrefs) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
    }
  });

  test("feedback pattern demo states each status once", async ({ page }) => {
    await page.goto("/bdesign/docs/patterns/feedback/", { waitUntil: "networkidle" });

    const list = page.locator("main ul").first();
    await expect(list).toContainText("移动端改版");
    await expect(list.getByRole("img", { name: "进行中" })).toHaveCount(0);
    await expect(list.locator('[aria-hidden="true"]').first()).toBeVisible();
    await expect(list.getByText("进行中", { exact: true })).toHaveCount(1);
  });

  test("Dot inline demo leaves the decorative dot unlabelled", async ({ page }) => {
    await page.goto("/bdesign/docs/components/dot/", { waitUntil: "networkidle" });

    const previews = page.locator('main [role="tabpanel"]:not([hidden])');
    await expect(previews).toHaveCount(3);
    const inline = previews.filter({ hasText: "等待确认" });
    await expect(inline.getByRole("img", { name: "等待确认" })).toHaveCount(0);
    await expect(inline.locator('[aria-hidden="true"]')).toHaveCount(1);
    await expect(inline.getByText("等待确认", { exact: true })).toHaveCount(1);
    await expect(previews.getByRole("img", { name: "在线" })).toBeVisible();
  });
});

test.describe("mobile docs directory", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("opens as a dialog, closes with Escape and navigates", async ({ page }) => {
    await page.goto("/bdesign/docs/components/button/", { waitUntil: "networkidle" });

    await expect(page.getByRole("navigation", { name: "文档", exact: true })).toBeHidden();
    const trigger = page.getByRole("button", { name: "文档目录" });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "文档目录" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await trigger.click();
    await dialog.getByRole("link", { name: "快速开始", exact: true }).click();
    await expect(page).toHaveURL(/\/bdesign\/docs\/getting-started\/$/);
    await expect(dialog).toBeHidden();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
