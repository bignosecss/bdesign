import { expect, test, type Page } from "@playwright/test";
import { registry } from "../lib/registry";
import { EN, ZH, routeContent } from "./helpers";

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
  "/docs/components/streaming-text/",
  "/docs/components/artifact-panel/",
  "/docs/patterns/forms/",
  "/docs/patterns/feedback/",
  "/docs/resources/design-md/",
  "/docs/resources/registry/",
  "/docs/resources/changelog/",
  "/does-not-exist/",
];

const ZH_OVERFLOW_PATHS = [
  "/zh/",
  "/zh/docs/",
  "/zh/docs/getting-started/",
  "/zh/docs/foundations/color/",
  "/zh/docs/components/button/",
  "/zh/docs/components/chat/",
  "/zh/docs/components/streaming-text/",
  "/zh/docs/patterns/forms/",
  "/zh/docs/resources/design-md/",
  "/zh/docs/resources/registry/",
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

const LAYOUT_PATHS = [
  "/docs/",
  "/docs/getting-started/",
  "/docs/foundations/",
  "/docs/foundations/color/",
  "/docs/foundations/typography/",
  "/docs/foundations/spacing/",
  "/docs/foundations/radius/",
  "/docs/foundations/elevation/",
  "/docs/foundations/motion/",
  // /docs/components/ is the documented wide catalog shell (72rem, no TOC);
  // catalog.spec.ts covers its column and grid geometry.
  "/docs/components/button/",
  "/docs/components/icon-button/",
  "/docs/components/streaming-text/",
  "/docs/components/artifact-panel/",
  "/docs/components/status-indicator/",
  "/docs/patterns/forms/",
  "/docs/patterns/feedback/",
  "/docs/resources/design-md/",
  "/zh/docs/getting-started/",
  "/zh/docs/components/button/",
  "/zh/docs/foundations/spacing/",
];

const LAYOUT_WIDTHS = [768, 1024, 1100, 1280, 1440, 1920];

async function settleLayout(page: Page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)));
      }),
  );
}

test.describe("production polish", () => {
  test("unknown routes render the 404 page with status 404 and recovery links", async ({
    page,
  }) => {
    const cases = [
      {
        path: "/does-not-exist/",
        heading: EN.notFound.drift.heading,
        back: EN.notFound.drift.back,
        backHref: "/docs/",
        search: EN.notFound.drift.search,
        stopHref: "/docs/foundations/color/",
        stopTitle: routeContent("en", "/docs/foundations/color").title,
      },
      {
        path: "/zh/does-not-exist/",
        heading: ZH.notFound.drift.heading,
        back: ZH.notFound.drift.back,
        backHref: "/zh/docs/",
        search: ZH.notFound.drift.search,
        stopHref: "/zh/docs/foundations/color/",
        stopTitle: routeContent("zh-CN", "/docs/foundations/color").title,
      },
    ];
    for (const entry of cases) {
      const response = await page.goto(entry.path, { waitUntil: "networkidle" });
      expect(response?.status(), entry.path).toBe(404);

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
      await expect(page.getByRole("heading", { level: 1, name: entry.heading })).toBeVisible();
      await expect(page.getByRole("link", { name: entry.back, exact: true })).toHaveAttribute(
        "href",
        entry.backHref,
      );
      await expect(
        page.locator("main").getByRole("button", { name: entry.search, exact: true }),
      ).toBeVisible();
      await expect(page.locator(`main a[href="${entry.stopHref}"]`)).toContainText(entry.stopTitle);
    }
  });

  test("metadata, icons, OG image and sitemap resolve at the site root", async ({
    page,
    request,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "bdesign — a design system that verifies itself",
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://bdesign.bignose.xyz/og-image.png",
    );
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

    const ogResponse = await request.get("/og-image.png");
    expect(ogResponse.status()).toBe(200);
    expect(ogResponse.headers()["content-type"]).toContain("image/png");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect((xml.match(/<loc>/g) ?? []).length).toBe(190);
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/</loc>");
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/zh/</loc>");
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/docs/components/button/</loc>");
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/zh/docs/components/button/</loc>");
    expect(xml).toContain("<loc>https://bdesign.bignose.xyz/docs/getting-started/</loc>");
    expect(xml).toContain(
      'hreflang="x-default" href="https://bdesign.bignose.xyz/docs/getting-started/"',
    );
    expect(xml).not.toContain("/bdesign/");

    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await expect(page).toHaveTitle("Button · bdesign");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Button");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      "https://bdesign.bignose.xyz/docs/components/button/",
    );
  });

  test("skip link becomes visible on first Tab and focuses main", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const skip = page.getByRole("link", { name: "Skip to main content" });
    const hiddenStyle = await skip.evaluate((node) => ({
      clipPath: getComputedStyle(node).clipPath,
      opacity: getComputedStyle(node).opacity,
    }));
    expect(hiddenStyle).toEqual({ clipPath: "inset(50%)", opacity: "0" });
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    const focusedStyle = await skip.evaluate((node) => ({
      clipPath: getComputedStyle(node).clipPath,
      opacity: getComputedStyle(node).opacity,
    }));
    expect(focusedStyle).toEqual({ clipPath: "none", opacity: "1" });
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#content$/);
    await expect(page.locator("#content")).toBeFocused();
  });

  test("site shells are full-bleed at 1920px in both locales", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    for (const path of ["/", "/docs/components/button/", "/zh/", "/zh/docs/components/button/"]) {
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

  test("docs content shares one centered 48rem reading column across viewports", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    expect(LAYOUT_PATHS.length).toBeGreaterThanOrEqual(16);
    for (const path of LAYOUT_PATHS) {
      await page.goto(path, { waitUntil: "networkidle" });
      for (const width of LAYOUT_WIDTHS) {
        await page.setViewportSize({ width, height: 1080 });
        await settleLayout(page);
        const layout = await page.evaluate(() => {
          const column = document.querySelector("[data-reading-column]");
          const area = document.querySelector(".bd-reading-area");
          if (!column || !area) return null;
          const columnBox = column.getBoundingClientRect();
          const areaBox = area.getBoundingClientRect();
          const offenders: Array<{
            tag: string;
            className: string;
            leftOverflow: number;
            rightOverflow: number;
          }> = [];
          for (const element of column.querySelectorAll("*")) {
            const style = getComputedStyle(element);
            if (style.display === "none" || style.visibility === "hidden") continue;
            // Content inside a scrolling or clipping container is allowed to be wider than
            // its viewport; the container itself is still checked.
            let clipped = false;
            for (
              let ancestor = element.parentElement;
              ancestor && ancestor !== column;
              ancestor = ancestor.parentElement
            ) {
              if (getComputedStyle(ancestor).overflowX !== "visible") {
                clipped = true;
                break;
              }
            }
            if (clipped) continue;
            const box = element.getBoundingClientRect();
            if (box.width === 0 || box.height === 0) continue;
            const leftOverflow = columnBox.left - box.left;
            const rightOverflow = box.right - columnBox.right;
            if (leftOverflow > 1 || rightOverflow > 1) {
              offenders.push({
                tag: element.tagName.toLowerCase(),
                className: typeof element.className === "string" ? element.className : "",
                leftOverflow: Math.round(leftOverflow),
                rightOverflow: Math.round(rightOverflow),
              });
              if (offenders.length === 5) break;
            }
          }
          return {
            areaWidth: areaBox.width,
            columnWidth: columnBox.width,
            columnCenterDelta: Math.abs(
              columnBox.left + columnBox.width / 2 - (areaBox.left + areaBox.width / 2),
            ),
            breakoutCount: document.querySelectorAll(".bd-breakout").length,
            offenders,
            pageOverflow:
              document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });

        const label = `${path} @ ${width}px`;
        expect(layout, `${label} reading column`).not.toBeNull();
        if (!layout) continue;
        expect(layout.areaWidth, label).toBeGreaterThan(0);
        expect(
          Math.abs(layout.columnWidth - Math.min(layout.areaWidth, READING_COLUMN_MAX_WIDTH)),
          label,
        ).toBeLessThanOrEqual(1);
        expect(layout.columnCenterDelta, label).toBeLessThanOrEqual(1);
        expect(layout.breakoutCount, `${label} removed breakout utility`).toBe(0);
        expect(
          layout.offenders,
          `${label} elements outside the reading column: ${JSON.stringify(layout.offenders)}`,
        ).toEqual([]);
        expect(layout.pageOverflow, `${label} page overflow`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("definition term text never overlaps its description on any component page", async ({
    page,
  }) => {
    test.setTimeout(150_000);
    const pages = registry.filter((entry) =>
      ["variants", "sizes", "tones", "states", "parts"].some(
        (key) => Object.keys((entry.meta[key] as Record<string, string> | undefined) ?? {}).length,
      ),
    );
    const zhSample = ["button", "field", "dialog", "questionnaire", "chip", "toast"];
    const targets = [
      ...pages.map((entry) => ({ path: `/docs/components/${entry.slug}/`, width: 0 })),
      ...zhSample
        .map((slug) => `/zh/docs/components/${slug}/`)
        .flatMap((path) => [1280, 375].map((width) => ({ path, width }))),
    ];
    const failures: string[] = [];
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 900 });
      for (const target of targets) {
        if (target.width !== 0 && target.width !== width) continue;
        const path = target.path;
        await page.goto(path, { waitUntil: "domcontentloaded" });
        const overlaps = await page.evaluate(() => {
          const out: string[] = [];
          for (const dt of document.querySelectorAll("main dt")) {
            const dd = dt.nextElementSibling;
            if (!dd || dd.tagName !== "DD") continue;
            const range = document.createRange();
            range.selectNodeContents(dt);
            const textRight = Math.max(...Array.from(range.getClientRects(), (rect) => rect.right));
            if (
              dt.scrollWidth > dt.clientWidth + 1 ||
              textRight > dd.getBoundingClientRect().left - 1
            ) {
              out.push(dt.textContent?.trim() ?? "");
            }
          }
          return out;
        });
        for (const name of overlaps) failures.push(`${path} @ ${width}px: ${name}`);
      }
    }
    expect(failures).toEqual([]);
  });

  test("reading column reserves the TOC track before the TOC renders", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await settleLayout(page);

    const column = page.locator("[data-reading-column]");
    const toc = page.locator('aside[aria-label="On this page"]');
    await expect(toc).toBeVisible();
    const withToc = await column.boundingBox();
    expect(withToc).not.toBeNull();

    // Removing the TOC mimics it streaming in after the article: the reserved grid
    // track must keep the centered reading column in place.
    await toc.evaluate((element) => element.remove());
    await settleLayout(page);
    const withoutToc = await column.boundingBox();
    expect(withoutToc).not.toBeNull();
    if (!withToc || !withoutToc) return;

    expect(Math.abs(withoutToc.x - withToc.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(withoutToc.width - withToc.width)).toBeLessThanOrEqual(1);
  });

  test("wide code and tables scroll inside the reading column at 1920px", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const layout = await page.evaluate(() => {
      const column = document.querySelector("[data-reading-column]");
      if (!column) return null;
      const columnBox = column.getBoundingClientRect();
      const shiki = column.querySelector(".shiki");
      const codeBlock = shiki?.closest(".overflow-hidden");
      const tableWrapper = column.querySelector("table")?.parentElement;
      const box = (node: Element | null | undefined) => {
        if (!node) return null;
        const rect = node.getBoundingClientRect();
        return { width: rect.width, left: rect.left, right: rect.right };
      };
      return {
        column: box(column),
        codeBlock: box(codeBlock),
        shiki: box(shiki),
        shikiOverflowX: shiki ? getComputedStyle(shiki).overflowX : "",
        tableWrapper: box(tableWrapper),
        tableOverflowX: tableWrapper ? getComputedStyle(tableWrapper).overflowX : "",
        columnRight: columnBox.right,
      };
    });

    expect(layout).not.toBeNull();
    if (!layout?.column) return;
    expect(layout.column.width).toBeCloseTo(READING_COLUMN_MAX_WIDTH, 0);
    expect(layout.codeBlock, "Do/Don't code frame").not.toBeNull();
    expect(layout.tableWrapper, "props table wrapper").not.toBeNull();
    if (layout.codeBlock) {
      expect(Math.abs(layout.codeBlock.width - layout.column.width)).toBeLessThanOrEqual(1);
    }
    if (layout.shiki) {
      expect(layout.shikiOverflowX).toBe("auto");
      expect(layout.shiki.right).toBeLessThanOrEqual(layout.columnRight + 1);
    }
    if (layout.tableWrapper) {
      expect(layout.tableOverflowX).toBe("auto");
      expect(Math.abs(layout.tableWrapper.width - layout.column.width)).toBeLessThanOrEqual(1);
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
      "/docs/components/streaming-text/",
      "/docs/components/status-indicator/",
      "/docs/patterns/forms/",
      "/docs/patterns/feedback/",
      "/docs/resources/design-md/",
      "/docs/resources/changelog/",
      "/zh/",
      "/zh/docs/",
      "/zh/docs/components/button/",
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

    test(`Chinese key pages have no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      for (const path of ZH_OVERFLOW_PATHS) {
        await page.goto(path, { waitUntil: "networkidle" });
        await scrollThroughPage(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0);
      }
    });

    test(`component Installation Manual has no horizontal overflow at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 812 });
      for (const path of [
        "/docs/components/button/",
        "/docs/components/chat/",
        "/docs/components/message/",
        "/zh/docs/components/button/",
      ]) {
        await page.goto(path, { waitUntil: "networkidle" });
        const installation = page.locator("[data-installation]");
        await installation.getByRole("tab", { name: "Manual", exact: true }).click();
        const expanders = installation.locator(
          "[data-install-file] button[aria-expanded], [data-install-style] button[aria-expanded]",
        );
        for (let index = 0; index < (await expanders.count()); index += 1) {
          const toggle = expanders.nth(index);
          if ((await toggle.getAttribute("aria-expanded")) === "false") await toggle.click();
        }
        await scrollThroughPage(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${path} Manual @ ${width}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});

test.describe("wide overflow", () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test("key pages have no horizontal overflow at 1920px", async ({ page }) => {
    for (const path of [...OVERFLOW_PATHS, ...ZH_OVERFLOW_PATHS]) {
      await page.goto(path, { waitUntil: "networkidle" });
      await scrollThroughPage(page);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});
