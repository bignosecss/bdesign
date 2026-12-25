import { expect, test, type Locator, type Page } from "@playwright/test";
import { EN, fill } from "./helpers";

const PAGE = "/docs/";

function themeTrigger(page: Page): Locator {
  return page.getByRole("banner").getByRole("button", { name: /^Theme: / });
}

function themeCard(page: Page): Locator {
  return page.locator("[data-hover-card]");
}

function themeGroup(page: Page): Locator {
  return page.getByRole("radiogroup", { name: EN.theme.title });
}

function themeOption(page: Page, label: string): Locator {
  return themeGroup(page).getByRole("radio", { name: label });
}

async function chooseOption(page: Page, label: string): Promise<void> {
  await themeGroup(page).getByText(label, { exact: true }).click();
}

/** The search trigger, language switcher and theme trigger share a tab order in the header. */
async function focusThemeTriggerWithKeyboard(page: Page) {
  await page.getByRole("banner").getByRole("button", { name: EN.search.triggerLabel }).focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("banner").getByRole("link", {
      name: fill(EN.languageSwitcher.switchTo, { language: EN.languageSwitcher["zh-CN"] }),
    }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(themeTrigger(page)).toBeFocused();
}

test.describe("header theme toggle hover card", () => {
  test("defaults to system, follows the emulated OS scheme and switches modes immediately", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);

    const trigger = themeTrigger(page);
    await expect(trigger).toHaveAccessibleName("Theme: System");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger.locator("svg path[d^='M10 4']")).toHaveCount(1);

    await trigger.hover();
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeCard(page).getByText("Theme", { exact: true })).toBeVisible();
    await expect(themeOption(page, "System")).toBeChecked();
    await expect(themeOption(page, "Light")).not.toBeChecked();
    await expect(themeOption(page, "Dark")).not.toBeChecked();

    await chooseOption(page, "Light");
    await expect(html).not.toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: Light");
    await expect(trigger.locator("svg circle[r='4']")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    await expect(themeOption(page, "Light")).toBeChecked();
    await expect(themeGroup(page)).toBeVisible();

    await chooseOption(page, "Dark");
    await expect(html).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: Dark");
    await expect(trigger.locator("svg path[d^='M15.5 12.2']")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(themeGroup(page)).toBeVisible();

    await chooseOption(page, "System");
    await expect(html).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: System");
    await expect(trigger.locator("svg path[d^='M10 4']")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("system");
    await expect(themeOption(page, "System")).toBeChecked();
    await expect(themeGroup(page)).toBeVisible();
  });

  test("renders the system state in static HTML and reflects the stored theme after mount", async ({
    page,
    request,
  }) => {
    const response = await request.get(PAGE);
    const html = await response.text();
    expect(html).toContain("Theme: System");
    expect(html).not.toContain("Theme: Dark");

    await page.goto(PAGE, { waitUntil: "networkidle" });
    await themeTrigger(page).click();
    await chooseOption(page, "Dark");
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    const trigger = themeTrigger(page);
    await expect(trigger).toHaveAccessibleName("Theme: Dark");
    await expect(trigger.locator("svg path[d^='M15.5 12.2']")).toHaveCount(1);
    await trigger.click();
    await expect(themeOption(page, "Dark")).toBeChecked();
  });

  test("hover opens the card, moving into the card keeps it open, and leaving closes it", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.hover();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(themeOption(page, "System")).not.toBeFocused();

    // A click after hover already opened the card must not dismiss it; it moves focus in.
    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    const cardBox = await themeCard(page).boundingBox();
    expect(cardBox).not.toBeNull();
    await page.mouse.move(cardBox!.x + cardBox!.width / 2, cardBox!.y + 60, { steps: 12 });
    await page.waitForTimeout(450);
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await chooseOption(page, "Light");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect(themeGroup(page)).toBeVisible();
    await page.waitForTimeout(350);
    await expect(themeGroup(page)).toBeVisible();

    await page.mouse.move(200, 600);
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await trigger.hover();
    await expect(themeGroup(page)).toBeVisible();
    await page.mouse.move(200, 600);
    await expect(themeGroup(page)).toBeHidden();
  });

  test("click opens, a second activation moves focus into the card without closing, and an outside click closes", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    await page.getByRole("heading", { level: 1 }).click();
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("keyboard: ArrowDown opens and focuses the selected option, arrows select, Escape returns focus", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await focusThemeTriggerWithKeyboard(page);

    await page.keyboard.press("ArrowDown");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(themeOption(page, "Light")).toBeFocused();
    await expect(themeOption(page, "Light")).toBeChecked();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    await expect(trigger).toHaveAccessibleName("Theme: Light");

    await page.keyboard.press("ArrowDown");
    await expect(themeOption(page, "Dark")).toBeFocused();
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
    // The focus-open delay must not reopen the card after Escape returned focus.
    await page.waitForTimeout(450);
    await expect(themeGroup(page)).toBeHidden();

    // The checked radio is the group's tab stop: reopening enters on Dark,
    // and ArrowUp moves selection back to Light.
    await page.keyboard.press("ArrowDown");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "Dark")).toBeFocused();
    await expect(themeOption(page, "Dark")).toBeChecked();

    await page.keyboard.press("ArrowUp");
    await expect(themeOption(page, "Light")).toBeFocused();
    await expect(themeOption(page, "Light")).toBeChecked();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("light");

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("keyboard: Enter selects a focused radio option", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await focusThemeTriggerWithKeyboard(page);
    await page.keyboard.press("ArrowDown");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    // Tab only reaches the checked radio; focus an unchecked one directly to
    // exercise Enter selection without arrows changing the value first.
    await themeOption(page, "Dark").focus();
    await page.keyboard.press("Enter");
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
    await expect(trigger).toHaveAccessibleName("Theme: Dark");

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("keyboard: focusing the trigger opens the card without stealing focus", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await focusThemeTriggerWithKeyboard(page);
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).not.toBeFocused();

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.waitForTimeout(450);
    await expect(themeGroup(page)).toBeHidden();
  });

  test("keyboard: Enter and Space open the card without toggling it closed", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await focusThemeTriggerWithKeyboard(page);

    await page.keyboard.press("Enter");
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Space");
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Space");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();
  });

  test("Tab and Shift+Tab leave the trigger and the card to close it", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    // Leaving the card by Tab returns focus to the trigger and stays closed
    // past the focus-open delay.
    await page.keyboard.press("Tab");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.waitForTimeout(350);
    await expect(themeGroup(page)).toBeHidden();

    await page.keyboard.press("ArrowDown");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.waitForTimeout(350);
    await expect(themeGroup(page)).toBeHidden();
  });

  test("clicking the card title or padding keeps the card open", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toBeFocused();

    await themeCard(page).getByText("Theme", { exact: true }).click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    const box = await themeCard(page).boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + 3, box!.y + 3);
    await expect(themeGroup(page)).toBeVisible();

    // A click on a non-focusable part focuses the popup itself; Tab enters the
    // checked radio, and Shift+Tab from that first stop closes back to the trigger.
    await page.keyboard.press("Tab");
    await expect(themeOption(page, "System")).toBeFocused();
    await expect(themeGroup(page)).toBeVisible();
    await page.keyboard.press("Shift+Tab");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("pausing between the trigger and the card keeps the card open", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox).not.toBeNull();

    await page.mouse.move(
      triggerBox!.x + triggerBox!.width / 2,
      triggerBox!.y + triggerBox!.height / 2,
      { steps: 10 },
    );
    await expect(themeGroup(page)).toBeVisible();
    await page.waitForTimeout(250);
    const cardBox = await themeCard(page).boundingBox();
    expect(cardBox).not.toBeNull();
    expect(cardBox!.y).toBeGreaterThan(triggerBox!.y + triggerBox!.height);

    const gapX = Math.min(
      Math.max(triggerBox!.x + triggerBox!.width / 2, cardBox!.x + 12),
      cardBox!.x + cardBox!.width - 12,
    );
    const gapY = (triggerBox!.y + triggerBox!.height + cardBox!.y) / 2;
    await page.mouse.move(gapX, gapY, { steps: 10 });
    // Longer than the 220ms closeDelay: the pointer is travelling toward the
    // card, so it must not be treated as leaving.
    await page.waitForTimeout(450);
    await expect(themeGroup(page)).toBeVisible();

    await page.mouse.move(cardBox!.x + cardBox!.width / 2, cardBox!.y + 60, { steps: 12 });
    await page.waitForTimeout(300);
    await expect(themeGroup(page)).toBeVisible();

    await page.mouse.move(200, 600, { steps: 12 });
    await expect(themeGroup(page)).toBeHidden();
  });

  test("pointer leave while keyboard focus is inside the card returns focus to the trigger", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await trigger.click();
    await page.keyboard.press("ArrowDown");
    await expect(themeOption(page, "System")).toBeFocused();

    const box = await themeCard(page).boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + 60, { steps: 10 });
    await expect(themeGroup(page)).toBeVisible();

    await page.mouse.move(200, 600, { steps: 12 });
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.waitForTimeout(350);
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("header theme toggle on a touch viewport", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test("tap opens the card, keeps it open, switches theme and stays inside the viewport", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.tap();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    // Touch has no hover leave; the card must survive the tap gesture settling.
    await page.waitForTimeout(450);
    await expect(themeGroup(page)).toBeVisible();

    const box = await themeCard(page).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    expect(box!.y + box!.height).toBeLessThanOrEqual(812);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await themeGroup(page).getByText("Dark", { exact: true }).tap();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(themeGroup(page)).toBeVisible();

    await page.locator("main").tap({ position: { x: 6, y: 600 } });
    await expect(themeGroup(page)).toBeHidden();
  });
});

test.describe("Chinese theme toggle", () => {
  test("labels, options and static state are localized under /zh", async ({ page, request }) => {
    const response = await request.get("/zh/docs/");
    const html = await response.text();
    expect(html).toContain("主题：跟随系统");
    expect(html).not.toContain("主题：深色");

    await page.goto("/zh/docs/", { waitUntil: "networkidle" });
    const trigger = page.getByRole("banner").getByRole("button", { name: /^主题：/ });
    await expect(trigger).toHaveAccessibleName("主题：跟随系统");
    await trigger.click();
    const group = page.getByRole("radiogroup", { name: "主题" });
    await expect(group).toBeVisible();
    await expect(group.getByRole("radio", { name: "跟随系统" })).toBeChecked();
    await group.getByText("深色", { exact: true }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("主题：深色");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
  });
});
