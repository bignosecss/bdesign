import { expect, test, type Locator, type Page } from "@playwright/test";
import enPatterns from "../content/en/ai-patterns.json" with { type: "json" };
import zhPatterns from "../content/zh-CN/ai-patterns.json" with { type: "json" };
import type { AiPatternsContent } from "../content/types";
import { registry } from "../lib/registry";
import { fill, routeContent, routeIn, routesFor, uiFor, type Locale } from "./helpers";

const PATTERNS: Record<Locale, AiPatternsContent> = {
  en: enPatterns as unknown as AiPatternsContent,
  "zh-CN": zhPatterns as unknown as AiPatternsContent,
};

const COMPONENTS = registry.filter((entry) => entry.category !== "Conversation");
const AI_ELEMENTS = registry.filter((entry) => entry.category === "Conversation");
const CATALOG_PATH = "/docs/components";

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

/** Poll until the root scroll position stops changing after a smooth anchor jump. */
async function waitForScrollIdle(page: Page) {
  let last = await page.evaluate(() => window.scrollY);
  let quiet = 0;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    await page.waitForTimeout(50);
    const current = await page.evaluate(() => window.scrollY);
    if (current === last) quiet += 1;
    else {
      last = current;
      quiet = 0;
    }
    if (quiet >= 6) return;
  }
  throw new Error("page scroll did not settle");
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

      // Three sections in order with counts and section heading ids.
      const sectionIds = await page
        .locator("main section[id]")
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      expect(sectionIds).toEqual(["ai-patterns", "components", "ai-elements"]);
      const expectedSections = [
        {
          id: "ai-patterns",
          title: copy.patternsHeading,
          count: fill(copy.counts.scenarios, { count: patterns.patterns.length }),
        },
        {
          id: "components",
          title: meta.heading,
          count: fill(copy.counts.components, { count: COMPONENTS.length }),
        },
        {
          id: "ai-elements",
          title: routeLabels.aiElements,
          count: fill(copy.counts.elements, { count: AI_ELEMENTS.length }),
        },
      ];
      for (const expected of expectedSections) {
        const node = section(page, expected.id);
        const heading = node.getByRole("heading", { level: 2, name: expected.title });
        await expect(heading).toHaveAttribute("id", `${expected.id}-title`);
        await expect(heading).toBeVisible();
        await expect(node).toContainText(expected.count);
      }
      expect(COMPONENTS).toHaveLength(20);
      expect(AI_ELEMENTS).toHaveLength(27);

      // Every AI Pattern card carries localized category, summary, count and link.
      await expect(page.locator('#ai-patterns article[data-catalog-kind="pattern"]')).toHaveCount(
        14,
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
        await expect(item.locator("[data-catalog-description]")).toHaveText(pattern.summary);
        await expect(item).toContainText(patterns.labels.openPattern);
        await expect(item).toContainText(
          fill(copy.counts.elements, { count: pattern.elements.length }),
        );
      }

      // 20 component preview cards and 27 AI Element preview cards.
      await expect(section(page, "components").locator("article[data-catalog-card]")).toHaveCount(
        20,
      );
      await expect(section(page, "ai-elements").locator("article[data-catalog-card]")).toHaveCount(
        27,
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
        const description = item.locator("[data-catalog-description]");
        await expect(description).not.toBeEmpty();
        await expect(item).toHaveAttribute("title", (await description.textContent()) ?? "");
      }
      await expect(page.locator("#components [data-catalog-category]")).toHaveCount(20);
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
        const description = item.locator("[data-catalog-description]");
        await expect(description).not.toBeEmpty();
        await expect(item).toHaveAttribute("title", (await description.textContent()) ?? "");
      }

      // All in-page links are real localized routes; the throwaway /proto surface never appears.
      const hrefs = await page
        .locator("main a[href]")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
      expect(hrefs.filter((href) => href.includes("/proto"))).toEqual([]);
      for (const href of hrefs) {
        expect(href.startsWith("#") || href.startsWith("/"), href).toBe(true);
        if (locale === "zh-CN" && href.startsWith("/")) {
          expect(href.startsWith("/zh/"), href).toBe(true);
        }
      }

      // Sticky density control exposes the localized segmented group.
      const bar = page.locator("[data-catalog-density-bar]");
      await expect(bar).toContainText(copy.densityLabel);
      const group = bar.getByRole("group", { name: copy.densityLabel });
      await expect(
        group.getByRole("button", { name: copy.density.preview, exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(
        group.getByRole("button", { name: copy.density.index, exact: true }),
      ).toHaveAttribute("aria-pressed", "false");

      // Right-hand "On this page" TOC mirrors routes.json.
      const toc = page.getByRole("navigation", { name: ui.toc.navAria });
      const expectedToc = meta.toc ?? [];
      expect(expectedToc).toHaveLength(3);
      expect(await toc.getByRole("link").allTextContents()).toEqual(
        expectedToc.map((item) => item.label),
      );
      for (const item of expectedToc) {
        await expect(toc.getByRole("link", { name: item.label, exact: true })).toHaveAttribute(
          "href",
          `#${item.id}`,
        );
      }
    });
  }
});

test.describe("density switch", () => {
  test("Preview and Index toggle the 47 building blocks without leaving the page", async ({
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
    ).toHaveCount(47);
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
    await expect(page.locator('#ai-patterns article[data-catalog-kind="pattern"]')).toHaveCount(14);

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
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(47);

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
    ).toHaveCount(47);
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(0);
  });

  test("Chinese density control works with localized labels", async ({ page }) => {
    await page.goto(routeIn("zh-CN", CATALOG_PATH), { waitUntil: "networkidle" });
    const copy = uiFor("zh-CN").catalog;
    const group = page.locator("[data-catalog-density-bar]").getByRole("group", {
      name: copy.densityLabel,
    });
    await group.getByRole("button", { name: copy.density.index, exact: true }).click();
    await expect(page.locator("[data-catalog-index-link]")).toHaveCount(47);
    await group.getByRole("button", { name: copy.density.preview, exact: true }).click();
    await expect(page.locator("#components article[data-catalog-card]")).toHaveCount(20);
    await expect(page.locator("#ai-elements article[data-catalog-card]")).toHaveCount(27);
  });
});

test.describe("lazy previews", () => {
  test("pattern and component previews lazy-mount, load and unmount without skeletons left", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });

    // Far-below AI Elements cards have not mounted demos yet: only skeletons.
    await expect(page.locator("#ai-elements [data-catalog-skeleton]")).toHaveCount(27);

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

    // The research scenario auto-plays to its terminal state; its stage is inert and hidden.
    const researchCard = card(page, "patterns", "research-answer");
    await researchCard.scrollIntoViewIfNeeded();
    const researchStage = researchCard.locator('[data-ai-pattern-stage="research-answer"]');
    await expect(researchStage).toHaveAttribute("data-scenario-phase", "done", {
      timeout: 15_000,
    });
    await expect(researchStage).toContainText("Researched in 3 steps");
    const stage = researchCard.locator("> div").first();
    await expect(stage).toHaveAttribute("aria-hidden", "true");
    expect(await stage.evaluate((node) => node.hasAttribute("inert"))).toBe(true);
    expect(await stage.evaluate((node) => getComputedStyle(node).pointerEvents)).toBe("none");

    // Offscreen stages pause their timeline and resume when back in view.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(researchStage).toHaveAttribute("data-playing", "false");
    await researchCard.scrollIntoViewIfNeeded();
    await expect(researchStage).toHaveAttribute("data-playing", "true");

    // All 47 component preview cards load their demo and drop the skeleton.
    const cards = page.locator(
      "#components article[data-catalog-card], #ai-elements article[data-catalog-card]",
    );
    await expect(cards).toHaveCount(47);
    for (let index = 0; index < 47; index += 1) {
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
    await expect(page.locator("#ai-patterns [data-ai-pattern-stage]")).toHaveCount(14);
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
    await expect(stages).toHaveCount(14);
    for (const phase of await stages.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-scenario-phase")),
    )) {
      expect(phase).toBe("idle");
    }
  });
});

test.describe("catalog card craft", () => {
  test("descriptions are single-line truncated with the full text in DOM and title", async ({
    page,
  }) => {
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const descriptions = page.locator("[data-catalog-description]");
    await expect(descriptions).toHaveCount(14 + 20 + 27);

    const rows = await descriptions.evaluateAll((nodes) =>
      nodes.map((node) => {
        const style = getComputedStyle(node);
        const item = node.closest("article");
        const box = node.getBoundingClientRect();
        return {
          whiteSpace: style.whiteSpace,
          overflow: style.overflow,
          overflowX: style.overflowX,
          textOverflow: style.textOverflow,
          height: box.height,
          lineHeight: Number.parseFloat(style.lineHeight),
          text: (node.textContent ?? "").trim(),
          title: item?.getAttribute("title") ?? "",
          truncated: node.scrollWidth > node.clientWidth,
        };
      }),
    );

    for (const row of rows) {
      expect(row.whiteSpace).toBe("nowrap");
      expect(row.overflow).toBe("hidden");
      expect(row.overflowX).toBe("hidden");
      expect(row.textOverflow).toBe("ellipsis");
      expect(row.text.length).toBeGreaterThan(0);
      expect(row.title).toBe(row.text);
      expect(row.height).toBeLessThanOrEqual(
        Number.isFinite(row.lineHeight) ? row.lineHeight + 1 : 20,
      );
    }
    expect(rows.filter((row) => row.truncated).length).toBeGreaterThanOrEqual(6);
  });

  test("On this page TOC scrolls each anchor below the sticky bar and marks it active", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const meta = routeContent("en", CATALOG_PATH);
    const expected = meta.toc ?? [];
    expect(expected.map((item) => item.id)).toEqual(["ai-patterns", "components", "ai-elements"]);

    const toc = page.getByRole("navigation", { name: uiFor("en").toc.navAria });
    await expect(toc).toBeVisible();
    for (const item of expected) {
      const link = toc.getByRole("link", { name: item.label, exact: true });
      await expect(link).toHaveAttribute("href", `#${item.id}`);
    }

    for (const item of expected) {
      const link = toc.getByRole("link", { name: item.label, exact: true });
      await link.click();
      await expect(page).toHaveURL(new RegExp(`#${item.id}$`));
      await expect(page.locator(`#${item.id}`)).toBeInViewport();
      await expect(link).toHaveAttribute("aria-current", "location");
      await waitForScrollIdle(page);
      const geometry = await page.evaluate((id) => {
        const target = document.getElementById(id)!;
        const bar = document.querySelector("[data-catalog-density-bar]")!;
        const header = document.querySelector("header")!;
        const barBox = bar.getBoundingClientRect();
        const headerBottom = header.getBoundingClientRect().bottom;
        return {
          top: target.getBoundingClientRect().top,
          // The bar only overlaps a section once it has reached its sticky slot.
          barStuck: Math.abs(barBox.top - headerBottom) <= 1,
          barBottom: barBox.bottom,
          headerBottom,
        };
      }, item.id);
      expect(geometry.top, `${item.id} below header`).toBeGreaterThanOrEqual(geometry.headerBottom);
      if (geometry.barStuck) {
        expect(geometry.top, `${item.id} below sticky bar`).toBeGreaterThanOrEqual(
          geometry.barBottom,
        );
      }
      expect(geometry.top, `${item.id} near scroll margin`).toBeLessThanOrEqual(180);
      await expect(link).toHaveAttribute("aria-current", "location");
    }

    // The Chinese catalog exposes its three localized anchors too.
    await page.goto(routeIn("zh-CN", CATALOG_PATH), { waitUntil: "networkidle" });
    const zhToc = page.getByRole("navigation", { name: uiFor("zh-CN").toc.navAria });
    expect(await zhToc.getByRole("link").allTextContents()).toEqual(["AI 场景", "组件", "AI 元素"]);
    await zhToc.getByRole("link", { name: "AI 元素", exact: true }).click();
    await expect(page).toHaveURL(/#ai-elements$/);
    await expect(zhToc.getByRole("link", { name: "AI 元素", exact: true })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("card, name and pattern links resolve to real docs routes", async ({ page, request }) => {
    await page.goto(routeIn("en", CATALOG_PATH), { waitUntil: "networkidle" });
    const mainHrefs = await page
      .locator("main a[href^='/']")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(mainHrefs.length).toBeGreaterThan(47);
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

    // Navigate through a pattern card and a component card to their real pages.
    const pattern = PATTERNS.en.patterns[0]!;
    await card(page, "patterns", pattern.slug).scrollIntoViewIfNeeded();
    await card(page, "patterns", pattern.slug).getByRole("link").click();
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
        await expect(page.locator("[data-catalog-index-link]")).toHaveCount(47);
        await scrollThrough(page);
        expect(await horizontalOverflow(page), `${locale} index @ ${width}px`).toBeLessThanOrEqual(
          0,
        );
      }
    });
  }
});
