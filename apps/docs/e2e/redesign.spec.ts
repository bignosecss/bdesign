import { expect, test, type Page } from "@playwright/test";
import { docPages } from "../lib/docs-nav";
import { siteUrl } from "../lib/site";

const desktop = { width: 1280, height: 900 } as const;

async function openManual(page: Page, path = "/docs/components/button/") {
  await page.goto(path, { waitUntil: "networkidle" });
  const installation = page.locator("[data-installation]");
  await installation.getByRole("tab", { name: "Manual", exact: true }).click();
  return installation;
}

test.describe("copy controls and collapsed code", () => {
  test("copy button stays on one row, swaps in place and restarts its timer", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 375, height: 812 });
    const installation = await openManual(page);

    const row = installation.locator('[data-command-row="deps"]');
    const rowMetrics = await row.evaluate((node) => {
      const style = getComputedStyle(node);
      return { flexWrap: style.flexWrap, flexDirection: style.flexDirection };
    });
    expect(rowMetrics.flexWrap).toBe("nowrap");
    expect(rowMetrics.flexDirection).toBe("row");

    const code = row.locator('[data-install-command="deps"]');
    const codeMetrics = await code.evaluate((node) => ({
      overflowX: getComputedStyle(node).overflowX,
      scrollable: node.scrollWidth > node.clientWidth,
    }));
    expect(codeMetrics.overflowX).toBe("auto");
    expect(codeMetrics.scrollable).toBe(true);

    const idleButton = row.getByRole("button", { name: /复制依赖安装命令：Button/ });
    const before = await idleButton.boundingBox();
    const rowBefore = await row.boundingBox();
    const codeBox = await code.boundingBox();
    expect(before).not.toBeNull();
    expect(rowBefore).not.toBeNull();
    expect(codeBox).not.toBeNull();
    if (!before || !rowBefore || !codeBox) return;
    expect(before.x + before.width).toBeLessThanOrEqual(rowBefore.x + rowBefore.width + 1);
    expect(before.x).toBeGreaterThanOrEqual(codeBox.x + codeBox.width - 1);
    expect(
      Math.abs(before.y + before.height / 2 - (rowBefore.y + rowBefore.height / 2)),
    ).toBeLessThanOrEqual(2);

    await idleButton.click();
    const copiedButton = row.getByRole("button", { name: /已复制：复制依赖安装命令：Button/ });
    await expect(copiedButton).toHaveCount(1);
    expect(await copiedButton.locator("span").allInnerTexts()).toEqual(["已复制"]);
    const status = row.getByRole("status");
    await expect(status).toHaveText("已复制");
    expect(
      await status.evaluate((node) => {
        const style = getComputedStyle(node);
        return { width: style.width, height: style.height, overflow: style.overflow };
      }),
    ).toEqual({ width: "1px", height: "1px", overflow: "hidden" });

    const after = await copiedButton.boundingBox();
    const rowAfter = await row.boundingBox();
    expect(after).not.toBeNull();
    expect(rowAfter).not.toBeNull();
    if (!after || !rowAfter) return;
    expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(rowAfter.height - rowBefore.height)).toBeLessThanOrEqual(0.5);

    // A second click restarts the 2000ms timer instead of resetting early.
    await page.waitForTimeout(1200);
    await copiedButton.click();
    await page.waitForTimeout(1200);
    await expect(status).toHaveText("已复制");
    await expect(copiedButton).toHaveCount(1);
    await expect(status).toHaveText("", { timeout: 2500 });
    await expect(row.getByRole("button", { name: /复制依赖安装命令：Button/ })).toHaveCount(1);
  });

  test("copy failure announces 复制失败 and updates the accessible name", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator.clipboard, "writeText", {
        configurable: true,
        value: () => Promise.reject(new Error("denied")),
      });
    });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const row = page.locator("[data-usage-snippet]");
    await row.getByRole("button", { name: "复制 usage import 语句" }).click();
    await expect(row.getByRole("status")).toHaveText("复制失败");
    await expect(
      row.getByRole("button", { name: /复制失败：复制 usage import 语句/ }),
    ).toBeVisible();
  });

  test("collapsed Manual files fade, expand from 展开全部 and drop the fade when expanded", async ({
    page,
  }) => {
    const installation = await openManual(page);
    const root = installation.locator('[data-install-file="components/ui/button.tsx"]');
    const code = root.locator("[data-install-code]");
    // Overflow is measured after the hidden Manual panel becomes visible; wait
    // for the fade affordance before reading its computed mask style.
    const expandAll = root.getByRole("button", { name: "展开全部", exact: true });
    await expect(expandAll).toBeVisible();
    await expect
      .poll(() => code.evaluate((node) => getComputedStyle(node).maskImage))
      .toContain("linear-gradient");

    const collapsedHeight = (await code.boundingBox())?.height ?? 0;
    expect(collapsedHeight).toBeGreaterThan(0);
    expect(collapsedHeight).toBeLessThanOrEqual(160);
    const collapsedStyle = await code.evaluate((node) => ({
      mask: getComputedStyle(node).maskImage,
      webkitMask: getComputedStyle(node).webkitMaskImage,
      maxHeight: getComputedStyle(node).maxHeight,
    }));
    expect(collapsedStyle.mask).toContain("linear-gradient");
    expect(collapsedStyle.webkitMask).toContain("linear-gradient");
    expect(collapsedStyle.maxHeight).toBe("160px");
    await expect(expandAll).not.toHaveAttribute("aria-expanded", /.+/);
    const headerToggle = root.getByRole("button", {
      name: "展开：components/ui/button.tsx",
    });
    await expect(headerToggle).toHaveAttribute("aria-expanded", "false");
    const controls = await headerToggle.getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    await expect(code).toHaveAttribute("id", controls ?? "");

    await expandAll.click();
    await expect(
      root.getByRole("button", { name: "收起：components/ui/button.tsx" }),
    ).toHaveAttribute("aria-expanded", "true");
    const expandedHeight = (await code.boundingBox())?.height ?? 0;
    expect(expandedHeight).toBeGreaterThan(collapsedHeight);
    expect(await code.evaluate((node) => getComputedStyle(node).maskImage)).toBe("none");
    await expect(root.getByRole("button", { name: "展开全部", exact: true })).toHaveCount(0);
    await expect(code).toContainText("export function Button");

    // Overflow detection: shortening the content below 160px removes the fade and button.
    const shortInstallation = await openManual(page, "/docs/components/badge/");
    const shortFile = shortInstallation.locator('[data-install-file="components/ui/badge.tsx"]');
    await expect(shortFile.getByRole("button", { name: "展开全部", exact: true })).toHaveCount(1);
    await shortFile.locator("[data-install-code] pre code").evaluate((node) => {
      node.textContent = "const badge = 1;";
    });
    await expect(shortFile.getByRole("button", { name: "展开全部", exact: true })).toHaveCount(0);
    await expect
      .poll(() =>
        shortFile
          .locator("[data-install-code]")
          .evaluate((node) => getComputedStyle(node).maskImage),
      )
      .toBe("none");
  });
});

test.describe("docs page header and copy page", () => {
  test("component header has one import snippet, Copy Page and plain top arrows", async ({
    page,
  }) => {
    await page.setViewportSize(desktop);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const main = page.getByRole("main");

    const heading = main.getByRole("heading", { level: 1, name: "Button" });
    await expect(heading).toBeVisible();
    await expect(heading).toHaveCSS("font-size", "32px");
    await expect(main.locator("[data-import-snippet]")).toHaveCount(0);
    await expect(main.locator("[data-usage-snippet]")).toHaveCount(1);
    await expect(main.getByText("since 0.1.0", { exact: true })).toHaveCount(0);

    const actions = main.locator("[data-copy-page]").locator("xpath=..");
    const copyGroup = main.locator("[data-copy-page]");
    await expect(copyGroup).toHaveAttribute("role", "group");
    await expect(copyGroup).toHaveAccessibleName("页面复制操作");
    await expect(actions.getByRole("button", { name: "复制页面", exact: true })).toBeVisible();
    const prev = main.locator('a[aria-label="上一页：Text"]');
    const next = main.locator('a[aria-label="下一页：IconButton"]');
    await expect(prev).toHaveAttribute("href", "/docs/components/text/");
    await expect(next).toHaveAttribute("href", "/docs/components/icon-button/");
    for (const control of [
      copyGroup.getByRole("button", { name: "复制页面", exact: true }),
      copyGroup.getByRole("button", { name: "更多复制选项", exact: true }),
      prev,
      next,
    ]) {
      await expect(control).toHaveClass(/rounded-full/);
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      if (box) {
        expect(box.width).toBeGreaterThanOrEqual(48);
        expect(box.height).toBeGreaterThanOrEqual(48);
      }
    }
    expect(await prev.evaluate((node) => Boolean(node.closest("nav")))).toBe(false);
    expect(await next.evaluate((node) => Boolean(node.closest("nav")))).toBe(false);
    await expect(page.getByRole("navigation", { name: "上一页和下一页" })).toHaveCount(1);

    for (const path of [
      "/docs/",
      "/docs/getting-started/",
      "/docs/foundations/",
      "/docs/foundations/color/",
      "/docs/components/",
      "/docs/patterns/forms/",
      "/docs/resources/design-md/",
      "/docs/resources/registry/",
      "/docs/resources/changelog/",
    ]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
      await expect(page.locator("[data-copy-page]"), path).toBeVisible();
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const mobileHeading = await page
      .getByRole("heading", { level: 1, name: "Button" })
      .boundingBox();
    const mobileActions = await page.locator("[data-copy-page]").locator("xpath=..").boundingBox();
    expect(mobileHeading).not.toBeNull();
    expect(mobileActions).not.toBeNull();
    if (mobileHeading && mobileActions) {
      expect(mobileActions.y).toBeGreaterThan(mobileHeading.y + mobileHeading.height);
    }
  });

  test("Copy Page copies the Markdown endpoint and menu links to Markdown, ChatGPT and Claude", async ({
    page,
    context,
    request,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize(desktop);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    const root = page.locator("[data-copy-page]");
    const mainButton = root.getByRole("button", { name: "复制页面", exact: true });
    const before = await mainButton.boundingBox();
    await mainButton.click();

    const response = await request.get("/docs/components/button.md");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
    const markdown = await response.text();
    await expect(root.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(markdown);

    const copied = root.getByRole("button", { name: "已复制", exact: true });
    await expect(copied).toHaveCount(1);
    expect(await copied.locator("span").allInnerTexts()).toEqual(["已复制"]);
    const after = await copied.boundingBox();
    expect(after).not.toBeNull();
    if (before && after) {
      expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(0.5);
    }
    expect(await root.getByRole("status").evaluate((node) => getComputedStyle(node).width)).toBe(
      "1px",
    );

    const menuButton = root.getByRole("button", { name: "更多复制选项", exact: true });
    await menuButton.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();

    const view = menu.getByRole("menuitem", {
      name: /查看 Markdown\s*（在新标签页打开）/,
    });
    await expect(view).toHaveAttribute("href", "/docs/components/button.md");
    await expect(view).toHaveAttribute("target", "_blank");

    const chatGpt = menu.getByRole("menuitem", {
      name: /在 ChatGPT 中打开\s*（在新标签页打开）/,
    });
    const chatGptHref = await chatGpt.getAttribute("href");
    expect(chatGptHref?.startsWith("https://chatgpt.com/?q=")).toBe(true);
    expect(decodeURIComponent(chatGptHref?.split("?q=")[1] ?? "")).toContain(
      `${siteUrl}/docs/components/button.md`,
    );

    const claude = menu.getByRole("menuitem", {
      name: /在 Claude 中打开\s*（在新标签页打开）/,
    });
    const claudeHref = await claude.getAttribute("href");
    expect(claudeHref?.startsWith("https://claude.ai/new?q=")).toBe(true);
    expect(decodeURIComponent(claudeHref?.split("?q=")[1] ?? "")).toContain(
      `${siteUrl}/docs/components/button.md`,
    );

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();

    await menuButton.click();
    await expect(menu).toBeVisible();
    // Base UI menus close on an outside pointer press (its presentation backdrop).
    await page.mouse.click(200, 500);
    await expect(menu).toBeHidden();
  });

  test("Copy Page failure is visible, retryable and recovers on the next click", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route("**/docs/components/button.md", (route) =>
      route.fulfill({ status: 404, body: "missing" }),
    );
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const root = page.locator("[data-copy-page]");
    await root.getByRole("button", { name: "复制页面", exact: true }).click();
    await expect(root.getByRole("status")).toHaveText("复制失败");
    const failed = root.getByRole("button", { name: "复制失败", exact: true });
    await expect(failed).toBeVisible();
    await expect(failed).toBeEnabled();
    await expect(failed).toHaveAttribute("aria-description", "再次点击重试");

    await page.unroute("**/docs/components/button.md");
    await failed.click();
    await expect(root.getByRole("status")).toHaveText("已复制");
    await expect(root.getByRole("button", { name: "已复制", exact: true })).toBeVisible();
  });

  test("Copy Page menu honors reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await page.locator("[data-copy-page]").getByRole("button", { name: "更多复制选项" }).click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    const style = await menu.evaluate((node) => {
      const computed = getComputedStyle(node);
      return { transition: computed.transitionProperty, opacity: Number(computed.opacity) };
    });
    expect(style.transition).toBe("none");
    expect(style.opacity).toBeGreaterThan(0.99);
  });
});

test.describe("trimmed component copy", () => {
  test("Installation, Usage and Props carry commands, code and table only", async ({ page }) => {
    const installation = await openManual(page);
    await expect(installation.locator('[data-install-panel="cli"] p')).toHaveCount(0);
    const manual = installation.locator('[data-install-panel="manual"]');
    await expect(manual.locator("p")).toHaveCount(0);
    for (const heading of ["1. 安装依赖", "2. 复制源码文件", "3. 样式前置"]) {
      await expect(manual.getByRole("heading", { level: 3, name: heading })).toBeVisible();
    }
    const usage = page.locator("section").filter({ has: page.locator("#usage") });
    await expect(usage.locator("p")).toHaveCount(0);
    const props = page.locator("section").filter({ has: page.locator("#props") });
    await expect(props.locator("p")).toHaveCount(0);
    await expect(props.locator("table")).toBeVisible();

    // Do / Don't keeps code and limits; the when-not-to-use list is not duplicated.
    const whenNot = page.locator("section").filter({ has: page.locator("#when-not-to-use") });
    const doDont = page.locator("section").filter({ has: page.locator("#do-dont") });
    await expect(whenNot).toContainText("只是跳转到另一个页面");
    await expect(doDont).toContainText("labelChars");
    await expect(doDont).not.toContainText("只是跳转到另一个页面");

    for (const label of ["Variants", "Sizes"]) {
      await expect(page.getByRole("heading", { level: 2, name: label, exact: true })).toBeVisible();
    }
    await page.goto("/docs/components/ask-user-question/", { waitUntil: "networkidle" });
    for (const label of ["States", "Parts"]) {
      await expect(page.getByRole("heading", { level: 2, name: label, exact: true })).toBeVisible();
    }
  });
});

test.describe("Markdown endpoints and llms.txt", () => {
  test("every docs route has a Markdown endpoint with front matter and llms lists them", async ({
    request,
  }) => {
    expect(docPages.length).toBeGreaterThan(40);
    for (const page of docPages) {
      const mdPath = `${page.href}.md`;
      const response = await request.get(mdPath);
      expect(response.status(), mdPath).toBe(200);
      expect(response.headers()["content-type"], mdPath).toContain("text/markdown");
      const text = await response.text();
      expect(text.startsWith("---\n"), mdPath).toBe(true);
      expect(text, mdPath).toMatch(/\ntitle: ".+"\n/);
      expect(text, mdPath).toMatch(/\ndescription: ".+"\n/);
      expect(text, mdPath).toContain(`url: "${siteUrl}${page.href}/"`);
      expect(text.replace(/^---[\s\S]*?---/, "").trim().length, mdPath).toBeGreaterThan(20);
    }

    const llmsResponse = await request.get("/llms.txt");
    expect(llmsResponse.status()).toBe(200);
    const llms = await llmsResponse.text();
    expect(llms).toContain(`${siteUrl}/r/registry.json`);
    for (const page of docPages) {
      expect(llms, page.href).toContain(`${siteUrl}${page.href}.md`);
    }
  });

  test("component Markdown carries both install modes, demo source and no runtime UI", async ({
    request,
  }) => {
    const response = await request.get("/docs/components/button.md");
    const text = await response.text();
    expect(text).toContain("# Button");
    expect(text).toContain("## 安装");
    expect(text).toContain("**CLI**");
    expect(text).toContain("**Manual**");
    expect(text).toContain("```bash\npnpm dlx shadcn@latest add @bdesign/button");
    expect(text).toContain("1. 安装依赖");
    expect(text).toContain("2. 复制源码文件");
    expect(text).toContain("3. 样式前置");
    expect(text).toContain("lib/cn.ts");
    expect(text).toContain("components/ui/button.tsx");
    expect(text).toContain("```tsx");
    expect(text).toContain("```css");
    expect(text).toContain("## 使用");
    expect(text).toContain('```tsx\nimport { Button } from "@/components/ui/button";');
    expect(text).toContain("### Filled");
    expect(text).toContain("export const Filled = () =>");
    expect(text).toContain("## Props");
    expect(text).toContain("| Prop | Type | Default | Notes |");
    expect(text).toContain("**example**");
    expect(text).toContain("**incorrect**");
    expect(text).not.toContain("\nexample\n");
    expect(text).not.toContain("\nincorrect\n");
    expect(text).not.toContain("<button");
    expect(text).not.toContain("data-demo-preview");
    expect(text).not.toContain("复制代码：Filled");
    expect(text).not.toContain("本页目录");

    const intro = await (await request.get("/docs.md")).text();
    expect(intro).toContain("# bdesign 设计系统");
    expect(intro).toContain("## 四个原则");
    expect(intro).not.toContain("今天有三个待办");
    expect(intro).not.toContain("data-demo");

    const gettingStarted = await (await request.get("/docs/getting-started.md")).text();
    expect(gettingStarted).toContain("@bdesign/\\<slug>");
    expect(gettingStarted).not.toContain("@bdesign/<slug>");

    const auq = await (await request.get("/docs/components/ask-user-question.md")).text();
    expect(auq).toContain("### SingleChoice");
    expect(auq).toContain("export const SingleChoice");
  });
});
