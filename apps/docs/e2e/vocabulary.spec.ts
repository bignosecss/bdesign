import { expect, test } from "@playwright/test";
import {
  EN,
  ZH,
  chatComponentSlug,
  chatTerms,
  chatTermsForComponent,
  chatVocabularyComponents,
} from "./helpers";

/**
 * The AI chat vocabulary now lives on the component docs pages that own each
 * term. These tests cover the parts that can regress without a visual diff:
 * every term is present once on its owning page, the WCAG pause control,
 * reduced-motion startup, interaction contracts and clean console loads.
 */

const VOCABULARY_PAGES = chatVocabularyComponents.map((component) => ({
  component,
  slug: chatComponentSlug(component),
  terms: chatTermsForComponent(component),
}));

test.describe("AI chat vocabulary on component pages", () => {
  test("renders all 28 terms with metadata on their owning component pages", async ({ page }) => {
    expect(chatTerms).toHaveLength(28);
    let seen = 0;

    for (const { slug, terms } of VOCABULARY_PAGES) {
      await page.goto(`/docs/components/${slug}/`, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { name: "Vocabulary", level: 2 })).toBeVisible();
      await expect(page.locator("article[data-term]")).toHaveCount(terms.length);

      for (const term of terms) {
        const card = page.locator(`article[data-term="${term.id}"]`);
        await expect(card).toBeVisible();
        await expect(card.locator(`#${term.id}-title`)).toHaveText(term.term);
        await expect(card).toContainText(term.sayThis);
        await expect(card).toContainText(term.impl);
        await expect(card).toContainText("Say this");
        await expect(card).toContainText("Build with");
        await expect(card).toContainText("Related");
      }
      seen += terms.length;
    }

    expect(seen).toBe(28);
  });

  test("pauses and resumes every demo on a vocabulary page", async ({ page }) => {
    await page.goto("/docs/components/streaming-text/", { waitUntil: "networkidle" });

    const gallery = page.getByTestId("chat-vocabulary");
    await expect(gallery).toHaveAttribute("data-playing", "true");
    const replays = page.locator('article[data-term] button[aria-label^="Replay "]');
    await expect(replays).toHaveCount(4);

    await page.getByRole("button", { name: "Pause all demos" }).click();
    await expect(gallery).toHaveAttribute("data-playing", "false");
    await expect(page.getByRole("button", { name: "Play all demos" })).toBeVisible();
    await expect(replays.first()).toBeDisabled();

    await page.getByRole("button", { name: "Play all demos" }).click();
    await expect(gallery).toHaveAttribute("data-playing", "true");
  });

  test("starts paused under prefers-reduced-motion and runs no CSS animations", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/status-indicator/", { waitUntil: "networkidle" });

    const gallery = page.getByTestId("chat-vocabulary");
    await expect(gallery).toHaveAttribute("data-playing", "false");
    await expect(page.getByText(EN.docs.vocabularyReducedMotion)).toBeVisible();
    await expect(page.getByRole("button", { name: "Play all demos" })).toBeVisible();

    const running = await page.evaluate(() => {
      return [...document.querySelectorAll("[data-demo] *")].filter((node) => {
        const style = getComputedStyle(node);
        return style.animationName !== "none" && style.animationPlayState === "running";
      }).length;
    });
    expect(running).toBe(0);
  });

  test("loads every vocabulary page without console errors or unnamed buttons", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    for (const { slug } of VOCABULARY_PAGES) {
      await page.goto(`/docs/components/${slug}/`, { waitUntil: "networkidle" });
      const unnamed = await page.evaluate(() => {
        return [...document.querySelectorAll("button")].filter((button) => {
          const label = button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
          return label.length === 0;
        }).length;
      });
      expect(unnamed, slug).toBe(0);
    }

    expect(errors).toEqual([]);
  });

  test("renders the citation as a quiet inline text trigger", async ({ page }) => {
    await page.goto("/docs/components/inline-citation/", { waitUntil: "networkidle" });

    const citation = page.locator(
      '[data-demo="citation-chip"] button[aria-label="Source 1: wrenfield.com"]',
    );
    await expect(citation).toBeVisible();

    const shape = await citation.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        radius: Number.parseFloat(style.borderTopLeftRadius),
        height: node.getBoundingClientRect().height,
        borderTopWidth: Number.parseFloat(style.borderTopWidth),
        background: style.backgroundColor,
      };
    });
    expect(shape.height).toBeGreaterThan(0);
    expect(shape.radius).toBeGreaterThan(0);
    expect(shape.radius).toBeLessThan(shape.height / 2);
    expect(shape.borderTopWidth).toBe(0);
    expect(shape.background).toBe("rgba(0, 0, 0, 0)");
  });

  test("uses an icon-only IconButton for composer send and stop", async ({ page }) => {
    await page.goto("/docs/components/prompt-input/", { waitUntil: "networkidle" });

    const composer = page.locator('[data-demo="composer-states"]');
    const send = composer.getByRole("button", { name: /^(Send|Stop generating)$/ });
    await expect(send).toBeVisible();

    const label = await send.getAttribute("aria-label");
    expect(label === "Send" || label === "Stop generating").toBe(true);
    expect((await send.evaluate((node) => node.textContent?.trim() ?? "")).length).toBe(0);
  });

  test("opens the artifact push drawer", async ({ page }) => {
    await page.goto("/docs/components/artifact-panel/", { waitUntil: "networkidle" });

    const drawer = page.locator('[data-demo="push-drawer"]');
    await drawer.scrollIntoViewIfNeeded();
    const toggle = drawer.getByRole("button", { name: /open artifact|close panel/i }).first();
    if ((await toggle.getAttribute("aria-expanded")) !== "true") {
      await toggle.click();
    }
    await expect(drawer.getByText("25 New Blogs")).toBeVisible();
    await expect(drawer.getByRole("button", { name: /close panel/i })).toBeVisible();
  });

  test("keeps the fixed-width shimmer band and a readable forced-colors fallback", async ({
    page,
  }) => {
    await page.goto("/docs/components/status-indicator/", { waitUntil: "networkidle" });
    const shimmer = page.locator('article[data-term="shimmer-label"] .bds-chat-shimmer-text');
    await expect(shimmer).toBeVisible();

    const gradient = await shimmer.evaluate((node) => getComputedStyle(node).backgroundImage);
    expect(gradient.match(/linear-gradient/gu) ?? []).toHaveLength(2);
    expect(gradient).not.toContain("48%");
    expect(gradient).not.toContain("52%");
    // The constant base layer spans 100% of the text; the highlight band is a fixed 4.5rem (72px).
    await expect(shimmer).toHaveCSS("background-size", "72px 100%, 100% 100%");
    await expect(shimmer).toHaveCSS("animation-name", "chat-shimmer");
    await expect(shimmer).toHaveCSS("animation-duration", "1.8s");

    const travel = await page.evaluate(async () => {
      const chunks: string[] = [];
      const visit = (rules: CSSRuleList) => {
        for (const rule of rules) {
          if (rule instanceof CSSKeyframesRule && rule.name === "chat-shimmer") {
            chunks.push(rule.cssText);
          } else if ("cssRules" in rule && rule.cssRules) {
            visit(rule.cssRules as CSSRuleList);
          }
        }
      };
      for (const sheet of document.styleSheets) {
        try {
          visit(sheet.cssRules);
        } catch {
          if (sheet.href) {
            try {
              chunks.push(await (await fetch(sheet.href)).text());
            } catch {
              // Ignore unreadable cross-origin stylesheets.
            }
          }
        }
      }
      return chunks.join("\n");
    });
    expect(travel).not.toContain("200%");
    expect(travel).toContain("var(--bds-chat-shimmer-band");
    expect(travel).toContain("100% + var(--bds-chat-shimmer-band");

    await page.emulateMedia({ forcedColors: "active" });
    await expect(shimmer).toHaveCSS("background-image", "none");
    await expect(shimmer).toHaveCSS("animation-name", "none");
    const forced = await shimmer.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        color: style.color,
        textFill: style.getPropertyValue("-webkit-text-fill-color"),
      };
    });
    expect(forced.textFill).toBe(forced.color);
    expect(forced.textFill).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("blurs only newly arrived words in the streaming blur-in demo", async ({ page }) => {
    await page.goto("/docs/components/streaming-text/", { waitUntil: "networkidle" });
    const demo = page.locator('[data-demo="streaming-blur-in"]');
    await demo.scrollIntoViewIfNeeded();
    await demo.getByRole("button", { name: "Replay streaming blur-in" }).click();

    await expect(demo.locator("[data-stream-blur]").first()).toBeVisible();
    await expect(demo).toContainText("Based on your marketing meeting");
  });

  test("shows the blur-in vocabulary demo as static text under reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/streaming-text/", { waitUntil: "networkidle" });
    const demo = page.locator('[data-demo="streaming-blur-in"]');
    await expect(demo).toContainText("Prompt volumes exceed 5,000 a week");
    await expect(demo.locator("[data-stream-blur]")).toHaveCount(0);
  });

  test("queues, steers, edits and removes follow-ups in the queue + steer demo", async ({
    page,
  }) => {
    await page.goto("/docs/components/prompt-input/", { waitUntil: "networkidle" });
    const pause = page.getByRole("button", { name: "Pause all demos" });
    await pause.scrollIntoViewIfNeeded();
    await pause.click();
    await expect(page.getByTestId("chat-vocabulary")).toHaveAttribute("data-playing", "false");

    const demo = page.locator('[data-demo="queue-steer"]');
    await demo.scrollIntoViewIfNeeded();
    const queue = demo.getByRole("list", { name: "Queued messages" });
    const rows = queue.getByRole("listitem");
    const textarea = demo.getByRole("textbox", { name: "Message" });
    const initialRows = await rows.count();
    expect(initialRows).toBeGreaterThan(0);

    await textarea.fill("Follow up with the pricing table");
    await textarea.press("Enter");
    await expect(queue.getByText("Follow up with the pricing table")).toBeVisible();
    await expect(rows).toHaveCount(initialRows + 1);

    await rows
      .filter({ hasText: "Follow up with the pricing table" })
      .getByRole("button", { name: "Steer" })
      .click();
    await expect(queue.getByText("Follow up with the pricing table")).toHaveCount(0);
    await expect(rows).toHaveCount(initialRows);

    await textarea.fill("Remove this queued row");
    await textarea.press("Enter");
    await expect(queue.getByText("Remove this queued row")).toBeVisible();
    await rows
      .filter({ hasText: "Remove this queued row" })
      .getByRole("button", { name: "Remove queued message" })
      .click();
    await expect(queue.getByText("Remove this queued row")).toHaveCount(0);
    await expect(rows).toHaveCount(initialRows);

    const firstRow = rows.first();
    const firstText = (await firstRow.locator("span").first().textContent())?.trim() ?? "";
    expect(firstText.length).toBeGreaterThan(0);
    await firstRow.getByRole("button", { name: "Edit queued message" }).click();
    await expect(textarea).toHaveValue(firstText);
    await expect(rows).toHaveCount(initialRows - 1);
  });
});

test.describe("Chinese vocabulary parity", () => {
  test("Chinese vocabulary descriptions, headings and controls are localized under /zh", async ({
    page,
  }) => {
    await page.goto("/zh/docs/components/streaming-text/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "词汇表", level: 2 })).toBeVisible();
    const cards = page.locator("article[data-term]");
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toContainText("只有新到达的词");
    await expect(page.getByRole("button", { name: ZH.docs.vocabularyPause })).toBeVisible();
    await expect(page.getByTestId("chat-vocabulary")).toHaveAttribute("data-playing", "true");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText(ZH.docs.vocabularyReducedMotion)).toBeVisible();
    await expect(page.getByRole("button", { name: ZH.docs.vocabularyPlay })).toBeVisible();
  });
});
