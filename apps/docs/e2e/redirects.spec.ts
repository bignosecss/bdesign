import { expect, test } from "@playwright/test";
import { routeContent, routeIn } from "./helpers";

/**
 * The static server applies the generated 301 redirect manifest before reading
 * files: legacy `/components|foundations|patterns|resources/...` paths, the
 * removed ai-chat pages, the removed AI Patterns hub and renamed Conversation
 * components permanently redirect in one hop. Legacy pages and removed ai-chat
 * pages land on `/zh/docs/...`; renamed pages and the removed hub stay within
 * their own locale. Indexable `/docs/...` pages must serve 200 without
 * redirecting.
 */
const LEGACY_REDIRECTS = [
  ["/components", "/zh/docs/components/"],
  ["/components/", "/zh/docs/components/"],
  ["/components/button", "/zh/docs/components/button/"],
  ["/components/button/", "/zh/docs/components/button/"],
  ["/components/ask-user-question/", "/zh/docs/components/questionnaire/"],
  ["/components/chat-message/", "/zh/docs/components/message/"],
  ["/components/chat-composer/", "/zh/docs/components/prompt-input/"],
  ["/foundations/color/", "/zh/docs/foundations/color/"],
  ["/patterns/forms/", "/zh/docs/patterns/forms/"],
  ["/patterns/ai/", "/zh/docs/components/"],
  ["/patterns/ai/permission/", "/zh/docs/patterns/ai/permission/"],
  ["/resources/design-md/", "/zh/docs/resources/design-md/"],
  ["/patterns/ai-chat", "/zh/docs/components/chat/"],
  ["/patterns/ai-chat/", "/zh/docs/components/chat/"],
  ["/docs/patterns/ai-chat", "/zh/docs/components/chat/"],
  ["/docs/patterns/ai-chat/", "/zh/docs/components/chat/"],
] as const;

/** Old Conversation component slugs mapped to their current generic names. */
const RENAMED_COMPONENTS = {
  "ask-user-question": "questionnaire",
  "chat-approval": "confirmation",
  "chat-artifact-panel": "artifact-panel",
  "chat-citation": "inline-citation",
  "chat-composer": "prompt-input",
  "chat-message": "message",
  "chat-message-list": "message-scroller",
  "chat-message-rail": "message-rail",
  "chat-status": "status-indicator",
  "chat-streaming-text": "streaming-text",
  "chat-tool-call": "tool-call",
  "chat-tool-timeline": "tool-timeline",
} as const;

const ENGLISH_OWNED_ROUTES = [
  "/docs/",
  "/docs/components/",
  "/docs/components/button/",
  "/docs/components/chat/",
  "/docs/foundations/color/",
  "/docs/patterns/forms/",
  "/docs/patterns/ai/research-answer/",
  "/docs/resources/design-md/",
] as const;

test.describe("permanent redirects from legacy paths", () => {
  for (const [from, to] of LEGACY_REDIRECTS) {
    test(`${from} returns 301 to ${to}`, async ({ request }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(301);
      expect(response.headers().location).toBe(to);
    });
  }

  test(
    "every redirect target is a 200 page (one hop, no chain)",
    { tag: "@smoke" },
    async ({ request }) => {
      for (const [, target] of LEGACY_REDIRECTS) {
        const response = await request.get(target, { maxRedirects: 0 });
        expect(response.status(), target).toBe(200);
      }
    },
  );

  test(
    "a browser lands on the Chinese migrated docs route",
    { tag: "@smoke" },
    async ({ page }) => {
      await page.goto("/components/dialog/");
      await expect(page).toHaveURL(/\/zh\/docs\/components\/dialog\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
      await expect(page.getByRole("heading", { name: "Dialog", level: 1 })).toBeVisible();
      await expect(page.getByRole("main")).toContainText(
        routeContent("zh-CN", "/docs/components/dialog").description,
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        "https://bdesign.bignose.xyz/zh/docs/components/dialog/",
      );
    },
  );

  test("renamed component pages redirect within their locale in one hop", async ({ request }) => {
    for (const [from, to] of Object.entries(RENAMED_COMPONENTS)) {
      for (const [source, target] of [
        [`/docs/components/${from}`, `/docs/components/${to}/`],
        [`/docs/components/${from}/`, `/docs/components/${to}/`],
        [`/zh/docs/components/${from}`, `/zh/docs/components/${to}/`],
        [`/zh/docs/components/${from}/`, `/zh/docs/components/${to}/`],
        [`/components/${from}`, `/zh/docs/components/${to}/`],
        [`/components/${from}/`, `/zh/docs/components/${to}/`],
      ] as const) {
        const response = await request.get(source, { maxRedirects: 0 });
        expect(response.status(), source).toBe(301);
        expect(response.headers().location, source).toBe(target);
        const destination = await request.get(target, { maxRedirects: 0 });
        expect(destination.status(), target).toBe(200);
      }
    }
  });

  test("the removed AI Patterns hub redirects each locale to its Components catalog", async ({
    request,
  }) => {
    for (const [source, target] of [
      ["/docs/patterns/ai", "/docs/components/"],
      ["/docs/patterns/ai/", "/docs/components/"],
      ["/zh/docs/patterns/ai", "/zh/docs/components/"],
      ["/zh/docs/patterns/ai/", "/zh/docs/components/"],
      ["/patterns/ai", "/zh/docs/components/"],
      ["/patterns/ai/", "/zh/docs/components/"],
    ] as const) {
      const response = await request.get(source, { maxRedirects: 0 });
      expect(response.status(), source).toBe(301);
      expect(response.headers().location, source).toBe(target);
      expect((await request.get(target, { maxRedirects: 0 })).status(), target).toBe(200);
    }
  });

  test("an old hub URL lands on the localized Components catalog", async ({ page }) => {
    await page.goto("/docs/patterns/ai/");
    await expect(page).toHaveURL(/\/docs\/components\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: "Components" })).toBeVisible();
    await expect(page.locator("#ai-patterns")).toBeVisible();

    await page.goto("/zh/docs/patterns/ai/");
    await expect(page).toHaveURL(/\/zh\/docs\/components\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.getByRole("heading", { level: 1, name: "组件" })).toBeVisible();
    await expect(page.locator("#ai-patterns")).toBeVisible();
  });

  test("old English and Chinese component URLs land on the renamed pages", async ({ page }) => {
    await page.goto("/docs/components/chat-composer/");
    await expect(page).toHaveURL(/\/docs\/components\/prompt-input\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1, name: "PromptInput" })).toBeVisible();

    await page.goto("/zh/docs/components/ask-user-question/");
    await expect(page).toHaveURL(/\/zh\/docs\/components\/questionnaire\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.getByRole("heading", { level: 1, name: "Questionnaire" })).toBeVisible();
  });

  test("the removed ai-chat URL lands on the Chinese Chat component page", async ({ page }) => {
    await page.goto("/docs/patterns/ai-chat/");
    await expect(page).toHaveURL(/\/zh\/docs\/components\/chat\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.getByRole("heading", { name: "Chat", level: 1 })).toBeVisible();
    await expect(page.getByRole("main")).toContainText(
      routeContent("zh-CN", "/docs/components/chat").description,
    );
  });

  test.describe("old Chinese /docs/... URLs now serve English", () => {
    for (const path of ENGLISH_OWNED_ROUTES) {
      test(`${path} responds 200 without a redirect`, async ({ request }) => {
        const logical = path.replace(/^\/zh/, "").replace(/\/$/, "") || "/";
        const response = await request.get(path, { maxRedirects: 0 });
        expect(response.status()).toBe(200);
        expect(response.headers().location).toBeUndefined();
        const html = await response.text();
        expect(html).toMatch(/<html lang="en"(?: class="[^"]*")?>/);
        expect(html).toContain('rel="canonical" href="https://bdesign.bignose.xyz' + path + '"');
        expect(html).toContain(`<title>${routeContent("en", logical).title} · bdesign</title>`);
      });
    }

    test("a Chinese-language browser landing on /docs/components/button/ gets English", async ({
      browser,
    }) => {
      const context = await browser.newContext({ locale: "zh-CN" });
      const page = await context.newPage();
      await page.goto(routeIn("en", "/docs/components/button"));
      await expect(page).toHaveURL(/\/docs\/components\/button\/$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.getByRole("heading", { name: "Button", level: 1 })).toBeVisible();
      await context.close();
    });
  });
});
