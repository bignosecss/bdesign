import { expect, test } from "@playwright/test";
import { absoluteLocaleUrl } from "../lib/i18n";
import { siteUrl } from "../lib/site";
import { EN, ZH, fill, routeIn } from "./helpers";

const BASE_URL = "http://127.0.0.1:4173";

const PARITY_ROUTES = [
  "/",
  "/docs",
  "/docs/getting-started",
  "/docs/foundations/color",
  "/docs/components/button",
  "/docs/components/chat",
  "/docs/components/questionnaire",
  "/docs/components/message",
  "/docs/components/prompt-input",
  "/docs/patterns/forms",
  "/docs/patterns/ai",
  "/docs/patterns/ai/research-answer",
  "/docs/patterns/ai/permission",
  "/docs/patterns/ai/clarify",
  "/docs/patterns/ai/long-task",
  "/docs/patterns/ai/failure-retry",
  "/docs/patterns/ai/long-conversation",
  "/docs/resources/design-md",
  "/docs/resources/registry",
] as const;

for (const logical of PARITY_ROUTES) {
  test(`${logical} switches between English root and Chinese mirror`, async ({ page }) => {
    const enPath = routeIn("en", logical);
    const zhPath = routeIn("zh-CN", logical);
    const enSwitcherName = fill(EN.languageSwitcher.switchTo, {
      language: EN.languageSwitcher["zh-CN"],
    });
    const zhSwitcherName = fill(ZH.languageSwitcher.switchTo, { language: ZH.languageSwitcher.en });

    await page.goto(enPath, { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      absoluteLocaleUrl("en", logical),
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(/[\u4e00-\u9fff]/);

    const header = page.getByRole("banner");
    const toZh = header.getByRole("link", { name: enSwitcherName });
    await expect(toZh).toHaveAttribute("href", zhPath);
    await expect(toZh).toHaveAttribute("hreflang", "zh-CN");
    await toZh.click();

    await expect(page).toHaveURL(`${BASE_URL}${zhPath}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      absoluteLocaleUrl("zh-CN", logical),
    );
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.locator("body").innerText()).toMatch(/[\u4e00-\u9fff]/);

    const toEn = page.getByRole("banner").getByRole("link", { name: zhSwitcherName });
    await expect(toEn).toHaveAttribute("href", enPath);
    await expect(toEn).toHaveAttribute("hreflang", "en");
    await toEn.click();

    await expect(page).toHaveURL(`${BASE_URL}${enPath}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
}

test.describe("no automatic locale redirect", () => {
  test.describe("Chinese browser locale", () => {
    test.use({ locale: "zh-CN" });

    test("English root stays English", async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });
      await expect(page).toHaveURL(`${BASE_URL}/`);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${siteUrl}/`);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        "A design system that verifies itself",
      );
    });

    test("English docs route stays English and links to its Chinese mirror", async ({ page }) => {
      await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
      await expect(page).toHaveURL(`${BASE_URL}/docs/components/button/`);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      const enSwitcherName = fill(EN.languageSwitcher.switchTo, {
        language: EN.languageSwitcher["zh-CN"],
      });
      await expect(
        page.getByRole("banner").getByRole("link", { name: enSwitcherName }),
      ).toHaveAttribute("href", "/zh/docs/components/button/");
    });
  });

  test.describe("English browser locale", () => {
    test.use({ locale: "en-US" });

    test("Chinese path stays Chinese and links back to its English mirror", async ({ page }) => {
      await page.goto("/zh/docs/components/button/", { waitUntil: "networkidle" });
      await expect(page).toHaveURL(`${BASE_URL}/zh/docs/components/button/`);
      await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
      const zhSwitcherName = fill(ZH.languageSwitcher.switchTo, {
        language: ZH.languageSwitcher.en,
      });
      await expect(
        page.getByRole("banner").getByRole("link", { name: zhSwitcherName }),
      ).toHaveAttribute("href", "/docs/components/button/");
    });
  });
});

test.describe("Chinese Copy Page and Markdown parity", () => {
  test("Chinese Copy Page copies the localized Markdown endpoint and menu links", async ({
    page,
    context,
    request,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/zh/docs/components/button/", { waitUntil: "networkidle" });

    const root = page.locator("[data-copy-page]");
    await expect(root).toHaveAttribute("role", "group");
    await expect(root).toHaveAccessibleName(ZH.copyPage.groupAria);
    await root.getByRole("button", { name: ZH.copyPage.button, exact: true }).click();
    const response = await request.get("/zh/docs/components/button.md");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/markdown");
    const markdown = await response.text();
    expect(markdown).toContain('lang: "zh-CN"');
    expect(markdown).toContain("## 安装");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(markdown);
    await expect(root.getByRole("status")).toHaveText(ZH.copyPage.copied);
    await expect(root.getByRole("button", { name: ZH.copyPage.copied, exact: true })).toHaveCount(
      1,
    );

    await root.getByRole("button", { name: ZH.copyPage.moreAria, exact: true }).click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    const menuItemName = (label: string) => new RegExp(`${label}\\s*${ZH.copyPage.newTabSuffix}`);
    await expect(
      menu.getByRole("menuitem", { name: menuItemName(ZH.copyPage.viewMarkdown) }),
    ).toHaveAttribute("href", "/zh/docs/components/button.md");
    const chatGpt = menu.getByRole("menuitem", {
      name: menuItemName(ZH.copyPage.openInChatGpt),
    });
    const chatGptPrompt = decodeURIComponent(
      (await chatGpt.getAttribute("href"))?.split("?q=")[1] ?? "",
    );
    expect(chatGptPrompt).toContain(`${siteUrl}/zh/docs/components/button.md`);
    expect(chatGptPrompt).toContain("阅读这份 bdesign 文档");
    const claude = menu.getByRole("menuitem", {
      name: menuItemName(ZH.copyPage.openInClaude),
    });
    expect(
      decodeURIComponent((await claude.getAttribute("href"))?.split("?q=")[1] ?? ""),
    ).toContain(`${siteUrl}/zh/docs/components/button.md`);
  });
});
