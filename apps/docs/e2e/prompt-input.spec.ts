import { expect, test, type Locator, type Page } from "@playwright/test";

const PAGE = "/docs/components/prompt-input/";

function demo(page: Page, name: string): Locator {
  return page.locator(`[data-demo-preview="${name}"]`);
}

async function openDemo(page: Page, name: string): Promise<Locator> {
  await page.goto(PAGE, { waitUntil: "networkidle" });
  const preview = demo(page, name);
  await preview.scrollIntoViewIfNeeded();
  await preview.getByRole("textbox", { name: "Message" }).waitFor();
  return preview;
}

test.describe("PromptInput composer", () => {
  test("grows with multiline text and sends with Enter while Shift+Enter adds a line", async ({
    page,
  }) => {
    const preview = await openDemo(page, "Composer");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const initialHeight = (await textarea.boundingBox())?.height ?? 0;
    expect(initialHeight).toBeGreaterThanOrEqual(39);
    expect(initialHeight).toBeLessThanOrEqual(44);
    const shell = preview.locator('[data-part="shell"]');
    await expect(shell).toHaveClass(/rounded-3xl/);
    await expect(shell).toHaveClass(/bg-surface-default/);
    await expect(shell).not.toHaveClass(/shadow-sm/);
    await expect(shell).toHaveCSS("border-top-left-radius", "24px");
    const sendBox = await preview.getByRole("button", { name: "Send" }).boundingBox();
    expect(sendBox?.height).toBeCloseTo(40, 0);
    const textareaBox = await textarea.boundingBox();
    expect(sendBox?.width).toBeCloseTo(40, 0);
    expect(
      Math.abs(
        (textareaBox?.y ?? 0) +
          (textareaBox?.height ?? 0) -
          ((sendBox?.y ?? 0) + (sendBox?.height ?? 0)),
      ),
    ).toBeLessThanOrEqual(2);
    const rowLayout = await preview.locator('[data-part="input-row"]').evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        display: style.display,
        areas: style.gridTemplateAreas,
        alignItems: style.alignItems,
      };
    });
    expect(rowLayout.display).toBe("grid");
    expect(rowLayout.areas).toContain("text");
    expect(rowLayout.areas).toContain("tools");
    expect(rowLayout.alignItems).toBe("end");
    await textarea.click();
    await page.keyboard.type("First line");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("Second line");
    await expect(textarea).toHaveValue("First line\nSecond line");
    await expect(shell).toHaveAttribute("data-multiline", "true");
    const stackedLayout = await preview.locator('[data-part="input-row"]').evaluate((element) => {
      const style = getComputedStyle(element);
      return { areas: style.gridTemplateAreas, columns: style.gridTemplateColumns };
    });
    expect(stackedLayout.areas).toContain("text");
    expect(stackedLayout.areas).toContain("tools");
    expect(stackedLayout.areas).not.toBe(rowLayout.areas);

    for (let line = 3; line <= 8; line += 1) {
      await page.keyboard.press("Shift+Enter");
      await page.keyboard.type(`Line ${line}`);
    }
    const grownHeight = (await textarea.boundingBox())?.height ?? 0;
    expect(grownHeight).toBeGreaterThan(initialHeight + 20);

    await page.keyboard.press("Enter");
    await expect(textarea).toHaveValue("");
    await expect(preview.locator('p[role="status"]')).toContainText("First line");
    await expect(textarea).toBeFocused();
    await expect(shell).not.toHaveAttribute("data-multiline");
  });

  test("switches to the stacked layout immediately without height animation", async ({ page }) => {
    const preview = await openDemo(page, "Composer");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const shell = preview.locator('[data-part="shell"]');
    await textarea.click();
    await page.keyboard.type("One line");
    const before = (await shell.boundingBox())?.height ?? 0;
    await page.keyboard.press("Shift+Enter");
    const started = await shell.evaluate((node) => ({
      animations: node.getAnimations().length,
      height: node.getBoundingClientRect().height,
      multiline: node.getAttribute("data-multiline"),
      overflow: getComputedStyle(node).overflow,
    }));
    expect(started.multiline).toBe("true");
    expect(started.animations).toBe(0);
    expect(started.overflow).not.toBe("clip");
    expect(started.height).toBeGreaterThan(before + 10);
    await page.waitForTimeout(120);
    const settled = await shell.evaluate((node) => node.getBoundingClientRect().height);
    expect(Math.abs(settled - started.height)).toBeLessThanOrEqual(1);
  });

  test("keeps wrapping stable and wraps long unbroken tokens without horizontal overflow", async ({
    page,
  }) => {
    const preview = await openDemo(page, "Composer");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const shell = preview.locator('[data-part="shell"]');
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    const wrappingText = "A long prompt that wraps in the inline row ".repeat(4);
    await textarea.fill(wrappingText);
    await expect(shell).toHaveAttribute("data-multiline", "true");
    await page.waitForTimeout(250);
    await expect(shell).toHaveAttribute("data-multiline", "true");
    await expect(textarea).toHaveValue(wrappingText);

    const longToken = `https://example.com/${"a".repeat(180)}`;
    await textarea.fill(longToken);
    await page.waitForTimeout(250);
    const metrics = await textarea.evaluate((node) => ({
      clientWidth: node.clientWidth,
      scrollWidth: node.scrollWidth,
      overflowX: getComputedStyle(node).overflowX,
      bodyOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
    expect(metrics.overflowX).toBe("hidden");
    expect(metrics.bodyOverflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("sends attachments alone, swaps send for stop, and restores send on stop", async ({
    page,
  }) => {
    const composer = await openDemo(page, "Composer");
    const textarea = composer.getByRole("textbox", { name: "Message" });
    await expect(composer.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();

    await textarea.focus();
    await page.keyboard.press("Enter");
    await expect(composer.locator('p[role="status"]')).toContainText("Sent: attachment only");
    await expect(composer.getByRole("button", { name: "Remove brief.pdf" })).toHaveCount(0);

    await page.goto(PAGE, { waitUntil: "networkidle" });
    const generating = demo(page, "ComposerGenerating");
    await generating.scrollIntoViewIfNeeded();
    const generatingTextarea = generating.getByRole("textbox", { name: "Message" });
    await generatingTextarea.waitFor();
    const form = generating.locator("form");
    await expect(form).toHaveAttribute("aria-busy", "true");
    await expect(generating.getByRole("button", { name: "Stop generating" })).toBeVisible();

    await generatingTextarea.focus();
    await page.keyboard.press("Enter");
    const generatingValue = await generatingTextarea.inputValue();
    expect(generatingValue).toContain("Summarize the battery research");
    expect(generatingValue).toContain("\n");
    await expect(generating.getByRole("button", { name: "Stop generating" })).toBeVisible();

    await generating.getByRole("button", { name: "Stop generating" }).click();
    await expect(form).not.toHaveAttribute("aria-busy");
    await expect(generating.getByRole("button", { name: "Send" })).toBeVisible();
    await expect(generating.getByText("Stopped: Send is back.", { exact: true })).toBeVisible();
  });

  test("ignores IME-confirming Enter before submitting", async ({ page }) => {
    const preview = await openDemo(page, "Composer");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const status = preview.locator('p[role="status"]');
    const initialStatus = await status.textContent();

    await textarea.evaluate((node) => {
      node.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          bubbles: true,
          cancelable: true,
          isComposing: true,
        }),
      );
      node.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          bubbles: true,
          cancelable: true,
          keyCode: 229,
        }),
      );
    });

    await expect(status).toHaveText(initialStatus ?? "");
    await expect(textarea).toHaveValue("");
  });

  test("runs the toolbar attach action and model/effort menu", async ({ page }) => {
    const preview = await openDemo(page, "ComposerToolbar");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const send = preview.getByRole("button", { name: "Send" });
    await expect(send).toBeDisabled();

    await preview.getByRole("button", { name: "Attach files" }).click();
    await expect(preview.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();
    await expect(send).toBeEnabled();

    await preview.getByRole("button", { name: /Model: Wrenfield 2/ }).click();
    const menu = page.getByRole("menu", { name: "Model and effort" });
    await expect(menu).toBeVisible();
    await menu.getByRole("menuitem", { name: "High", exact: true }).click();
    await expect(
      preview.getByRole("button", { name: "Model: Wrenfield 2 · Effort: High" }),
    ).toBeVisible();

    await send.click();
    await expect(preview.locator('p[role="status"]')).toContainText(
      "Sent: attachment only (Wrenfield 2, High)",
    );
    await expect(preview.getByRole("button", { name: "Remove brief.pdf" })).toHaveCount(0);
    await expect(textarea).toBeFocused();
  });

  test("explains errors with role=alert and clears them on edit", async ({ page }) => {
    const preview = await openDemo(page, "ComposerError");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const alert = preview.getByRole("alert");
    await expect(alert).toHaveText("The message could not be sent. Try again.");
    await expect(textarea).toHaveAttribute("aria-invalid", "true");
    await expect(textarea).toHaveAccessibleDescription(
      /The message could not be sent\. Try again\./,
    );
    await expect(preview.locator('[data-part="shell"]')).toHaveClass(/border-error-base/);

    await textarea.press("End");
    await textarea.press("Backspace");
    await expect(alert).toHaveCount(0);
    await expect(textarea).not.toHaveAttribute("aria-invalid");
  });

  test("disables the composer and its shell", async ({ page }) => {
    const preview = await openDemo(page, "ComposerDisabled");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    await expect(textarea).toBeDisabled();
    const send = preview.getByRole("button", { name: "Send" });
    await expect(send).toBeDisabled();
    await expect(send).toHaveClass(/disabled:bg-surface-muted/);
    const shell = preview.locator('[data-part="shell"]');
    await expect(shell).toHaveAttribute("data-disabled", "true");
    await expect(shell).toHaveCSS("opacity", "0.5");
  });

  test("caps long text at five lines and scrolls internally without height transition", async ({
    page,
  }) => {
    const preview = await openDemo(page, "ComposerToolbar");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    await textarea.fill(Array.from({ length: 24 }, (_, index) => `Line ${index + 1}`).join("\n"));

    const metrics = await textarea.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        height: node.getBoundingClientRect().height,
        scrollHeight: node.scrollHeight,
        clientHeight: node.clientHeight,
        lineHeight: Number.parseFloat(style.lineHeight),
        paddingY: Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom),
        overflowY: style.overflowY,
        overflowX: style.overflowX,
        scrollbarWidth: style.scrollbarWidth,
        overscrollBehaviorY: style.overscrollBehaviorY,
        transitionDuration: style.transitionDuration,
        fieldSizing: style.getPropertyValue("field-sizing"),
      };
    });
    const fiveLines = metrics.lineHeight * 5 + metrics.paddingY;
    expect(metrics.height).toBeLessThanOrEqual(fiveLines + 1);
    expect(metrics.height).toBeGreaterThanOrEqual(fiveLines - 1);
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
    expect(metrics.overflowY).toBe("auto");
    expect(metrics.overflowX).toBe("hidden");
    expect(metrics.scrollbarWidth).toBe("thin");
    expect(metrics.overscrollBehaviorY).toBe("contain");
    expect(metrics.transitionDuration).toBe("0s");
    expect(["content", ""]).toContain(metrics.fieldSizing);

    await textarea.evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    await expect(textarea).toHaveAttribute("data-scrolled", "true");
    const scrolled = await textarea.evaluate((node) => ({
      scrollTop: node.scrollTop,
      maskImage: getComputedStyle(node).maskImage,
    }));
    expect(scrolled.scrollTop).toBeGreaterThan(0);
    expect(scrolled.maskImage).toContain("linear-gradient");
    expect(scrolled.maskImage).toContain("24px");
    await textarea.evaluate((node) => {
      node.scrollTop = 0;
    });
    await expect(textarea).not.toHaveAttribute("data-scrolled");
    await expect
      .poll(() => textarea.evaluate((node) => getComputedStyle(node).maskImage))
      .toBe("none");
    await expect(preview.getByRole("button", { name: "Send" })).toBeVisible();
  });

  test("removes icon and attachment motion under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const preview = await openDemo(page, "Composer");
    const sendIcon = preview.locator('button[aria-label="Send"] svg').first();
    const chip = preview.locator('[data-part="shell"] .motion-safe\\:animate-chat-row-in');
    await expect(sendIcon).toHaveCSS("transition-property", "none");
    await expect(chip).toHaveCSS("animation-name", "none");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const shell = preview.locator('[data-part="shell"]');
    await textarea.click();
    await page.keyboard.type("One line");
    const before = (await shell.boundingBox())?.height ?? 0;
    await page.keyboard.press("Shift+Enter");
    const after = await shell.evaluate((node) => ({
      animations: node.getAnimations().length,
      height: node.getBoundingClientRect().height,
      overflow: getComputedStyle(node).overflow,
    }));
    expect(after.animations).toBe(0);
    expect(after.height).toBeGreaterThan(before + 10);
    expect(after.overflow).not.toBe("clip");
  });

  test("loads and interacts with every composer demo without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto(PAGE, { waitUntil: "networkidle" });
    for (const name of [
      "Composer",
      "ComposerGenerating",
      "ComposerToolbar",
      "ComposerError",
      "ComposerDisabled",
    ]) {
      const preview = demo(page, name);
      await preview.scrollIntoViewIfNeeded();
      await expect(preview.getByRole("textbox", { name: "Message" })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});

test.describe("PromptInput on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("uses 16px text, a 56px minimum height and a 24px remove target", async ({ page }) => {
    const preview = await openDemo(page, "Composer");
    const textarea = preview.getByRole("textbox", { name: "Message" });
    const metrics = await textarea.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        height: node.getBoundingClientRect().height,
      };
    });
    expect(metrics.fontSize).toBe("16px");
    expect(metrics.lineHeight).toBe("24px");
    expect(metrics.height).toBeGreaterThanOrEqual(56);

    const sendBox = await preview.getByRole("button", { name: "Send" }).boundingBox();
    expect(sendBox?.width).toBeCloseTo(40, 0);
    expect(sendBox?.height).toBeCloseTo(40, 0);

    const removeBox = await preview.getByRole("button", { name: "Remove brief.pdf" }).boundingBox();
    expect(removeBox?.width ?? 0).toBeGreaterThanOrEqual(24);
    expect(removeBox?.height ?? 0).toBeGreaterThanOrEqual(24);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
