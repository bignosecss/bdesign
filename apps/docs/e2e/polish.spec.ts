import { expect, test, type Page } from "@playwright/test";

// The removed spacing.page-max-width shell cap (72rem); the full-bleed shell must exceed it.
const REMOVED_PAGE_MAX_WIDTH = 72 * 16;
const READING_COLUMN_MAX_WIDTH = 48 * 16;

const OVERFLOW_PATHS = [
  "/",
  "/docs/",
  "/docs/getting-started/",
  "/docs/foundations/",
  "/docs/foundations/color/",
  "/docs/foundations/typography/",
  "/docs/foundations/spacing/",
  "/docs/components/",
  "/docs/components/button/",
  "/docs/components/chat/",
  "/docs/components/dialog/",
  "/docs/patterns/ai-chat/",
  "/docs/patterns/forms/",
  "/docs/patterns/feedback/",
  "/docs/resources/design-md/",
  "/docs/resources/changelog/",
  "/does-not-exist/",
];

async function scrollThroughPage(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    window.scrollTo(0, 0);
  });
}

test.describe("production polish", () => {
  test("unknown routes render the 404 page with status 404", async ({ page }) => {
    const response = await page.goto("/does-not-exist/", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(404);

    await expect(page.getByRole("heading", { level: 1, name: "这个页面不存在" })).toBeVisible();
    await expect(page.getByRole("link", { name: "回到文档" })).toHaveAttribute("href", "/docs/");
    await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });

  test("metadata, icons, OG image and sitemap resolve under the base path", async ({
    page,
    request,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "bdesign — 一套能自我验证的设计系统",
    );
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(ogImage).toMatch(/^https:\/\/bdesign\.bignose\.xyz\/opengraph-image\.png\?/);
    expect(ogImage).not.toContain("/bdesign/");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );

    const iconHref = await page.locator('link[rel="icon"]').getAttribute("href");
    expect(iconHref).toMatch(/^\/icon\.svg\?/);
    const iconResponse = await request.get(iconHref ?? "");
    expect(iconResponse.status()).toBe(200);
    expect(iconResponse.headers()["content-type"]).toContain("image/svg+xml");

    const appleHref = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
    expect(appleHref).toMatch(/^\/apple-icon\.png\?/);
    expect((await request.get(appleHref ?? "")).status()).toBe(200);

    const ogResponse = await request.get("/opengraph-image.png");
    expect(ogResponse.status()).toBe(200);

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/</loc>");
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/docs/components/button/</loc>");
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/docs/getting-started/</loc>");
    expect(xml).not.toContain("/bdesign/");

    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await expect(page).toHaveTitle("Button · bdesign");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Button · bdesign",
    );
  });

  test("skip link becomes visible on first Tab and focuses main", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "跳到主要内容" });
    await expect(skip).toBeFocused();
    const clip = await skip.evaluate((node) => getComputedStyle(node).clipPath);
    expect(clip).toBe("none");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#content$/);
    await expect(page.locator("#content")).toBeFocused();
  });

  test("site shells are full-bleed at 1920px", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const path of ["/", "/docs/components/button/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      const widths = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        header: document.querySelector("header > div")?.getBoundingClientRect().width ?? 0,
        footer: document.querySelector("footer > div")?.getBoundingClientRect().width ?? 0,
        main: document.querySelector("main")?.getBoundingClientRect().width ?? 0,
      }));
      expect(widths.header, path).toBeGreaterThan(0);
      expect(Math.abs(widths.header - widths.viewport), `${path} header`).toBeLessThanOrEqual(1);
      expect(widths.footer, path).toBeGreaterThan(0);
      expect(Math.abs(widths.footer - widths.viewport), `${path} footer`).toBeLessThanOrEqual(1);
      expect(widths.main, path).toBeGreaterThan(0);
      expect(widths.main, path).toBeGreaterThan(REMOVED_PAGE_MAX_WIDTH);
    }
  });

  test("docs reading column caps at 48rem, demos stay in it and wide content breaks out", async ({
    page,
  }) => {
    for (const width of [1920, 1440, 1280, 1100, 1024, 768]) {
      await page.setViewportSize({ width, height: 1080 });
      await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
      const layout = await page.evaluate(() => {
        const reading = document.querySelector("[data-reading-column]");
        const demo = document.querySelector("[data-demo-preview]");
        const breakout = document.querySelector("[data-reading-column] .bd-breakout");
        const area = document.querySelector(".bd-reading-area");
        const sidebar = document.querySelector('aside[aria-label="文档导航"]');
        const toc = document.querySelector('aside[aria-label="本页目录"]');
        if (!reading || !demo || !breakout || !area) {
          return {
            readingWidth: 0,
            demoWidth: 0,
            demoEdgesDelta: 9999,
            breakoutWidth: 0,
            areaWidth: 0,
            readingCenterDelta: 9999,
            breakoutCenterDelta: 9999,
            breakoutEdgesDelta: 9999,
            pagefindOnReading: false,
            sidebarVisible: false,
            tocVisible: false,
          };
        }
        const readingBox = reading.getBoundingClientRect();
        const demoBox = demo.getBoundingClientRect();
        const breakoutBox = breakout.getBoundingClientRect();
        const areaBox = area.getBoundingClientRect();
        const areaCenter = areaBox.left + areaBox.width / 2;
        const visible = (node: Element | null) =>
          node !== null && getComputedStyle(node).display !== "none";
        return {
          readingWidth: readingBox.width,
          demoWidth: demoBox.width,
          demoEdgesDelta: Math.max(
            Math.abs(demoBox.left - readingBox.left),
            Math.abs(demoBox.right - readingBox.right),
          ),
          breakoutWidth: breakoutBox.width,
          areaWidth: areaBox.width,
          readingCenterDelta: Math.abs(readingBox.left + readingBox.width / 2 - areaCenter),
          breakoutCenterDelta: Math.abs(breakoutBox.left + breakoutBox.width / 2 - areaCenter),
          breakoutEdgesDelta: Math.max(
            Math.abs(breakoutBox.left - areaBox.left),
            Math.abs(breakoutBox.right - areaBox.right),
          ),
          pagefindOnReading: reading.hasAttribute("data-pagefind-body"),
          sidebarVisible: visible(sidebar),
          tocVisible: visible(toc),
        };
      });

      const label = `${width}px`;
      expect(layout.sidebarVisible, `${label} sidebar`).toBe(width >= 1024);
      expect(layout.tocVisible, `${label} toc`).toBe(width >= 1280);
      expect(layout.readingWidth, label).toBeGreaterThan(0);
      expect(
        Math.abs(layout.readingWidth - Math.min(layout.areaWidth, READING_COLUMN_MAX_WIDTH)),
        label,
      ).toBeLessThanOrEqual(1);
      expect(Math.abs(layout.demoWidth - layout.readingWidth), label).toBeLessThanOrEqual(1);
      expect(layout.demoEdgesDelta, label).toBeLessThanOrEqual(1);
      expect(Math.abs(layout.breakoutWidth - layout.areaWidth), label).toBeLessThanOrEqual(1);
      expect(layout.breakoutCenterDelta, label).toBeLessThanOrEqual(1);
      expect(layout.breakoutEdgesDelta, label).toBeLessThanOrEqual(1);
      expect(layout.readingCenterDelta, label).toBeLessThanOrEqual(1);
      expect(layout.pagefindOnReading, label).toBe(true);
    }
  });

  test("foundations color swatch grids break out at 1920px", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/docs/foundations/color/", { waitUntil: "networkidle" });
    const layout = await page.evaluate(() => {
      const area = document.querySelector(".bd-reading-area")?.getBoundingClientRect();
      const grids = [...document.querySelectorAll(".bd-breakout")].map((node) => {
        const box = node.getBoundingClientRect();
        return { width: box.width, left: box.left, right: box.right };
      });
      return area
        ? { areaWidth: area.width, areaLeft: area.left, areaRight: area.right, grids }
        : { areaWidth: 0, areaLeft: 0, areaRight: 0, grids: [] };
    });
    expect(layout.grids.length).toBeGreaterThanOrEqual(4);
    for (const grid of layout.grids) {
      expect(Math.abs(grid.width - layout.areaWidth)).toBeLessThanOrEqual(1);
      expect(Math.abs(grid.left - layout.areaLeft)).toBeLessThanOrEqual(1);
      expect(Math.abs(grid.right - layout.areaRight)).toBeLessThanOrEqual(1);
    }
  });

  test("key pages load without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    for (const path of [
      "/",
      "/docs/",
      "/docs/getting-started/",
      "/docs/foundations/color/",
      "/docs/components/button/",
      "/docs/patterns/ai-chat/",
      "/docs/patterns/forms/",
      "/docs/patterns/feedback/",
      "/docs/resources/design-md/",
      "/docs/resources/changelog/",
    ]) {
      await page.goto(path, { waitUntil: "networkidle" });
    }
    expect(errors).toEqual([]);
  });
});

test.describe("mobile overflow", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const width of [375, 360]) {
    test(`key pages have no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      for (const path of OVERFLOW_PATHS) {
        await page.goto(path, { waitUntil: "networkidle" });
        await scrollThroughPage(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe("wide overflow", () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test("key pages have no horizontal overflow at 1920px", async ({ page }) => {
    for (const path of OVERFLOW_PATHS) {
      await page.goto(path, { waitUntil: "networkidle" });
      await scrollThroughPage(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});
