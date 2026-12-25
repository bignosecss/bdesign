import { expect, test, type Locator } from "@playwright/test";

const PAGE = "/docs/components/ask-user-question/";

/** Click the visible row label; the native input itself is visually hidden. */
async function pick(form: Locator, label: string) {
  await form.locator("[data-ask-user-question-option]").filter({ hasText: label }).click();
}

test.describe("AskUserQuestion", () => {
  test("selects a single choice, submits it, and can be dismissed", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const preview = page.getByRole("region", { name: "SingleChoice example" });
    const form = preview.getByRole("form", { name: "Battery angle question" });
    await expect(form).toBeVisible();

    await pick(form, "Battery life in cold weather");
    const newsletter = form.getByRole("radio", { name: /Battery life in cold weather/ });
    await expect(newsletter).toBeChecked();
    await expect(form.locator('[data-selected="true"]')).toContainText(
      "Battery life in cold weather",
    );

    // Digit shortcuts pick options when focus is not inside a text field.
    await form.locator("[data-ask-user-question-title]").focus();
    await page.keyboard.press("3");
    await expect(form.getByRole("radio", { name: /Repair cost and longevity/ })).toBeChecked();

    await form.getByRole("button", { name: "Send answer" }).click();
    await expect(preview.getByText("Answer sent")).toBeVisible();
    await expect(preview.getByText("Repair cost and longevity")).toBeVisible();

    await preview.getByRole("button", { name: "Ask again" }).click();
    await preview.getByRole("button", { name: "Dismiss question" }).click();
    await expect(
      preview.getByRole("paragraph").filter({ hasText: "Question dismissed" }),
    ).toBeVisible();
  });

  test("auto-advances single-select, keeps multi-select drafts across collapse, and submits one batch", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const form = page.getByRole("form", { name: "Campaign questions" });
    await pick(form, "Newsletter");
    await expect(form.getByText("2 / 2")).toBeVisible();
    await expect(form.getByText("Which topics should the drafts cover?")).toBeFocused();

    await pick(form, "Battery life in cold weather");
    await pick(form, "Repair costs");
    await form.getByRole("textbox", { name: "Other answer" }).fill("Safety");

    await form.getByRole("button", { name: "Collapse question" }).click();
    await expect(form.getByRole("button", { name: "Expand question" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(form.getByRole("checkbox", { name: "Repair costs" })).toBeHidden();
    await form.getByRole("button", { name: "Expand question" }).click();
    await expect(form.getByRole("checkbox", { name: "Repair costs" })).toBeChecked();
    await expect(form.getByRole("textbox", { name: "Other answer" })).toHaveValue("Safety");

    await form.getByRole("button", { name: "Send answers" }).click();
    await expect(page.getByText("Answer sent")).toBeVisible();
    await expect(
      page.getByText("Battery life in cold weather, Repair costs, Other: Safety"),
    ).toBeVisible();
  });

  test("reports an incomplete answer, skips, goes Back, and resubmits", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const form = page.getByRole("form", { name: "Campaign questions" });
    await form.getByRole("button", { name: "Next" }).click();
    await expect(form.getByRole("status")).toHaveText("Choose an option or write an answer first.");
    await expect(form.getByRole("radio", { name: /^Newsletter/ })).toBeFocused();

    await form.getByRole("button", { name: "Skip" }).click();
    await expect(form.getByText("2 / 2")).toBeVisible();
    await form.getByRole("button", { name: "Back" }).click();
    await expect(form.getByText("1 / 2")).toBeVisible();

    // The skipped question can be answered again after Back.
    await pick(form, "YouTube");
    await expect(form.getByText("2 / 2")).toBeVisible();
    await pick(form, "Charging habits");
    await form.getByRole("button", { name: "Send answers" }).click();
    await expect(page.getByText("Answer sent")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "YouTube" })).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: "Charging habits" })).toBeVisible();
  });

  test("submits a free-text-only question with Enter", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const form = page.getByRole("form", { name: "Research brief question" });
    const textarea = form.getByRole("textbox", { name: "Your answer" });
    await textarea.fill("Focus on European commuters");
    await textarea.press("Enter");
    await expect(page.getByText("Answer sent")).toBeVisible();
    await expect(page.getByText("Other: Focus on European commuters")).toBeVisible();
  });

  test("documents the recording on the AskUserQuestion page", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: "Recording: question card", level: 2 }),
    ).toBeVisible();

    const video = page.getByLabel("AskUserQuestion interaction recording");
    await video.scrollIntoViewIfNeeded();
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute(
      "poster",
      "/media/ask-user-question/ask-user-question-poster.png",
    );
    await expect(video.locator("source")).toHaveAttribute(
      "src",
      "/media/ask-user-question/ask-user-question-12s.mp4",
    );
  });

  test("uses no color or rotate transitions under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const form = page.getByRole("form", { name: "Campaign questions" });
    const optionTransition = await form
      .locator("[data-ask-user-question-option]")
      .first()
      .evaluate((node) => getComputedStyle(node).transitionProperty);
    expect(optionTransition).toBe("none");

    const chevronTransition = await form
      .getByRole("button", { name: "Collapse question" })
      .locator("svg")
      .evaluate((node) => getComputedStyle(node).transitionProperty);
    expect(chevronTransition).toBe("none");
  });

  test("moves the collapse chevron with the state-change token", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const form = page.getByRole("form", { name: "Campaign questions" });
    const chevron = form.getByRole("button", { name: "Collapse question" }).locator("svg");
    await expect
      .poll(() => chevron.evaluate((node) => getComputedStyle(node).transitionProperty))
      .toContain("rotate");
    const duration = await chevron.evaluate((node) => getComputedStyle(node).transitionDuration);
    expect(duration).toContain("0.15s");
  });
});

test.describe("AskUserQuestion Chinese locale", () => {
  test("localized section labels and recording metadata render under /zh", async ({ page }) => {
    await page.goto("/zh/docs/components/ask-user-question/", { waitUntil: "networkidle" });
    await expect(page.getByRole("region", { name: "SingleChoice 示例" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "录屏：提问卡片", level: 2 })).toBeVisible();
    await expect(page.getByLabel("AskUserQuestion 交互录屏")).toBeVisible();
    await expect(page.getByRole("heading", { name: "交互约定", level: 2 })).toBeVisible();
  });
});
