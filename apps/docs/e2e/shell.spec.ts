import { expect, test } from "@playwright/test";
import {
  EN,
  EN_ROUTES,
  ZH,
  ZH_ROUTES,
  languageItem,
  languageTrigger,
  openLanguageMenu,
} from "./helpers";

const PROFILE_URL = "https://github.com/bignosecss";
const GITHUB_URL = "https://github.com/bignosecss/bdesign";

test.describe("site shell", () => {
  test(
    "desktop header exposes the shared navigation and minimal footer",
    { tag: "@smoke" },
    async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });

      const header = page.getByRole("banner");
      await expect(header.getByRole("link", { name: EN.wordmark.homeAria })).toHaveAttribute(
        "href",
        "/",
      );
      await expect(header.getByRole("link", { name: /^Version v.+ changelog$/ })).toHaveAttribute(
        "href",
        "/docs/resources/changelog/",
      );

      const nav = header.getByRole("navigation", { name: EN.header.navAria });
      const primaryNav = EN_ROUTES.primaryNav;
      expect(primaryNav.map((item) => item.label)).toEqual([
        "Documentation",
        "Components",
        "Templates",
        "Foundations",
      ]);
      await expect(nav.getByRole("link")).toHaveCount(primaryNav.length);
      for (const item of primaryNav) {
        await expect(nav.getByRole("link", { name: item.label, exact: true })).toHaveAttribute(
          "href",
          item.href,
        );
      }
      await expect(header.getByRole("link", { name: "AI Elements", exact: true })).toHaveCount(0);

      await expect(header.getByRole("button", { name: EN.search.triggerLabel })).toBeVisible();
      await expect(header.getByRole("link", { name: EN.header.githubAria })).toHaveAttribute(
        "href",
        "https://github.com/bignosecss/bdesign",
      );
      // The approved prototype simplifies the desktop header: quick start lives in
      // the hero and the mobile menu, not as a second header CTA.
      await expect(header.getByRole("link", { name: "Get started", exact: true })).toHaveCount(0);

      const footer = page.getByRole("contentinfo");
      await expect(footer).toContainText(
        `${EN.footer.beforeAuthor}${EN.footer.author}${EN.footer.between}${EN.footer.source}${EN.footer.afterSource}`,
      );
      await expect(
        footer.getByRole("link", { name: EN.footer.author, exact: true }),
      ).toHaveAttribute("href", PROFILE_URL);
      await expect(
        footer.getByRole("link", { name: EN.footer.source, exact: true }),
      ).toHaveAttribute("href", GITHUB_URL);
      await expect(footer.getByRole("link")).toHaveCount(2);
      await expect(footer.getByRole("navigation")).toHaveCount(0);
    },
  );

  test("desktop header controls share the 40px touch target and center line", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const header = page.getByRole("banner");
    const controls = [
      header.getByRole("button", { name: EN.search.triggerLabel }),
      languageTrigger(page, EN, "en"),
      header.getByRole("button", { name: /^Theme: / }),
      header.getByRole("link", { name: EN.header.githubAria }),
    ];
    const boxes = [];
    for (const control of controls) {
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.round(box!.height)).toBe(40);
      boxes.push(box!);
    }
    // Icon-only controls are square; the search and language pills are 40px tall.
    expect(Math.round(boxes[2]!.width)).toBe(40);
    expect(Math.round(boxes[3]!.width)).toBe(40);

    const centers = boxes.map((box) => box.y + box.height / 2);
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
  });

  test("Chinese root header and minimal footer use the localized shell", async ({ page }) => {
    await page.goto("/zh/", { waitUntil: "networkidle" });

    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: ZH.wordmark.homeAria })).toHaveAttribute(
      "href",
      "/zh/",
    );

    const nav = header.getByRole("navigation", { name: ZH.header.navAria });
    expect(ZH_ROUTES.primaryNav.map((item) => item.label)).toEqual([
      "文档",
      "组件",
      "模板",
      "基础",
    ]);
    await expect(nav.getByRole("link")).toHaveCount(ZH_ROUTES.primaryNav.length);
    for (const item of ZH_ROUTES.primaryNav) {
      await expect(nav.getByRole("link", { name: item.label, exact: true })).toHaveAttribute(
        "href",
        `/zh${item.href === "/" ? "/" : item.href}`,
      );
    }
    await expect(header.getByRole("link", { name: "AI 元素", exact: true })).toHaveCount(0);
    await expect(header.getByRole("button", { name: ZH.search.triggerLabel })).toBeVisible();
    await expect(header.getByRole("link", { name: ZH.header.githubAria })).toHaveAttribute(
      "href",
      "https://github.com/bignosecss/bdesign",
    );
    await expect(header.getByRole("link", { name: "快速开始", exact: true })).toHaveCount(0);

    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText(
      `${ZH.footer.beforeAuthor}${ZH.footer.author}${ZH.footer.between}${ZH.footer.source}${ZH.footer.afterSource}`,
    );
    await expect(footer.getByRole("link", { name: ZH.footer.author, exact: true })).toHaveAttribute(
      "href",
      PROFILE_URL,
    );
    await expect(footer.getByRole("link", { name: ZH.footer.source, exact: true })).toHaveAttribute(
      "href",
      GITHUB_URL,
    );
    await expect(footer.getByRole("link")).toHaveCount(2);
    await expect(footer.getByRole("navigation")).toHaveCount(0);
  });

  test("search capsule and Cmd+K open the search dialog", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: EN.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: EN.search.title });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox", { name: EN.search.title });
    await expect(input).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("placeholder", EN.search.placeholder);
    await expect(dialog.getByRole("option", { name: /Getting started/ }).first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: EN.search.triggerLabel })).toBeFocused();

    await page.keyboard.press("Meta+k");
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await dialog.getByRole("button", { name: EN.search.closeAria }).click();
    await expect(dialog).toBeHidden();
  });

  test("Chinese search dialog is localized and opens from the Chinese shell", async ({ page }) => {
    await page.goto("/zh/docs/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: ZH.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: ZH.search.title });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox", { name: ZH.search.title });
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("placeholder", ZH.search.placeholder);
    await expect(input).toBeFocused();
    await expect(dialog.getByRole("option", { name: /快速开始/ }).first()).toBeVisible();
    await dialog.getByRole("button", { name: ZH.search.closeAria }).click();
    await expect(dialog).toBeHidden();
  });

  test("search shows an error and retries after a failed Pagefind load", async ({ page }) => {
    let fail = true;
    await page.route(/\/pagefind\/pagefind\.js(?:\?.*)?$/, (route) =>
      fail ? route.abort() : route.continue(),
    );
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: EN.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: EN.search.title });
    const alert = dialog.getByRole("alert");
    await expect(alert).toContainText(EN.search.errorTitle, { timeout: 10_000 });
    await expect(alert).toContainText(EN.search.errorText);

    fail = false;
    await dialog.getByRole("button", { name: EN.search.retry }).click();
    await expect(dialog.getByRole("option", { name: /Getting started/ }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("search retries when the Pagefind module loads without exports", async ({ page }) => {
    let serveEmpty = true;
    await page.route(/\/pagefind\/pagefind\.js(?:\?.*)?$/, (route) => {
      if (serveEmpty) {
        return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
      }
      return route.continue();
    });
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: EN.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: EN.search.title });
    await expect(dialog.getByRole("alert")).toContainText(EN.search.errorTitle, {
      timeout: 10_000,
    });

    serveEmpty = false;
    await dialog.getByRole("button", { name: EN.search.retry }).click();
    await expect(dialog.getByRole("alert")).toBeHidden();
    await expect(dialog.getByRole("option", { name: /Getting started/ }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("error alert uses the localized search copy on the Chinese shell", async ({ page }) => {
    await page.route(/\/pagefind\/pagefind\.js(?:\?.*)?$/, (route) => route.abort());
    await page.goto("/zh/docs/", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: ZH.search.triggerLabel }).click();
    const dialog = page.getByRole("dialog", { name: ZH.search.title });
    const alert = dialog.getByRole("alert");
    await expect(alert).toContainText(ZH.search.errorTitle, { timeout: 10_000 });
    await expect(alert).toContainText(ZH.search.errorText);
  });
});

test.describe("mobile shell", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("navigation dialog opens, closes with Escape and navigates", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });

    await expect(page.getByRole("navigation", { name: EN.header.navAria })).toBeHidden();
    const trigger = page.getByRole("button", { name: EN.mobileMenu.open });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: EN.mobileMenu.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Components", exact: true })).toHaveAttribute(
      "href",
      "/docs/components/",
    );

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await trigger.click();
    await page.getByRole("button", { name: EN.mobileMenu.close }).click();
    await expect(dialog).toBeHidden();

    await trigger.click();
    await dialog.getByRole("link", { name: EN.mobileMenu.quickStart, exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/getting-started\/$/);
  });

  test("Chinese mobile menu is localized and routes under /zh", async ({ page }) => {
    await page.goto("/zh/docs/", { waitUntil: "networkidle" });

    const trigger = page.getByRole("button", { name: ZH.mobileMenu.open });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: ZH.mobileMenu.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "组件", exact: true })).toHaveAttribute(
      "href",
      "/zh/docs/components/",
    );
    await dialog.getByRole("link", { name: ZH.mobileMenu.quickStart, exact: true }).click();
    await expect(page).toHaveURL(/\/zh\/docs\/getting-started\/$/);
  });

  test("mobile header icon controls are 40px square, aligned and non-overlapping", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const header = page.getByRole("banner");
    const controls = [
      header.getByRole("button", { name: EN.search.triggerAria }),
      languageTrigger(page, EN, "en"),
      header.getByRole("button", { name: /^Theme: / }),
      header.getByRole("button", { name: EN.mobileMenu.open }),
    ];
    const boxes = [];
    for (const control of controls) {
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.round(box!.width)).toBe(40);
      expect(Math.round(box!.height)).toBe(40);
      boxes.push(box!);
    }

    const centers = boxes.map((box) => box.y + box.height / 2);
    expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(1);
    for (let i = 1; i < boxes.length; i += 1) {
      expect(boxes[i]!.x).toBeGreaterThanOrEqual(boxes[i - 1]!.x + boxes[i - 1]!.width);
    }
    expect(boxes.at(-1)!.x + boxes.at(-1)!.width).toBeLessThanOrEqual(375);
  });

  test("header fits 375px without horizontal overflow", async ({ page }) => {
    for (const path of ["/", "/zh/"]) {
      await page.goto(path, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe("language menu shell contract", () => {
  test("menu targets are localized in both directions", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(languageTrigger(page, EN, "en")).toBeVisible();
    const enMenu = await openLanguageMenu(page, EN, "en");
    const toZh = languageItem(enMenu, "zh-CN");
    await expect(toZh).toHaveAttribute("href", "/zh/");
    await expect(toZh).toHaveAttribute("hreflang", "zh-CN");

    await page.goto("/zh/", { waitUntil: "networkidle" });
    await expect(languageTrigger(page, ZH, "zh-CN")).toBeVisible();
    const zhMenu = await openLanguageMenu(page, ZH, "zh-CN");
    const toEn = languageItem(zhMenu, "en");
    await expect(toEn).toHaveAttribute("href", "/");
    await expect(toEn).toHaveAttribute("hreflang", "en");
  });
});
