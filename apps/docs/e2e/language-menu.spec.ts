import { expect, test } from "@playwright/test";
import { localeLabelByLocale } from "../lib/i18n";
import {
  EN,
  ZH,
  languageItem,
  languageTrigger,
  languageTriggerName,
  openLanguageMenu,
} from "./helpers";

const BASE_URL = "http://127.0.0.1:4173";
const EN_PATH = "/docs/components/button/";
const ZH_PATH = "/zh/docs/components/button/";

test.describe("header language menu", () => {
  test("shows the current language on the trigger and lists native names in order", async ({
    page,
  }) => {
    await page.goto(EN_PATH, { waitUntil: "networkidle" });

    const trigger = languageTrigger(page, EN, "en");
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAccessibleName(languageTriggerName(EN, "en"));
    await expect(trigger.getByText(localeLabelByLocale.en, { exact: true })).toBeVisible();
    await expect(trigger.locator("svg")).toHaveCount(2);

    // The menu opens on click, never on hover.
    await trigger.hover();
    await expect(page.getByRole("menu")).toHaveCount(0);

    const menu = await openLanguageMenu(page, EN, "en");
    await expect(menu).toHaveAccessibleName(EN.languageSwitcher.menuAria);
    const items = menu.getByRole("menuitem");
    await expect(items).toHaveCount(2);
    await expect(items.nth(0)).toHaveText(localeLabelByLocale.en);
    await expect(items.nth(1)).toHaveText(localeLabelByLocale["zh-CN"]);

    const current = languageItem(menu, "en");
    await expect(current).toHaveJSProperty("tagName", "DIV");
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(current).toHaveAttribute("lang", "en");
    await expect(current).toHaveAttribute("dir", "ltr");
    await expect(current).not.toHaveAttribute("href");
    await expect(current).toHaveClass(/text-accent-text/);
    await expect(current.locator("svg")).toHaveCount(1);

    const toZh = languageItem(menu, "zh-CN");
    await expect(toZh).toHaveJSProperty("tagName", "A");
    await expect(toZh).toHaveAttribute("href", ZH_PATH);
    await expect(toZh).toHaveAttribute("lang", "zh-CN");
    await expect(toZh).toHaveAttribute("hreflang", "zh-CN");
    await expect(toZh).toHaveAttribute("rel", "alternate");
    await expect(toZh).toHaveAttribute("dir", "ltr");
    await expect(toZh).not.toHaveAttribute("aria-current", "page");
  });

  test("preserves the logical route and localizes the trigger and menu in Chinese", async ({
    page,
  }) => {
    await page.goto(EN_PATH, { waitUntil: "networkidle" });
    const enMenu = await openLanguageMenu(page, EN, "en");
    await languageItem(enMenu, "zh-CN").click();

    await expect(page).toHaveURL(`${BASE_URL}${ZH_PATH}`);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

    const trigger = languageTrigger(page, ZH, "zh-CN");
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAccessibleName(languageTriggerName(ZH, "zh-CN"));
    await expect(trigger).toHaveAccessibleName("语言：简体中文");
    await expect(trigger.getByText(localeLabelByLocale["zh-CN"], { exact: true })).toBeVisible();

    const zhMenu = await openLanguageMenu(page, ZH, "zh-CN");
    await expect(zhMenu).toHaveAccessibleName("选择语言");
    const items = zhMenu.getByRole("menuitem");
    await expect(items).toHaveCount(2);
    await expect(items.nth(0)).toHaveText(localeLabelByLocale.en);
    await expect(items.nth(1)).toHaveText(localeLabelByLocale["zh-CN"]);

    const current = languageItem(zhMenu, "zh-CN");
    await expect(current).toHaveAttribute("aria-current", "page");
    await expect(current).toHaveClass(/text-accent-text/);
    await expect(current.locator("svg")).toHaveCount(1);

    const toEn = languageItem(zhMenu, "en");
    await expect(toEn).toHaveAttribute("href", EN_PATH);
    await expect(toEn).toHaveAttribute("lang", "en");
    await expect(toEn).toHaveAttribute("hreflang", "en");
    await expect(toEn).toHaveAttribute("rel", "alternate");
    await expect(toEn).toHaveAttribute("dir", "ltr");
    await toEn.click();

    await expect(page).toHaveURL(`${BASE_URL}${EN_PATH}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("opens from the keyboard and Escape closes back to the trigger", async ({ page }) => {
    await page.goto(EN_PATH, { waitUntil: "networkidle" });
    const trigger = languageTrigger(page, EN, "en");
    const menu = page.getByRole("menu", { name: EN.languageSwitcher.menuAria });

    await trigger.focus();
    await expect(trigger).toBeFocused();
    await expect(menu).toHaveCount(0);

    await page.keyboard.press("Enter");
    await expect(menu).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await expect(languageItem(menu, "zh-CN")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(menu).toBeVisible();
    await expect(languageItem(menu, "en")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("English built HTML and the closed page contain no CJK", async ({ page, request }) => {
    const response = await request.get(EN_PATH);
    expect(response.status()).toBe(200);
    expect(await response.text()).not.toMatch(/[\u4e00-\u9fff]/);

    await page.goto(EN_PATH, { waitUntil: "networkidle" });
    expect(await page.locator("body").innerText()).not.toMatch(/[\u4e00-\u9fff]/);
  });
});

test.describe("mobile header language menu", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("trigger is icon-only, the header does not overflow, and the menu stays in view", async ({
    page,
  }) => {
    for (const [path, ui, locale] of [
      ["/", EN, "en"],
      ["/zh/", ZH, "zh-CN"],
    ] as const) {
      await page.goto(path, { waitUntil: "networkidle" });
      const trigger = languageTrigger(page, ui, locale);
      await expect(trigger).toBeVisible();
      await expect(trigger.getByText(localeLabelByLocale[locale], { exact: true })).toBeHidden();
      await expect(trigger.locator("svg").nth(1)).toBeHidden();

      const box = await trigger.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.abs(box!.width - box!.height)).toBeLessThanOrEqual(1);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);

      const menu = await openLanguageMenu(page, ui, locale);
      const menuBox = await menu.boundingBox();
      expect(menuBox).not.toBeNull();
      expect(menuBox!.x).toBeGreaterThanOrEqual(0);
      expect(menuBox!.y).toBeGreaterThanOrEqual(0);
      expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(375);
      expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(812);
    }
  });
});
