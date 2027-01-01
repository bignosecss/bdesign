import { expect, test, type Page } from "@playwright/test";
import {
  expectSurfaceColor,
  expectWorkspaceSurfaces,
  readSurfacePalette,
  readWorkspaceSurfaces,
  waitForScheme,
} from "./surfaces";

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
  ["Prompt docs →", "/docs/components/prompt-input/"],
  ["Tabs docs →", "/docs/components/tabs/"],
  ["Avatar docs →", "/docs/components/avatar/"],
] as const;

const TOAST_ROOT = 'div[role="dialog"][aria-labelledby].shadow-overlay';

test.describe("landing page", () => {
  test("hero and links point into the docs shell", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const main = page.getByRole("main");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Keep every screen in one voice",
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

    const hero = page.getByRole("region", { name: "Keep every screen in one voice" });
    await expect(hero).toContainText(
      "bdesign is a small design system for product interfaces. Color, type, spacing and components all start from one DESIGN.md, so every screen a team ships reads like it came from the same hand.",
    );
    await expect(hero.locator("dl")).toHaveCount(0);

    for (const [name, href] of CARD_LINKS) {
      await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
    }
    const tokenLinks = page.locator('[data-showcase="token"]').getByRole("link");
    await expect(tokenLinks).toHaveCount(1);
    await expect(tokenLinks).toHaveText("View all tokens →");
    await expect(tokenLinks).toHaveAttribute("href", "/docs/foundations/color/");
    await expect(main.getByRole("link", { name: "View all tokens →" })).toHaveAttribute(
      "href",
      "/docs/foundations/color/",
    );
  });

  test("hero installs the package and the template preview links to the live app", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/", { waitUntil: "networkidle" });
    const hero = page.getByRole("region", { name: "Keep every screen in one voice" });
    await expect(hero).toContainText("pnpm add bdesign-react");
    await hero.getByRole("button", { name: "Copy install command" }).click();
    await expect(hero.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "pnpm add bdesign-react",
    );

    const preview = page.locator("[data-template-preview]");
    await expect(preview).toBeVisible();
    // The screenshot owns the surface: no border, padding or mat from the wrapper/link.
    await expect(preview).toHaveCSS("border-top-width", "0px");
    await expect(preview).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const link = preview.getByRole("link", { name: "Open live template" });
    await expect(link).toHaveAttribute("href", "/templates/ai-chat/");
    await expect(link).toHaveCSS("border-top-width", "0px");
    const light = link.locator(".template-shot-light");
    await expect(light).toBeVisible();
    await expect(link.locator(".template-shot-dark")).toBeHidden();
    await expect(light).toHaveAttribute("alt", /AI Chat template/);
    await expect
      .poll(() => light.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBe(1440);
  });

  test("home template preview loads the live template app when scrolled into view", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const preview = page.locator("[data-template-preview]");
    await expect(preview.locator("iframe")).toHaveCount(0);
    await preview.evaluate((node) => node.scrollIntoView({ block: "center" }));
    const frame = preview.locator("iframe");
    await expect(frame).toBeVisible();
    await expect(frame).toHaveAttribute("src", /\/templates\/ai-chat\/app\/\?lang=en/);
    await expect(frame).toHaveAttribute("title", "bdesign AI Chat template live demo");
    await expect(
      page
        .frameLocator("[data-template-preview] iframe")
        .getByRole("heading", { name: "Weekly research digest" })
        .first(),
    ).toBeVisible({ timeout: 15000 });
    await expect(preview.getByRole("link", { name: "Open live template" })).toHaveCount(0);
  });

  test("home template preview follows the color theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
    const preview = page.locator("[data-template-preview]");
    await expect(preview.locator(".template-shot-light")).toBeHidden();
    const dark = preview.locator(".template-shot-dark");
    await expect(dark).toBeVisible();
    await expect
      .poll(() => dark.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBe(1440);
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

    // Workspace: member hover card and task state.
    const workspace = showcase.locator('[data-showcase="workspace"]');
    await expect(workspace.getByText("Waiting on review · 4 of 5 tasks complete")).toBeVisible();
    const member = workspace.getByRole("button", { name: /Maya Chen/ });
    await member.hover();
    await expect(
      page.getByText("Maintains the sync pipeline. Shipped 12 components this cycle."),
    ).toBeVisible();
    await workspace.getByRole("button", { name: "Mark task done" }).click();
    await expect(workspace.getByText("Marked done · 4 of 5 tasks complete")).toBeVisible();
    await expect(workspace.getByRole("button", { name: "Reopen task" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Member rows step down from the raised showcase card to surface.default.
    const palette = await readSurfacePalette(page);
    expectWorkspaceSurfaces(await readWorkspaceSurfaces(workspace), palette, "light showcase");
    const memberSurfaces = await workspace.evaluate((card) => {
      const row = card.querySelector<HTMLElement>("[data-workspace-member]");
      return row ? getComputedStyle(row).backgroundColor : null;
    });
    expectSurfaceColor(memberSurfaces, palette, ["default", "page"], "light member row");
    // The same step holds in dark mode, where surface.default matches surface.page.
    await page.emulateMedia({ colorScheme: "dark" });
    await waitForScheme(page, "dark");
    const darkPalette = await readSurfacePalette(page);
    expectWorkspaceSurfaces(await readWorkspaceSurfaces(workspace), darkPalette, "dark showcase");
    await page.emulateMedia({ colorScheme: "light" });
    await waitForScheme(page, "light");

    // Prompt composer: suggestions, attachments, context, model and send.
    const prompt = showcase.locator('[data-showcase="prompt-composer"]');
    await expect(prompt.getByRole("button", { name: "Shorter subject line" })).toBeVisible();
    await prompt.getByRole("button", { name: "Add attachment" }).click();
    await expect(prompt.getByText("notes.md", { exact: true })).toBeVisible();
    await prompt.getByRole("button", { name: "Remove notes.md" }).click();
    await expect(prompt.getByText("notes.md", { exact: true })).toHaveCount(0);
    await prompt.getByRole("button", { name: "Shorter subject line" }).click();
    await expect(prompt.getByText("Shorten the subject line to five words.")).toHaveCount(1);
    await expect(
      prompt.getByText("Warmer rides, 20% off — five words that lead with the benefit."),
    ).toHaveCount(1);

    // The compact two-column card drops the optional Context chip so the toolbar never
    // crowds the send button; the single-column card keeps it. Widen the card to cover it.
    const contextTrigger = prompt.locator('button[aria-label="Context usage: 76%"]');
    await expect(contextTrigger).toBeHidden();
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(prompt.getByRole("button", { name: "Context usage: 76%" })).toBeVisible();
    const contextButton = prompt.getByRole("button", { name: "Context usage: 76%" });
    await expect(contextButton).toHaveClass(/h-10/);
    await contextButton.hover();
    await expect(page.getByRole("list", { name: "Token breakdown" })).toBeVisible();
    await expect(page.getByText("97,000 / 128,000 tokens")).toBeVisible();
    await page.mouse.move(4, 4);
    await expect(page.getByRole("list", { name: "Token breakdown" })).toBeHidden();

    const modelTrigger = prompt.getByRole("button", {
      name: "Model and effort: Wrenfield 2 · Medium",
    });
    await expect(modelTrigger).toHaveClass(/h-10/);
    await modelTrigger.click();
    const modelMenu = page.getByRole("menu", { name: "Model and effort" });
    await modelMenu.getByRole("menuitemradio", { name: "Wrenfield 1", exact: true }).click();
    await modelMenu.getByRole("menuitemradio", { name: "High", exact: true }).click();
    await page.keyboard.press("Escape");
    await expect(
      prompt.getByRole("button", { name: "Model and effort: Wrenfield 1 · High" }),
    ).toBeVisible();

    await prompt.getByRole("textbox", { name: "Message" }).fill("hey jude");
    await prompt.getByRole("button", { name: "Send" }).click();
    await expect(prompt.getByText("hey jude", { exact: true })).toBeVisible();
    await expect(
      prompt.getByText("Drafted with Wrenfield 1 · High. Tell me which angle to expand."),
    ).toHaveCount(1);

    // The compact showcase card has no message rail: the rail stays on the
    // Chat pattern pages and the template, so the composer keeps its width here.
    await expect(prompt.locator("[data-message-rail-group]")).toHaveCount(0);
  });

  test("prompt composer folds work, exposes actions and stays pinned when growing", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const prompt = page.locator('[data-showcase="prompt-composer"]');
    const transcript = prompt.locator('[role="region"]');
    const remaining = () =>
      transcript.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight);
    await expect.poll(remaining).toBeLessThanOrEqual(2);

    const workLog = prompt.getByRole("button", { name: /Worked for 2s/ });
    await expect(workLog).toHaveAttribute("aria-expanded", "false");
    await workLog.click();
    await expect(workLog).toHaveAttribute("aria-expanded", "true");
    await expect(prompt).toContainText("Checked the launch brief");

    const lastAssistant = prompt.locator('[data-from="assistant"]').last();
    await lastAssistant.hover();
    const copy = lastAssistant.getByRole("button", { name: "Copy answer" });
    await expect(copy).toBeVisible();
    await copy.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Copy");
    await page.mouse.move(4, 4);

    // Hovering the action row can scroll a clipped message into view; return to
    // the tail so this check isolates the composer-growth re-pin behavior.
    await transcript.evaluate((node) => {
      node.scrollTop = node.scrollHeight;
      node.dispatchEvent(new Event("scroll"));
    });
    await expect.poll(remaining).toBeLessThanOrEqual(2);

    const textarea = prompt.getByRole("textbox", { name: "Message" });
    await textarea.fill(Array.from({ length: 12 }, (_, index) => `Line ${index + 1}`).join("\n"));
    await expect(prompt.locator('[data-part="shell"]')).toHaveAttribute("data-multiline", "true");
    await expect.poll(remaining).toBeLessThanOrEqual(2);
    const clearance = await prompt.evaluate((node) => {
      const region = node.querySelector('[role="region"]') as HTMLElement;
      const shell = node.querySelector('[data-part="shell"]') as HTMLElement;
      const messages = node.querySelectorAll("[data-rail-message]");
      const last = messages[messages.length - 1] as HTMLElement;
      return {
        remaining: region.scrollHeight - region.scrollTop - region.clientHeight,
        gap: shell.getBoundingClientRect().top - last.getBoundingClientRect().bottom,
      };
    });
    expect(clearance.remaining).toBeLessThanOrEqual(2);
    expect(clearance.gap).toBeGreaterThanOrEqual(0);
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

    // Copying a specimen keeps the type grid geometry stable.
    const headingButton = token.getByRole("button", {
      name: "Copy CSS variable --text-headline-lg (Heading)",
    });
    const probes = async () => {
      const card = await token.boundingBox();
      const button = await headingButton.boundingBox();
      const label = await token.getByText("const token", { exact: true }).boundingBox();
      return [card, button, label].map((box) =>
        box
          ? {
              x: Math.round(box.x),
              y: Math.round(box.y),
              w: Math.round(box.width),
              h: Math.round(box.height),
            }
          : null,
      );
    };
    const before = await probes();
    await headingButton.click();
    await expect(token.getByRole("status")).toHaveText("Copied --text-headline-lg");
    expect(await probes()).toEqual(before);
  });

  test("reduced motion shows static architecture media and no running animations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/", { waitUntil: "networkidle" });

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

    // The architecture figure lives on the DESIGN.md resource page and falls back
    // to its static final frame under reduced motion.
    await page.goto("/docs/resources/design-md/", { waitUntil: "networkidle" });
    const figure = page.locator("figure").filter({ has: page.locator("[data-arch-media]") });
    await figure.scrollIntoViewIfNeeded();
    await expect(figure.locator('[data-arch-media="light-still"]')).toBeVisible();
    await expect(figure.locator('[data-arch-media="light-motion"]')).toBeHidden();
    await expect(figure.locator('[data-arch-media="dark-still"]')).toBeHidden();
  });

  test("dark theme adapts tokens and architecture media", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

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

    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/docs/resources/design-md/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
    const figure = page.locator("figure").filter({ has: page.locator("[data-arch-media]") });
    await figure.scrollIntoViewIfNeeded();
    await expect(figure.locator('[data-arch-media="dark-still"]')).toBeVisible();
    await expect(figure.locator('[data-arch-media="light-still"]')).toBeHidden();

    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
    await expect(figure.locator('[data-arch-media="light-still"]')).toBeVisible();
  });
});

test.describe("Chinese landing page", () => {
  test("hero and links are localized under /zh", async ({ page }) => {
    await page.goto("/zh/", { waitUntil: "networkidle" });
    const main = page.getByRole("main");

    await expect(page.getByRole("heading", { level: 1 })).toContainText("让产品界面保持同一种语气");
    await expect(main.getByRole("link", { name: "快速开始", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/getting-started/",
    );
    await expect(main.getByRole("link", { name: "浏览组件", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/components/",
    );
    const hero = page.getByRole("region", { name: /让产品界面保持同一种\s?语气/ });
    await expect(hero).toContainText("bdesign 是一套为产品界面准备的小型设计系统");
    await expect(hero.locator("dl")).toHaveCount(0);
    await expect(hero).toContainText("pnpm add bdesign-react");
    await expect(hero.getByRole("button", { name: "复制安装命令" })).toBeVisible();
    await expect(page.getByRole("link", { name: "打开在线模板" })).toHaveAttribute(
      "href",
      "/zh/templates/ai-chat/",
    );
    const firstLink = main.locator("a[href^='/zh/']").first();
    await expect(firstLink).toBeVisible();
    await expect(main.locator('a[href^="/docs/"]')).toHaveCount(0);

    const composer = page.locator('[data-showcase="prompt-composer"]');
    await expect(composer.getByRole("button", { name: "更短的主题行" })).toBeVisible();
    // 紧凑的两列卡片省略可选的 Context 芯片；单列宽卡片保留它。
    await expect(composer.locator('button[aria-label="上下文用量: 76%"]')).toBeHidden();
    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(composer.getByRole("button", { name: "上下文用量: 76%" })).toBeVisible();
    await expect(composer.getByRole("button", { name: /模型与强度/ })).toBeVisible();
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

test.describe("landing mobile touch", () => {
  test.use({ viewport: { width: 409, height: 900 }, hasTouch: true, isMobile: true });

  test("prompt composer keeps toolbar controls visible and stacks clear of the transcript", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const prompt = page.locator('[data-showcase="prompt-composer"]');
    await prompt.scrollIntoViewIfNeeded();
    await expect(prompt.getByRole("button", { name: "Shorter subject line" })).toBeVisible();

    const readGeometry = () =>
      prompt.evaluate((tile) => {
        const region = tile.querySelector<HTMLElement>('[role="region"]');
        const shell = tile.querySelector<HTMLElement>('[data-part="shell"]');
        const toolbar = shell?.querySelector<HTMLElement>(".overflow-x-auto");
        const attach = tile.querySelector<HTMLElement>('button[aria-label="Add attachment"]');
        const icon = attach?.querySelector("svg");
        const suggestion = [...tile.querySelectorAll("button")].find(
          (button) => button.textContent?.trim() === "Shorter subject line",
        );
        const lane = tile.querySelector<HTMLElement>('[data-part="composer-lane"]');
        const rail = tile.querySelector<HTMLElement>("[data-message-rail-group]");
        const scroller = region?.firstElementChild?.firstElementChild;
        if (!region || !shell || !toolbar || !attach || !icon || !suggestion) return null;
        const rect = (node: Element) => {
          const box = node.getBoundingClientRect();
          return {
            top: box.top,
            bottom: box.bottom,
            left: box.left,
            right: box.right,
            width: box.width,
          };
        };
        return {
          region: rect(region),
          shell: rect(shell),
          toolbar: rect(toolbar),
          attach: rect(attach),
          icon: rect(icon),
          suggestion: rect(suggestion),
          lanePosition: lane ? getComputedStyle(lane).position : null,
          railDisplay: rail ? getComputedStyle(rail).display : null,
          scrollerPaddingLeft: scroller ? getComputedStyle(scroller).paddingLeft : null,
          scrollTop: region.scrollTop,
          scrollHeight: region.scrollHeight,
          clientHeight: region.clientHeight,
          coarse: matchMedia("(pointer: coarse)").matches,
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });

    const geometry = await readGeometry();
    expect(geometry).not.toBeNull();
    if (!geometry) return;
    expect(geometry.coarse).toBe(true);
    // The compact showcase card carries no message rail, so no rail gutter is reserved and the
    // transcript keeps the same inset on both sides.
    expect(geometry.railDisplay).toBeNull();
    expect(geometry.scrollerPaddingLeft).toBe("20px");
    // On coarse pointers the composer stacks under the transcript instead
    // of letting a touch-scrolled message pass under the overlay lane.
    expect(geometry.lanePosition).toBeNull();
    expect(geometry.shell.top).toBeGreaterThanOrEqual(geometry.region.bottom - 0.5);
    // The toolbar keeps room for its 40px control and the paperclip icon is not clipped.
    expect(geometry.toolbar.width).toBeGreaterThanOrEqual(40 - 0.5);
    expect(geometry.attach.width).toBeGreaterThanOrEqual(40 - 0.5);
    expect(geometry.attach.right).toBeLessThanOrEqual(geometry.shell.right + 0.5);
    expect(geometry.icon.left).toBeGreaterThanOrEqual(geometry.toolbar.left - 0.5);
    expect(geometry.icon.right).toBeLessThanOrEqual(geometry.toolbar.right + 0.5);
    // The first view starts at the newest turn and the suggestions sit above the composer.
    expect(geometry.scrollTop + geometry.clientHeight).toBeGreaterThanOrEqual(
      geometry.scrollHeight - 2,
    );
    expect(geometry.suggestion.top).toBeGreaterThanOrEqual(geometry.region.top - 0.5);
    expect(geometry.suggestion.bottom).toBeLessThanOrEqual(geometry.region.bottom + 0.5);
    expect(geometry.pageOverflow).toBeLessThanOrEqual(0);

    // Scrolling the transcript back to the top never puts content under the composer.
    const afterScroll = await prompt.evaluate((tile) => {
      const region = tile.querySelector<HTMLElement>('[role="region"]');
      const shell = tile.querySelector<HTMLElement>('[data-part="shell"]');
      if (!region || !shell) return null;
      region.scrollTop = 0;
      return {
        shellTop: shell.getBoundingClientRect().top,
        regionBottom: region.getBoundingClientRect().bottom,
        scrollTop: region.scrollTop,
      };
    });
    expect(afterScroll).not.toBeNull();
    if (!afterScroll) return;
    expect(afterScroll.scrollTop).toBe(0);
    expect(afterScroll.shellTop).toBeGreaterThanOrEqual(afterScroll.regionBottom - 0.5);
  });
});

test.describe("landing first paint without JavaScript", () => {
  test.use({
    viewport: { width: 409, height: 900 },
    hasTouch: true,
    isMobile: true,
    javaScriptEnabled: false,
  });

  test("server-rendered overlay composer stays in flow and keeps the toolbar visible", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const prompt = page.locator('[data-showcase="prompt-composer"]');
    await prompt.scrollIntoViewIfNeeded();

    const geometry = await prompt.evaluate((tile) => {
      const region = tile.querySelector<HTMLElement>('[role="region"]');
      const shell = tile.querySelector<HTMLElement>('[data-part="shell"]');
      const toolbar = shell?.querySelector<HTMLElement>(".overflow-x-auto");
      const icon = tile.querySelector<HTMLElement>('button[aria-label="Add attachment"] svg');
      const suggestion = [...tile.querySelectorAll("button")].find(
        (button) => button.textContent?.trim() === "Shorter subject line",
      );
      if (!region || !shell || !toolbar || !icon || !suggestion) return null;
      const rect = (node: Element) => {
        const box = node.getBoundingClientRect();
        return { top: box.top, bottom: box.bottom, left: box.left, right: box.right };
      };
      return {
        region: rect(region),
        shell: rect(shell),
        toolbar: rect(toolbar),
        icon: rect(icon),
        suggestion: rect(suggestion),
        scrollTop: region.scrollTop,
        scrollHeight: region.scrollHeight,
        clientHeight: region.clientHeight,
      };
    });

    expect(geometry).not.toBeNull();
    if (!geometry) return;
    expect(geometry.shell.top).toBeGreaterThanOrEqual(geometry.region.bottom - 0.5);
    expect(geometry.icon.left).toBeGreaterThanOrEqual(geometry.toolbar.left - 0.5);
    expect(geometry.icon.right).toBeLessThanOrEqual(geometry.toolbar.right + 0.5);
    // `scroll-initial-target` brings the last block into view during initial layout without JS.
    expect(geometry.scrollTop + geometry.clientHeight).toBeGreaterThanOrEqual(
      geometry.scrollHeight - 2,
    );
    expect(geometry.suggestion.top).toBeGreaterThanOrEqual(geometry.region.top - 0.5);
    expect(geometry.suggestion.bottom).toBeLessThanOrEqual(geometry.region.bottom + 0.5);
  });
});
