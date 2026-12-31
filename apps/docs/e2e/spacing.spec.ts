import { expect, test } from "@playwright/test";

test.describe("pattern spacing and alignment", () => {
  test("code block header keeps symmetric padding and a centered 28px icon copy action", async ({
    page,
  }) => {
    await page.goto("/docs/components/code-block/", { waitUntil: "networkidle" });
    const block = page.locator("[data-code-block]").first();
    await expect(block).toBeVisible();

    const metrics = await block.evaluate((node) => {
      const header = node.firstElementChild as HTMLElement;
      const button = node.querySelector("button") as HTMLElement;
      const icon = button.querySelector("svg") as Element;
      const box = (el: Element) => el.getBoundingClientRect();
      const headerBox = box(header);
      const buttonBox = box(button);
      const iconBox = box(icon);
      const blockBox = box(node);
      return {
        topGap: buttonBox.top - headerBox.top,
        bottomGap: headerBox.bottom - buttonBox.bottom,
        headerHeight: headerBox.height,
        rightGap: blockBox.right - buttonBox.right,
        buttonWidth: buttonBox.width,
        iconInset: iconBox.left - buttonBox.left,
        centerDelta: Math.abs(
          (iconBox.left + iconBox.right) / 2 - (buttonBox.left + buttonBox.right) / 2,
        ),
        labeled: Boolean(button.querySelector("[data-copy-label]")),
      };
    });

    expect(metrics.headerHeight).toBeCloseTo(44, 1);
    expect(metrics.topGap).toBeCloseTo(metrics.bottomGap, 1);
    expect(metrics.topGap).toBeCloseTo(8, 1);
    expect(metrics.rightGap).toBeCloseTo(8, 1);
    expect(metrics.buttonWidth).toBeCloseTo(28, 1);
    expect(metrics.iconInset).toBeCloseTo(7, 1);
    expect(metrics.centerDelta).toBeLessThanOrEqual(0.5);
    expect(metrics.labeled).toBe(false);
  });

  test("pattern code blocks use the icon-only copy action with a tooltip", async ({ page }) => {
    await page.goto("/docs/patterns/ai/research-answer/", { waitUntil: "networkidle" });
    const block = page.locator("[data-code-block]").first();
    await expect(block).toBeVisible({ timeout: 15_000 });

    const metrics = await block.evaluate((node) => {
      const button = node.querySelector("button") as HTMLElement;
      const icon = button.querySelector("svg") as Element;
      const box = (el: Element) => el.getBoundingClientRect();
      const buttonBox = box(button);
      const iconBox = box(icon);
      const blockBox = box(node);
      return {
        width: buttonBox.width,
        height: buttonBox.height,
        iconInset: iconBox.left - buttonBox.left,
        rightGap: blockBox.right - buttonBox.right,
        radius: parseFloat(getComputedStyle(button).borderRadius),
        labeled: Boolean(button.querySelector("[data-copy-label]")),
        ariaLabel: button.getAttribute("aria-label"),
      };
    });

    expect(metrics.width).toBeCloseTo(28, 1);
    expect(metrics.height).toBeCloseTo(28, 1);
    expect(metrics.iconInset).toBeCloseTo(7, 1);
    expect(metrics.rightGap).toBeCloseTo(8, 1);
    expect(metrics.radius).toBeGreaterThan(metrics.height / 2);
    expect(metrics.labeled).toBe(false);
    expect(metrics.ariaLabel).toBe("Copy code");

    await block.locator("button").first().hover();
    await expect(page.getByRole("tooltip")).toHaveText("Copy code");
  });

  test("text-only Trace and ToolTimeline rows align to the content column", async ({ page }) => {
    await page.goto("/docs/patterns/ai/basic-answer/", { waitUntil: "networkidle" });
    const trace = page.locator("[data-trace]").first();
    await expect(trace).toBeVisible();
    await expect(page.locator("[data-markdown]").first()).toBeVisible();
    await expect(trace.locator("[data-tool-status-mark]")).toHaveCount(0);
    const basic = await trace.evaluate((node) => {
      const markdown = document.querySelector("[data-markdown]") as HTMLElement;
      return {
        traceLeft: node.getBoundingClientRect().left,
        markdownLeft: markdown.getBoundingClientRect().left,
      };
    });
    expect(basic.traceLeft).toBeCloseTo(basic.markdownLeft, 1);

    await page.goto("/docs/patterns/ai/research-answer/", { waitUntil: "networkidle" });
    await expect(page.locator("[data-scenario-phase]").first()).toHaveAttribute(
      "data-scenario-phase",
      "done",
      { timeout: 15_000 },
    );
    const workLogTrigger = page.locator("[data-worklog] button").first();
    await expect(workLogTrigger).toHaveAttribute("aria-expanded", "false");
    await workLogTrigger.click();
    const list = page.locator('ol[aria-label="Research steps"]');
    await expect(list).toBeVisible();
    const timeline = await list.evaluate((node) => {
      const row = node.querySelector("li") as HTMLElement;
      const title = row.firstElementChild as HTMLElement;
      return {
        titleLeft: title.getBoundingClientRect().left,
        rowLeft: row.getBoundingClientRect().left,
      };
    });
    expect(timeline.titleLeft).toBeCloseTo(timeline.rowLeft, 1);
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
      const form = (document.querySelector("form") as HTMLElement).getBoundingClientRect();
      return {
        railWidth: railBox.width,
        railRight: railBox.right,
        regionLeft: regionBox.left,
        leftInset: markdownBox.left - scrollerBox.left,
        rightInset: scrollerBox.right - markdownBox.right,
        titleLeft: trace.getBoundingClientRect().left,
        markdownLeft: markdownBox.left,
        formLeft: form.left,
        formRight: form.right,
        markdownRight: markdownBox.right,
      };
    });

    expect(metrics.railWidth).toBeCloseTo(48, 1);
    expect(metrics.railRight).toBeCloseTo(metrics.regionLeft + metrics.railWidth, 1);
    expect(metrics.leftInset).toBeCloseTo(56, 1);
    expect(metrics.rightInset).toBeCloseTo(56, 1);
    expect(metrics.titleLeft).toBeCloseTo(metrics.markdownLeft, 1);
    expect(metrics.formLeft).toBeCloseTo(metrics.markdownLeft, 1);
    expect(metrics.formRight).toBeCloseTo(metrics.markdownRight, 1);
  });
});
