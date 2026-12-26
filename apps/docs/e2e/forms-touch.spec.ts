import { expect, test, type Locator } from "@playwright/test";

function readMetrics(locator: Locator) {
  return locator.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      clientHeight: node.clientHeight,
      scrollHeight: node.scrollHeight,
    };
  });
}

test.describe("form controls on a coarse pointer", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("Input uses 16px text at both sizes without clipping", async ({ page }) => {
    await page.goto("/docs/components/input/", { waitUntil: "networkidle" });
    const preview = page.locator('[data-demo-preview="Sizes"]');
    for (const name of ["Small", "Default"]) {
      const metrics = await readMetrics(preview.getByRole("textbox", { name }));
      expect(metrics.fontSize, name).toBe("16px");
      expect(metrics.lineHeight, name).toBe("24px");
      expect(metrics.clientHeight, name).toBeGreaterThanOrEqual(24);
      expect(metrics.scrollHeight, name).toBeLessThanOrEqual(metrics.clientHeight + 1);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });

  test("Textarea uses 16px text without clipping", async ({ page }) => {
    await page.goto("/docs/components/textarea/", { waitUntil: "networkidle" });
    const preview = page.locator('[data-demo-preview="Basic"]');
    const metrics = await readMetrics(preview.getByRole("textbox", { name: "Notes" }));
    expect(metrics.fontSize).toBe("16px");
    expect(metrics.lineHeight).toBe("24px");
    expect(metrics.clientHeight).toBeGreaterThanOrEqual(96);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);
  });
});
