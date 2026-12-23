import { expect, test } from "@playwright/test";

/**
 * The AI chat vocabulary page is a gallery of looping demos. These tests cover
 * the parts that can regress without a visual diff: filtering, the WCAG pause
 * control, reduced-motion startup, and the push-drawer interaction.
 */

test.describe("AI chat vocabulary", () => {
  test("filters the gallery by category", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "AI 对话界面词汇表", level: 1 })).toBeVisible();
    await expect(page.locator("article[data-term]")).toHaveCount(21);

    await page.getByRole("button", { name: "Streaming", exact: true }).click();
    await expect(page.locator("article[data-term]")).toHaveCount(4);
    await expect(page.getByText("4 terms")).toBeVisible();

    await page.getByRole("button", { name: "Loading", exact: true }).click();
    await expect(page.locator("article[data-term]")).toHaveCount(2);

    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(page.locator("article[data-term]")).toHaveCount(21);
  });

  test("sidebar vocabulary categories clear the filter and jump to hidden terms", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Status", exact: true }).click();
    await expect(page.locator("article[data-term]")).toHaveCount(4);
    await expect(page.locator("#streaming-blur-in")).toHaveCount(0);

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    const streaming = sidebar.getByRole("link", { name: "Streaming", exact: true });
    await streaming.click();

    await expect(page.locator("article[data-term]")).toHaveCount(21);
    await expect(page.getByRole("button", { name: "All", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page).toHaveURL(/#streaming-blur-in$/);
    await expect(page.locator("#streaming-blur-in")).toBeInViewport();
    await expect(streaming).toHaveAttribute("aria-current", "location");
  });

  test("sidebar vocabulary category navigates from another page and scrolls to the term", async ({
    page,
  }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    const sidebar = page.getByRole("navigation", { name: "文档", exact: true });
    const loading = sidebar.getByRole("link", { name: "Loading", exact: true });
    await loading.click();

    await expect(page).toHaveURL(/\/docs\/patterns\/ai-chat\/?#skeleton-shimmer$/);
    await expect(page.locator("#skeleton-shimmer")).toBeInViewport();
    await expect(
      page
        .getByRole("navigation", { name: "文档", exact: true })
        .getByRole("link", { name: "Loading", exact: true }),
    ).toHaveAttribute("aria-current", "location");
  });

  test("pauses and resumes every demo", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    const gallery = page.getByTestId("chat-vocabulary");
    await expect(gallery).toHaveAttribute("data-playing", "true");

    await page.getByRole("button", { name: "暂停所有演示" }).click();
    await expect(gallery).toHaveAttribute("data-playing", "false");
    await expect(page.getByRole("button", { name: "播放所有演示" })).toBeVisible();

    await page.getByRole("button", { name: "播放所有演示" }).click();
    await expect(gallery).toHaveAttribute("data-playing", "true");
  });

  test("starts paused under prefers-reduced-motion and runs no CSS animations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    const gallery = page.getByTestId("chat-vocabulary");
    await expect(gallery).toHaveAttribute("data-playing", "false");
    await expect(page.getByText("检测到系统开启了“减少动态”")).toBeVisible();
    await expect(page.getByRole("button", { name: "播放所有演示" })).toBeVisible();

    const running = await page.evaluate(() => {
      return [...document.querySelectorAll("[data-demo] *")].filter((node) => {
        const style = getComputedStyle(node);
        return style.animationName !== "none" && style.animationPlayState === "running";
      }).length;
    });
    expect(running).toBe(0);
  });

  test("every demo button has an accessible name", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    const unnamed = await page.evaluate(() => {
      return [...document.querySelectorAll("button")].filter((button) => {
        const label = button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
        return label.length === 0;
      }).length;
    });
    expect(unnamed).toBe(0);
  });

  test("renders the citation as a full-radius pill", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    const citation = page.locator(
      '[data-demo="citation-chip"] button[aria-label="Source 1: wrenfield.com"]',
    );
    await expect(citation).toBeVisible();

    const shape = await citation.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        radius: Number.parseFloat(style.borderTopLeftRadius),
        height: node.getBoundingClientRect().height,
      };
    });
    expect(shape.height).toBeGreaterThan(0);
    expect(shape.radius).toBeGreaterThanOrEqual(shape.height / 2 - 0.5);
  });

  test("uses an icon-only IconButton for composer send and stop", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    const composer = page.locator('[data-demo="composer-states"]');
    const send = composer.getByRole("button", { name: /^(Send|Stop generating)$/ });
    await expect(send).toBeVisible();

    const label = await send.getAttribute("aria-label");
    expect(label === "Send" || label === "Stop generating").toBe(true);
    expect((await send.evaluate((node) => node.textContent?.trim() ?? "")).length).toBe(0);
  });

  test("opens the artifact push drawer", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Layout", exact: true }).click();
    const drawer = page.locator('[data-demo="push-drawer"]');
    await drawer.getByRole("button", { name: /open artifact/i }).click();
    await expect(drawer.getByText("25 New Blogs")).toBeVisible();
    await expect(drawer.getByRole("button", { name: /close panel/i })).toBeVisible();
  });

  test("keeps the narrow shimmer sweep and a readable forced-colors fallback", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/", { waitUntil: "networkidle" });
    const shimmer = page.locator('article[data-term="shimmer-label"] .bds-chat-shimmer-text');

    const gradient = await shimmer.evaluate((node) => getComputedStyle(node).backgroundImage);
    expect(gradient).toContain("48%");
    expect(gradient).toContain("52%");
    await expect(shimmer).toHaveCSS("background-size", "200% 100%");
    await expect(shimmer).toHaveCSS("animation-name", "chat-shimmer");

    await page.emulateMedia({ forcedColors: "active" });
    await expect(shimmer).toHaveCSS("background-image", "none");
    await expect(shimmer).toHaveCSS("animation-name", "none");
    const forced = await shimmer.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        color: style.color,
        textFill: style.getPropertyValue("-webkit-text-fill-color"),
      };
    });
    expect(forced.textFill).toBe(forced.color);
    expect(forced.textFill).not.toBe("rgba(0, 0, 0, 0)");
  });
});
