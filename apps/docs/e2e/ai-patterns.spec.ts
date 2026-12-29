import { expect, test, type Page } from "@playwright/test";
import enPatterns from "../content/en/ai-patterns.json" with { type: "json" };
import zhPatterns from "../content/zh-CN/ai-patterns.json" with { type: "json" };
import type { AiPatternsContent } from "../content/types";
import { absoluteLocaleUrl, markdownPathFor } from "../lib/i18n";
import { registry } from "../lib/registry";
import { fill, routeContent, routeIn } from "./helpers";

const EN = enPatterns as unknown as AiPatternsContent;
const ZH = zhPatterns as unknown as AiPatternsContent;
const PATTERNS = EN.patterns;
const AI_PATTERN_ROUTES = [
  "/docs/patterns/ai",
  ...PATTERNS.map((pattern) => `/docs/patterns/ai/${pattern.slug}`),
];
const CJK = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

const conversationNames = registry
  .filter((entry) => entry.category === "Conversation")
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, "en"));

const patternElementNames = [
  ...new Set(PATTERNS.flatMap((pattern) => pattern.elements.map((entry) => entry.component))),
].sort((a, b) => a.localeCompare(b, "en"));

const componentSlug = (name: string) =>
  registry.find((entry) => entry.name === name)?.slug ??
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

function stage(page: Page, slug: string) {
  return page.locator(`[data-ai-pattern-stage="${slug}"]`);
}

function frame(page: Page, slug: string) {
  return page.locator(`[data-demo-preview]:has([data-ai-pattern-stage="${slug}"])`);
}

/** Section that owns a heading with the given anchor id. */
function sectionFor(page: Page, id: string) {
  return page.locator(`#${id}`).locator("xpath=..");
}

async function openPattern(page: Page, slug: string) {
  await page.goto(`/docs/patterns/ai/${slug}/`, { waitUntil: "networkidle" });
  const target = stage(page, slug);
  await target.scrollIntoViewIfNeeded();
  return target;
}

function stageHasNoMotion(target: ReturnType<typeof stage>) {
  return target.evaluate((node) => {
    const elements = [node, ...node.querySelectorAll("*")];
    const running = elements.filter((element) => {
      const style = getComputedStyle(element);
      return (
        (style.animationName !== "none" && style.animationPlayState === "running") ||
        (style.transitionProperty !== "none" && style.transitionDuration !== "0s")
      );
    });
    return {
      running: running.length,
      animations: node.getAnimations({ subtree: true }).length,
    };
  });
}

test.describe("AI pattern routes and information architecture", () => {
  for (const locale of ["en", "zh-CN"] as const) {
    test(`${locale} hub and every pattern has localized metadata and Markdown endpoints`, async ({
      page,
      request,
    }) => {
      for (const logical of AI_PATTERN_ROUTES) {
        const path = routeIn(locale, logical);
        const response = await page.goto(path, { waitUntil: "networkidle" });
        expect(response?.status(), path).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          absoluteLocaleUrl(locale, logical),
        );
        await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
          "href",
          absoluteLocaleUrl("en", logical),
        );
        await expect(page.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveAttribute(
          "href",
          absoluteLocaleUrl("zh-CN", logical),
        );
        await expect(page.locator('link[rel="alternate"][type="text/markdown"]')).toHaveAttribute(
          "href",
          `https://bdesign.bignose.xyz${markdownPathFor(locale, logical)}`,
        );
        const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
        expect(jsonLd).toContain("TechArticle");
        expect(jsonLd).toContain("BreadcrumbList");

        const bodyText = await page.locator("body").innerText();
        if (locale === "en") {
          expect(bodyText, `${path} CJK`).not.toMatch(CJK);
        } else {
          expect(bodyText, `${path} CJK`).toMatch(CJK);
        }

        const markdown = await request.get(markdownPathFor(locale, logical));
        expect(markdown.status(), `${path} markdown`).toBe(200);
        expect(markdown.headers()["content-type"]).toContain("text/markdown");
        const source = await markdown.text();
        expect(source).toContain(`url: "${absoluteLocaleUrl(locale, logical)}"`);
      }
    });
  }

  test("hub shows the overview, pattern cards and filter rail derived from the manifest", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: "AI Patterns" })).toBeVisible();
    const meta = routeContent("en", "/docs/patterns/ai");
    await expect(page.getByRole("main")).toContainText(meta.description);

    const toc = page.getByRole("navigation", { name: "On this page navigation" });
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
      await expect(page.locator(`#${item.id}`)).toBeVisible();
    }

    const overview = page.locator("#layers");
    await expect(
      overview.getByRole("heading", { level: 2, name: EN.hub.layers.heading }),
    ).toBeVisible();
    await expect(overview).toContainText(EN.hub.layers.lead);
    for (const item of [EN.hub.layers.items.patterns, EN.hub.layers.items.elements]) {
      await expect(overview).toContainText(item.title);
      await expect(overview).toContainText(item.body);
    }

    const patternsSection = page.locator("#patterns");
    await expect(
      patternsSection.getByRole("heading", { level: 2, name: EN.hub.patternList.heading }),
    ).toBeVisible();
    await expect(patternsSection).toContainText(EN.hub.patternList.lead);

    const elements = page.locator("#elements");
    await expect(
      elements.getByRole("heading", { level: 3, name: EN.hub.elementList.heading }),
    ).toBeVisible();
    await expect(elements).toContainText(EN.hub.elementList.lead);
    const group = elements.getByRole("group", { name: EN.labels.filterGroupAria });
    const chips = group.getByRole("button");
    const allChip = group.getByRole("button", { name: EN.labels.filterAll, exact: true });
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(allChip).toHaveAttribute("aria-controls", "lens-results");

    const expectedComponents = [
      ...new Set(PATTERNS.flatMap((pattern) => pattern.elements.map((entry) => entry.component))),
    ].sort((a, b) => a.localeCompare(b, "en"));
    expect(expectedComponents).toEqual(patternElementNames);
    await expect(chips).toHaveCount(patternElementNames.length + 1);
    for (const component of patternElementNames) {
      const chip = group.getByRole("button", { name: component, exact: true });
      await expect(chip).toBeVisible();
      await expect(chip).toHaveAttribute("aria-pressed", "false");
      await expect(chip).toHaveAttribute("aria-controls", "lens-results");
    }

    const status = patternsSection.getByRole("status");
    await expect(status).toHaveText(fill(EN.labels.showingAll, { count: PATTERNS.length }));
    await expect(page.locator("#lens-results > li")).toHaveCount(PATTERNS.length);
    for (const pattern of PATTERNS) {
      const card = page.locator(`[data-hub-pattern="${pattern.slug}"]`);
      await expect(card).toBeVisible();
      const link = card.getByRole("link", {
        name: fill(EN.labels.openPatternAria, { name: pattern.title }),
      });
      await expect(link).toHaveAttribute("href", `/docs/patterns/ai/${pattern.slug}/`);
      await expect(link).toHaveText(pattern.title);
      await expect(card).toContainText(pattern.category);
      await expect(card).toContainText(pattern.summary);
      const badges = card.getByRole("list", { name: EN.labels.elementsHeading });
      await expect(badges.getByRole("listitem")).toHaveCount(pattern.elements.length);
      for (const element of pattern.elements) {
        await expect(badges).toContainText(element.component);
      }
      await expect(card.locator('[role="note"]')).toHaveCount(0);
    }
    await expect(patternsSection.getByRole("link", { name: /component page/i })).toHaveCount(0);
  });

  test("element filter narrows cards, shows the role on matching cards and resets", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/", { waitUntil: "networkidle" });
    const group = page.locator("#elements").getByRole("group", {
      name: EN.labels.filterGroupAria,
    });
    const allChip = group.getByRole("button", { name: EN.labels.filterAll, exact: true });
    const patternsSection = page.locator("#patterns");
    const status = patternsSection.getByRole("status");
    const results = page.locator("#lens-results > li");

    const element = "Trace";
    const chip = group.getByRole("button", { name: element, exact: true });
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(allChip).toHaveAttribute("aria-pressed", "false");

    const matching = PATTERNS.filter((pattern) =>
      pattern.elements.some((entry) => entry.component === element),
    );
    await expect(results).toHaveCount(matching.length);
    await expect(status).toHaveText(
      fill(EN.labels.showingFiltered, {
        shown: matching.length,
        total: PATTERNS.length,
        element,
      }),
    );

    const componentLink = patternsSection.getByRole("link", {
      name: fill(EN.labels.openComponentAria, { name: element }),
    });
    await expect(componentLink).toBeVisible();
    await expect(componentLink).toHaveAttribute(
      "href",
      `/docs/components/${componentSlug(element)}/`,
    );
    await expect(componentLink).toContainText(fill(EN.labels.componentPageLink, { name: element }));

    for (const pattern of PATTERNS) {
      const card = page.locator(`[data-hub-pattern="${pattern.slug}"]`);
      const match = matching.find((entry) => entry.slug === pattern.slug);
      if (!match) {
        await expect(card).toHaveCount(0);
        continue;
      }
      const role = match.elements.find((entry) => entry.component === element)?.role ?? "";
      await expect(card).toBeVisible();
      const note = card.locator('[role="note"]');
      await expect(note).toHaveCount(1);
      await expect(note).toHaveAttribute(
        "aria-label",
        fill(EN.labels.roleInPattern, { name: element }),
      );
      await expect(note).toContainText(role);
      const badge = card
        .getByRole("list", { name: EN.labels.elementsHeading })
        .getByText(element, { exact: true });
      await expect(badge).toHaveClass(/bg-accent-container/);
    }

    // A single-match element narrows to one card and reports the count.
    const single = "ArtifactPanel";
    await group.getByRole("button", { name: single, exact: true }).click();
    const singleMatching = PATTERNS.filter((pattern) =>
      pattern.elements.some((entry) => entry.component === single),
    );
    expect(singleMatching).toHaveLength(1);
    await expect(results).toHaveCount(singleMatching.length);
    await expect(status).toHaveText(
      fill(EN.labels.showingFiltered, {
        shown: singleMatching.length,
        total: PATTERNS.length,
        element: single,
      }),
    );
    await expect(page.locator(`[data-hub-pattern="${singleMatching[0]!.slug}"]`)).toBeVisible();

    // Clicking the active chip again returns to all elements.
    await group.getByRole("button", { name: single, exact: true }).click();
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(results).toHaveCount(PATTERNS.length);
    await expect(status).toHaveText(fill(EN.labels.showingAll, { count: PATTERNS.length }));
    await expect(page.locator('[role="note"]')).toHaveCount(0);
    await expect(patternsSection.getByRole("link", { name: /component page/i })).toHaveCount(0);

    // The All elements chip also resets an active filter.
    await chip.click();
    await expect(results).toHaveCount(matching.length);
    await allChip.click();
    await expect(allChip).toHaveAttribute("aria-pressed", "true");
    await expect(results).toHaveCount(PATTERNS.length);
    await expect(status).toHaveText(fill(EN.labels.showingAll, { count: PATTERNS.length }));
  });

  test("every element chip filters to its patterns and links to its component page", async ({
    page,
    request,
  }) => {
    await page.goto("/docs/patterns/ai/", { waitUntil: "networkidle" });
    const group = page.locator("#elements").getByRole("group", {
      name: EN.labels.filterGroupAria,
    });
    const patternsSection = page.locator("#patterns");
    const status = patternsSection.getByRole("status");
    const results = page.locator("#lens-results > li");

    for (const component of patternElementNames) {
      await group.getByRole("button", { name: component, exact: true }).click();
      const matching = PATTERNS.filter((pattern) =>
        pattern.elements.some((entry) => entry.component === component),
      );
      expect(matching.length, component).toBeGreaterThan(0);
      await expect(results).toHaveCount(matching.length);
      await expect(status).toHaveText(
        fill(EN.labels.showingFiltered, {
          shown: matching.length,
          total: PATTERNS.length,
          element: component,
        }),
      );
      const slug = componentSlug(component);
      const link = patternsSection.getByRole("link", {
        name: fill(EN.labels.openComponentAria, { name: component }),
      });
      await expect(link).toHaveAttribute("href", `/docs/components/${slug}/`);
      expect((await request.get(`/docs/components/${slug}/`)).status(), component).toBe(200);

      const first = matching[0]!;
      const role = first.elements.find((entry) => entry.component === component)?.role ?? "";
      const card = page.locator(`[data-hub-pattern="${first.slug}"]`);
      await expect(card.locator('[role="note"]')).toContainText(role);
      await expect(card.locator('[role="note"]')).toContainText(component);
    }

    await group.getByRole("button", { name: EN.labels.filterAll, exact: true }).click();
    await expect(results).toHaveCount(PATTERNS.length);
    await expect(status).toHaveText(fill(EN.labels.showingAll, { count: PATTERNS.length }));
  });

  test("element filter is keyboard operable with a visible focus ring", async ({ page }) => {
    await page.goto("/docs/patterns/ai/", { waitUntil: "networkidle" });
    const group = page.locator("#elements").getByRole("group", {
      name: EN.labels.filterGroupAria,
    });
    const allChip = group.getByRole("button", { name: EN.labels.filterAll, exact: true });
    const status = page.locator("#patterns").getByRole("status");
    const results = page.locator("#lens-results > li");
    const firstComponent = patternElementNames[0]!;
    const firstChip = group.getByRole("button", { name: firstComponent, exact: true });

    await allChip.focus();
    await page.keyboard.press("Tab");
    await expect(firstChip).toBeFocused();
    const outline = await firstChip.evaluate((node) => {
      const style = getComputedStyle(node);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline).toEqual({ style: "solid", width: "2px" });

    await page.keyboard.press("Enter");
    await expect(firstChip).toHaveAttribute("aria-pressed", "true");
    const matching = PATTERNS.filter((pattern) =>
      pattern.elements.some((entry) => entry.component === firstComponent),
    );
    await expect(results).toHaveCount(matching.length);
    await expect(status).toHaveText(
      fill(EN.labels.showingFiltered, {
        shown: matching.length,
        total: PATTERNS.length,
        element: firstComponent,
      }),
    );

    await page.keyboard.press("Space");
    await expect(firstChip).toHaveAttribute("aria-pressed", "false");
    await expect(results).toHaveCount(PATTERNS.length);
    await expect(status).toHaveText(fill(EN.labels.showingAll, { count: PATTERNS.length }));
  });

  test("Chinese hub is localized with the manifest-driven filter", async ({ page }) => {
    await page.goto("/zh/docs/patterns/ai/", { waitUntil: "networkidle" });
    const meta = routeContent("zh-CN", "/docs/patterns/ai");
    await expect(
      page.getByRole("heading", { level: 1, name: meta.heading ?? meta.title }),
    ).toBeVisible();
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    expect(await toc.getByRole("link").allTextContents()).toEqual(
      (meta.toc ?? []).map((item) => item.label),
    );
    const overview = page.locator("#layers");
    await expect(
      overview.getByRole("heading", { level: 2, name: ZH.hub.layers.heading }),
    ).toBeVisible();
    const group = page.locator("#elements").getByRole("group", {
      name: ZH.labels.filterGroupAria,
    });
    const allChip = group.getByRole("button", { name: ZH.labels.filterAll, exact: true });
    await expect(allChip).toHaveAttribute("aria-pressed", "true");

    const element = "Markdown";
    await group.getByRole("button", { name: element, exact: true }).click();
    const matching = ZH.patterns.filter((pattern) =>
      pattern.elements.some((entry) => entry.component === element),
    );
    await expect(page.locator("#patterns").getByRole("status")).toHaveText(
      fill(ZH.labels.showingFiltered, {
        shown: matching.length,
        total: ZH.patterns.length,
        element,
      }),
    );
    await expect(page.locator("#lens-results > li")).toHaveCount(matching.length);
    const link = page.locator("#patterns").getByRole("link", {
      name: fill(ZH.labels.openComponentAria, { name: element }),
    });
    await expect(link).toHaveAttribute("href", `/zh/docs/components/${componentSlug(element)}/`);
    const first = matching[0]!;
    const role = first.elements.find((entry) => entry.component === element)?.role ?? "";
    await expect(page.locator(`[data-hub-pattern="${first.slug}"]`)).toContainText(role);
  });

  test("component pages render Used in patterns backlinks and TOC entries", async ({ page }) => {
    const covered = new Set<string>();
    for (const pattern of PATTERNS) {
      for (const element of pattern.elements) covered.add(element.component);
    }
    expect(patternElementNames.every((name) => covered.has(name))).toBe(true);
    expect(covered.size).toBe(32);
    expect(conversationNames.filter((name) => !covered.has(name))).toEqual([]);

    for (const component of patternElementNames) {
      const slug = componentSlug(component);
      await page.goto(`/docs/components/${slug}/`, { waitUntil: "networkidle" });
      const section = sectionFor(page, "patterns");
      await expect(section).toHaveCount(1);
      await expect(
        section.getByRole("heading", { level: 2, name: "Used in patterns" }),
      ).toBeVisible();
      const uses = PATTERNS.filter((pattern) =>
        pattern.elements.some((element) => element.component === component),
      );
      for (const pattern of uses) {
        const role = pattern.elements.find((element) => element.component === component)?.role;
        const link = section.locator(`a[href="/docs/patterns/ai/${pattern.slug}/"]`);
        await expect(link).toContainText(pattern.title);
        if (role) await expect(section).toContainText(role);
      }
      const toc = page.getByRole("navigation", { name: "On this page navigation" });
      await expect(
        toc.getByRole("link", { name: "Used in patterns", exact: true }),
      ).toHaveAttribute("href", "#patterns");
    }
  });

  test("non-conversation component pages keep their TOC without a patterns section", async ({
    page,
  }) => {
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await expect(page.locator("#patterns")).toHaveCount(0);
    const toc = page.getByRole("navigation", { name: "On this page navigation" });
    await expect(toc.getByRole("link", { name: "Used in patterns", exact: true })).toHaveCount(0);
  });

  test("pattern pages show the demo frame, elements, states, decisions, usage and related links", async ({
    page,
  }) => {
    for (const pattern of PATTERNS) {
      const path = `/docs/patterns/ai/${pattern.slug}/`;
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1, name: pattern.title })).toBeVisible();

      const preview = frame(page, pattern.slug);
      await expect(preview.getByRole("tab", { name: "Preview" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(preview.getByRole("tab", { name: "Code" })).toBeVisible();
      const replay = preview.getByRole("button", { name: `Replay ${pattern.title} demo` });
      await expect(replay).toBeVisible();
      await expect(replay).toContainText("Replay");

      await preview.getByRole("tab", { name: "Code" }).click();
      const codePanel = preview.getByRole("tabpanel", { name: "Code" });
      await expect(codePanel).toContainText(`export const ${pattern.demoName}`);
      expect(await codePanel.innerText(), pattern.slug).not.toMatch(/typewriter/);
      await preview.getByRole("tab", { name: "Preview" }).click();
      await expect(stage(page, pattern.slug).locator('[data-variant="typewriter"]')).toHaveCount(0);

      const elementsSection = sectionFor(page, "elements");
      const elements = elementsSection.locator("li");
      await expect(elements).toHaveCount(pattern.elements.length);
      for (const element of pattern.elements) {
        const link = elementsSection.locator(
          `a[href="/docs/components/${componentSlug(element.component)}/"]`,
        );
        await expect(link).toHaveText(element.component);
        await expect(elementsSection).toContainText(element.role);
      }

      const statesSection = sectionFor(page, "states");
      const table = statesSection.locator("table");
      await expect(table).toBeVisible();
      await expect(table.locator("thead")).toContainText("State");
      await expect(table.locator("thead")).toContainText("Trigger");
      await expect(table.locator("thead")).toContainText("Visible copy");
      await expect(table.locator("tbody tr")).toHaveCount(pattern.states.length);
      for (const row of pattern.states) {
        await expect(table).toContainText(row.state);
        await expect(table).toContainText(row.copy);
      }

      if (pattern.decisions.length > 0) {
        const decisions = sectionFor(page, "decisions");
        await expect(decisions).toBeVisible();
        for (const decision of pattern.decisions) {
          await expect(decisions).toContainText(decision.title);
          await expect(decisions).toContainText(decision.body);
        }
      } else {
        await expect(page.locator("#decisions")).toHaveCount(0);
      }

      const whenToUse = sectionFor(page, "when-to-use");
      const whenNot = sectionFor(page, "when-not-to-use");
      await expect(whenToUse).toContainText(pattern.whenToUse);
      for (const item of pattern.whenNotToUse) {
        await expect(whenNot).toContainText(item.case);
        await expect(whenNot).toContainText(item.alternative);
      }
      const targetLinks = await whenNot
        .locator("a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
      expect(targetLinks.length).toBe(pattern.whenNotToUse.length);
      for (const href of targetLinks) expect(href).toMatch(/^\/(docs|zh)/);

      for (const related of pattern.related) {
        await expect(
          sectionFor(page, "related").locator(`a[href="/docs/patterns/ai/${related}/"]`),
        ).toBeVisible();
      }

      const toc = page.getByRole("navigation", { name: "On this page navigation" });
      const expectedToc = routeContent("en", `/docs/patterns/ai/${pattern.slug}`).toc ?? [];
      expect(await toc.getByRole("link").allTextContents()).toEqual(
        expectedToc.map((item) => item.label),
      );
    }
  });

  test("Chinese pattern page is localized with localized headings and TOC", async ({ page }) => {
    const pattern = ZH.patterns[1];
    if (!pattern) throw new Error("missing zh pattern");
    await page.goto(`/zh/docs/patterns/ai/${pattern.slug}/`, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: pattern.title })).toBeVisible();
    await expect(page.locator("#elements")).toHaveText("使用的元素");
    await expect(sectionFor(page, "states").locator("table thead")).toContainText("状态");
    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    const tocLabels = routeContent("zh-CN", `/docs/patterns/ai/${pattern.slug}`).toc?.map(
      (item) => item.label,
    );
    expect(await toc.getByRole("link").allTextContents()).toEqual(tocLabels);
  });
});

test.describe("scripted stages", () => {
  test("research and answer plays once to a terminal state and Replay restarts it", async ({
    page,
  }) => {
    const target = await openPattern(page, "research-answer");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("Researched in 3 steps");
    await expect(target).toContainText("Searched build logs");
    await expect(target).toContainText("The slowdown started with");
    await expect(target).toContainText("14:05 deploy");

    const citation = target.getByRole("button", { name: "Source 1: wrenfield.com" });
    await citation.focus();
    await expect(page.getByRole("tooltip")).toContainText("Checkout deploy timings, November 2026");
    await page.keyboard.press("Escape");

    const sourcesToggle = target.getByRole("button", { name: /^Sources/ });
    await expect(sourcesToggle).toHaveAttribute("aria-expanded", "false");
    await expect(target.getByRole("list", { name: "Cited sources" })).toHaveCount(0);
    await sourcesToggle.click();
    await expect(sourcesToggle).toHaveAttribute("aria-expanded", "true");
    const sources = target.getByRole("list", { name: "Cited sources" });
    await expect(sources.getByRole("listitem")).toHaveCount(1);
    const sourceLink = sources.getByRole("link", {
      name: "Checkout deploy timings, November 2026",
    });
    await expect(sourceLink).toHaveAttribute(
      "href",
      "https://wrenfield.com/engineering/checkout-deploy-timings",
    );
    await expect(sources).toContainText("wrenfield.com");

    const finalStep = await target.getAttribute("data-scenario-step");
    await page.waitForTimeout(1500);
    await expect(target).toHaveAttribute("data-scenario-phase", "done");
    await expect(target).toHaveAttribute("data-scenario-step", finalStep ?? "");

    await frame(page, "research-answer")
      .getByRole("button", { name: "Replay Research and answer demo" })
      .click();
    await expect(target).toHaveAttribute("data-scenario-step", "0");
    await expect(target).not.toContainText("The slowdown started with");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("The slowdown started with");
  });

  test("stage pauses while offscreen and resumes when scrolled back into view", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/long-conversation/", { waitUntil: "networkidle" });
    const target = stage(page, "long-conversation");
    await target.scrollIntoViewIfNeeded();
    await expect
      .poll(async () => Number(await target.getAttribute("data-scenario-step")))
      .toBeGreaterThanOrEqual(1);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    const pausedStep = await target.getAttribute("data-scenario-step");
    await page.waitForTimeout(1300);
    await expect(target).toHaveAttribute("data-scenario-step", pausedStep ?? "");
    await target.scrollIntoViewIfNeeded();
    await expect
      .poll(async () => Number(await target.getAttribute("data-scenario-step")))
      .toBeGreaterThan(Number(pausedStep));
  });

  test("permission pauses for a manual choice and branches to approved and denied outcomes", async ({
    page,
  }) => {
    const target = await openPattern(page, "permission");
    await expect(target).toHaveAttribute("data-scenario-gate", "permission", { timeout: 10_000 });
    await expect(target).toHaveAttribute("data-scenario-phase", "waiting");
    await expect(target).toContainText("Publish 3 drafts to Wrenfield?");
    await expect(target).toContainText("Cold-weather battery guide");
    await expect(target.getByRole("button", { name: /Prepared 3 drafts/ })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    const allow = target.getByRole("button", { name: "Allow", exact: true });
    const deny = target.getByRole("button", { name: "Deny", exact: true });
    const allowBox = await allow.boundingBox();
    const denyBox = await deny.boundingBox();
    expect(allowBox && denyBox && Math.abs(allowBox.width - denyBox.width) <= 1).toBe(true);

    await allow.click();
    await expect(target.locator('[data-result="approved"]').getByRole("status")).toContainText(
      "Approved — the action is live",
    );
    await expect(target.getByRole("button", { name: "Allow", exact: true })).toHaveCount(0);
    await expect(target.getByRole("button", { name: "Deny", exact: true })).toHaveCount(0);
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
    await expect(target).toContainText("Published 3 drafts to Wrenfield.");
    await expect(target).toContainText("Published 3 drafts");
    await expect(target.getByRole("button", { name: /Published 3 drafts/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(target.locator("[data-trace-panel], [data-tool-call-panel]")).toHaveCount(0);

    await frame(page, "permission")
      .getByRole("button", { name: "Replay Permission before action demo" })
      .click();
    await expect(target).toHaveAttribute("data-scenario-gate", "permission", { timeout: 10_000 });
    await target.getByRole("button", { name: "Deny", exact: true }).click();
    await expect(target.locator('[data-result="denied"]').getByRole("status")).toContainText(
      "Denied — nothing happened",
    );
    await expect(target.getByRole("button", { name: "Allow", exact: true })).toHaveCount(0);
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
    await expect(target).toContainText("Nothing changed — your 3 drafts are still private.");
  });

  test("clarify collects a questionnaire, summarizes it and continues with a result", async ({
    page,
  }) => {
    const target = await openPattern(page, "clarify");
    await expect(target).toHaveAttribute("data-scenario-gate", "clarify", { timeout: 10_000 });
    const form = target.getByRole("form", { name: "Launch prep questions" });
    await expect(form).toBeVisible();
    await expect(form).toContainText("1 / 3");
    await expect(target).toContainText("Sure — I need three details first.");
    await expect(target.locator('[data-variant="typewriter"]')).toHaveCount(0);
    expect(await target.locator("[data-stream-blur]").count()).toBeGreaterThan(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
    const waiting = target.locator('[data-trace][data-status="running"] .bds-chat-shimmer-text');
    await expect(waiting).toContainText("Waiting for your answers");
    await expect
      .poll(() => waiting.evaluate((node) => getComputedStyle(node).animationName))
      .toContain("chat-shimmer");

    const option = (label: string) =>
      form.locator("[data-questionnaire-option]").filter({ hasText: label });
    await option("Email newsletter").click();
    await expect(form).toContainText("2 / 3");
    await option("Hero image").click();
    await option("Short video").click();
    await form.getByRole("button", { name: "Next", exact: true }).click();
    await expect(form).toContainText("3 / 3");
    await form.getByLabel("Your answer").fill("Mention the 20% launch discount");
    await form.getByRole("button", { name: "Send answers", exact: true }).click();

    await expect(form).toHaveCount(0);
    await expect(target).toContainText(
      "Channel: Email newsletter · Assets: Hero image, Short video · Extra: Mention the 20% launch discount",
    );
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
    await expect(target).toContainText("Subject: Your 20% launch discount is live.");
    await expect(target).toContainText("Drafted the email newsletter");

    await frame(page, "clarify")
      .getByRole("button", { name: "Replay Clarify before acting demo" })
      .click();
    await expect(target).toHaveAttribute("data-scenario-gate", "clarify", { timeout: 10_000 });
    const skippedForm = target.getByRole("form", { name: "Launch prep questions" });
    await expect(skippedForm).toBeVisible();
    await skippedForm.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(skippedForm).toContainText("2 / 3");
    await skippedForm.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(skippedForm).toContainText("3 / 3");
    await skippedForm.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(target).toContainText("Channel: Skipped · Assets: Skipped · Extra: Skipped");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
  });

  test("failure and retry waits for Retry, never auto-retries, and completes the answer", async ({
    page,
  }) => {
    const target = await openPattern(page, "failure-retry");
    await expect(target).toHaveAttribute("data-scenario-gate", "retry", { timeout: 10_000 });
    await expect(target).toContainText("Failed after 2 steps");
    await expect(target).toContainText("Couldn't generate release notes");
    const syncSteps = target.getByRole("list", { name: "Sync steps" });
    await expect(syncSteps.locator('li[data-status="done"]')).toContainText("Read the changelog");
    await expect(syncSteps.locator('li[data-status="error"]')).toContainText(
      "Couldn't generate release notes",
    );
    await expect(target.getByRole("alert")).toContainText("Response failed");
    await expect(target).toContainText(
      "I found 4 changes since v0.5.2 and started writing the release notes.",
    );
    const retry = target.getByRole("button", { name: "Retry", exact: true });
    await expect(retry).toBeVisible();

    await page.waitForTimeout(1500);
    await expect(target).toHaveAttribute("data-scenario-gate", "retry");
    await expect(target.getByRole("alert")).toBeVisible();
    await expect(target).not.toContainText("Synced the changelog and drafted the release notes.");

    await retry.click();
    await expect(target).not.toHaveAttribute("data-scenario-gate", "retry");
    await expect(target).toContainText("Retrying step 2 of 2");
    await expect(syncSteps.locator(".bds-chat-shimmer-text")).toContainText(
      "Generating release notes",
    );
    expect(await target.locator("[data-stream-blur]").count()).toBeGreaterThan(0);
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
    await expect(target).toContainText("Synced in 2 steps");
    await expect(target).toContainText("Wrote release notes");
    await expect(target).toContainText("Synced the changelog and drafted the release notes.");
    await expect(target.getByRole("alert")).toHaveCount(0);
  });

  test("long task opens the artifact while chat stays usable, with deliberate focus on close and reopen", async ({
    page,
  }) => {
    const target = await openPattern(page, "long-task");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("Finished in 3 steps");
    await expect(target).toContainText("The launch checklist is ready in the artifact panel.");
    const root = target.locator("[data-chat-artifact-root]");
    await expect(root).toHaveAttribute("data-open", "true");
    await expect(target.locator("[data-artifact-panel]")).toContainText("Launch checklist");
    expect(
      await page.evaluate(
        () => document.activeElement?.hasAttribute("data-artifact-panel") ?? false,
      ),
    ).toBe(false);

    const input = target.getByRole("textbox", { name: "Message" });
    await input.fill("Add a note about the discount");
    await expect(input).toHaveValue("Add a note about the discount");

    await target.getByRole("button", { name: "Close panel", exact: true }).click();
    await expect(root).toHaveAttribute("data-open", "false");
    await expect(target.locator("[data-artifact-panel]")).toHaveAttribute("aria-hidden", "true");
    await expect
      .poll(() =>
        page.evaluate(() => {
          const root = document.querySelector("[data-chat-artifact-root]");
          const chat = root?.firstElementChild;
          return chat !== null && document.activeElement === chat;
        }),
      )
      .toBe(true);

    await target.getByRole("button", { name: "Open artifact", exact: true }).click();
    await expect(root).toHaveAttribute("data-open", "true");
    await expect
      .poll(() =>
        page.evaluate(() => document.activeElement?.hasAttribute("data-artifact-panel") ?? false),
      )
      .toBe(true);
    await expect(target).toContainText("The launch checklist is ready in the artifact panel.");
  });

  test("long conversation previews and jumps from the rail and returns with Jump to latest", async ({
    page,
  }) => {
    const target = await openPattern(page, "long-conversation");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target.locator('[data-trace][data-status="done"]')).toHaveCount(4);
    for (const title of [
      "Mapped the 25 cited videos",
      "Compared source claims",
      "Drafted three post ideas",
      "Outlined the cold-weather post",
    ]) {
      await expect(target.locator("[data-trace]").filter({ hasText: title })).toHaveCount(1);
    }
    const region = target.locator('[role="region"]').first();
    const rail = target.locator("[data-message-rail]").first();
    await expect(rail).toBeVisible();
    await region.evaluate((node) => {
      node.scrollTop = node.scrollHeight;
      node.dispatchEvent(new Event("scroll"));
    });
    await expect
      .poll(() => region.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight))
      .toBeLessThanOrEqual(4);

    await rail.focus();
    await page.keyboard.press("Home");
    const previewCard = target.locator("[data-message-rail-preview]");
    await expect(previewCard).toHaveAttribute("data-state", "open");
    await expect(previewCard).toContainText("Can you map the battery research for Wrenfield?");
    await page.keyboard.press("Enter");
    await expect.poll(() => region.evaluate((node) => node.scrollTop)).toBeLessThan(40);
    await expect(target.locator("[data-message-rail-tick]").first()).toHaveAttribute(
      "data-active",
      "true",
    );

    const jump = target.locator("button", { hasText: "Jump to latest" });
    await expect(jump).not.toHaveAttribute("inert", "");
    await jump.click();
    await expect
      .poll(() => region.evaluate((node) => node.scrollHeight - node.scrollTop - node.clientHeight))
      .toBeLessThanOrEqual(4);
    await expect(jump).toHaveAttribute("inert", "");
  });

  test("hub and every pattern load without console errors or unnamed buttons", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    for (const logical of AI_PATTERN_ROUTES) {
      await page.goto(routeIn("en", logical), { waitUntil: "networkidle" });
      const unnamed = await page.evaluate(
        () =>
          [...document.querySelectorAll("main button")].filter((button) => {
            const label = button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
            return label.length === 0;
          }).length,
      );
      expect(unnamed, logical).toBe(0);
    }
    expect(errors).toEqual([]);
  });
});

test.describe("conversation surface and composer overlay", () => {
  test("every pattern overlaps the composer lane inside one surface and insets the transcript", async ({
    page,
  }) => {
    for (const pattern of PATTERNS) {
      await page.goto(`/docs/patterns/ai/${pattern.slug}/`, { waitUntil: "networkidle" });
      const target = stage(page, pattern.slug);
      await target.scrollIntoViewIfNeeded();
      const readGeometry = () =>
        target.evaluate((node) => {
          const lane = node.querySelector<HTMLElement>('[data-part="composer-lane"]');
          const chat = lane?.parentElement as HTMLElement | null;
          const region = node.querySelector<HTMLElement>('[role="region"]');
          const content = region?.firstElementChild as HTMLElement | null;
          if (!lane || !chat || !region || !content) return null;
          const laneRect = lane.getBoundingClientRect();
          const regionRect = region.getBoundingClientRect();
          const stageRect = node.getBoundingClientRect();
          const laneStyle = getComputedStyle(lane);
          return {
            lanePosition: laneStyle.position,
            laneBottom: laneStyle.bottom,
            laneTop: laneRect.top,
            laneBottomEdge: laneRect.bottom,
            laneLeft: laneRect.left,
            laneRight: laneRect.right,
            regionTop: regionRect.top,
            regionBottom: regionRect.bottom,
            regionLeft: regionRect.left,
            regionRight: regionRect.right,
            stageTop: stageRect.top,
            stageBottom: stageRect.bottom,
            stageLeft: stageRect.left,
            stageRight: stageRect.right,
            inset: Number.parseFloat(chat.style.getPropertyValue("--chat-composer-inset")),
            paddingBottom: Number.parseFloat(getComputedStyle(content).paddingBottom),
            laneIsInsideStage: node.contains(lane),
          };
        });
      await expect
        .poll(async () => (await readGeometry())?.inset ?? 0, { message: pattern.slug })
        .toBeGreaterThan(0);
      const geometry = await readGeometry();
      expect(geometry, pattern.slug).not.toBeNull();
      if (!geometry) continue;
      expect(geometry.laneIsInsideStage, pattern.slug).toBe(true);
      expect(geometry.lanePosition, pattern.slug).toBe("absolute");
      expect(geometry.laneBottom, pattern.slug).toBe("0px");
      expect(geometry.paddingBottom, pattern.slug).toBeGreaterThanOrEqual(geometry.inset - 0.5);
      expect(geometry.laneTop, pattern.slug).toBeLessThan(geometry.regionBottom);
      expect(geometry.laneTop, pattern.slug).toBeGreaterThanOrEqual(geometry.stageTop - 1);
      expect(geometry.laneBottomEdge, pattern.slug).toBeLessThanOrEqual(geometry.stageBottom + 1);
      expect(geometry.laneLeft, pattern.slug).toBeGreaterThanOrEqual(geometry.stageLeft - 1);
      expect(geometry.laneRight, pattern.slug).toBeLessThanOrEqual(geometry.stageRight + 1);
      expect(geometry.regionTop, pattern.slug).toBeGreaterThanOrEqual(geometry.stageTop - 1);
      expect(geometry.regionLeft, pattern.slug).toBeGreaterThanOrEqual(geometry.stageLeft - 1);
      expect(geometry.regionRight, pattern.slug).toBeLessThanOrEqual(geometry.stageRight + 1);
      if (pattern.slug === "composer") {
        // Stick-to-bottom transcripts clear the lane plus its 3rem breathing room.
        expect(geometry.paddingBottom, pattern.slug).toBeGreaterThanOrEqual(geometry.inset + 47);
      }
    }
  });

  test("composer toolbar keeps attachments left, the model menu right and opens upward from bottom-left", async ({
    page,
  }) => {
    const target = await openPattern(page, "composer");
    await expect(target).toHaveAttribute("data-scenario-gate", "send", { timeout: 10_000 });

    const toolbar = await target.evaluate((node) => {
      const attach = node.querySelector<HTMLElement>('button[aria-label="Add attachment"]');
      const send = node.querySelector<HTMLElement>('button[aria-label="Send"]');
      const trigger = [...node.querySelectorAll<HTMLElement>("button")].find((button) =>
        button.getAttribute("aria-label")?.startsWith("Model and effort:"),
      );
      if (!attach || !send || !trigger) return null;
      const box = (element: HTMLElement) => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right, width: rect.width };
      };
      const radius = (element: HTMLElement) =>
        Number.parseFloat(getComputedStyle(element).borderRadius);
      return {
        attach: box(attach),
        trigger: box(trigger),
        send: box(send),
        attachRadius: radius(attach),
        triggerRadius: radius(trigger),
        sendRadius: radius(send),
      };
    });
    expect(toolbar).not.toBeNull();
    if (!toolbar) return;
    expect(toolbar.attach.right).toBeLessThan(toolbar.trigger.left);
    expect(toolbar.trigger.right).toBeLessThan(toolbar.send.left);
    expect(toolbar.attachRadius).toBeGreaterThan(1000);
    expect(toolbar.triggerRadius).toBeGreaterThan(1000);
    expect(toolbar.sendRadius).toBeGreaterThan(1000);

    await target.getByRole("button", { name: "Model and effort: Wrenfield 2 · Medium" }).click();
    const menu = page.getByRole("menu", { name: "Model and effort" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("data-side", "top");
    await expect(menu).toHaveAttribute("data-align", "start");
    const menuGeometry = await menu.evaluate((node) => {
      const trigger = document
        .querySelector('[data-ai-pattern-stage="composer"]')
        ?.querySelector<HTMLElement>('button[aria-label^="Model and effort:"]');
      if (!trigger) return null;
      const popup = node.getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      return {
        popupBottom: popup.bottom,
        triggerTop: anchor.top,
        transformOrigin: getComputedStyle(node).transformOrigin,
      };
    });
    expect(menuGeometry).not.toBeNull();
    if (menuGeometry) {
      expect(menuGeometry.popupBottom).toBeLessThanOrEqual(menuGeometry.triggerTop);
      expect(menuGeometry.transformOrigin.startsWith("0px")).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
  });
});

test.describe("prefers-reduced-motion", () => {
  test("hub filter works without transitions or motion under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/patterns/ai/", { waitUntil: "networkidle" });
    const group = page.locator("#elements").getByRole("group", {
      name: EN.labels.filterGroupAria,
    });
    const chip = group.getByRole("button", { name: "ArtifactPanel", exact: true });
    await expect(chip).toHaveCSS("transition-property", "none");
    await chip.click();
    await expect(page.locator("#lens-results > li")).toHaveCount(1);
    await expect(page.locator("#patterns").getByRole("status")).toHaveText(
      fill(EN.labels.showingFiltered, {
        shown: 1,
        total: PATTERNS.length,
        element: "ArtifactPanel",
      }),
    );
    // Scope to the article: the TOC scroll-spy runs its own color transition.
    const running = await page.evaluate(
      () =>
        (document.querySelector("article")?.getAnimations({ subtree: true }) ?? []).filter(
          (animation) => animation.playState === "running",
        ).length,
    );
    expect(running).toBe(0);
  });

  test("stages do not auto-start and expose a visible Play control", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const pattern of PATTERNS) {
      await page.goto(`/docs/patterns/ai/${pattern.slug}/`, { waitUntil: "networkidle" });
      const target = stage(page, pattern.slug);
      await target.scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);
      await expect(target, pattern.slug).toHaveAttribute("data-motion", "reduce");
      await expect(target, pattern.slug).toHaveAttribute("data-scenario-phase", "idle");
      await expect(target, pattern.slug).toHaveAttribute("data-scenario-step", "0");
      await expect(
        target.getByRole("button", { name: "Play", exact: true }),
        pattern.slug,
      ).toBeVisible();
    }
  });

  test("Play and Next step advance instantly with no animations or stage loops", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const target = await openPattern(page, "research-answer");
    await page.waitForTimeout(700);
    await expect(target).toHaveAttribute("data-scenario-phase", "idle");
    await expect(target).not.toContainText("Running step 1 of 3");

    await target.getByRole("button", { name: "Play", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-step", "1");
    await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
    await expect(target).toContainText("Running step 1 of 3");
    await expect(target).toContainText("Searching build logs");
    await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
    await page.waitForTimeout(700);
    await expect(target).toHaveAttribute("data-scenario-step", "1");

    const motion = await target.evaluate((node) => {
      const elements = [node, ...node.querySelectorAll("*")];
      const running = elements.filter((element) => {
        const style = getComputedStyle(element);
        return (
          (style.animationName !== "none" && style.animationPlayState === "running") ||
          (style.transitionProperty !== "none" && style.transitionDuration !== "0s")
        );
      });
      return {
        running: running.length,
        animations: node.getAnimations({ subtree: true }).length,
      };
    });
    expect(motion).toEqual({ running: 0, animations: 0 });

    for (let index = 0; index < 6; index += 1) {
      const phase = await target.getAttribute("data-scenario-phase");
      if (phase === "done") break;
      await target.getByRole("button", { name: "Next step", exact: true }).click();
    }
    await expect(target).toHaveAttribute("data-scenario-phase", "done");
    await expect(target).toContainText("The slowdown started with");
    await expect(target.getByRole("button", { name: "Replay", exact: true })).toHaveCount(0);
    await expect(target.getByRole("button", { name: "Next step", exact: true })).toHaveCount(0);

    await frame(page, "research-answer")
      .getByRole("button", { name: "Replay Research and answer demo" })
      .click();
    await expect(target).toHaveAttribute("data-scenario-step", "0");
    await expect(target).toHaveAttribute("data-scenario-phase", "idle");
    await expect(target.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  });

  test("manual branches still work under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const target = await openPattern(page, "permission");
    await expect(target).toHaveAttribute("data-scenario-phase", "idle");
    await target.getByRole("button", { name: "Play", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-step", "1");
    await target.getByRole("button", { name: "Next step", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-gate", "permission");
    await expect(target).toHaveAttribute("data-scenario-phase", "waiting");
    await expect(target.getByRole("button", { name: "Next step", exact: true })).toHaveCount(0);
    await expect(target.getByRole("button", { name: "Replay", exact: true })).toHaveCount(0);
    await target.getByRole("button", { name: "Deny", exact: true }).click();
    await expect(target.locator('[data-result="denied"]').getByRole("status")).toContainText(
      "Denied — nothing happened",
    );
    await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
    await target.getByRole("button", { name: "Next step", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-phase", "done");
    await expect(target).toContainText("Nothing changed — your 3 drafts are still private.");
  });

  test("failure and retry keeps the retry gate and omits the streaming caret under reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const target = await openPattern(page, "failure-retry");
    await expect(target).toHaveAttribute("data-scenario-phase", "idle");
    await target.getByRole("button", { name: "Play", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-step", "1");
    await target.getByRole("button", { name: "Next step", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-gate", "retry");
    await expect(target.getByRole("alert")).toContainText("Response failed");
    await target.getByRole("button", { name: "Retry", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
    await target.getByRole("button", { name: "Next step", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-step", "3");
    await expect(target).toContainText("Picking up where it stopped…");
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
  });

  test("clarify keeps the questionnaire gate without shimmer animation or streaming marks", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const target = await openPattern(page, "clarify");
    await expect(target).toHaveAttribute("data-scenario-phase", "idle");
    await target.getByRole("button", { name: "Play", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-gate", "clarify");
    await expect(target).toContainText("Sure — I need three details first.");
    await expect(target).toContainText("Waiting for your answers");
    const shimmer = target.locator('[data-trace][data-status="running"] .bds-chat-shimmer-text');
    await expect(shimmer).toBeVisible();
    await expect
      .poll(() => shimmer.evaluate((node) => getComputedStyle(node).animationName))
      .toBe("none");
    await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
    expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });
  });
});

test.describe("responsive layout", () => {
  test("hub and pattern pages have no horizontal overflow at 320px", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 320, height: 800 });
    for (const locale of ["en", "zh-CN"] as const) {
      for (const logical of AI_PATTERN_ROUTES) {
        await page.goto(routeIn(locale, logical), { waitUntil: "networkidle" });
        if (logical !== "/docs/patterns/ai") {
          const slug = logical.split("/").pop() ?? "";
          const target = stage(page, slug);
          await target.scrollIntoViewIfNeeded();
          if (
            slug === "research-answer" ||
            slug === "long-task" ||
            slug === "long-conversation" ||
            slug === "basic-answer" ||
            slug === "queue" ||
            slug === "subagent" ||
            slug === "context" ||
            slug === "file-changes" ||
            slug === "test-results" ||
            slug === "suggestion" ||
            slug === "stack-trace" ||
            slug === "checkpoint" ||
            slug === "task"
          ) {
            await expect(target).toHaveAttribute("data-scenario-phase", "done", {
              timeout: 12_000,
            });
          } else {
            await expect(target).toHaveAttribute("data-scenario-phase", "waiting", {
              timeout: 10_000,
            });
          }
          if (slug === "long-task") {
            await expect(target.locator("[data-artifact-panel]")).toBeVisible();
          }
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${logical} (${locale}) @ 320px`).toBeLessThanOrEqual(0);
      }
    }
  });

  test("hub filter works at 390px and 320px with coarse 44px targets and no overflow", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      colorScheme: "light",
    });
    const page = await context.newPage();
    try {
      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        for (const locale of ["en", "zh-CN"] as const) {
          const copy = locale === "en" ? EN : ZH;
          await page.goto(routeIn(locale, "/docs/patterns/ai"), { waitUntil: "networkidle" });
          const group = page.locator("#elements").getByRole("group", {
            name: copy.labels.filterGroupAria,
          });
          const chips = group.getByRole("button");
          await expect(chips).toHaveCount(patternElementNames.length + 1);
          const heights = await chips.evaluateAll((nodes) =>
            nodes.map((node) => node.getBoundingClientRect().height),
          );
          expect(Math.min(...heights), `${locale} chips @ ${width}px`).toBeGreaterThanOrEqual(44);

          const element = "MessageScroller";
          await group.getByRole("button", { name: element, exact: true }).click();
          const matching = copy.patterns.filter((pattern) =>
            pattern.elements.some((entry) => entry.component === element),
          );
          await expect(page.locator("#lens-results > li")).toHaveCount(matching.length);
          const link = page.locator("#patterns").getByRole("link", {
            name: fill(copy.labels.openComponentAria, { name: element }),
          });
          await expect(link).toBeVisible();
          const box = await link.boundingBox();
          expect(box?.height ?? 0, `${locale} component link @ ${width}px`).toBeGreaterThanOrEqual(
            44,
          );

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${locale} hub filtered @ ${width}px`).toBeLessThanOrEqual(0);
          for (const result of await page.locator("#lens-results > li").all()) {
            const cardOverflow = await result.evaluate(
              (node) => node.scrollWidth - node.clientWidth,
            );
            expect(cardOverflow, `${locale} card @ ${width}px`).toBeLessThanOrEqual(0);
          }
          await group.getByRole("button", { name: copy.labels.filterAll, exact: true }).click();
          await expect(page.locator("#lens-results > li")).toHaveCount(copy.patterns.length);
          const allOverflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(allOverflow, `${locale} hub all @ ${width}px`).toBeLessThanOrEqual(0);
        }
      }
    } finally {
      await context.close();
    }
  });
});

test.describe("wave one patterns", () => {
  test("basic answer streams a cited Markdown reply with actions, an InlineCitation card and Sources", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const capture = { text: "" };
      Object.defineProperty(window, "__copiedText", {
        configurable: true,
        get: () => capture.text,
      });
      Object.defineProperty(navigator.clipboard, "writeText", {
        configurable: true,
        value: async (text: string) => {
          capture.text = text;
        },
      });
    });
    const target = await openPattern(page, "basic-answer");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("Answered");
    await expect(target).toContainText("Annual plans can be refunded within 14 days of purchase");
    await expect(target).toContainText(
      "After the 14-day window, the plan renews monthly and you can cancel at any time.",
    );

    const citation = target.getByRole("button", { name: "Source 1: wrenfield.com" });
    await citation.focus();
    await expect(page.getByRole("tooltip")).toContainText("Refund policy for annual plans");
    await page.keyboard.press("Escape");

    const sourcesToggle = target.getByRole("button", { name: /^Sources/ });
    await expect(sourcesToggle).toHaveAttribute("aria-expanded", "false");
    await expect(target.getByRole("list", { name: "Cited sources" })).toHaveCount(0);
    await sourcesToggle.click();
    await expect(sourcesToggle).toHaveAttribute("aria-expanded", "true");
    const sources = target.getByRole("list", { name: "Cited sources" });
    await expect(sources.getByRole("listitem")).toHaveCount(1);
    const sourceLink = sources.getByRole("link", { name: "Refund policy for annual plans" });
    await expect(sourceLink).toHaveAttribute("href", "https://wrenfield.com/refund-policy");
    await expect(sources).toContainText("wrenfield.com");

    const assistant = target.getByRole("group", { name: "Assistant message" });
    await assistant.focus();
    const copy = assistant.getByRole("button", { name: "Copy answer" });
    await expect(copy).toBeVisible();
    const copyRadius = await copy.evaluate((node) =>
      Number.parseFloat(getComputedStyle(node).borderRadius),
    );
    expect(copyRadius).toBeGreaterThan(1000);
    await copy.click();
    const copied = assistant.getByRole("button", { name: "Copied: Copy answer" });
    await expect(copied).toBeVisible();
    await expect(copied).toHaveClass(/text-accent-text/);
    expect(
      await page.evaluate(
        () => (window as unknown as { __copiedText?: string }).__copiedText ?? "",
      ),
    ).toContain("Annual plans can be refunded within 14\u00a0days of purchase.");

    const input = target.getByRole("textbox", { name: "Message" });
    await input.fill("Any catch?");
    await input.press("Enter");
    await expect(input).toHaveValue("");

    await frame(page, "basic-answer")
      .getByRole("button", { name: "Replay Basic answer demo" })
      .click();
    await expect(target).toHaveAttribute("data-scenario-step", "0");
    await expect(target).toHaveAttribute("data-scenario-step", "2", { timeout: 5_000 });
    const runningTrace = target.locator('[data-trace][data-status="running"]');
    await expect(runningTrace).toContainText("Answering…");
    const shimmer = runningTrace.locator(".bds-chat-shimmer-text");
    await expect(shimmer).toBeVisible();
    await expect
      .poll(() => shimmer.evaluate((node) => getComputedStyle(node).animationName))
      .toContain("chat-shimmer");
    await expect(target.locator('[data-markdown][data-streaming="true"]')).toHaveCount(1);
    expect(await target.locator("[data-stream-blur]").count()).toBeGreaterThan(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("Answered");
    await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
  });

  test("coding agent pauses for plan approval, runs edits and tests, and supports stopping", async ({
    page,
  }) => {
    const target = await openPattern(page, "coding-agent");
    await expect(target).toHaveAttribute("data-scenario-gate", "approve-plan", {
      timeout: 12_000,
    });
    await expect(target).toContainText("Apply the plan and run the tests?");
    await expect(target).toContainText("0 of 4 steps done");
    await expect(target.locator("[data-plan-step]")).toHaveCount(4);
    await expect(target.locator("[data-terminal]")).toHaveCount(0);

    const reasoning = target.getByRole("button", { name: /Thought for 3 seconds/i });
    await expect(reasoning).toHaveAttribute("aria-expanded", "false");
    await expect(reasoning).toHaveAccessibleName(/Done/);
    await reasoning.focus();
    await page.keyboard.press("Enter");
    await expect(reasoning).toHaveAttribute("aria-expanded", "true");
    await expect(target).toContainText("Reuse the retry callback from the sync hook.");
    await page.keyboard.press("Enter");
    await expect(reasoning).toHaveAttribute("aria-expanded", "false");

    const apply = target.getByRole("button", { name: "Apply plan", exact: true });
    const stop = target.getByRole("button", { name: "Stop", exact: true });
    const [applyBox, stopBox] = await Promise.all([apply.boundingBox(), stop.boundingBox()]);
    expect(applyBox && stopBox && Math.abs(applyBox.width - stopBox.width) <= 1).toBe(true);

    await apply.click();
    await expect(target).toContainText("Plan approved — editing files");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("4 of 4 steps done");
    await expect(target).toContainText("Edited 2 files");
    await expect(target.locator("[data-terminal]")).toHaveCount(1);
    await expect(target.locator("[data-trace]")).toHaveCount(3);
    await expect(target).toContainText(/RUN\s+v3\.2\.4 \/app/);
    await expect(target).toContainText(/Tests\s+3 passed \(3\)/);
    await expect(target).toContainText("Added a Retry button to the failed sync banner.");
    await expect(target.locator("[data-code-block]")).toHaveCount(1);
    await expect(target).toContainText('IconButton label="Retry sync"');

    await frame(page, "coding-agent")
      .getByRole("button", { name: "Replay Coding agent demo" })
      .click();
    await expect(target).toHaveAttribute("data-scenario-gate", "approve-plan", {
      timeout: 12_000,
    });
    await target.getByRole("button", { name: "Stop", exact: true }).click();
    await expect(target).toContainText("Stopped — no files changed");
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 12_000 });
    await expect(target).toContainText("Stopped before editing — no files changed.");
    await expect(target.locator("[data-terminal]")).toHaveCount(0);
    await expect(target).toContainText("0 of 4 steps done");
  });

  test("composer sends an attachment-only draft, handles a failed send, retries with Enter and stops", async ({
    page,
  }) => {
    const target = await openPattern(page, "composer");
    await expect(target).toHaveAttribute("data-scenario-gate", "send", { timeout: 10_000 });
    const textarea = target.getByRole("textbox", { name: "Message" });
    await expect(textarea).toBeEnabled();
    await expect(target.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();
    await expect(target.getByRole("button", { name: "Send" })).toBeEnabled();
    await expect(target).toContainText("Press Enter or Send to send the attachment-only draft.");

    const trigger = target.getByRole("button", { name: "Model and effort: Wrenfield 2 · Medium" });
    await trigger.click();
    const menu = page.getByRole("menu", { name: "Model and effort" });
    await expect(menu).toBeVisible();
    await menu.getByRole("menuitemradio", { name: "High", exact: true }).click();
    await menu.getByRole("menuitemradio", { name: "Wrenfield 1", exact: true }).click();
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      target.getByRole("button", { name: "Model and effort: Wrenfield 1 · High" }),
    ).toBeVisible();

    await textarea.focus();
    await page.keyboard.press("Enter");
    await expect(target).toContainText("Attachment only");
    const form = target.locator("form");
    await expect(form).toHaveAttribute("aria-busy", "true");
    await expect(target.getByRole("button", { name: "Stop generating" })).toBeVisible();
    await expect(target.getByRole("button", { name: "Remove brief.pdf" })).toHaveCount(0);
    await expect(
      target.getByRole("button", { name: "Model and effort: Wrenfield 1 · High" }),
    ).toBeDisabled();

    await expect(target).toHaveAttribute("data-scenario-gate", "retry", { timeout: 10_000 });
    await expect(target.getByRole("alert")).toHaveText("The message could not be sent. Try again.");
    await expect(target.locator('[data-trace][data-status="error"]')).toContainText(
      "Draft interrupted",
    );
    await expect(textarea).toHaveAttribute("aria-invalid", "true");
    await expect(target.locator('[data-part="shell"]')).toHaveClass(/border-error-base/);
    await expect(target.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();
    await expect(target.getByRole("button", { name: "Send" })).toBeEnabled();

    await textarea.focus();
    await page.keyboard.press("Enter");
    await expect(target).not.toHaveAttribute("data-scenario-gate", "retry");
    await expect(target).toHaveAttribute("data-scenario-step", "4", { timeout: 5_000 });
    await expect
      .poll(
        () =>
          target.evaluate((node) => {
            const queue = node.querySelector('[data-part="queue"]');
            if (!queue) return false;
            return (
              (queue.textContent ?? "").includes("Tighten the subject line.") &&
              [...queue.querySelectorAll("button")].some(
                (button) => button.textContent?.trim() === "Steer",
              )
            );
          }),
        { timeout: 5_000 },
      )
      .toBe(true);
    await expect(target).toContainText("Here is a launch email draft built from brief.pdf:");
    await expect
      .poll(() => target.locator("[data-stream-blur]").count(), { timeout: 5_000 })
      .toBeGreaterThan(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
    await expect(target.getByRole("alert")).toHaveCount(0);
    await expect(target.locator('[data-part="queue"]')).toHaveCount(0);
    await expect(target).toContainText("Kept the partial draft");
    await expect(target).toContainText("Answered the steered follow-up");
    await expect(target).toContainText("Here is a launch email draft built from brief.pdf:");
    await expect(target).toContainText("Cold-weather battery life, explained — 20% off this week.");
    await expect(target).toContainText(
      "The preview text now names the discount and the body stays two short paragraphs.",
    );
    await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
    await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
    await expect(target.getByRole("button", { name: "Send" })).toBeVisible();

    await frame(page, "composer").getByRole("button", { name: "Replay Composer demo" }).click();
    await expect(target).toHaveAttribute("data-scenario-gate", "send", { timeout: 10_000 });
    const replayTextarea = target.getByRole("textbox", { name: "Message" });
    await replayTextarea.focus();
    await page.keyboard.press("Enter");
    await expect(target.getByRole("button", { name: "Stop generating" })).toBeVisible();
    await target.getByRole("button", { name: "Stop generating" }).click();
    await expect(target).toContainText("Stopped generating");
    await expect(target.getByRole("button", { name: "Send" })).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(target.getByRole("alert")).toHaveCount(0);
    await expect(target).toContainText("Stopped generating");
  });

  test.describe("prefers-reduced-motion", () => {
    test("basic answer steps through thinking, answer and Sources without animation", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const target = await openPattern(page, "basic-answer");
      await expect(target).toHaveAttribute("data-scenario-phase", "idle");
      await target.getByRole("button", { name: "Play", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "1");
      await expect(target).toContainText("Thinking about your question…");
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "2");
      await expect(target).toContainText("Answering…");
      await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-phase", "done");
      await expect(target).toContainText("Answered");
      await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
      await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      const sourcesToggle = target.getByRole("button", { name: /^Sources/ });
      await expect(sourcesToggle).toHaveAttribute("aria-expanded", "false");
      await sourcesToggle.click();
      await expect(
        target.getByRole("link", { name: "Refund policy for annual plans" }),
      ).toBeVisible();
    });

    test("coding agent keeps the approve-plan gate and reveals tool work step by step", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const target = await openPattern(page, "coding-agent");
      await expect(target).toHaveAttribute("data-scenario-phase", "idle");
      await target.getByRole("button", { name: "Play", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "1");
      await expect(target).toContainText("Thinking through the sync banner");
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "2");
      await expect(target).toContainText("Thought for 3 seconds");
      await expect(target).toContainText("0 of 4 steps done");
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-gate", "approve-plan");
      await target.getByRole("button", { name: "Apply plan", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
      for (let index = 0; index < 4; index += 1) {
        await target.getByRole("button", { name: "Next step", exact: true }).click();
      }
      await expect(target).toHaveAttribute("data-scenario-phase", "done");
      await expect(target).toContainText("4 of 4 steps done");
      await expect(target).toContainText("Added a Retry button to the failed sync banner.");
      await expect(target.locator("[data-trace]")).toHaveCount(3);
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });
    });

    test("composer is disabled while loading and steps through send, error and retry without animation", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const target = await openPattern(page, "composer");
      await expect(target).toHaveAttribute("data-scenario-phase", "idle");
      const textarea = target.getByRole("textbox", { name: "Message" });
      await expect(textarea).toBeDisabled();
      await expect(target).toContainText("Reconnecting to the workspace…");
      await expect(target.locator('[data-part="shell"]')).toHaveAttribute("data-disabled", "true");
      await expect(target.getByRole("button", { name: "Add attachment" })).toBeDisabled();
      await expect(target.getByRole("button", { name: /Model and effort:/ })).toBeDisabled();
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });

      await target.getByRole("button", { name: "Play", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-gate", "send");
      await expect(textarea).toBeEnabled();
      await expect(target.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();
      await expect(target.getByRole("button", { name: "Send" })).toBeEnabled();

      await textarea.focus();
      await page.keyboard.press("Enter");
      await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
      await expect(target).toContainText("Attachment only");
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "2");
      await expect(target.getByRole("button", { name: "Stop generating" })).toBeVisible();
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });

      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-gate", "retry");
      await expect(target.getByRole("alert")).toHaveText(
        "The message could not be sent. Try again.",
      );
      await expect(target.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();

      await textarea.focus();
      await page.keyboard.press("Enter");
      await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "4");
      await expect(target).toContainText("Here is a launch email draft built from brief.pdf:");
      await expect(target).toContainText("Drafting the launch email…");
      await expect(target.locator('[data-part="queue"]')).toContainText(
        "Tighten the subject line.",
      );
      await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
      await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });

      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "5");
      await expect(target).toContainText("Kept the partial draft");
      await expect(target).toContainText("Tighten the subject line.");
      await expect(target).toContainText("Answering the steered follow-up…");
      await expect(target).toContainText(
        "Cold-weather battery life, explained — 20% off this week.",
      );
      await expect(target.locator('[data-part="queue"]')).toHaveCount(0);
      await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
      await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });

      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "6");
      await expect(target).toContainText(
        "The preview text now names the discount and the body stays two short paragraphs.",
      );

      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-phase", "done");
      await expect(target).toContainText("Kept the partial draft");
      await expect(target).toContainText("Answered the steered follow-up");
      await expect(target).toContainText(
        "Cold-weather battery life, explained — 20% off this week.",
      );
      await expect(target).toContainText(
        "The preview text now names the discount and the body stays two short paragraphs.",
      );
      await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
      await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });
    });

    test("composer queues, edits, removes and steers a follow-up while generating", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const target = await openPattern(page, "composer");
      await expect(target).toHaveAttribute("data-scenario-phase", "idle");
      const textarea = target.getByRole("textbox", { name: "Message" });
      await target.getByRole("button", { name: "Play", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-gate", "send");
      await textarea.focus();
      await page.keyboard.press("Enter");
      await expect(target).toHaveAttribute("data-scenario-phase", "stepping");

      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "2");
      await expect(textarea).toBeEnabled();
      await expect(target.getByRole("button", { name: "Stop generating" })).toBeVisible();

      await textarea.fill("Check the subject line.");
      await textarea.press("Enter");
      const queue = target.locator('[data-part="queue"]');
      await expect(queue).toContainText("Check the subject line.");
      await expect(queue.getByRole("button", { name: "Steer", exact: true })).toBeVisible();
      await expect(textarea).toHaveValue("");

      const radii = await target.evaluate((node) => {
        const button = (selector: string) => node.querySelector<HTMLElement>(selector);
        const trigger = [...node.querySelectorAll<HTMLElement>("button")].find((candidate) =>
          candidate.getAttribute("aria-label")?.startsWith("Model and effort:"),
        );
        const radius = (element: HTMLElement | null | undefined) =>
          element ? Number.parseFloat(getComputedStyle(element).borderRadius) : null;
        return {
          attach: radius(button('button[aria-label="Add attachment"]')),
          stop: radius(button('button[aria-label="Stop generating"]')),
          trigger: radius(trigger),
          queue: [...node.querySelectorAll<HTMLElement>('[data-part="queue"] button')].map(
            (element) => Number.parseFloat(getComputedStyle(element).borderRadius),
          ),
        };
      });
      expect(radii.attach).not.toBeNull();
      expect(radii.attach ?? 0).toBeGreaterThan(1000);
      expect(radii.stop ?? 0).toBeGreaterThan(1000);
      expect(radii.trigger ?? 0).toBeGreaterThan(1000);
      expect(radii.queue).toHaveLength(3);
      expect(radii.queue.every((value) => value > 1000)).toBe(true);

      await queue.getByRole("button", { name: "Edit queued message" }).click();
      await expect(queue).toHaveCount(0);
      await expect(textarea).toHaveValue("Check the subject line.");
      await textarea.focus();
      await textarea.press("Enter");
      await expect(queue).toContainText("Check the subject line.");
      await queue.getByRole("button", { name: "Remove queued message" }).click();
      await expect(queue).toHaveCount(0);

      await textarea.fill("Check the subject line.");
      await textarea.press("Enter");
      await expect(queue).toContainText("Check the subject line.");
      await queue.getByRole("button", { name: "Steer", exact: true }).click();
      await expect(queue).toHaveCount(0);
      await expect(target).toContainText("Check the subject line.");
      await expect(target).toContainText("Kept the partial draft");
      await expect(target).toContainText("Answering the steered follow-up…");
      await expect(target).toContainText("Revising the draft from the steered follow-up.");
      await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
      await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });

      // A steer taken before the simulated failure resolves the retry gate.
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-step", "3");
      await expect(target).not.toHaveAttribute("data-scenario-gate", "retry");
      await expect(target).toHaveAttribute("data-scenario-phase", "stepping");

      for (const step of ["4", "5", "6"]) {
        await target.getByRole("button", { name: "Next step", exact: true }).click();
        await expect(target).toHaveAttribute("data-scenario-step", step);
        await expect(target.locator("[data-stream-blur]")).toHaveCount(0);
        await expect(target.locator("[data-chat-caret]")).toHaveCount(0);
      }
      await target.getByRole("button", { name: "Next step", exact: true }).click();
      await expect(target).toHaveAttribute("data-scenario-phase", "done");
      await expect(target).toContainText("Kept the partial draft");
      await expect(target).toContainText("Answered the steered follow-up");
      await expect(target).toContainText("Revising the draft from the steered follow-up.");
      await expect(target).toContainText(
        "The steered request is applied while the partial draft stays in the transcript.",
      );
      expect(await stageHasNoMotion(target)).toEqual({ running: 0, animations: 0 });
    });
  });
});
