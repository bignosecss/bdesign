import { expect, test } from "@playwright/test";

test.describe("pattern spacing and alignment", () => {
  test("code block header keeps symmetric padding and 8px copy spacing", async ({ page }) => {
    await page.goto("/docs/components/code-block/", { waitUntil: "networkidle" });
    const block = page.locator("[data-code-block]").first();
    await expect(block).toBeVisible();

    const metrics = await block.evaluate((node) => {
      const header = node.firstElementChild as HTMLElement;
      const button = node.querySelector("button") as HTMLElement;
      const icon = button.querySelector("svg") as Element;
      const label = button.querySelector("[data-copy-label]") as HTMLElement;
      const box = (el: Element) => el.getBoundingClientRect();
      const headerBox = box(header);
      const buttonBox = box(button);
      const iconBox = box(icon);
      const labelBox = box(label);
      const blockBox = box(node);
      return {
        topGap: buttonBox.top - headerBox.top,
        bottomGap: headerBox.bottom - buttonBox.bottom,
        headerHeight: headerBox.height,
        rightGap: blockBox.right - buttonBox.right,
        iconInset: iconBox.left - buttonBox.left,
        labelInset: buttonBox.right - labelBox.right,
        iconToLabel: labelBox.left - iconBox.right,
        centerDelta: Math.abs(
          (iconBox.left + labelBox.right) / 2 - (buttonBox.left + buttonBox.right) / 2,
        ),
      };
    });

    expect(metrics.headerHeight).toBeCloseTo(40, 1);
    expect(metrics.topGap).toBeCloseTo(metrics.bottomGap, 1);
    expect(metrics.topGap).toBeCloseTo(6, 1);
    expect(metrics.rightGap).toBeCloseTo(16, 1);
    expect(metrics.iconInset).toBeCloseTo(8, 1);
    expect(metrics.labelInset).toBeCloseTo(8, 1);
    expect(metrics.iconToLabel).toBeCloseTo(8, 1);
    expect(metrics.centerDelta).toBeLessThanOrEqual(0.5);
  });

  test("pattern code blocks use matched copy labels with real 8px padding", async ({ page }) => {
    await page.goto("/docs/patterns/ai/research-answer/", { waitUntil: "networkidle" });
    const block = page.locator("[data-code-block]").first();
    await expect(block).toBeVisible({ timeout: 15_000 });

    const metrics = await block.evaluate((node) => {
      const button = node.querySelector("button") as HTMLElement;
      const icon = button.querySelector("svg") as Element;
      const label = button.querySelector("[data-copy-label]") as HTMLElement;
      const box = (el: Element) => el.getBoundingClientRect();
      const buttonBox = box(button);
      const iconBox = box(icon);
      const labelBox = box(label);
      const blockBox = box(node);
      return {
        label: label.textContent,
        iconInset: iconBox.left - buttonBox.left,
        labelInset: buttonBox.right - labelBox.right,
        iconToLabel: labelBox.left - iconBox.right,
        rightGap: blockBox.right - buttonBox.right,
        radius: parseFloat(getComputedStyle(button).borderRadius),
        height: buttonBox.height,
      };
    });

    expect(metrics.label).toBe("Copy code");
    expect(metrics.iconInset).toBeCloseTo(8, 1);
    expect(metrics.labelInset).toBeCloseTo(8, 1);
    expect(metrics.iconToLabel).toBeCloseTo(8, 1);
    expect(metrics.rightGap).toBeCloseTo(16, 1);
    expect(metrics.radius).toBeGreaterThan(metrics.height / 2);
  });

  test("Trace and ToolTimeline marks align to the content column", async ({ page }) => {
    await page.goto("/docs/patterns/ai/basic-answer/", { waitUntil: "networkidle" });
    const trace = page.locator("[data-trace]").first();
    await expect(trace).toBeVisible();
    await expect(page.locator("[data-markdown]").first()).toBeVisible();
    const basic = await trace.evaluate((node) => {
      const icon = node.querySelector("[data-tool-status-mark]") as HTMLElement;
      const markdown = document.querySelector("[data-markdown]") as HTMLElement;
      return {
        iconLeft: icon.getBoundingClientRect().left,
        traceLeft: node.getBoundingClientRect().left,
        markdownLeft: markdown.getBoundingClientRect().left,
      };
    });
    expect(basic.iconLeft).toBeCloseTo(basic.traceLeft, 1);
    expect(basic.iconLeft).toBeCloseTo(basic.markdownLeft, 1);

    await page.goto("/docs/patterns/ai/research-answer/", { waitUntil: "networkidle" });
    const list = page.locator('ol[aria-label="Research steps"]');
    await expect(list).toBeVisible();
    const timeline = await list.evaluate((node) => {
      const row = node.querySelector("li") as HTMLElement;
      const mark = row.querySelector("span") as HTMLElement;
      return {
        markLeft: mark.getBoundingClientRect().left,
        rowLeft: row.getBoundingClientRect().left,
      };
    });
    expect(timeline.markLeft).toBeCloseTo(timeline.rowLeft, 1);
  });

  test("long conversation reserves a compact rail gutter and aligns transcript with composer", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/long-conversation/", { waitUntil: "networkidle" });
    const markdown = page.locator("[data-markdown]").first();
    await expect(markdown).toBeVisible();
    await expect(page.locator("form").first()).toBeVisible();

    const metrics = await page.evaluate(() => {
      const region = document.querySelector('[role="region"]') as HTMLElement;
      const scroller = region.parentElement as HTMLElement;
      const rail = document.querySelector("[data-message-rail-group]") as HTMLElement;
      const railBox = rail.getBoundingClientRect();
      const scrollerBox = scroller.getBoundingClientRect();
      const regionBox = region.getBoundingClientRect();
      const markdownBox = (
        document.querySelector("[data-markdown]") as HTMLElement
      ).getBoundingClientRect();
      const trace = document.querySelector("[data-trace]") as HTMLElement;
      const icon = trace.querySelector("[data-tool-status-mark]") as HTMLElement;
      const form = (document.querySelector("form") as HTMLElement).getBoundingClientRect();
      return {
        railWidth: railBox.width,
        railRight: railBox.right,
        regionLeft: regionBox.left,
        leftInset: markdownBox.left - scrollerBox.left,
        rightInset: scrollerBox.right - markdownBox.right,
        iconLeft: icon.getBoundingClientRect().left,
        markdownLeft: markdownBox.left,
        formLeft: form.left,
        formRight: form.right,
        markdownRight: markdownBox.right,
      };
    });

    expect(metrics.railWidth).toBeCloseTo(48, 1);
    expect(metrics.railRight).toBeCloseTo(metrics.regionLeft, 1);
    expect(metrics.leftInset).toBeCloseTo(56, 1);
    expect(metrics.rightInset).toBeCloseTo(56, 1);
    expect(metrics.iconLeft).toBeCloseTo(metrics.markdownLeft, 1);
    expect(metrics.formLeft).toBeCloseTo(metrics.markdownLeft, 1);
    expect(metrics.formRight).toBeCloseTo(metrics.markdownRight, 1);
  });
});
