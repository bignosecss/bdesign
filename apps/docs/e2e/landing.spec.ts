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
  ["Diff docs →", "/docs/components/diff/"],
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

    // Change review: selecting a file swaps the diff; rerunning checks settles to passed.
    const change = showcase.locator('[data-showcase="change-review"]');
    await expect(change.locator("[data-diff-path]")).toHaveText("src/lib/sync.ts");
    await expect(change.locator('[data-file-change="test"]')).toHaveAttribute(
      "data-change-status",
      "added",
    );
    await expect(change.getByText("Expected “Saved”", { exact: false })).toBeVisible();
    await change.locator('[data-file-change="test"]').click();
    await expect(change.locator("[data-diff-path]")).toHaveText("src/lib/sync.test.ts");
    await expect(change.locator('[data-diff-line="added"]')).toHaveCount(8);
    await change.locator('[data-file-change="legacy"]').click();
    await expect(change.locator("[data-diff-path]")).toHaveText("src/lib/legacy-sync.ts");
    await expect(change.locator('[data-diff-line="removed"]')).toHaveCount(5);
    await expect(change.getByRole("status")).toHaveText("1 failing");
    await change.getByRole("button", { name: "Rerun", exact: true }).click();
    await expect(change.getByRole("button", { name: "Running…", exact: true })).toBeDisabled();
    await expect(change.getByRole("status")).toHaveText("Checking");
    await expect(change.getByRole("status")).toHaveText("Checks passed");
    await expect(change.getByRole("button", { name: "Rerun", exact: true })).toBeEnabled();
    await expect(change.getByText("3 passed · 1 skipped", { exact: true })).toBeVisible();
    await expect(change.getByText("Expected “Saved”", { exact: false })).toHaveCount(0);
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

    const change = page.locator('[data-showcase="change-review"]');
    await expect(change.getByRole("link", { name: "Diff 文档 →" })).toHaveAttribute(
      "href",
      "/zh/docs/components/diff/",
    );
    await expect(change.getByText("同步重试", { exact: true })).toBeVisible();
    await expect(change.locator('[data-file-change="test"]')).toContainText("新增");
    await change.locator('[data-file-change="legacy"]').click();
    await expect(change.locator("[data-diff-path]")).toHaveText("src/lib/legacy-sync.ts");
    await change.getByRole("button", { name: "重新运行", exact: true }).click();
    await expect(change.getByRole("button", { name: "运行中…", exact: true })).toBeDisabled();
    await expect(change.getByRole("status")).toHaveText("检查通过");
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

  test("change review stacks changed files, diff and checks on a narrow touch screen", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const change = page.locator('[data-showcase="change-review"]');
    await change.scrollIntoViewIfNeeded();
    await change.locator('[data-file-change="test"]').tap();
    await expect(change.locator("[data-diff-path]")).toHaveText("src/lib/sync.test.ts");
    await change.getByRole("button", { name: "Rerun", exact: true }).tap();
    await expect(change.getByRole("status")).toHaveText("Checks passed");

    const geometry = await change.evaluate((tile) => {
      const tree = tile.querySelector("[data-file-tree]")?.getBoundingClientRect();
      const diff = tile.querySelector("[data-diff]")?.getBoundingClientRect();
      const tests = tile.querySelector("[data-test-results]")?.getBoundingClientRect();
      if (!tree || !diff || !tests) return null;
      return {
        treeBottom: tree.bottom,
        diffTop: diff.top,
        diffBottom: diff.bottom,
        testsTop: tests.top,
        pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    expect(geometry).not.toBeNull();
    if (!geometry) return;
    // Single column: the file tree sits above the diff, and checks sit below it.
    expect(geometry.diffTop).toBeGreaterThanOrEqual(geometry.treeBottom - 0.5);
    expect(geometry.testsTop).toBeGreaterThanOrEqual(geometry.diffBottom - 0.5);
    expect(geometry.pageOverflow).toBeLessThanOrEqual(0);
  });
});

test.describe("landing first paint without JavaScript", () => {
  test.use({
    viewport: { width: 409, height: 900 },
    hasTouch: true,
    isMobile: true,
    javaScriptEnabled: false,
  });

  test("server-rendered change review shows files, diff and checks", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const change = page.locator('[data-showcase="change-review"]');
    await change.scrollIntoViewIfNeeded();
    await expect(change.locator("[data-file-change]")).toHaveCount(4);
    await expect(change.locator("[data-diff-path]")).toHaveText("src/lib/sync.ts");
    await expect(change.locator("[data-diff-line]")).toHaveCount(9);
    await expect(change.locator("[data-test-result]")).toHaveCount(4);
    await expect(change.getByRole("button", { name: "Rerun", exact: true })).toBeVisible();
    await expect(change.getByText("Expected “Saved”", { exact: false })).toBeVisible();
  });
});
