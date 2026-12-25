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
  ["Button docs →", "/docs/components/button/"],
  ["Field docs →", "/docs/components/field/"],
  ["Dialog docs →", "/docs/components/dialog/"],
  ["Tabs docs →", "/docs/components/tabs/"],
  ["AskUserQuestion docs →", "/docs/components/ask-user-question/"],
] as const;

const TOAST_ROOT = 'div[role="dialog"][aria-labelledby].shadow-overlay';

test.describe("landing page", () => {
  test("hero, fact strip and links point into the docs shell", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const main = page.getByRole("main");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "A design system that verifies itself",
    );
    await expect(
      main.getByRole("link", { name: /v\d+\.\d+\.\d+.*DESIGN\.md spec/ }),
    ).toHaveAttribute("href", "/docs/resources/design-md/");
    await expect(main.getByRole("link", { name: "Get started", exact: true })).toHaveAttribute(
      "href",
      "/docs/getting-started/",
    );
    await expect(
      main.getByRole("link", { name: "Browse components", exact: true }),
    ).toHaveAttribute("href", "/docs/components/");

    const hero = page.getByRole("region", { name: "A design system that verifies itself" });
    await expect(hero).toContainText(
      "Bring color, type, spacing, layout, radius, shadow, and motion into one DESIGN.md source of truth",
    );
    for (const label of [
      "Semantic components",
      "Live demos",
      "Foundation pages",
      "Semantic roles (one set per theme)",
    ]) {
      await expect(hero.getByText(label, { exact: true })).toBeVisible();
    }
    const factValues = await hero.locator("dl dt + dd, dl dd").allTextContents();
    expect(factValues).toHaveLength(4);
    for (const value of factValues) expect(Number(value)).toBeGreaterThan(0);

    for (const [name, href] of CARD_LINKS) {
      await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
    const tokenLinks = page.locator('[data-showcase="token"]').getByRole("link");
    await expect(tokenLinks).toHaveCount(1);
    await expect(tokenLinks).toHaveText("View all tokens →");
    await expect(tokenLinks).toHaveAttribute("href", "/docs/foundations/color/");
    await expect(main.getByRole("link", { name: "Read getting started" })).toHaveAttribute(
      "href",
      "/docs/getting-started/",
    );
    await expect(main.getByRole("link", { name: "Browse AI elements →" })).toHaveAttribute(
      "href",
      "/docs/components/chat/",
    );
    await expect(main.getByRole("link", { name: "Browse all components →" })).toHaveAttribute(
      "href",
      "/docs/components/",
    );
    await expect(main.getByRole("link", { name: "View all tokens →" })).toHaveAttribute(
      "href",
      "/docs/foundations/color/",
    );
  });

  test("showcase cards are really interactive", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const showcase = page.locator("#showcase");

    // Actions: chips toggle and buttons report their effect.
    const action = showcase.locator('[data-showcase="action"]');
    await action.getByRole("button", { name: "Archived", exact: true }).click();
    await expect(action.getByRole("button", { name: "Archived", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await action.getByRole("button", { name: "Export", exact: true }).click();
    await expect(action.getByRole("status")).toContainText("Export ready · Filter: Archived");

    // Form: email validation and select state.
    const form = showcase.locator('[data-showcase="form"]');
    const email = form.getByLabel("Work email");
    await email.fill("not-an-email");
    await email.blur();
    await expect(form.getByRole("alert")).toHaveText("Enter a valid email address");
    await email.fill("dev@example.com");
    await expect(form.getByRole("alert")).toHaveCount(0);

    const priority = form.getByRole("combobox", { name: "Priority" });
    await priority.click();
    await page.getByRole("option", { name: "High", exact: true }).click();
    await expect(priority).toContainText("High");

    // Overlays: dialog opens and closes by Escape and button.
    const overlay = showcase.locator('[data-showcase="overlay"]');
    const dialogTrigger = overlay.getByRole("button", { name: "Open dialog" });
    await dialogTrigger.click();
    const dialog = page.getByRole("dialog", { name: "About bdesign" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await dialogTrigger.click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toBeHidden();

    // Toast appears and can be dismissed.
    await overlay.getByRole("button", { name: "Show toast" }).click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    const savedToast = page.locator(TOAST_ROOT).filter({ hasText: "Saved" });
    await savedToast.locator("button").first().click();
    await expect(page.getByText("Saved", { exact: true })).toBeHidden();

    // Menu is keyboard operable, restores focus and selects items.
    const menuTrigger = overlay.getByRole("button", { name: "More actions" });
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
    await expect(overlay.getByText(/Last menu selection:/)).toContainText("Rename");

    // Feedback: tabs switch panels.
    const feedback = showcase.locator('[data-showcase="feedback"]');
    await expect(feedback.getByText("Indexing 25 sources")).toBeVisible();
    await feedback.getByRole("tab", { name: "Loading" }).click();
    await expect(feedback.getByRole("tab", { name: "Loading" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(feedback.getByText("Loading preview…")).toBeVisible();
    await feedback.getByRole("tab", { name: "Progress" }).click();
    await expect(feedback.getByText("Indexing 25 sources")).toBeVisible();

    // Conversation: answer a question and reset.
    const conversation = showcase.locator('[data-showcase="conversation"]');
    const question = conversation.getByRole("form", { name: "bdesign intro question" });
    await expect(question).toBeVisible();
    await expect(conversation.getByText("Recommended")).toHaveCount(0);
    await expect(conversation.getByRole("button", { name: "Collapse question" })).toBeVisible();
    await question
      .locator("[data-ask-user-question-option]")
      .filter({ hasText: "Getting started" })
      .click();
    await question.getByRole("button", { name: "Send answer" }).click();
    await expect(conversation.getByText("Answers sent")).toBeVisible();
    await expect(conversation.getByText(/start · Getting started/)).toBeVisible();
    await conversation.getByRole("button", { name: "Ask again" }).click();
    await expect(conversation.getByRole("form", { name: "bdesign intro question" })).toBeVisible();
  });

  test("token swatches copy CSS variables and show feedback", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/", { waitUntil: "networkidle" });
    const token = page.locator('[data-showcase="token"]');

    await token
      .getByRole("button", { name: "Copy CSS variable accent.base (--accent-base)" })
      .click();
    await expect(token.getByRole("status")).toHaveText("Copied --accent-base");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("var(--accent-base)");

    await token
      .getByRole("button", { name: "Copy CSS variable --text-display-lg (Design)" })
      .click();
    await expect(token.getByRole("status")).toHaveText("Copied --text-display-lg");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "var(--text-display-lg)",
    );
  });

  test("reduced motion shows static architecture media and no running animations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/", { waitUntil: "networkidle" });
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
    await page.getByRole("button", { name: "Open dialog" }).click();
    const dialog = page.getByRole("dialog", { name: "About bdesign" });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((node) => getComputedStyle(node).transitionProperty)).toBe("none");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("dark theme adapts tokens and architecture media", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("#how-it-works").scrollIntoViewIfNeeded();
    await expect(page.locator('[data-arch-media="dark-still"]')).toBeVisible();
    await expect(page.locator('[data-arch-media="light-still"]')).toBeHidden();

    const swatch = page
      .locator('[data-showcase="token"]')
      .getByRole("button", { name: "Copy CSS variable surface.raised (--surface-raised)" })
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

test.describe("Chinese landing page", () => {
  test("hero, facts and links are localized under /zh", async ({ page }) => {
    await page.goto("/zh/", { waitUntil: "networkidle" });
    const main = page.getByRole("main");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("一套能自我验证的设计系统");
    await expect(main.getByRole("link", { name: "快速开始", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/getting-started/",
    );
    await expect(main.getByRole("link", { name: "浏览组件", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/components/",
    );
    const hero = page.getByRole("region", { name: "一套能自我验证的设计系统" });
    for (const label of ["语义组件", "live demo", "基础页面", "语义角色（明/暗各一套）"]) {
      await expect(hero.getByText(label, { exact: true })).toBeVisible();
    }
    const firstLink = main.locator("a[href^='/zh/']").first();
    await expect(firstLink).toBeVisible();
    await expect(main.locator('a[href^="/docs/"]')).toHaveCount(0);
  });
});

test.describe("landing mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("English and Chinese landing pages have no horizontal overflow at 375px", async ({
    page,
  }) => {
    for (const path of ["/", "/zh/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 500) {
          window.scrollTo(0, y);
          await new Promise((resolve) => setTimeout(resolve, 30));
        }
      });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});
