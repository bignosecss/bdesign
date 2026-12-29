import { expect, test, type Locator, type Page } from "@playwright/test";
import { EN, languageTrigger } from "./helpers";

const PAGE = "/docs/";

function themeTrigger(page: Page): Locator {
  return page.getByRole("banner").getByRole("button", { name: /^Theme: / });
}

function themeMenu(page: Page): Locator {
  return page.getByRole("menu");
}

function themeGroup(page: Page): Locator {
  return themeMenu(page).getByRole("group", { name: EN.theme.title });
}

function themeOption(page: Page, label: string): Locator {
  return themeMenu(page).getByRole("menuitemradio", { name: label, exact: true });
}

async function chooseOption(page: Page, label: string): Promise<void> {
  await themeOption(page, label).click();
}

async function rowMetrics(row: Locator) {
  return row.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      height: element.getBoundingClientRect().height,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      padding: style.padding,
      borderRadius: style.borderRadius,
    };
  });
}

/** The search trigger, language trigger and theme trigger share a tab order in the header. */
async function focusThemeTriggerWithKeyboard(page: Page) {
  await page.getByRole("banner").getByRole("button", { name: EN.search.triggerLabel }).focus();
  await page.keyboard.press("Tab");
  await expect(languageTrigger(page, EN, "en")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(themeTrigger(page)).toBeFocused();
}

test.describe("header theme menu", () => {
  test("defaults to system, follows the emulated OS scheme and switches modes immediately", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PAGE, { waitUntil: "networkidle" });

    const html = page.locator("html");
    await expect(html).toHaveClass(/dark/);

    const trigger = themeTrigger(page);
    await expect(trigger).toHaveAccessibleName("Theme: System");
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger.locator("svg path[d^='M10 4']")).toHaveCount(1);

    // Hover alone never opens the menu; a click does.
    await trigger.hover();
    await page.waitForTimeout(450);
    await expect(themeMenu(page)).toHaveCount(0);

    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeMenu(page).getByText("Theme", { exact: true })).toBeVisible();
    await expect(themeOption(page, "System")).toBeChecked();
    await expect(themeOption(page, "System")).toHaveClass(/text-accent-text/);
    await expect(themeOption(page, "System").locator("svg")).toHaveCount(2);
    await expect(themeOption(page, "Light")).not.toBeChecked();
    await expect(themeOption(page, "Light")).not.toHaveClass(/text-accent-text/);
    await expect(themeOption(page, "Light").locator("svg")).toHaveCount(1);
    await expect(themeOption(page, "Dark")).not.toBeChecked();

    await chooseOption(page, "Light");
    await expect(html).not.toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: Light");
    await expect(trigger.locator("svg circle[r='4']")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    await expect(themeOption(page, "Light")).toBeChecked();
    await expect(themeOption(page, "Light")).toHaveClass(/text-accent-text/);
    await expect(themeOption(page, "Light").locator("svg")).toHaveCount(2);
    await expect(themeOption(page, "System")).not.toHaveClass(/text-accent-text/);
    await expect(themeGroup(page)).toBeVisible();

    await chooseOption(page, "Dark");
    await expect(html).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: Dark");
    await expect(trigger.locator("svg path[d^='M15.5 12.2']")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(themeOption(page, "Dark")).toHaveClass(/text-accent-text/);
    await expect(themeGroup(page)).toBeVisible();

    await chooseOption(page, "System");
    await expect(html).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: System");
    await expect(trigger.locator("svg path[d^='M10 4']")).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("system");
    await expect(themeOption(page, "System")).toBeChecked();
    await expect(themeGroup(page)).toBeVisible();
  });

  test("matches the header language menu geometry and row treatment", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });

    await languageTrigger(page, EN, "en").click();
    const languageMenu = page.getByRole("menu", { name: EN.languageSwitcher.menuAria });
    await expect(languageMenu).toBeVisible();
    await expect
      .poll(async () => (await languageMenu.boundingBox())?.width ?? 0)
      .toBeCloseTo(176, 1);
    const languageBox = await languageMenu.boundingBox();
    expect(languageBox).not.toBeNull();
    const languageRow = await rowMetrics(languageMenu.getByRole("menuitem").first());

    await page.keyboard.press("Escape");
    await expect(languageMenu).toBeHidden();

    await themeTrigger(page).click();
    const menu = themeMenu(page);
    await expect(menu).toBeVisible();
    await expect.poll(async () => (await menu.boundingBox())?.width ?? 0).toBeCloseTo(176, 1);
    const box = await menu.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeCloseTo(languageBox!.width, 1);
    const themeRow = await rowMetrics(themeOption(page, "System"));
    expect(themeRow).toEqual(languageRow);
    expect(themeRow.height).toBe(28);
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

  test("opens on click, ignores pointer leave, stays open while choosing and closes on an outside click", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    // There is no hover-close: moving the pointer away keeps the click-opened menu open.
    await page.mouse.move(200, 600, { steps: 8 });
    await page.waitForTimeout(350);
    await expect(themeGroup(page)).toBeVisible();

    await chooseOption(page, "Light");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect(themeGroup(page)).toBeVisible();

    await page.mouse.click(200, 600);
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("a second trigger activation closes the menu", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await trigger.click();
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("keyboard: ArrowDown and ArrowUp open on the first and last option, arrows move focus, Enter selects, Escape returns focus", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await focusThemeTriggerWithKeyboard(page);

    await page.keyboard.press("ArrowDown");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();
    await expect(themeOption(page, "System")).toBeChecked();

    // Arrow keys move focus and the menu highlight; they do not change the theme.
    await page.keyboard.press("ArrowDown");
    await expect(themeOption(page, "Light")).toBeFocused();
    await expect(themeOption(page, "Light")).not.toBeChecked();
    await expect(themeOption(page, "System")).toBeChecked();
    await expect(trigger).toHaveAccessibleName("Theme: System");
    await expect(page.evaluate(() => localStorage.getItem("theme"))).resolves.toBeNull();

    await page.keyboard.press("Enter");
    await expect(themeOption(page, "Light")).toBeChecked();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: Light");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("light");
    await expect(themeGroup(page)).toBeVisible();

    await page.keyboard.press("ArrowDown");
    await expect(themeOption(page, "Dark")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("Theme: Dark");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("ArrowUp");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "Dark")).toBeFocused();
    await expect(themeOption(page, "Dark")).toBeChecked();

    await page.keyboard.press("ArrowUp");
    await expect(themeOption(page, "Light")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("keyboard: focusing the trigger does not open; Enter and Space open onto the first option; Tab closes forward", async ({
    page,
  }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await focusThemeTriggerWithKeyboard(page);

    await page.waitForTimeout(300);
    await expect(themeMenu(page)).toHaveCount(0);

    await page.keyboard.press("Enter");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(themeGroup(page)).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Space");
    await expect(themeGroup(page)).toBeVisible();
    await expect(themeOption(page, "System")).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(themeGroup(page)).toBeHidden();
    await expect(page.getByRole("banner").getByRole("link", { name: /GitHub/ })).toBeFocused();
  });

  test("clicking the menu title or padding keeps the menu open", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);
    await trigger.click();
    await expect(themeGroup(page)).toBeVisible();

    await themeMenu(page).getByText("Theme", { exact: true }).click();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    const box = await themeMenu(page).boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.click(box!.x + 3, box!.y + 3);
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});

test.describe("header theme menu on a touch viewport", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test("tap opens the menu, switches theme and stays inside the viewport", async ({ page }) => {
    await page.goto(PAGE, { waitUntil: "networkidle" });
    const trigger = themeTrigger(page);

    await trigger.tap();
    await expect(themeGroup(page)).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    const box = await themeMenu(page).boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    expect(box!.y + box!.height).toBeLessThanOrEqual(812);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    await themeOption(page, "Dark").tap();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
    await expect(themeOption(page, "Dark")).toBeChecked();
    await expect(themeGroup(page)).toBeVisible();

    await page.touchscreen.tap(10, 700);
    await expect(themeGroup(page)).toBeHidden();
  });
});

test.describe("Chinese theme menu", () => {
  test("labels, options and static state are localized under /zh", async ({ page, request }) => {
    const response = await request.get("/zh/docs/");
    const html = await response.text();
    expect(html).toContain("主题：跟随系统");
    expect(html).not.toContain("主题：深色");

    await page.goto("/zh/docs/", { waitUntil: "networkidle" });
    const trigger = page.getByRole("banner").getByRole("button", { name: /^主题：/ });
    await expect(trigger).toHaveAccessibleName("主题：跟随系统");
    await trigger.click();
    const group = page.getByRole("group", { name: "主题" });
    await expect(group).toBeVisible();
    await expect(group.getByRole("menuitemradio", { name: "跟随系统" })).toBeChecked();
    await group.getByText("深色", { exact: true }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(trigger).toHaveAccessibleName("主题：深色");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
  });
});
