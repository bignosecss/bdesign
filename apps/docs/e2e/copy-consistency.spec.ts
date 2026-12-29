import { expect, test, type Page } from "@playwright/test";

const COMPACT = '[data-copy-size="compact"]';

async function settledColor(locator: import("@playwright/test").Locator) {
  await locator.page().waitForTimeout(220);
  return locator.evaluate((node) => getComputedStyle(node).color);
}

async function tokenColors(page: Page) {
  return page.evaluate(() => {
    const probe = (className: string) => {
      const node = document.createElement("span");
      node.className = className;
      node.style.position = "absolute";
      node.style.visibility = "hidden";
      document.body.appendChild(node);
      const color = getComputedStyle(node).color;
      node.remove();
      return color;
    };
    return {
      accent: probe("text-accent-text"),
      error: probe("text-error-base"),
      secondary: probe("text-content-secondary"),
    };
  });
}

test.describe("copy controls share one contract", () => {
  test("compact copy controls share size, spacing, glyph and idle ink across docs, previews and package components", async ({
    page,
  }) => {
    for (const path of ["/docs/components/button/", "/docs/components/terminal/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      const colors = await tokenColors(page);
      const controls = page.locator(`${COMPACT}:visible`);
      expect(await controls.count(), path).toBeGreaterThan(3);
      if (path.includes("terminal")) {
        await expect(
          page.locator("[data-terminal] [data-copy-size='compact']").first(),
        ).toBeVisible();
      }
      const metrics = await controls.evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          const style = getComputedStyle(node);
          const glyph = node.querySelector("svg")?.getBoundingClientRect();
          return {
            state: node.getAttribute("data-copy-state"),
            width: box.width,
            height: box.height,
            radius: parseFloat(style.borderRadius),
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            gap: style.gap,
            paddingLeft: style.paddingLeft,
            paddingRight: style.paddingRight,
            color: style.color,
            transitionProperty: style.transitionProperty,
            iconWidth: glyph?.width ?? 0,
            iconHeight: glyph?.height ?? 0,
            labeled: Boolean(node.querySelector(".grid.justify-items-center")),
          };
        }),
      );
      for (const item of metrics) {
        expect(item.height, path).toBeCloseTo(28, 0);
        expect(item.iconWidth, path).toBeCloseTo(14, 0);
        expect(item.iconHeight, path).toBeCloseTo(14, 0);
        expect(item.fontSize, path).toBe("12px");
        expect(item.fontWeight, path).toBe("600");
        expect(item.radius, path).toBeGreaterThanOrEqual(14);
        expect(item.transitionProperty, path).not.toContain("all");
        expect(item.state, path).toBe("idle");
        expect(item.color, path).toBe(colors.secondary);
        if (item.labeled) {
          expect(item.gap, path).toBe("6px");
          expect(item.paddingLeft, path).toBe("8px");
          expect(item.paddingRight, path).toBe("8px");
        } else {
          expect(item.width, path).toBeCloseTo(28, 0);
          expect(item.paddingLeft, path).toBe("0px");
          expect(item.paddingRight, path).toBe("0px");
        }
      }
    }
  });

  test("copied feedback is accent text, swaps the glyph and holds width in docs, preview and package controls", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const colors = await tokenColors(page);

    const preview = page.locator('[data-demo-preview="Filled"]');
    const previewCopy = preview.locator(`${COMPACT}:visible`);
    const before = await previewCopy.boundingBox();
    await previewCopy.click();
    await expect(previewCopy).toHaveAttribute("data-copy-state", "copied");
    await expect(previewCopy).toContainText("Copied");
    expect(await settledColor(previewCopy)).toBe(colors.accent);
    const after = await previewCopy.boundingBox();
    expect(Math.abs((after?.width ?? 0) - (before?.width ?? 0))).toBeLessThanOrEqual(0.5);
    await expect(preview.getByRole("status")).toHaveText("Copied");

    await preview.getByRole("tab", { name: "Code" }).click();
    await expect(preview.getByRole("tabpanel", { name: "Preview" })).toBeHidden();
    const codeCopy = preview.getByRole("tabpanel", { name: "Code" }).locator(`${COMPACT}:visible`);
    await expect(codeCopy).toHaveCount(1);
    await expect(codeCopy).toHaveAttribute("data-copy-state", "idle");
    await codeCopy.click();
    await expect(codeCopy).toHaveAttribute("data-copy-state", "copied");
    expect(await settledColor(codeCopy)).toBe(colors.accent);

    await page.goto("/docs/components/terminal/", { waitUntil: "networkidle" });
    const packageCopy = page.locator("[data-terminal] button[data-copy-state]").first();
    await packageCopy.click();
    await expect(packageCopy).toHaveAttribute("data-copy-state", "copied");
    await expect(packageCopy).toHaveAccessibleName("Copied: Copy command");
    expect(await settledColor(packageCopy)).toBe(colors.accent);
  });

  test("failed feedback shows a visible failed label, error glyph and error ink without disabling retry", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator.clipboard, "writeText", {
        configurable: true,
        value: () => Promise.reject(new Error("denied")),
      });
    });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const colors = await tokenColors(page);
    const usage = page.locator("[data-usage-snippet]");
    const copy = usage.locator(`${COMPACT}:visible`);
    const before = await copy.boundingBox();
    await copy.click();
    await expect(copy).toHaveAttribute("data-copy-state", "failed");
    await expect(copy).toContainText("Copy failed");
    expect(await settledColor(copy)).toBe(colors.error);
    expect(await copy.locator("svg circle").count()).toBeGreaterThanOrEqual(1);
    expect(await copy.isEnabled()).toBe(true);
    const after = await copy.boundingBox();
    expect(Math.abs((after?.width ?? 0) - (before?.width ?? 0))).toBeLessThanOrEqual(0.5);
    await expect(usage.getByRole("status")).toHaveText("Copy failed");

    await page.goto("/docs/components/terminal/", { waitUntil: "networkidle" });
    const packageCopy = page.locator("[data-terminal] button[data-copy-state]").first();
    await packageCopy.click();
    await expect(packageCopy).toHaveAttribute("data-copy-state", "failed");
    await expect(packageCopy).toContainText("Copy failed");
    expect(await settledColor(packageCopy)).toBe(colors.error);
    expect(await packageCopy.isEnabled()).toBe(true);
  });

  test("page-level copy buttons keep Button md geometry and role ink while sharing labels and glyphs", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const pageCopy = page.locator('[data-copy-page] [data-copy-size="button"]');
    const idle = await pageCopy.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return { height: box.height, color: style.color, gap: style.gap };
    });
    expect(idle.height).toBeCloseTo(48, 0);
    expect(idle.gap).toBe("8px");
    const before = await pageCopy.boundingBox();
    await pageCopy.click();
    await expect(pageCopy).toHaveAttribute("data-copy-state", "copied");
    await expect(pageCopy).toContainText("Copied");
    const after = await pageCopy.boundingBox();
    expect(Math.abs((after?.width ?? 0) - (before?.width ?? 0))).toBeLessThanOrEqual(0.5);
    expect(await settledColor(pageCopy)).toBe(idle.color);

    await page.goto("/docs/resources/design-md/", { waitUntil: "networkidle" });
    const designCopy = page.getByRole("button", { name: "Copy DESIGN.md", exact: true });
    await expect(designCopy).toHaveAttribute("data-copy-size", "button");
    const designMetrics = await designCopy.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return { height: box.height, gap: getComputedStyle(node).gap };
    });
    expect(designMetrics.height).toBeCloseTo(48, 0);
    expect(designMetrics.gap).toBe("8px");
  });
});

test("token swatches share copied ink and status feedback through the docs copy hook", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/", { waitUntil: "networkidle" });
  const token = page.locator('[data-showcase="token"]');
  const swatch = token.getByRole("button", {
    name: "Copy CSS variable accent.base (--accent-base)",
  });
  await swatch.click();
  await expect(token.getByRole("status")).toHaveText("Copied --accent-base");
  await expect(swatch.locator(".text-accent-text")).toHaveCount(1);
});

test("reduced motion swaps copy feedback without a color transition", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
  const colors = await tokenColors(page);
  const copy = page.locator("[data-usage-snippet]").locator(`${COMPACT}:visible`);
  await copy.click();
  await expect(copy).toHaveAttribute("data-copy-state", "copied");
  expect(await copy.evaluate((node) => getComputedStyle(node).color)).toBe(colors.accent);
  const transition = await copy.evaluate((node) => {
    const style = getComputedStyle(node);
    return { property: style.transitionProperty, duration: style.transitionDuration };
  });
  expect(
    transition.property === "none" ||
      transition.duration.split(",").every((part) => Number.parseFloat(part) === 0),
  ).toBe(true);
});

test.describe("copy contract on coarse pointers", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("compact copy targets grow to 44px for labelled and icon-only controls", async ({
    page,
  }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const controls = page.locator(`${COMPACT}:visible`);
    expect(await controls.count()).toBeGreaterThan(3);
    for (const box of await controls.evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    )) {
      expect(box.height).toBeGreaterThanOrEqual(43.5);
    }

    const preview = page.locator('[data-demo-preview="Filled"]');
    await preview.getByRole("tab", { name: "Code" }).click();
    await expect(preview.getByRole("tabpanel", { name: "Preview" })).toBeHidden();
    const iconCopy = preview.getByRole("tabpanel", { name: "Code" }).locator(`${COMPACT}:visible`);
    await expect(iconCopy).toHaveCount(1);
    const iconBox = await iconCopy.boundingBox();
    expect(iconBox?.width).toBeGreaterThanOrEqual(43.5);
    expect(iconBox?.height).toBeGreaterThanOrEqual(43.5);

    await page.goto("/docs/components/terminal/", { waitUntil: "networkidle" });
    const packageCopy = page.locator("[data-terminal] [data-copy-size='compact']").first();
    const packageBox = await packageCopy.boundingBox();
    expect(packageBox?.height).toBeGreaterThanOrEqual(43.5);
  });
});
