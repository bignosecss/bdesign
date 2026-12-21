import { expect, test, type Page } from "@playwright/test";

const OVERFLOW_PATHS = [
  "/bdesign/",
  "/bdesign/docs/",
  "/bdesign/docs/getting-started/",
  "/bdesign/docs/foundations/",
  "/bdesign/docs/foundations/color/",
  "/bdesign/docs/foundations/typography/",
  "/bdesign/docs/foundations/spacing/",
  "/bdesign/docs/components/",
  "/bdesign/docs/components/button/",
  "/bdesign/docs/components/chat/",
  "/bdesign/docs/components/dialog/",
  "/bdesign/docs/patterns/ai-chat/",
  "/bdesign/docs/patterns/forms/",
  "/bdesign/docs/patterns/feedback/",
  "/bdesign/docs/resources/design-md/",
  "/bdesign/does-not-exist/",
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
    const response = await page.goto("/bdesign/does-not-exist/", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(404);

    await expect(page.getByRole("heading", { level: 1, name: "这个页面不存在" })).toBeVisible();
    await expect(page.getByRole("link", { name: "回到文档" })).toHaveAttribute(
      "href",
      "/bdesign/docs/",
    );
    await expect(page.getByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/bdesign/");
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });

  test("metadata, icons, OG image and sitemap resolve under the base path", async ({
    page,
    request,
  }) => {
    await page.goto("/bdesign/", { waitUntil: "networkidle" });

    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "bdesign — 一套能自我验证的设计系统",
    );
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(ogImage).toMatch(/^https:\/\/bignosecss\.github\.io\/bdesign\/opengraph-image\.png\?/);
    expect(ogImage).not.toContain("/bdesign/bdesign/");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );

    const iconHref = await page.locator('link[rel="icon"]').getAttribute("href");
    expect(iconHref).toMatch(/^\/bdesign\/icon\.svg\?/);
    const iconResponse = await request.get(iconHref ?? "");
    expect(iconResponse.status()).toBe(200);
    expect(iconResponse.headers()["content-type"]).toContain("image/svg+xml");

    const appleHref = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
    expect(appleHref).toMatch(/^\/bdesign\/apple-icon\.png\?/);
    expect((await request.get(appleHref ?? "")).status()).toBe(200);

    const ogResponse = await request.get("/bdesign/opengraph-image.png");
    expect(ogResponse.status()).toBe(200);

    const sitemap = await request.get("/bdesign/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain("<loc>https://bignosecss.github.io/bdesign/</loc>");
    expect(xml).toContain(
      "<loc>https://bignosecss.github.io/bdesign/docs/components/button/</loc>",
    );
    expect(xml).toContain("<loc>https://bignosecss.github.io/bdesign/docs/getting-started/</loc>");
    expect(xml).not.toContain("/bdesign/bdesign/");

    await page.goto("/bdesign/docs/components/button/", { waitUntil: "networkidle" });
    await expect(page).toHaveTitle("Button · bdesign");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Button · bdesign",
    );
  });

  test("skip link becomes visible on first Tab and focuses main", async ({ page }) => {
    await page.goto("/bdesign/docs/", { waitUntil: "networkidle" });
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
    for (const path of ["/bdesign/", "/bdesign/docs/components/button/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      const widths = await page.evaluate(() => ({
        viewport: window.innerWidth,
        header: document.querySelector("header > div")?.getBoundingClientRect().width ?? 0,
        footer: document.querySelector("footer > div")?.getBoundingClientRect().width ?? 0,
        main: document.querySelector("main")?.getBoundingClientRect().width ?? 0,
      }));
      expect(widths.header, path).toBeGreaterThan(0);
      expect(Math.abs(widths.header - widths.viewport), `${path} header`).toBeLessThanOrEqual(1);
      expect(widths.footer, path).toBeGreaterThan(0);
      expect(Math.abs(widths.footer - widths.viewport), `${path} footer`).toBeLessThanOrEqual(1);
      expect(widths.main, path).toBeGreaterThan(0);
      expect(widths.main, path).toBeGreaterThan(1152);
    }
  });

  test("docs reading column caps at 48rem and wide content breaks out at 1920px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/bdesign/docs/components/button/", { waitUntil: "networkidle" });
    const layout = await page.evaluate(() => {
      const reading = document.querySelector("[data-reading-column]");
      const breakout = document.querySelector("[data-demo-preview]");
      const area = document.querySelector(".bd-reading-area");
      if (!reading || !breakout || !area) {
        return {
          readingWidth: 0,
          breakoutWidth: 0,
          centerDelta: 9999,
          contained: false,
          pagefindOnReading: false,
        };
      }
      const readingBox = reading.getBoundingClientRect();
      const breakoutBox = breakout.getBoundingClientRect();
      const areaBox = area.getBoundingClientRect();
      return {
        readingWidth: readingBox.width,
        breakoutWidth: breakoutBox.width,
        centerDelta: Math.abs(
          readingBox.left + readingBox.width / 2 - (areaBox.left + areaBox.width / 2),
        ),
        contained: breakoutBox.left >= areaBox.left - 1 && breakoutBox.right <= areaBox.right + 1,
        pagefindOnReading: reading.hasAttribute("data-pagefind-body"),
      };
    });

    expect(layout.readingWidth).toBeGreaterThan(0);
    expect(layout.readingWidth).toBeLessThanOrEqual(768 + 1);
    expect(layout.breakoutWidth).toBeGreaterThan(layout.readingWidth);
    expect(layout.centerDelta).toBeLessThanOrEqual(1);
    expect(layout.contained).toBe(true);
    expect(layout.pagefindOnReading).toBe(true);
  });

  test("key pages load without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    for (const path of [
      "/bdesign/",
      "/bdesign/docs/",
      "/bdesign/docs/getting-started/",
      "/bdesign/docs/foundations/color/",
      "/bdesign/docs/components/button/",
      "/bdesign/docs/patterns/ai-chat/",
      "/bdesign/docs/patterns/forms/",
      "/bdesign/docs/patterns/feedback/",
      "/bdesign/docs/resources/design-md/",
      "/bdesign/docs/resources/changelog/",
    ]) {
      await page.goto(path, { waitUntil: "networkidle" });
    }
    expect(errors).toEqual([]);
  });
});

test.describe("mobile overflow", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("key pages have no horizontal overflow at 375px", async ({ page }) => {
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
