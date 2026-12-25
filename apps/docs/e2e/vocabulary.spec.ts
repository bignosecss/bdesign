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
  test("renders all 21 terms with metadata on their owning component pages", async ({ page }) => {
    expect(chatTerms).toHaveLength(21);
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

    expect(seen).toBe(21);
  });

  test("pauses and resumes every demo on a vocabulary page", async ({ page }) => {
    await page.goto("/docs/components/chat-streaming-text/", { waitUntil: "networkidle" });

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
    await page.goto("/docs/components/chat-status/", { waitUntil: "networkidle" });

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

  test("renders the citation as a full-radius pill", async ({ page }) => {
    await page.goto("/docs/components/chat-citation/", { waitUntil: "networkidle" });

    const citation = page.locator(
      '[data-demo="citation-chip"] button[aria-label="Source 1: wrenfield.com"]',
    );
    await expect(citation).toBeVisible();

    const shape = await citation.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        radius: Number.parseFloat(style.borderTopLeftRadius),
        height: node.getBoundingClientRect().height,
      };
    });
    expect(shape.height).toBeGreaterThan(0);
    expect(shape.radius).toBeGreaterThanOrEqual(shape.height / 2 - 0.5);
  });

  test("uses an icon-only IconButton for composer send and stop", async ({ page }) => {
    await page.goto("/docs/components/chat-composer/", { waitUntil: "networkidle" });

    const composer = page.locator('[data-demo="composer-states"]');
    const send = composer.getByRole("button", { name: /^(Send|Stop generating)$/ });
    await expect(send).toBeVisible();

    const label = await send.getAttribute("aria-label");
    expect(label === "Send" || label === "Stop generating").toBe(true);
    expect((await send.evaluate((node) => node.textContent?.trim() ?? "")).length).toBe(0);
  });

  test("opens the artifact push drawer", async ({ page }) => {
    await page.goto("/docs/components/chat-artifact-panel/", { waitUntil: "networkidle" });

    const drawer = page.locator('[data-demo="push-drawer"]');
    await drawer.scrollIntoViewIfNeeded();
    const toggle = drawer.getByRole("button", { name: /open artifact|close panel/i }).first();
    if ((await toggle.getAttribute("aria-expanded")) !== "true") {
      await toggle.click();
    }
    await expect(drawer.getByText("25 New Blogs")).toBeVisible();
    await expect(drawer.getByRole("button", { name: /close panel/i })).toBeVisible();
  });

  test("keeps the narrow shimmer sweep and a readable forced-colors fallback", async ({ page }) => {
    await page.goto("/docs/components/chat-status/", { waitUntil: "networkidle" });
    const shimmer = page.locator('article[data-term="shimmer-label"] .bds-chat-shimmer-text');

    const gradient = await shimmer.evaluate((node) => getComputedStyle(node).backgroundImage);
    expect(gradient).toContain("48%");
    expect(gradient).toContain("52%");
    await expect(shimmer).toHaveCSS("background-size", "200% 100%");
    await expect(shimmer).toHaveCSS("animation-name", "chat-shimmer");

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
});

test.describe("Chinese vocabulary parity", () => {
  test("Chinese vocabulary descriptions, headings and controls are localized under /zh", async ({
    page,
  }) => {
    await page.goto("/zh/docs/components/chat-streaming-text/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "词汇表", level: 2 })).toBeVisible();
    const cards = page.locator("article[data-term]");
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toContainText("新插入的文本块先透明");
    await expect(page.getByRole("button", { name: ZH.docs.vocabularyPause })).toBeVisible();
    await expect(page.getByTestId("chat-vocabulary")).toHaveAttribute("data-playing", "true");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByText(ZH.docs.vocabularyReducedMotion)).toBeVisible();
    await expect(page.getByRole("button", { name: ZH.docs.vocabularyPlay })).toBeVisible();
  });
});
