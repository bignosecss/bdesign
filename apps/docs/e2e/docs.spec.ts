import { expect, test } from "@playwright/test";
import { chatComponentSlug } from "../lib/chat-vocabulary";
import { registry } from "../lib/registry";

const CONVERSATION_COMPONENTS = registry
  .filter((entry) => entry.category === "Conversation")
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, "en"));

test.describe("docs information architecture", () => {
  test("getting started shows consumer quick start, sidebar, breadcrumb, TOC and pager", async ({
    page,
  }) => {
    await page.goto("/docs/getting-started/", { waitUntil: "networkidle" });

    await expect(page.getByRole("banner")).toHaveAttribute("data-pagefind-ignore", "true");
    await expect(page.locator("main [data-pagefind-body]")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveAttribute("data-pagefind-ignore", "true");

    const breadcrumb = page.getByRole("navigation", { name: "面包屑" });
    await expect(breadcrumb.getByRole("link", { name: "文档" })).toHaveAttribute("href", "/docs/");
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
    for (const group of ["开始", "组件", "AI 元素", "资源"]) {
      await expect(sidebar.getByText(group, { exact: true })).toBeVisible();
    }
    await expect(sidebar.getByText("模式", { exact: true })).toHaveCount(0);
    await expect(sidebar.getByRole("link", { name: "基础", exact: true })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );
    await expect(sidebar.getByRole("link", { name: "Button", exact: true })).toHaveAttribute(
      "href",
      "/docs/components/button/",
    );
    const components = sidebar.getByRole("list", { name: "组件" });
    await expect(components.getByRole("link", { name: "表单", exact: true })).toHaveAttribute(
      "href",
      "/docs/patterns/forms/",
    );
    await expect(components.getByRole("link", { name: "反馈", exact: true })).toHaveAttribute(
      "href",
      "/docs/patterns/feedback/",
    );
    const aiElements = sidebar.getByRole("list", { name: "AI 元素" });
    await expect(aiElements.getByRole("link")).toHaveCount(13);
    expect(await aiElements.getByRole("link").allInnerTexts()).toEqual(CONVERSATION_COMPONENTS);
    for (const name of CONVERSATION_COMPONENTS) {
      const link = aiElements.getByRole("link", { name, exact: true });
      const href = `/docs/components/${chatComponentSlug(name)}/`;
      await expect(link).toHaveAttribute("href", href);
      expect(href).not.toContain("#");
      await expect(components.getByRole("link", { name, exact: true })).toHaveCount(0);
    }
    await expect(aiElements.getByRole("link", { name: "AI 对话界面" })).toHaveCount(0);

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await expect(toc).toBeVisible();
    await expect(toc.getByRole("link", { name: "通过 shadcn CLI 安装" })).toHaveAttribute(
      "href",
      "#cli-install",
    );
    await expect(toc.getByRole("link", { name: "通过 npm 安装" })).toHaveAttribute(
      "href",
      "#install",
    );
    await expect(toc.getByRole("link", { name: "Tailwind（可选）" })).toHaveAttribute(
      "href",
      "#tailwind",
    );
    await expect(toc.getByRole("link", { name: "下一步" })).toHaveAttribute("href", "#next-steps");
    expect(await toc.getByRole("link").allTextContents()).toEqual([
      "通过 shadcn CLI 安装",
      "通过 npm 安装",
      "Tailwind（可选）",
      "下一步",
    ]);
    expect(
      await toc
        .getByRole("link")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual(["#cli-install", "#install", "#tailwind", "#next-steps"]);

    const resourcesList = sidebar.getByRole("list", { name: "资源" });
    await expect(
      resourcesList.getByRole("link", { name: "CLI 注册表", exact: true }),
    ).toHaveAttribute("href", "/docs/resources/registry/");
    await expect(
      resourcesList.getByRole("link", { name: "DESIGN.md", exact: true }),
    ).toHaveAttribute("href", "/docs/resources/design-md/");

    const pager = page.getByRole("navigation", { name: "上一页和下一页" });
    await expect(pager.getByRole("link", { name: /上一页/ })).toHaveAttribute("href", "/docs/");
    await expect(pager.getByRole("link", { name: /下一页/ })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );

    await expect(page.getByRole("heading", { level: 1, name: "快速开始" })).toBeVisible();
    await expect(page.getByText(/v\d+\.\d+\.\d+/).first()).toBeVisible();

    const chooser = page.getByRole("navigation", { name: "安装方式" });
    await expect(chooser).toBeVisible();
    await expect(chooser.getByRole("link")).toHaveCount(2);
    await expect(chooser.getByRole("link", { name: /源码分发（shadcn CLI）/ })).toHaveAttribute(
      "href",
      "#cli-install",
    );
    await expect(chooser.getByRole("link", { name: /^npm 包/ })).toHaveAttribute(
      "href",
      "#install",
    );
    await expect(chooser).toContainText("CLI 把可编辑的组件源码复制进项目。");
    await expect(chooser).toContainText("编译后的组件与 CSS，不需要 Tailwind。");

    await expect(
      page.getByRole("heading", { level: 2, name: "通过 shadcn CLI 安装（源码分发）" }),
    ).toBeVisible();
    const cliSection = page.locator("section").filter({ has: page.locator("#cli-install") });
    await expect(
      cliSection.getByRole("heading", { level: 3, name: "配置 @bdesign 命名空间" }),
    ).toBeVisible();
    await expect(cliSection.getByRole("heading", { level: 3, name: "添加组件" })).toBeVisible();
    await expect(cliSection).toContainText("@bdesign/<slug>");
    await expect(cliSection).toContainText("React 19");
    await expect(cliSection).toContainText("Tailwind v4");
    await expect(cliSection).toContainText(
      '"@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"',
    );
    await expect(cliSection).toContainText(
      "pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json",
    );
    await expect(cliSection).toContainText("pnpm dlx shadcn@latest add @bdesign/button");
    await expect(cliSection).toContainText("https://bdesign.bignose.xyz/r/registry.json");
    await expect(cliSection).toContainText("@pterosaurscannotfly/bdesign/styles.css");
    await expect(cliSection).toContainText("@pterosaurscannotfly/bdesign/tailwind.css");
    await expect(cliSection).toContainText("@/components/ui/");
    await expect(cliSection).toContainText("@/lib/*");
    await expect(cliSection).toContainText("md-state");
    await expect(cliSection).toContainText("Chat 共享样式");
    await expect(cliSection).toContainText("token 始终来自 npm 包");
    await expect(cliSection.getByRole("link", { name: "CLI 注册表" })).toHaveAttribute(
      "href",
      "/docs/resources/registry/",
    );
    await expect(cliSection).not.toContainText("每个组件页");
    await expect(cliSection).not.toContainText("两条渠道可以混用");
    await expect(cliSection).not.toContainText("token CSS 快照");
    await expect(cliSection).not.toContainText("权威配置");

    await expect(page.getByRole("heading", { level: 2, name: "通过 npm 安装" })).toBeVisible();
    const npmSection = page.locator("section").filter({ has: page.locator("#install") });
    await expect(npmSection).toContainText("React 与 React DOM 19 或更高版本");
    await expect(npmSection).toContainText("pnpm add @pterosaurscannotfly/bdesign-react");
    await expect(npmSection).toContainText("@pterosaurscannotfly/bdesign");
    await expect(npmSection).toContainText("styles.css 已包含 token");
    await expect(npmSection).toContainText("不需要 Tailwind");
    await expect(npmSection).toContainText("@pterosaurscannotfly/bdesign-react/styles.css");
    await expect(npmSection).toContainText("SaveForm.tsx");

    const tailwindSection = page.locator("section").filter({ has: page.locator("#tailwind") });
    await expect(tailwindSection).toContainText("@pterosaurscannotfly/bdesign/tailwind.css");
    await expect(tailwindSection).toContainText("DESIGN.md");
    await expect(tailwindSection).toContainText("shadcn CLI 会自动注入");

    const nextSteps = page.locator("section").filter({ has: page.locator("#next-steps") });
    await expect(nextSteps).toContainText("看到按钮即表示安装成功");
    for (const [name, href] of [
      ["组件目录", "/docs/components/"],
      ["CLI 注册表", "/docs/resources/registry/"],
      ["基础", "/docs/foundations/"],
    ] as const) {
      await expect(nextSteps.getByRole("link", { name, exact: true })).toHaveAttribute(
        "href",
        href,
      );
    }
    await expect(nextSteps.getByRole("link", { name: "README", exact: true })).toHaveAttribute(
      "href",
      "https://github.com/bignosecss/bdesign/blob/main/README.zh-CN.md",
    );
    await expect(
      nextSteps.getByRole("link", { name: "AGENTS.md 命令表", exact: true }),
    ).toHaveAttribute("href", "https://github.com/bignosecss/bdesign/blob/main/AGENTS.md");

    const main = page.locator("main");
    await expect(main).not.toContainText("Node.js ≥ 22");
    await expect(main).not.toContainText("Node >= 22");
    await expect(main).not.toContainText("pnpm 12");
    await expect(main).not.toContainText("Chrome");
    await expect(main).not.toContainText("ffmpeg");
    await expect(main).not.toContainText("环境要求");
    await expect(main).not.toContainText("本地开发");
    await expect(main).not.toContainText("验证命令");
    await expect(main).not.toContainText("暂未发布");
    await expect(main).not.toContainText("tarball");

    const copyLabels = await page
      .locator("main button[aria-label^='复制代码：']")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(copyLabels).toEqual([
      "复制代码：components.json",
      "复制代码：bash · 添加命名空间",
      "复制代码：bash · 添加组件",
      "复制代码：SaveButton.tsx · 源码复制",
      "复制代码：bash · 安装 npm 包",
      "复制代码：SaveForm.tsx · 编译包",
      "复制代码：app.css",
    ]);
    expect(new Set(copyLabels).size).toBe(copyLabels.length);

    await chooser.getByRole("link", { name: /^npm 包/ }).click();
    await expect(page).toHaveURL(/#install$/);
    await expect(page.locator("#install")).toBeInViewport();

    await toc.getByRole("link", { name: "通过 shadcn CLI 安装" }).click();
    await expect(page).toHaveURL(/#cli-install$/);
    await expect(page.locator("#cli-install")).toBeInViewport();

    await toc.getByRole("link", { name: "下一步" }).click();
    await expect(page).toHaveURL(/#next-steps$/);
    await expect(page.locator("#next-steps")).toBeInViewport();
  });

  test("component page shows breadcrumb, TOC anchors and previous/next pager", async ({ page }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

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
    await expect(breadcrumb.getByRole("link", { name: "文档" })).toHaveAttribute("href", "/docs/");
    await expect(breadcrumb.getByRole("link", { name: "组件" })).toHaveAttribute(
      "href",
      "/docs/components/",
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
      "安装",
      "使用",
      "示例",
      "什么时候用",
      "什么时候不用",
      "Variants",
      "Sizes",
      "Props",
      "使用的 token",
      "无障碍",
      "Do / Don't",
    ]) {
      await expect(toc.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    expect(await toc.getByRole("link").allTextContents()).toEqual([
      "安装",
      "使用",
      "示例",
      "什么时候用",
      "什么时候不用",
      "Variants",
      "Sizes",
      "Props",
      "使用的 token",
      "无障碍",
      "Do / Don't",
    ]);
    await expect(toc.getByRole("link", { name: "安装", exact: true })).toHaveAttribute(
      "href",
      "#installation",
    );
    await expect(toc.getByRole("link", { name: "使用", exact: true })).toHaveAttribute(
      "href",
      "#usage",
    );
    await expect(toc.getByRole("link", { name: "Tones", exact: true })).toHaveCount(0);
    await expect(toc.getByRole("link", { name: "Props" })).toHaveAttribute("href", "#props");
    await expect(page.locator("#props")).toBeVisible();
    await expect(page.locator("#installation")).toBeVisible();
    await expect(page.locator("#install")).toHaveCount(0);

    const pager = page.getByRole("navigation", { name: "上一页和下一页" });
    await expect(pager.getByRole("link", { name: /上一页/ })).toHaveAttribute(
      "href",
      "/docs/components/text/",
    );
    await expect(pager.getByRole("link", { name: /下一页/ })).toHaveAttribute(
      "href",
      "/docs/components/icon-button/",
    );

    await toc.getByRole("link", { name: "使用的 token" }).click();
    await expect(page).toHaveURL(/#tokens$/);
    await expect(page.locator("#tokens")).toBeInViewport();
  });

  test("component page Installation switches CLI/Manual, package managers, files and styles", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    const installation = page.locator("[data-installation]");
    await expect(installation.getByRole("heading", { level: 2, name: "安装" })).toBeVisible();
    const cliTab = installation.getByRole("tab", { name: "CLI", exact: true });
    const manualTab = installation.getByRole("tab", { name: "Manual", exact: true });
    await expect(cliTab).toHaveAttribute("aria-selected", "true");
    await expect(manualTab).toHaveAttribute("aria-selected", "false");

    const cliPanel = installation.locator('[data-install-panel="cli"]');
    const manualPanel = installation.locator('[data-install-panel="manual"]');
    await expect(cliPanel).toBeVisible();
    await expect(manualPanel).toBeHidden();
    await expect(cliPanel.locator('[data-install-command="cli"]')).toHaveText(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );

    const managers = installation.getByRole("group", { name: "包管理器" });
    await expect(managers.getByRole("button", { name: "pnpm", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    for (const [manager, command] of [
      ["npm", "npx shadcn@latest add @bdesign/button"],
      ["yarn", "yarn dlx shadcn@latest add @bdesign/button"],
      ["bun", "bunx --bun shadcn@latest add @bdesign/button"],
      ["pnpm", "pnpm dlx shadcn@latest add @bdesign/button"],
    ] as const) {
      await managers.getByRole("button", { name: manager, exact: true }).click();
      await expect(managers.getByRole("button", { name: manager, exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(cliPanel.locator('[data-install-command="cli"]')).toHaveText(command);
    }

    const cliRow = installation.locator('[data-command-row="cli"]');
    await cliRow.getByRole("button", { name: "复制 CLI 安装命令：Button" }).click();
    await expect(cliRow.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "pnpm dlx shadcn@latest add @bdesign/button",
    );

    await manualTab.click();
    await expect(manualTab).toHaveAttribute("aria-selected", "true");
    await expect(cliTab).toHaveAttribute("aria-selected", "false");
    await expect(manualPanel).toBeVisible();
    await expect(cliPanel).toBeHidden();

    const depsRow = installation.locator('[data-command-row="deps"]');
    const depsCommand = await depsRow.locator('[data-install-command="deps"]').textContent();
    expect(depsCommand).toBe(
      "pnpm add @base-ui/react @pterosaurscannotfly/bdesign class-variance-authority clsx tailwind-merge",
    );
    await depsRow.getByRole("button", { name: "复制依赖安装命令：Button" }).click();
    await expect(depsRow.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(depsCommand);

    const dependencyList =
      "@base-ui/react @pterosaurscannotfly/bdesign class-variance-authority clsx tailwind-merge";
    await managers.getByRole("button", { name: "npm", exact: true }).click();
    await expect(depsRow.locator('[data-install-command="deps"]')).toHaveText(
      `npm install ${dependencyList}`,
    );
    await managers.getByRole("button", { name: "yarn", exact: true }).click();
    await expect(depsRow.locator('[data-install-command="deps"]')).toHaveText(
      `yarn add ${dependencyList}`,
    );
    await managers.getByRole("button", { name: "bun", exact: true }).click();
    await expect(depsRow.locator('[data-install-command="deps"]')).toHaveText(
      `bun add ${dependencyList}`,
    );
    await managers.getByRole("button", { name: "pnpm", exact: true }).click();

    const fileCards = manualPanel.locator("[data-install-file]");
    await expect(fileCards).toHaveCount(2);
    expect(
      await fileCards.evaluateAll((cards) =>
        cards.map((card) => card.getAttribute("data-install-file")),
      ),
    ).toEqual(["lib/cn.ts", "components/ui/button.tsx"]);

    const rootCard = manualPanel.locator('[data-install-file="components/ui/button.tsx"]');
    const toggle = rootCard.getByRole("button", {
      name: "展开：components/ui/button.tsx",
    });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    const code = rootCard.locator("[data-install-code]");
    const collapsedHeight = (await code.boundingBox())?.height ?? 0;
    expect(collapsedHeight).toBeGreaterThan(0);
    expect(collapsedHeight).toBeLessThanOrEqual(160);
    await toggle.click();
    const collapseToggle = rootCard.getByRole("button", {
      name: "收起：components/ui/button.tsx",
    });
    await expect(collapseToggle).toHaveAttribute("aria-expanded", "true");
    const expandedHeight = (await code.boundingBox())?.height ?? 0;
    expect(expandedHeight).toBeGreaterThan(collapsedHeight);
    await expect(code).toContainText("export function Button");
    await rootCard.getByRole("button", { name: "复制源码：components/ui/button.tsx" }).click();
    await expect(rootCard.getByRole("status")).toHaveText("已复制");
    const copiedSource = await page.evaluate(() => navigator.clipboard.readText());
    expect(copiedSource).toContain('"use client";');
    expect(copiedSource).toContain('from "@/lib/cn"');

    const styleCards = manualPanel.locator("[data-install-style]");
    await expect(styleCards).toHaveCount(1);
    const appCss = manualPanel.locator('[data-install-style="app.css"]');
    await expect(appCss).toContainText('@import "@pterosaurscannotfly/bdesign/tailwind.css";');
    await expect(appCss).toContainText('@import "@pterosaurscannotfly/bdesign/styles.css";');
    await expect(appCss).toContainText(".md-state");
    await expect(manualPanel.locator('[data-install-style="chat.css"]')).toHaveCount(0);
    await appCss.getByRole("button", { name: "复制样式：app.css" }).click();
    await expect(appCss.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(".md-state");

    // The approved redesign removed the component-page npm alternative; the
    // npm path lives on Getting Started and the CLI registry page.
    await expect(installation.locator("[data-npm-alternative]")).toHaveCount(0);

    const usageSection = page.locator("section").filter({ has: page.locator("#usage") });
    await expect(usageSection.getByRole("heading", { level: 2, name: "使用" })).toBeVisible();
    const usageSnippet = usageSection.locator("[data-usage-snippet]");
    await expect(usageSnippet).toContainText('import { Button } from "@/components/ui/button";');
    await usageSnippet.getByRole("button", { name: "复制 usage import 语句" }).click();
    await expect(usageSnippet.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'import { Button } from "@/components/ui/button";',
    );
  });

  test("chat component Manual installation includes transitive files and chat styles", async ({
    page,
  }) => {
    await page.goto("/docs/components/chat-message/", { waitUntil: "networkidle" });
    const installation = page.locator("[data-installation]");
    await installation.getByRole("tab", { name: "Manual", exact: true }).click();
    const manualPanel = installation.locator('[data-install-panel="manual"]');
    await expect(manualPanel).toBeVisible();

    expect(
      await manualPanel
        .locator("[data-install-file]")
        .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-install-file"))),
    ).toEqual([
      "lib/cn.ts",
      "components/ui/button.tsx",
      "components/ui/dot.tsx",
      "lib/chat-shared.tsx",
      "components/ui/text.tsx",
      "components/ui/chat-message.tsx",
    ]);
    expect(
      await manualPanel
        .locator("[data-install-style]")
        .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-install-style"))),
    ).toEqual(["app.css", "chat.css"]);
    const appCss = manualPanel.locator('[data-install-style="app.css"]');
    await expect(appCss).toContainText(".md-state");
    await expect(appCss).toContainText('@import "./chat.css";');
    const chatCss = manualPanel.locator('[data-install-style="chat.css"]');
    await expect(chatCss).toContainText("chat-shimmer");
    await expect(chatCss).toContainText(".bds-chat-shimmer-text");
    await expect(chatCss).toContainText("prefers-reduced-motion");
    await expect(chatCss).toContainText("forced-colors");
    // Manual is commands and files only; the import link is visible in app.css.
    await expect(manualPanel.locator("p")).toHaveCount(0);
  });

  test("CLI registry page lists every component install command", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/resources/registry/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1, name: "CLI 注册表" })).toBeVisible();
    const main = page.getByRole("main");
    await expect(main).toContainText("React 19");
    await expect(main).toContainText("Tailwind v4");
    await expect(main).toContainText('"@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"');
    await expect(main).toContainText(
      "pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json",
    );
    await expect(main).toContainText("pnpm dlx shadcn@latest add @bdesign/button");

    const gettingStarted = main.getByRole("link", { name: "快速开始 · 通过 shadcn CLI 安装" });
    await expect(gettingStarted).toHaveAttribute("href", "/docs/getting-started/#cli-install");
    const npmInstall = main.getByRole("link", { name: "快速开始 · 通过 npm 安装" });
    await expect(npmInstall).toHaveAttribute("href", "/docs/getting-started/#install");
    const catalog = main.getByRole("link", { name: "https://bdesign.bignose.xyz/r/registry.json" });
    await expect(catalog).toHaveAttribute("href", "https://bdesign.bignose.xyz/r/registry.json");

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    await expect(sidebar.getByRole("link", { name: "CLI 注册表", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const breadcrumb = page.getByRole("navigation", { name: "面包屑" });
    await expect(breadcrumb.getByRole("link", { name: "CLI 注册表" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await expect(toc.getByRole("link", { name: "安装方式" })).toHaveAttribute("href", "#cli");
    await expect(toc.getByRole("link", { name: "组件命令" })).toHaveAttribute(
      "href",
      "#components",
    );
    await expect(page.locator("#cli")).toBeVisible();
    await expect(page.locator("#components")).toBeVisible();

    const sorted = [...registry].sort((a, b) => a.name.localeCompare(b.name, "en"));
    const rows = main.locator("[data-registry-entry]");
    await expect(rows).toHaveCount(sorted.length);
    await expect(rows).toHaveCount(33);
    expect(await main.locator("[data-registry-command]").allTextContents()).toEqual(
      sorted.map((entry) => `pnpm dlx shadcn@latest add @bdesign/${entry.slug}`),
    );
    const labels = await main
      .locator("button[aria-label^='复制安装命令：']")
      .evaluateAll((buttons) => buttons.map((button) => button.getAttribute("aria-label")));
    expect(labels).toEqual(sorted.map((entry) => `复制安装命令：${entry.name}`));

    const kebab = main.locator('[data-registry-entry="ask-user-question"]');
    await expect(kebab).toContainText("AskUserQuestion");
    await expect(kebab).toContainText("ask-user-question");
    await expect(kebab).toContainText("pnpm dlx shadcn@latest add @bdesign/ask-user-question");
    await kebab.getByRole("button", { name: "复制安装命令：AskUserQuestion" }).click();
    await expect(kebab.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "pnpm dlx shadcn@latest add @bdesign/ask-user-question",
    );

    await gettingStarted.click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/#cli-install$/);
    await expect(page.locator("#cli-install")).toBeInViewport();
  });

  test("TOC anchors push history entries so Back returns through anchors", async ({ page }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await toc.getByRole("link", { name: "使用的 token" }).click();
    await expect(page).toHaveURL(/#tokens$/);
    await toc.getByRole("link", { name: "Props" }).click();
    await expect(page).toHaveURL(/#props$/);
    await page.goBack();
    await expect(page).toHaveURL(/#tokens$/);
    await page.goBack();
    await expect(page).not.toHaveURL(/#/);
  });

  test("docs introduction keeps live demos and start links", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1, name: "bdesign 设计系统" })).toBeVisible();
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    for (const label of ["四个原则", "正在运行的组件", "运作方式", "质量从哪里来", "从哪里开始"]) {
      await expect(toc.getByRole("link", { name: label })).toBeVisible();
    }

    const main = page.getByRole("main");
    await expect(main).toContainText("颜色、字体、间距、布局、圆角、阴影和动效");
    await expect(main).toContainText("全幅外壳");
    await expect(main).toContainText("阅读列");
    await expect(main).toContainText("48rem");
    await expect(main).not.toContainText("宽内容突破");
    for (const href of [
      "/docs/getting-started/",
      "/docs/foundations/",
      "/docs/components/",
      "/docs/components/chat/",
      "/docs/resources/design-md/",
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

  test("spacing foundation documents layout tokens and the single reading column", async ({
    page,
  }) => {
    await page.goto("/docs/foundations/spacing/", { waitUntil: "networkidle" });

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
      "横向滚动",
      "所有文档内容都对齐这一列",
    ]) {
      await expect(section, text).toContainText(text);
    }
    await expect(section).not.toContainText("突破");
  });

  test("DESIGN.md resource documents layout rules and canonical token naming", async ({ page }) => {
    await page.goto("/docs/resources/design-md/", { waitUntil: "networkidle" });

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
      "阅读列",
      "横向滚动",
    ]) {
      await expect(section, text).toContainText(text);
    }
    await expect(section).not.toContainText("突破");
    await expect(section.getByRole("link", { name: "间距基础页" })).toHaveAttribute(
      "href",
      "/docs/foundations/spacing/",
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
    await page.goto("/docs/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    const input = dialog.locator(".pagefind-ui__search-input");
    await expect(input).toBeVisible({ timeout: 10_000 });
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("placeholder", "搜索文档…");
    const links = dialog.locator(".pagefind-ui__result-link");

    // The landing page has no pagefind body. The query matches docs pages, but the
    // landing URL must never appear in results.
    await input.fill("AI 元素与完整目录");
    await expect
      .poll(async () => dialog.locator(".pagefind-ui__message").textContent(), { timeout: 10_000 })
      .toMatch(/找到\s*[1-9]\d*/);
    await expect.poll(async () => links.count(), { timeout: 10_000 }).toBeGreaterThan(0);
    const landingLinks = await links.evaluateAll((items) =>
      items
        .map((item) => item.getAttribute("href") ?? "")
        .filter((href) => href === "/" || href.startsWith("/?")),
    );
    expect(landingLinks).toEqual([]);

    await input.fill("qxzjvkwp");
    await expect.poll(async () => links.count(), { timeout: 10_000 }).toBe(0);
    await expect(dialog.getByText("没有找到 qxzjvkwp 的结果")).toBeVisible();

    await input.fill("导航请用链接");
    const buttonResult = dialog.locator(
      'a.pagefind-ui__result-link[href="/docs/components/button/"]',
    );
    await expect(buttonResult).toBeVisible({ timeout: 10_000 });
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(900 + 1);
    await buttonResult.click();
    await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
  });

  test("search works from the marketing shell", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /搜索文档…/ }).click();
    const dialog = page.getByRole("dialog", { name: "搜索文档" });
    const input = dialog.locator(".pagefind-ui__search-input");
    await expect(input).toBeVisible({ timeout: 10_000 });
    await input.fill("导航请用链接");
    await expect(
      dialog.locator('a.pagefind-ui__result-link[href="/docs/components/button/"]'),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("component token chips link to the matching foundation", async ({ page }) => {
    await page.goto("/docs/components/card/", { waitUntil: "networkidle" });
    await expect(
      page.locator('main a[href="/docs/foundations/radius/"]').filter({ hasText: "--card-radius" }),
    ).toBeVisible();
  });

  test("foundations use one sidebar item and a hierarchical TOC", async ({ page }) => {
    await page.goto("/docs/foundations/color/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: "主导航" });
    await expect(headerNav.getByRole("link", { name: "基础" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    await expect(sidebar.getByRole("link", { name: "基础", exact: true })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(sidebar.getByRole("link", { name: "颜色", exact: true })).toHaveCount(0);

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await expect(toc.getByRole("link", { name: "基础", exact: true })).toHaveAttribute(
      "href",
      "/docs/foundations/",
    );
    for (const label of ["颜色", "字体", "间距", "圆角", "层级", "动效"]) {
      await expect(toc.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(toc.getByRole("link", { name: "颜色", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(toc.getByRole("link", { name: "Palette" })).toHaveAttribute("href", "#palette");
    await toc.getByRole("link", { name: "Palette" }).click();
    await expect(page).toHaveURL(/#palette$/);
    await expect(page.locator("#palette")).toBeInViewport();
  });

  test("AI element pages highlight AI 元素 in the header, not 组件", async ({ page }) => {
    await page.goto("/docs/components/chat/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: "主导航" });
    await expect(headerNav.getByRole("link", { name: "AI 元素" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(headerNav.getByRole("link", { name: "组件" })).not.toHaveAttribute(
      "aria-current",
      /.+/,
    );
  });

  test("ChatComposer is documented as its own Conversation component", async ({ page }) => {
    await page.goto("/docs/components/chat-composer/", { waitUntil: "networkidle" });

    const headerNav = page.getByRole("banner").getByRole("navigation", { name: "主导航" });
    await expect(headerNav.getByRole("link", { name: "AI 元素" })).toHaveAttribute(
      "aria-current",
      "true",
    );

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    await expect(sidebar.getByRole("link", { name: "ChatComposer", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await expect(page.getByRole("heading", { level: 1, name: "ChatComposer" })).toBeVisible();
    await expect(page.locator("main table")).toContainText("onValueChange");
    await expect(page.locator("main table")).toContainText("attachments");
    await expect(page.getByRole("button", { name: "Send" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Stop generating" }).first()).toBeVisible();
  });

  test("AI 元素 lists 13 flat Conversation component pages", async ({ page }) => {
    await page.goto("/docs/components/chat-streaming-text/", { waitUntil: "networkidle" });

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    const aiElements = sidebar.getByRole("list", { name: "AI 元素" });
    const links = aiElements.getByRole("link");
    await expect(links).toHaveCount(13);
    expect(await links.allInnerTexts()).toEqual(CONVERSATION_COMPONENTS);
    const hrefs = await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute("href")),
    );
    expect(hrefs).toEqual(
      CONVERSATION_COMPONENTS.map((name) => `/docs/components/${chatComponentSlug(name)}/`),
    );
    for (const href of hrefs) expect(href).not.toContain("#");
    await expect(aiElements.getByRole("link", { name: "AI 对话界面" })).toHaveCount(0);
    await expect(
      aiElements.getByRole("link", { name: "ChatStreamingText", exact: true }),
    ).toHaveAttribute("aria-current", "page");

    const breadcrumb = page.getByRole("navigation", { name: "面包屑" });
    await expect(breadcrumb.getByRole("link", { name: "AI 元素" })).toHaveAttribute(
      "href",
      "/docs/components/chat/",
    );

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    await expect(toc.getByRole("link", { name: "词汇表", exact: true })).toHaveAttribute(
      "href",
      "#vocabulary",
    );
  });

  test("conversation component pages highlight AI 元素 and their main links resolve", async ({
    page,
    request,
  }) => {
    const hrefs = new Set<string>();

    for (const component of CONVERSATION_COMPONENTS) {
      await page.goto(`/docs/components/${chatComponentSlug(component)}/`, {
        waitUntil: "networkidle",
      });
      await expect(page.getByRole("heading", { level: 1, name: component })).toBeVisible();
      const headerNav = page.getByRole("banner").getByRole("navigation", { name: "主导航" });
      await expect(headerNav.getByRole("link", { name: "AI 元素" })).toHaveAttribute(
        "aria-current",
        component === "Chat" ? "page" : "true",
      );
      await expect(headerNav.getByRole("link", { name: "组件" })).not.toHaveAttribute(
        "aria-current",
        /.+/,
      );
    }

    for (const component of [
      "ChatStreamingText",
      "Skeleton",
      "Progress",
      ...CONVERSATION_COMPONENTS,
    ]) {
      await page.goto(`/docs/components/${chatComponentSlug(component)}/`, {
        waitUntil: "networkidle",
      });
      const pageHrefs = await page
        .locator('main a[href^="/"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
      for (const href of pageHrefs) {
        const clean = href.split("#")[0] ?? "";
        if (clean.length > 0) hrefs.add(clean);
      }
    }

    expect(hrefs.size).toBeGreaterThan(5);
    for (const href of hrefs) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
    }

    await page.goto("/docs/components/chat-streaming-text/", { waitUntil: "networkidle" });
    const motionChip = page
      .locator('main a[href="/docs/foundations/motion/"]')
      .filter({ hasText: "--motion-stream-in" });
    await expect(motionChip.first()).toBeVisible();
    const componentChip = page
      .locator('main a[href="/docs/components/chat-streaming-text/"]')
      .filter({ hasText: "ChatStreamingText" });
    await expect(componentChip.first()).toBeVisible();
    const related = page.locator('article[data-term="streaming-blur-in"] a', {
      hasText: "Streaming caret",
    });
    await expect(related).toHaveAttribute(
      "href",
      "/docs/components/chat-streaming-text/#streaming-caret",
    );
  });

  test("feedback pattern demo states each status once", async ({ page }) => {
    await page.goto("/docs/patterns/feedback/", { waitUntil: "networkidle" });

    const list = page.locator("main ul").first();
    await expect(list).toContainText("移动端改版");
    await expect(list.getByRole("img", { name: "进行中" })).toHaveCount(0);
    await expect(list.locator('[aria-hidden="true"]').first()).toBeVisible();
    await expect(list.getByText("进行中", { exact: true })).toHaveCount(1);
  });

  test("Dot inline demo leaves the decorative dot unlabelled", async ({ page }) => {
    await page.goto("/docs/components/dot/", { waitUntil: "networkidle" });

    const previews = page.locator('main [data-demo-preview] [role="tabpanel"]:not([hidden])');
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
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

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
    await expect(page).toHaveURL(/\/docs\/getting-started\/$/);
    await expect(dialog).toBeHidden();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
