import { expect, test, type Locator, type Page } from "@playwright/test";
import enPatterns from "../content/en/ai-patterns.json" with { type: "json" };
import zhPatterns from "../content/zh-CN/ai-patterns.json" with { type: "json" };
import type { AiPatternsContent } from "../content/types";
import { registry } from "../lib/registry";
import { routeContent, routeIn, routesFor, uiFor, type Locale } from "./helpers";

const PATTERNS: Record<Locale, AiPatternsContent> = {
  en: enPatterns as unknown as AiPatternsContent,
  "zh-CN": zhPatterns as unknown as AiPatternsContent,
};

const COMPONENTS = registry.filter((entry) => entry.category !== "Conversation");
const AI_ELEMENTS = registry.filter((entry) => entry.category === "Conversation");
const CATALOG_PATH = "/docs/components";
const READING_COLUMN_MAX_WIDTH = 48 * 16;
const WIDE_COLUMN_MAX_WIDTH = 72 * 16;

function section(page: Page, id: string): Locator {
  return page.locator(`#${id}`);
}

function card(page: Page, kind: "patterns" | "components" | "ai-elements", slug: string): Locator {
  const sectionId = kind === "patterns" ? "ai-patterns" : kind;
  return page.locator(`#${sectionId} article[data-catalog-card="${slug}"]`);
}

/** Scroll the whole page like a reader so every lazy preview approaches the viewport. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 45));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);
}

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

test.describe("catalog structure and copy", () => {
  for (const locale of ["en", "zh-CN"] as const) {
    test(`${locale} renders AI Patterns, Components and AI Elements with localized copy`, async ({
      page,
    }) => {
      await page.goto(routeIn(locale, CATALOG_PATH), { waitUntil: "networkidle" });
      const ui = uiFor(locale);
      const copy = ui.catalog;
      const categories = copy.categories as Record<string, string>;
      const patterns = PATTERNS[locale];
      const meta = routeContent(locale, CATALOG_PATH);
      const routeLabels = routesFor(locale).labels;

      await expect(page.locator("html")).toHaveAttribute(
        "lang",
        locale === "zh-CN" ? "zh-CN" : "en",
      );
      await expect(page.getByRole("heading", { level: 1, name: meta.heading })).toBeVisible();
      await expect(page.getByRole("main")).toContainText(meta.description);

      // Three sections in order, each heading followed directly by its list.
      const sectionIds = await page
        .locator("main section[id]")
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      expect(sectionIds).toEqual(["ai-patterns", "components", "ai-elements"]);
      const expectedSections = [
        { id: "ai-patterns", title: copy.patternsHeading },
        { id: "components", title: meta.heading },
        { id: "ai-elements", title: routeLabels.aiElements },
      ];
      for (const expected of expectedSections) {
        const node = section(page, expected.id);
        const heading = node.getByRole("heading", { level: 2, name: expected.title });
        await expect(heading).toHaveAttribute("id", `${expected.id}-title`);
        await expect(heading).toBeVisible();
        expect(
          await heading.evaluate((element) => element.nextElementSibling?.tagName),
          `${expected.id} keeps counts out of the section heading`,
        ).toBe("UL");
      }
      expect(COMPONENTS).toHaveLength(24);
      expect(AI_ELEMENTS).toHaveLength(33);

      // Every AI Pattern card carries localized category, link and inert preview.
      await expect(page.locator('#ai-patterns article[data-catalog-kind="pattern"]')).toHaveCount(
        19,
      );
      for (const pattern of patterns.patterns) {
        const item = card(page, "patterns", pattern.slug);
        await expect(item).toBeVisible();
        const link = item.getByRole("link");
        await expect(link).toHaveCount(1);
        await expect(link).toHaveText(pattern.title);
        await expect(link).toHaveAccessibleName(pattern.title);
        await expect(link).toHaveAttribute(
          "href",
          routeIn(locale, `/docs/patterns/ai/${pattern.slug}`),
        );
        await expect(item.getByRole("heading", { level: 3, name: pattern.title })).toBeVisible();
        await expect(item).toContainText(pattern.category);
        await expect(item).toHaveAttribute("title", pattern.summary);
        await expect(item.locator("[data-catalog-preview]")).toHaveCount(1);
      }

      // 24 component preview cards and 33 AI Element preview cards.
      await expect(section(page, "components").locator("article[data-catalog-card]")).toHaveCount(
        24,
      );
      await expect(section(page, "ai-elements").locator("article[data-catalog-card]")).toHaveCount(
        33,
      );
      for (const entry of COMPONENTS) {
        const item = card(page, "components", entry.slug);
        await expect(item).toBeVisible();
        const link = item.getByRole("link");
        await expect(link).toHaveCount(1);
        await expect(link).toHaveText(entry.name);
        await expect(link).toHaveAttribute(
          "href",
          routeIn(locale, `/docs/components/${entry.slug}`),
        );
        await expect(item.locator("[data-catalog-category]")).toHaveText(
          categories[entry.category] ?? entry.category,
        );
        expect((await item.getAttribute("title"))?.length ?? 0).toBeGreaterThan(0);
        await expect(item.locator("[data-catalog-preview]")).toHaveCount(1);
      }
      await expect(page.locator("#components [data-catalog-category]")).toHaveCount(24);
      await expect(page.locator("#ai-patterns [data-catalog-category]")).toHaveCount(0);
      await expect(page.locator("#ai-elements [data-catalog-category]")).toHaveCount(0);
      for (const entry of AI_ELEMENTS) {
        const item = card(page, "ai-elements", entry.slug);
        await expect(item).toBeVisible();
        const link = item.getByRole("link");
        await expect(link).toHaveCount(1);
        await expect(link).toHaveText(entry.name);
        await expect(link).toHaveAttribute(
          "href",
          routeIn(locale, `/docs/components/${entry.slug}`),
        );
        expect((await item.getAttribute("title"))?.length ?? 0).toBeGreaterThan(0);
        await expect(item.locator("[data-catalog-preview]")).toHaveCount(1);
      }

      // All in-page links are real localized routes.
      const hrefs = await page
        .locator("main a[href]")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
      for (const href of hrefs) {
        expect(href.startsWith("#") || href.startsWith("/"), href).toBe(true);
        if (locale === "zh-CN" && href.startsWith("/")) {
          expect(href.startsWith("/zh/"), href).toBe(true);
        }
      }

      // Sticky density control keeps the localized segmented group.
      const bar = page.locator("[data-catalog-density-bar]");
      await expect(bar).toContainText(copy.densityLabel);
      const group = bar.getByRole("group", { name: copy.densityLabel });
      await expect(
        group.getByRole("button", { name: copy.density.preview, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        group.getByRole("button", { name: copy.density.index, exact: true }),
      ).toHaveAttribute("aria-pressed", "false");

      // The catalog has no right-hand "On this page" TOC.
      await expect(page.getByRole("navigation", { name: ui.toc.navAria })).toHaveCount(0);
      await expect(page.getByRole("complementary", { name: ui.toc.title })).toHaveCount(0);
    });
  }
});

test.describe("wide catalog layout", () => {
  for (const width of [1440, 1920]) {
    test(`catalog uses the wide column without a TOC at ${width}px`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
      await expect(page.getByRole("navigation", { name: uiFor("en").toc.navAria })).toHaveCount(0);

      const layout = await page.evaluate(() => {
        const column = document.querySelector("[data-reading-column]")?.getBoundingClientRect();
        const tops = (selector: string) =>
          [...document.querySelectorAll(selector)]
            .slice(0, 4)
            .map((node) => Math.round(node.getBoundingClientRect().top));
        return {
          columnWidth: column ? Math.round(column.width) : 0,
          patternTops: tops("#ai-patterns > ul > li"),
          componentTops: tops("#components > ul > li"),
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });

      expect(layout.columnWidth).toBeGreaterThan(READING_COLUMN_MAX_WIDTH);
      expect(layout.columnWidth).toBeLessThanOrEqual(WIDE_COLUMN_MAX_WIDTH + 1);
      if (width === 1920) expect(layout.columnWidth).toBe(WIDE_COLUMN_MAX_WIDTH);
      expect(layout.pageOverflow).toBeLessThanOrEqual(0);
      expect(layout.patternTops[0]).toBe(layout.patternTops[1]);
      expect(layout.patternTops[2]).toBeGreaterThan(layout.patternTops[0] ?? 0);
      expect(layout.componentTops[0]).toBe(layout.componentTops[1]);
      expect(layout.componentTops[1]).toBe(layout.componentTops[2]);
      expect(layout.componentTops[3]).toBeGreaterThan(layout.componentTops[0] ?? 0);
    });
  }
});

test.describe("density switch", () => {
  test("Preview and Index toggle the 57 building blocks without leaving the page", async ({
    page,
  }) => {
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const copy = uiFor("en").catalog;
    const bar = page.locator("[data-catalog-density-bar]");
    const group = bar.getByRole("group", { name: copy.densityLabel });
    const preview = group.getByRole("button", { name: copy.density.preview, exact: true });
    const index = group.getByRole("button", { name: copy.density.index, exact: true });

    await expect(preview).toHaveAttribute("aria-pressed", "true");
    await expect(index).toHaveAttribute("aria-pressed", "false");
    await expect(
      page.locator(
        "#components article[data-catalog-card], #ai-elements article[data-catalog-card]",
      ),
    ).toHaveCount(57);
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(0);

    await index.click();
    await expect(index).toHaveAttribute("aria-pressed", "true");
    await expect(preview).toHaveAttribute("aria-pressed", "false");
    await expect(
      page.locator(
        "#components article[data-catalog-card], #ai-elements article[data-catalog-card]",
      ),
    ).toHaveCount(0);
    await expect(
      page.locator("#components [data-catalog-slot], #ai-elements [data-catalog-slot]"),
    ).toHaveCount(0);
    // AI Patterns are never toggled.
    await expect(page.locator('#ai-patterns article[data-catalog-kind="pattern"]')).toHaveCount(19);

    for (const [id, entries] of [
      ["components", COMPONENTS],
      ["ai-elements", AI_ELEMENTS],
    ] as const) {
      const links = page.locator(`#${id} [data-catalog-index-link]`);
      await expect(links).toHaveCount(entries.length);
      expect(await links.allInnerTexts()).toEqual(entries.map((entry) => entry.name));
      expect(
        await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href"))),
      ).toEqual(entries.map((entry) => routeIn("en", `/docs/components/${entry.slug}`)));
    }
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(57);

    // Index rows keep the 44px target and a visible keyboard focus ring.
    const firstIndexLink = page.locator("[data-catalog-index-link]").first();
    const linkBox = await firstIndexLink.boundingBox();
    expect(linkBox).not.toBeNull();
    expect(linkBox!.height).toBeGreaterThanOrEqual(44);
    await index.focus();
    await page.keyboard.press("Tab");
    await expect(firstIndexLink).toBeFocused();
    const outline = await firstIndexLink.evaluate((node) => {
      const style = getComputedStyle(node);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline.style).toBe("solid");
    expect(outline.width).toBe("2px");

    await preview.click();
    await expect(preview).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.locator(
        "#components article[data-catalog-card], #ai-elements article[data-catalog-card]",
      ),
    ).toHaveCount(57);
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(0);
  });

  test("Chinese density control works with localized labels", async ({ page }) => {
    await page.goto(routeIn("zh-CN", CATALOG_PATH), { waitUntil: "networkidle" });
    const copy = uiFor("zh-CN").catalog;
    const group = page.locator("[data-catalog-density-bar]").getByRole("group", {
      name: copy.densityLabel,
    });
    await group.getByRole("button", { name: copy.density.index, exact: true }).click();
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(57);
    await group.getByRole("button", { name: copy.density.preview, exact: true }).click();
    await expect(page.locator("#components article[data-catalog-card]")).toHaveCount(24);
    await expect(page.locator("#ai-elements article[data-catalog-card]")).toHaveCount(33);
  });
});

test.describe("lazy previews", () => {
  test("pattern and component previews lazy-mount, load and unmount without skeletons left", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });

    // Far-below AI Elements cards have not mounted demos yet: only skeletons.
    await expect(page.locator("#ai-elements [data-catalog-skeleton]")).toHaveCount(33);

    // Pattern cards mount their real localized scripted demo near the viewport.
    const patterns = PATTERNS.en.patterns;
    for (const pattern of patterns) {
      const item = card(page, "patterns", pattern.slug);
      await item.scrollIntoViewIfNeeded();
      await expect(item.locator(`[data-ai-pattern-stage="${pattern.slug}"]`)).toHaveCount(1, {
        timeout: 15_000,
      });
      await expect(item.locator("[data-catalog-skeleton]")).toHaveCount(0);
    }

    // The research scenario auto-plays to its terminal state; its preview is inert.
    const researchCard = card(page, "patterns", "research-answer");
    await researchCard.scrollIntoViewIfNeeded();
    const researchStage = researchCard.locator('[data-ai-pattern-stage="research-answer"]');
    await expect(researchStage).toHaveAttribute("data-scenario-phase", "done", {
      timeout: 15_000,
    });
    await expect(researchStage).toContainText("Researched in 3 steps");
    const preview = researchCard.locator("[data-catalog-preview]");
    await expect(preview).toHaveAttribute("aria-hidden", "true");
    expect(await preview.evaluate((node) => node.hasAttribute("inert"))).toBe(true);
    expect(await preview.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe("none");

    // Offscreen stages pause their timeline and resume when back in view.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(researchStage).toHaveAttribute("data-playing", "false");
    await researchCard.scrollIntoViewIfNeeded();
    await expect(researchStage).toHaveAttribute("data-playing", "true");

    // All 57 component preview cards load their demo and drop the skeleton.
    const cards = page.locator(
      "#components article[data-catalog-card], #ai-elements article[data-catalog-card]",
    );
    await expect(cards).toHaveCount(57);
    for (let index = 0; index < 57; index += 1) {
      const item = cards.nth(index);
      await item.scrollIntoViewIfNeeded();
      const slot = item.locator("[data-catalog-slot]");
      await expect(slot.locator("[data-catalog-skeleton]")).toHaveCount(0);
      await expect
        .poll(() => slot.evaluate((node) => node.children.length), { timeout: 15_000 })
        .toBeGreaterThan(0);
    }
    await expect(page.locator("[data-catalog-skeleton]")).toHaveCount(0);

    // Switching to Index unmounts the component preview demos; AI Pattern previews stay.
    const copy = uiFor("en").catalog;
    await page
      .locator("[data-catalog-density-bar]")
      .getByRole("button", { name: copy.density.index, exact: true })
      .click();
    await expect(
      page.locator("#components [data-catalog-slot], #ai-elements [data-catalog-slot]"),
    ).toHaveCount(0);
    await expect(page.locator("#ai-patterns [data-ai-pattern-stage]")).toHaveCount(19);
  });

  test("pattern previews honor reduced motion and hide the inert Play controls", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    for (const pattern of PATTERNS.en.patterns) {
      const item = card(page, "patterns", pattern.slug);
      await item.scrollIntoViewIfNeeded();
      const stage = item.locator(`[data-ai-pattern-stage="${pattern.slug}"]`);
      await expect(stage).toHaveCount(1, { timeout: 15_000 });
      await expect(stage).toHaveAttribute("data-motion", "reduce");
      await expect(stage).toHaveAttribute("data-scenario-phase", "idle");
      const controlDisplay = await stage.evaluate((node) =>
        node.firstElementChild ? getComputedStyle(node.firstElementChild).display : null,
      );
      expect(controlDisplay).toBe("none");
    }
    await page.waitForTimeout(1200);
    const stages = page.locator("#ai-patterns [data-ai-pattern-stage]");
    await expect(stages).toHaveCount(19);
    for (const phase of await stages.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-scenario-phase")),
    )) {
      expect(phase).toBe("idle");
    }
  });
});

test.describe("catalog card craft", () => {
  test("soft tiles keep one overlay link, inert previews and no nested stage frame", async ({
    page,
  }) => {
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const cards = page.locator("main article[data-catalog-card]");
    await expect(cards).toHaveCount(76);

    const rows = await cards.evaluateAll((nodes) =>
      nodes.map((node) => {
        const preview = node.querySelector("[data-catalog-preview]");
        const style = getComputedStyle(node);
        return {
          links: node.querySelectorAll("a").length,
          titleAttr: node.getAttribute("title") ?? "",
          hasPreview: preview !== null,
          previewHidden: preview?.getAttribute("aria-hidden"),
          previewInert: preview?.hasAttribute("inert") ?? false,
          previewPointer: preview ? getComputedStyle(preview).pointerEvents : "",
          radius: style.borderRadius,
          borderWidth: style.borderTopWidth,
        };
      }),
    );
    for (const row of rows) {
      expect(row.links).toBe(1);
      expect(row.titleAttr.length).toBeGreaterThan(0);
      expect(row.hasPreview).toBe(true);
      expect(row.previewHidden).toBe("true");
      expect(row.previewInert).toBe(true);
      expect(row.previewPointer).toBe("none");
      expect(row.radius).toBe("24px");
      expect(row.borderWidth).toBe("0px");
    }
    await expect(page.locator("main [data-catalog-description]")).toHaveCount(0);

    // The scripted stage's own border is stripped inside the card preview well.
    const researchCard = card(page, "patterns", "research-answer");
    const stage = researchCard.locator('[data-ai-pattern-stage="research-answer"]');
    await expect(stage).toHaveCount(1, { timeout: 15_000 });
    const stageFrame = await stage
      .locator("> *")
      .first()
      .evaluate((node) => {
        const style = getComputedStyle(node);
        return {
          border: style.borderTopWidth,
          radius: style.borderRadius,
        };
      });
    expect(stageFrame).toEqual({ border: "0px", radius: "0px" });

    // Keyboard focus lands on the card wrapper, not only the title text.
    const link = researchCard.getByRole("link");
    await page.keyboard.press("Tab");
    await link.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    const outline = await researchCard.evaluate((node) => {
      const style = getComputedStyle(node);
      return { style: style.outlineStyle, width: style.outlineWidth, offset: style.outlineOffset };
    });
    expect(outline).toEqual({ style: "solid", width: "2px", offset: "2px" });
  });

  test("card, name and pattern links resolve to real docs routes", async ({ page, request }) => {
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const mainHrefs = await page
      .locator("main a[href^='/']")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(mainHrefs.length).toBeGreaterThan(57);
    for (const pattern of PATTERNS.en.patterns) {
      await expect(card(page, "patterns", pattern.slug).getByRole("link")).toHaveAttribute(
        "href",
        `/docs/patterns/ai/${pattern.slug}/`,
      );
    }
    for (const entry of COMPONENTS) {
      await expect(card(page, "components", entry.slug).getByRole("link")).toHaveAttribute(
        "href",
        `/docs/components/${entry.slug}/`,
      );
    }
    for (const entry of AI_ELEMENTS) {
      await expect(card(page, "ai-elements", entry.slug).getByRole("link")).toHaveAttribute(
        "href",
        `/docs/components/${entry.slug}/`,
      );
    }

    // Clicking the inert preview surface still follows the card link.
    const pattern = PATTERNS.en.patterns[0]!;
    const patternCard = card(page, "patterns", pattern.slug);
    await patternCard.scrollIntoViewIfNeeded();
    const previewBox = await patternCard.locator("[data-catalog-preview]").boundingBox();
    expect(previewBox).not.toBeNull();
    if (previewBox) {
      await page.mouse.click(
        previewBox.x + previewBox.width / 2,
        previewBox.y + previewBox.height / 2,
      );
    }
    await expect(page).toHaveURL(new RegExp(`/docs/patterns/ai/${pattern.slug}/$`));
    await expect(page.getByRole("heading", { level: 1, name: pattern.title })).toBeVisible();

    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const component = COMPONENTS[0]!;
    await card(page, "components", component.slug).scrollIntoViewIfNeeded();
    await card(page, "components", component.slug).getByRole("link").click();
    await expect(page).toHaveURL(new RegExp(`/docs/components/${component.slug}/$`));
    await expect(page.getByRole("heading", { level: 1, name: component.name })).toBeVisible();

    for (const href of new Set(mainHrefs)) {
      const response = await request.get(href);
      expect(response.status(), href).toBe(200);
    }
  });

  test("sticky density bar pins under the header and stays above the cards", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const bar = page.locator("[data-catalog-density-bar]");
    const header = page.getByRole("banner");
    const headerBox = await header.boundingBox();
    expect(headerBox).not.toBeNull();
    const headerBottom = headerBox!.y + headerBox!.height;
    expect(Math.round(headerBox!.height)).toBe(56);

    const startBox = await bar.boundingBox();
    expect(startBox).not.toBeNull();
    expect(startBox!.y).toBeGreaterThan(headerBottom);

    await page.evaluate(() => {
      const target = document.getElementById("components")!;
      window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY + 120);
    });
    await expect
      .poll(async () => Math.round((await bar.boundingBox())?.y ?? -1))
      .toBe(Math.round(headerBottom));
    await page.mouse.wheel(0, 700);
    await expect
      .poll(async () => Math.round((await bar.boundingBox())?.y ?? -1))
      .toBe(Math.round(headerBottom));

    const state = await bar.evaluate((node) => {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + 8, box.top + box.height / 2);
      return {
        position: style.position,
        zIndex: style.zIndex,
        onTop: hit instanceof Node ? node.contains(hit) : false,
        beforeContent: getComputedStyle(node, "::before").content,
      };
    });
    expect(state.position).toBe("sticky");
    expect(state.zIndex).toBe("10");
    expect(state.onTop).toBe(true);
    expect(state.beforeContent).toBe('""');
  });
});

test.describe("catalog responsive layout", () => {
  for (const width of [320, 390]) {
    test(`no horizontal overflow at ${width}px in preview and index modes (en + zh)`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 800 });
      for (const locale of ["en", "zh-CN"] as const) {
        const copy = uiFor(locale).catalog;
        await page.goto(routeIn(locale, CATALOG_PATH), { waitUntil: "networkidle" });
        await scrollThrough(page);
        expect(
          await horizontalOverflow(page),
          `${locale} preview @ ${width}px`,
        ).toBeLessThanOrEqual(0);
        await page
          .locator("[data-catalog-density-bar]")
          .getByRole("button", { name: copy.density.index, exact: true })
          .click();
        await expect(page.locator("[data-catalog-index-link]")).toHaveCount(57);
        await scrollThrough(page);
        expect(await horizontalOverflow(page), `${locale} index @ ${width}px`).toBeLessThanOrEqual(
          0,
        );
      }
    });
  }
});
