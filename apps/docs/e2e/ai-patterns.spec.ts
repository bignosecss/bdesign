import { expect, test, type Page } from "@playwright/test";
import enPatterns from "../content/en/ai-patterns.json" with { type: "json" };
import zhPatterns from "../content/zh-CN/ai-patterns.json" with { type: "json" };
import type { AiPatternsContent } from "../content/types";
import { absoluteLocaleUrl, markdownPathFor } from "../lib/i18n";
import { registry } from "../lib/registry";
import { routeContent, routeIn } from "./helpers";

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

test.describe("AI pattern routes and information architecture", () => {
  for (const locale of ["en", "zh-CN"] as const) {
    test(`${locale} hub and six patterns have localized metadata and Markdown endpoints`, async ({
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

  test("hub shows six pattern cards and the 13-element index derived from the manifest", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1, name: "AI Patterns" })).toBeVisible();

    const toc = page.getByRole("navigation", { name: "On this page navigation" });
    for (const label of ["Two layers, one element set", "Six scenarios", "All 13 elements"]) {
      await expect(toc.getByRole("link", { name: label, exact: true })).toBeVisible();
    }

    const cards = sectionFor(page, "patterns").locator("li");
    await expect(cards).toHaveCount(PATTERNS.length);
    for (const pattern of PATTERNS) {
      const card = sectionFor(page, "patterns").locator("li").filter({ hasText: pattern.title });
      await expect(card).toBeVisible();
      await expect(card.getByRole("link")).toHaveAttribute(
        "href",
        `/docs/patterns/ai/${pattern.slug}/`,
      );
      for (const element of pattern.elements) {
        await expect(card).toContainText(element.component);
      }
    }

    const elementItems = sectionFor(page, "elements").locator("ul > li");
    const expectedComponents = [
      ...new Set(PATTERNS.flatMap((pattern) => pattern.elements.map((entry) => entry.component))),
    ].sort((a, b) => a.localeCompare(b, "en"));
    expect(expectedComponents).toEqual(conversationNames);
    await expect(elementItems).toHaveCount(conversationNames.length);
    for (const component of conversationNames) {
      const item = elementItems.filter({
        has: page.locator(`a[href="/docs/components/${componentSlug(component)}/"]`, {
          hasText: component,
        }),
      });
      await expect(item).toHaveCount(1);
      const usedSlugs = PATTERNS.filter((pattern) =>
        pattern.elements.some((element) => element.component === component),
      ).map((pattern) => pattern.slug);
      for (const slug of usedSlugs) {
        await expect(
          item.getByRole("link", {
            name: routeContent("en", `/docs/patterns/ai/${slug}`).navLabel,
            exact: true,
          }),
        ).toHaveAttribute("href", `/docs/patterns/ai/${slug}/`);
      }
    }
  });

  test("component pages render Used in patterns backlinks and TOC entries", async ({ page }) => {
    const covered = new Set<string>();
    for (const pattern of PATTERNS) {
      for (const element of pattern.elements) covered.add(element.component);
    }
    expect(conversationNames.every((name) => covered.has(name))).toBe(true);
    expect(covered.size).toBe(13);

    for (const component of conversationNames) {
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
      await preview.getByRole("tab", { name: "Preview" }).click();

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
    await expect(target).toContainText("Nothing was published");
  });

  test("clarify collects a questionnaire, summarizes it and continues with a result", async ({
    page,
  }) => {
    const target = await openPattern(page, "clarify");
    await expect(target).toHaveAttribute("data-scenario-gate", "clarify", { timeout: 10_000 });
    const form = target.getByRole("form", { name: "Launch prep questions" });
    await expect(form).toBeVisible();
    await expect(form).toContainText("1 / 3");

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
    await expect(target).toContainText("Sync failed");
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
    await expect(target).toHaveAttribute("data-scenario-phase", "done", { timeout: 10_000 });
    await expect(target).toContainText("Synced in 2 steps");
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

  test("hub and all six patterns load without console errors or unnamed buttons", async ({
    page,
  }) => {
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

test.describe("prefers-reduced-motion", () => {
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

  test("Play and Next step advance instantly with no animations, typewriter, shimmer or row-in", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const target = await openPattern(page, "research-answer");
    await page.waitForTimeout(700);
    await expect(target).toHaveAttribute("data-scenario-phase", "idle");
    await expect(target).not.toContainText("Researching checkout deploys");

    await target.getByRole("button", { name: "Play", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-step", "1");
    await expect(target).toHaveAttribute("data-scenario-phase", "stepping");
    await expect(target).toContainText("Researching checkout deploys");
    await expect(target).toContainText("Searching build logs");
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

  test("failure and retry keeps the retry gate and disables the typewriter under reduced motion", async ({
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
          if (slug === "research-answer" || slug === "long-task" || slug === "long-conversation") {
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
});
