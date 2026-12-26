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
    expect(initialHeight).toBeGreaterThanOrEqual(47);

    await textarea.click();
    await page.keyboard.type("First line");
    await page.keyboard.press("Shift+Enter");
    await page.keyboard.type("Second line");
    await expect(textarea).toHaveValue("First line\nSecond line");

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
    await expect(preview.getByRole("button", { name: "Send" })).toBeDisabled();
    const shell = preview.locator('[data-part="shell"]');
    await expect(shell).toHaveAttribute("data-disabled", "true");
    await expect(shell).toHaveCSS("opacity", "0.5");
  });

  test("caps long text at 208px and scrolls internally without height transition", async ({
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
        overflowY: style.overflowY,
        transitionDuration: style.transitionDuration,
        fieldSizing: style.getPropertyValue("field-sizing"),
      };
    });
    expect(metrics.height).toBeLessThanOrEqual(209);
    expect(metrics.height).toBeGreaterThanOrEqual(207);
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
    expect(metrics.overflowY).toBe("auto");
    expect(metrics.transitionDuration).toBe("0s");
    expect(["content", ""]).toContain(metrics.fieldSizing);
    await expect(preview.getByRole("button", { name: "Send" })).toBeVisible();
  });

  test("removes icon and attachment motion under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const preview = await openDemo(page, "Composer");
    const sendIcon = preview.locator('button[aria-label="Send"] svg').first();
    const chip = preview.locator('[data-part="shell"] .motion-safe\\:animate-chat-row-in');
    await expect(sendIcon).toHaveCSS("transition-property", "none");
    await expect(chip).toHaveCSS("animation-name", "none");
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
