import { expect, test } from "@playwright/test";
import { EN, ZH, routeContent } from "./helpers";

test.describe("404 Drift page", () => {
  test("returns the tile by click and keyboard and opens real recovery actions", async ({
    page,
  }) => {
    const response = await page.goto("/does-not-exist/", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: EN.notFound.drift.heading }),
    ).toBeVisible();

    const tile = page.locator("main button[data-shape='surface']");
    await expect(tile).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("main p[aria-live]")).toHaveText(EN.notFound.drift.capOut);
    await tile.click();
    await expect(tile).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("main p[aria-live]")).toHaveText(EN.notFound.drift.capHome);

    await tile.focus();
    await page.keyboard.press("Enter");
    await expect(tile).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Space");
    await expect(tile).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");

    const box = await page.locator("main").boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4);
      await page.mouse.move(box.x + box.width * 0.38, box.y + box.height * 0.45);
    }
    await expect.poll(() => tile.evaluate((el) => el.style.getPropertyValue("--ex"))).not.toBe("");

    await expect(
      page.getByRole("link", { name: EN.notFound.drift.back, exact: true }),
    ).toHaveAttribute("href", "/docs/");
    const stopHrefs = await page
      .locator("main nav a")
      .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    expect(stopHrefs).toEqual([
      "/docs/foundations/color/",
      "/docs/foundations/typography/",
      "/docs/components/button/",
    ]);
    await expect(page.locator('main nav a[href="/docs/components/button/"]')).toContainText(
      routeContent("en", "/docs/components/button").title,
    );

    await page.locator("main").getByRole("button", { name: EN.notFound.search.trigger }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: EN.notFound.drift.search, exact: true }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("a /zh 404 resolves Chinese copy, links and title after hydration", async ({ page }) => {
    await page.goto("/zh/does-not-exist/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(
      page.getByRole("heading", { level: 1, name: ZH.notFound.drift.heading }),
    ).toBeVisible();
    await expect(page).toHaveTitle(ZH.notFound.title);
    await expect(
      page.getByRole("link", { name: ZH.notFound.drift.back, exact: true }),
    ).toHaveAttribute("href", "/zh/docs/");
    await expect(page.locator('main nav a[href="/zh/docs/foundations/color/"]')).toContainText(
      routeContent("zh-CN", "/docs/foundations/color").title,
    );
    await page.getByRole("button", { name: ZH.notFound.drift.search, exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("fits 390px with 44px touch targets and no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/does-not-exist/", { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const tileBox = await page.locator("main button[data-shape='surface']").boundingBox();
    expect(tileBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(tileBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    const backBox = await page
      .getByRole("link", { name: EN.notFound.drift.back, exact: true })
      .boundingBox();
    expect(backBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    const stopBox = await page.locator("main nav a").first().boundingBox();
    expect(stopBox?.height ?? 0).toBeGreaterThanOrEqual(44);
  });
});

test.describe("404 Drift reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("tile switches instantly and eyes do not follow the pointer", async ({ page }) => {
    await page.goto("/does-not-exist/", { waitUntil: "networkidle" });
    const tile = page.locator("main button[data-shape='surface']");
    const transition = await tile.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(transition).toBe("0s");
    const box = await page.locator("main").boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.4);
      await page.mouse.move(box.x + box.width * 0.38, box.y + box.height * 0.45);
    }
    expect(await tile.evaluate((el) => el.style.getPropertyValue("--ex"))).toBe("");
    await tile.click();
    await expect(tile).toHaveAttribute("aria-pressed", "true");
  });
});
