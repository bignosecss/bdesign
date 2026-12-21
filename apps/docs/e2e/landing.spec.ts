import { expect, test, type Page } from "@playwright/test";

/** Wait until the Base UI menu exit/enter transition has released its starting style. */
async function waitForMenuToSettle(page: Page) {
  await page.waitForFunction(() => {
    const menu = document.querySelector('[role="menu"]');
    return (
      menu !== null &&
      !menu.hasAttribute("data-starting-style") &&
      !menu.hasAttribute("data-ending-style")
    );
  });
}

const CARD_LINKS = [
  ["Button 文档 →", "/bdesign/docs/components/button/"],
  ["Field 文档 →", "/bdesign/docs/components/field/"],
  ["Dialog 文档 →", "/bdesign/docs/components/dialog/"],
  ["Tabs 文档 →", "/bdesign/docs/components/tabs/"],
  ["AskUserQuestion 文档 →", "/bdesign/docs/components/ask-user-question/"],
] as const;

test.describe("landing page", () => {
  test("hero, fact strip and links point into the docs shell", async ({ page }) => {
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    const main = page.getByRole("main");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("一套能自我验证的设计系统");
    await expect(
      main.getByRole("link", { name: /v\d+\.\d+\.\d+.*DESIGN\.md 规范/ }),
    ).toHaveAttribute("href", "/bdesign/docs/resources/design-md/");
    await expect(main.getByRole("link", { name: "快速开始", exact: true })).toHaveAttribute(
      "href",
      "/bdesign/docs/getting-started/",
    );
    await expect(main.getByRole("link", { name: "浏览组件", exact: true })).toHaveAttribute(
      "href",
      "/bdesign/docs/components/",
    );

    const hero = page.getByRole("region", { name: "一套能自我验证的设计系统" });
    await expect(hero).toContainText("颜色、字体、间距、布局、圆角、阴影和动效");
    for (const label of ["语义组件", "live demo", "基础页面", "语义角色（明/暗各一套）"]) {
      await expect(hero.getByText(label, { exact: true })).toBeVisible();
    }
    const factValues = await hero.locator("dl dt + dd, dl dd").allTextContents();
    expect(factValues).toHaveLength(4);
    for (const value of factValues) expect(Number(value)).toBeGreaterThan(0);

    for (const [name, href] of CARD_LINKS) {
      await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
    await expect(
      page.locator('[data-showcase="token"]').getByRole("link", { name: /查看组件/ }),
    ).toHaveCount(0);
    await expect(main.getByRole("link", { name: "阅读快速开始" })).toHaveAttribute(
      "href",
      "/bdesign/docs/getting-started/",
    );
    await expect(main.getByRole("link", { name: "浏览 AI 对话词汇 →" })).toHaveAttribute(
      "href",
      "/bdesign/docs/patterns/ai-chat/",
    );
    await expect(main.getByRole("link", { name: "浏览全部组件 →" })).toHaveAttribute(
      "href",
      "/bdesign/docs/components/",
    );
    await expect(main.getByRole("link", { name: "查看全部 token →" })).toHaveAttribute(
      "href",
      "/bdesign/docs/foundations/color/",
    );
  });

  test("showcase cards are really interactive", async ({ page }) => {
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    const showcase = page.locator("#showcase");

    // Actions: chips toggle and buttons report their effect.
    const action = showcase.locator('[data-showcase="action"]');
    await action.getByRole("button", { name: "已归档", exact: true }).click();
    await expect(action.getByRole("button", { name: "已归档", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await action.getByRole("button", { name: "导出", exact: true }).click();
    await expect(action.getByRole("status")).toContainText("已准备导出 · 筛选：已归档");

    // Form: email validation and select state.
    const form = showcase.locator('[data-showcase="form"]');
    const email = form.getByLabel("工作邮箱");
    await email.fill("not-an-email");
    await email.blur();
    await expect(form.getByRole("alert")).toHaveText("请输入有效的邮箱地址");
    await email.fill("dev@example.com");
    await expect(form.getByRole("alert")).toHaveCount(0);

    const priority = form.getByRole("combobox", { name: "优先级" });
    await priority.click();
    await page.getByRole("option", { name: "高", exact: true }).click();
    await expect(priority).toContainText("高");

    // Overlays: dialog opens and closes by Escape and button.
    const overlay = showcase.locator('[data-showcase="overlay"]');
    const dialogTrigger = overlay.getByRole("button", { name: "打开对话框" });
    await dialogTrigger.click();
    const dialog = page.getByRole("dialog", { name: "关于 bdesign" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await dialogTrigger.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "关闭", exact: true }).click();
    await expect(dialog).toBeHidden();

    // Toast appears and can be dismissed.
    await overlay.getByRole("button", { name: "显示通知" }).click();
    await expect(page.getByText("已保存", { exact: true })).toBeVisible();
    await page.locator('button[aria-label="关闭通知"]').click();
    await expect(page.getByText("已保存", { exact: true })).toBeHidden();

    // Menu is keyboard operable, restores focus and selects items.
    const menuTrigger = overlay.getByRole("button", { name: "更多操作" });
    const menu = page.getByRole("menu");
    const highlightedItem = menu.locator('[role="menuitem"][data-highlighted]');
    await menuTrigger.focus();
    await page.keyboard.press("ArrowDown");
    await expect(menu).toBeVisible();
    await waitForMenuToSettle(page);
    await expect(highlightedItem).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(menuTrigger).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(menu).toBeVisible();
    await waitForMenuToSettle(page);
    await expect(highlightedItem).toHaveCount(1);
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(overlay.getByText(/菜单上次选择：/)).toContainText("重命名");

    // Feedback: tabs switch panels.
    const feedback = showcase.locator('[data-showcase="feedback"]');
    await expect(feedback.getByText("索引 25 个来源")).toBeVisible();
    await feedback.getByRole("tab", { name: "加载" }).click();
    await expect(feedback.getByRole("tab", { name: "加载" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(feedback.getByText("正在载入预览…")).toBeVisible();
    await feedback.getByRole("tab", { name: "进度" }).click();
    await expect(feedback.getByText("索引 25 个来源")).toBeVisible();

    // Conversation: answer a question and reset.
    const conversation = showcase.locator('[data-showcase="conversation"]');
    const question = conversation.getByRole("form", { name: "bdesign 入门问题" });
    await expect(question).toBeVisible();
    await expect(conversation.getByText("Recommended")).toHaveCount(0);
    await expect(conversation.getByRole("button", { name: "收起问题" })).toBeVisible();
    await question
      .locator("[data-ask-user-question-option]")
      .filter({ hasText: "快速开始" })
      .click();
    await question.getByRole("button", { name: "发送答案" }).click();
    await expect(conversation.getByText("答案已发送")).toBeVisible();
    await expect(conversation.getByText(/start · 快速开始/)).toBeVisible();
    await conversation.getByRole("button", { name: "重新提问" }).click();
    await expect(conversation.getByRole("form", { name: "bdesign 入门问题" })).toBeVisible();
  });

  test("token swatches copy CSS variables and show feedback", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    const token = page.locator('[data-showcase="token"]');

    await token.getByRole("button", { name: "复制 CSS 变量 accent.base（--accent-base）" }).click();
    await expect(token.getByRole("status")).toHaveText("已复制 --accent-base");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("var(--accent-base)");

    await token.getByRole("button", { name: "复制 CSS 变量 --text-display-lg（设计）" }).click();
    await expect(token.getByRole("status")).toHaveText("已复制 --text-display-lg");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "var(--text-display-lg)",
    );
  });

  test("reduced motion shows static architecture media and no running animations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();

    await expect(page.locator('[data-arch-media="light-still"]')).toBeVisible();
    await expect(page.locator('[data-arch-media="light-motion"]')).toBeHidden();
    await expect(page.locator('[data-arch-media="dark-still"]')).toBeHidden();

    const running = await page.evaluate(() => {
      return [...document.querySelectorAll("body *")].filter((node) => {
        const style = getComputedStyle(node);
        return style.animationName !== "none" && style.animationPlayState === "running";
      }).length;
    });
    expect(running).toBe(0);

    await page.locator("#showcase").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: "打开对话框" }).click();
    const dialog = page.getByRole("dialog", { name: "关于 bdesign" });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((node) => getComputedStyle(node).transitionProperty)).toBe("none");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("dark theme adapts tokens and architecture media", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await expect(page.locator('[data-arch-media="dark-still"]')).toBeVisible();
    await expect(page.locator('[data-arch-media="light-still"]')).toBeHidden();

    const swatch = page
      .locator('[data-showcase="token"]')
      .getByRole("button", { name: "复制 CSS 变量 surface.raised（--surface-raised）" })
      .locator("span")
      .first();
    const darkBackground = await swatch.evaluate((node) => getComputedStyle(node).backgroundColor);

    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
    const lightBackground = await swatch.evaluate((node) => getComputedStyle(node).backgroundColor);
    expect(darkBackground).not.toBe(lightBackground);
    await expect(page.locator('[data-arch-media="light-still"]')).toBeVisible();
  });
});

test.describe("landing mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("has no horizontal overflow at 375px", async ({ page }) => {
    await page.goto("/bdesign/", { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
