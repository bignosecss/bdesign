import { expect, test, type Page } from "@playwright/test";

/**
 * Chat-specific motion regressions.
 *
 * The citation card and the artifact panel are floating/translated layers; the
 * tool-call expansion must never animate a layout property. Each test samples
 * computed styles every frame and runs the same scenario again under
 * `prefers-reduced-motion: reduce`.
 */

type ChatSample = {
  t: number;
  opacity?: number;
  scale?: number;
  translate?: number;
  transitionProperty?: string;
  transitionDuration?: string;
};

declare global {
  interface Window {
    __chatSamples?: ChatSample[];
    __chatSamplerDone?: boolean;
    __scopedViewTransitions?: number;
  }
}

const CHAT_CITATION_PAGE = "/docs/components/chat-citation/";
const CHAT_ARTIFACT_PAGE = "/docs/components/chat-artifact-panel/";
const CHAT_TOOL_CALL_PAGE = "/docs/components/chat-tool-call/";
const CHAT_MESSAGE_RAIL_PAGE = "/docs/components/chat-message-rail/";

/** Freeze the vocabulary demos so only the component demo under test animates. */
async function pauseVocabulary(page: Page) {
  const pause = page.getByRole("button", { name: "Pause all demos" });
  if ((await pause.count()) > 0) await pause.click();
  await expect(page.getByTestId("chat-vocabulary")).toHaveAttribute("data-playing", "false");
}

async function trackScopedViewTransitions(page: Page) {
  await page.addInitScript(() => {
    const proto = Element.prototype as unknown as {
      startViewTransition?: (callback: () => void) => unknown;
    };
    const original = proto.startViewTransition;
    if (typeof original !== "function") return;
    proto.startViewTransition = function (this: Element, callback: () => void) {
      window.__scopedViewTransitions = (window.__scopedViewTransitions ?? 0) + 1;
      return original.call(this, callback);
    };
  });
}

async function startSampler(page: Page, selector: string, sampleMs = 500) {
  await page.evaluate(
    ({ selector, sampleMs }) => {
      // This function is serialized into the page; keep every helper inside it.
      const firstNumber = (value: string | undefined) => {
        if (!value || value === "none") return undefined;
        const match = value.match(/-?\d*\.?\d+(?:e-?\d+)?/);
        return match ? Number(match[0]) : undefined;
      };

      window.__chatSamples = [];
      window.__chatSamplerDone = false;
      const started = performance.now();
      let firstVisible: number | null = null;

      const tick = (now: number) => {
        const node = document.querySelector(selector);
        const visible = node !== null && node.getClientRects().length > 0;
        if (visible) {
          if (firstVisible === null) firstVisible = now;
          const style = getComputedStyle(node);
          window.__chatSamples!.push({
            t: now - started,
            opacity: Number.parseFloat(style.opacity),
            scale: firstNumber(style.scale),
            translate: firstNumber(style.translate),
            transitionProperty: style.transitionProperty,
            transitionDuration: style.transitionDuration,
          });
          if (firstVisible !== null && now - firstVisible >= sampleMs) {
            window.__chatSamplerDone = true;
            return;
          }
        }
        if (now - started > 4000) {
          window.__chatSamplerDone = true;
          return;
        }
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    },
    { selector, sampleMs },
  );
}

async function startFixedSampler(page: Page, selector: string, durationMs = 600) {
  await page.evaluate(
    ({ selector, durationMs }) => {
      const firstNumber = (value: string | undefined) => {
        if (!value || value === "none") return undefined;
        const match = value.match(/-?\d*\.?\d+(?:e-?\d+)?/);
        return match ? Number(match[0]) : undefined;
      };

      window.__chatSamples = [];
      window.__chatSamplerDone = false;
      const started = performance.now();

      const tick = (now: number) => {
        const node = document.querySelector(selector);
        if (node !== null) {
          const style = getComputedStyle(node);
          window.__chatSamples!.push({
            t: now - started,
            opacity: Number.parseFloat(style.opacity),
            scale: firstNumber(style.scale),
            translate: firstNumber(style.translate),
            transitionProperty: style.transitionProperty,
            transitionDuration: style.transitionDuration,
          });
        }
        if (now - started >= durationMs) {
          window.__chatSamplerDone = true;
          return;
        }
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    },
    { selector, durationMs },
  );
}

async function readSamples(page: Page) {
  await page.waitForFunction(() => window.__chatSamplerDone === true, undefined, {
    timeout: 6000,
  });
  return page.evaluate(() => window.__chatSamples ?? []);
}

function intermediates(samples: ChatSample[], key: "opacity" | "scale" | "translate") {
  return samples.flatMap((sample) => {
    const value = sample[key];
    return value !== undefined && value > 0.001 && value < 0.999 ? [value] : [];
  });
}

function translateValues(samples: ChatSample[]) {
  return samples.flatMap((sample) => (sample.translate === undefined ? [] : [sample.translate]));
}

function hasMidTransition(values: number[]) {
  if (values.length === 0) return false;
  const max = Math.max(...values);
  return values.some((value) => value > 1 && value < max - 1);
}

test.describe("ChatCitation hover card", () => {
  test("animates opacity and scale from the trigger", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(CHAT_CITATION_PAGE, { waitUntil: "networkidle" });
    await pauseVocabulary(page);

    const trigger = page
      .locator('[data-demo-preview="Citations"]')
      .getByRole("button", { name: "Source 1: wrenfield.com" });
    await trigger.scrollIntoViewIfNeeded();

    await startSampler(page, "[data-chat-citation-card]");
    await trigger.hover();
    const samples = await readSamples(page);

    expect(samples.length).toBeGreaterThan(2);
    // The first painted frame can precede the transition declaration.
    const property =
      samples.find((sample) => sample.transitionProperty && sample.transitionProperty !== "none")
        ?.transitionProperty ?? "";
    expect(property).toContain("opacity");
    expect(property).toContain("scale");
    expect(intermediates(samples, "opacity").length).toBeGreaterThan(0);
    expect(intermediates(samples, "scale").length).toBeGreaterThan(0);
  });

  test("respects prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(CHAT_CITATION_PAGE, { waitUntil: "networkidle" });
    await pauseVocabulary(page);

    const trigger = page
      .locator('[data-demo-preview="Citations"]')
      .getByRole("button", { name: "Source 1: wrenfield.com" });
    await trigger.scrollIntoViewIfNeeded();

    await startSampler(page, "[data-chat-citation-card]");
    await trigger.hover();
    const samples = await readSamples(page);

    expect(samples.length).toBeGreaterThan(0);
    expect(samples[0]?.transitionProperty).toBe("none");
    expect(samples[0]?.opacity).toBeGreaterThan(0.99);
    expect(intermediates(samples, "opacity")).toHaveLength(0);
    expect(intermediates(samples, "scale")).toHaveLength(0);
  });
});

const ARTIFACT_PANEL_SELECTOR = '[data-demo-preview="ArtifactPanel"] [data-chat-artifact-panel]';

test.describe("ChatArtifactPanel", () => {
  test("translates the panel with the panel token and does not animate layout", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await trackScopedViewTransitions(page);
    await page.goto(CHAT_ARTIFACT_PAGE, { waitUntil: "networkidle" });
    await pauseVocabulary(page);

    const preview = page.locator('[data-demo-preview="ArtifactPanel"]');
    // The demo starts open; close it, let the exit settle, then sample the enter.
    const close = preview.getByRole("button", { name: "Close panel" }).first();
    await close.scrollIntoViewIfNeeded();
    await close.click();
    await page.waitForTimeout(500);

    await page.evaluate(() => {
      window.__scopedViewTransitions = 0;
    });
    await startFixedSampler(page, ARTIFACT_PANEL_SELECTOR, 1500);
    await preview.getByRole("button", { name: "Open artifact" }).first().click();
    const samples = await readSamples(page);

    // The push reflow is an element-scoped View Transition when supported;
    // older browsers take the instant fallback and the panel still slides.
    const supportsScopedViewTransition = await page.evaluate(() => {
      const proto = Element.prototype as unknown as { startViewTransition?: unknown };
      return typeof proto.startViewTransition === "function";
    });
    const transitionCount = await page.evaluate(() => window.__scopedViewTransitions ?? 0);
    if (supportsScopedViewTransition) expect(transitionCount).toBeGreaterThan(0);
    else expect(transitionCount).toBe(0);

    expect(samples.length).toBeGreaterThan(2);
    const property = samples[0]?.transitionProperty ?? "";
    expect(property).toContain("translate");
    expect(property).not.toContain("height");
    expect(property).not.toContain("width");
    expect(property).not.toContain("grid");
    expect(samples[0]?.transitionDuration).toContain("0.38s");
    expect(hasMidTransition(translateValues(samples))).toBe(true);

    await page.waitForFunction((selector) => {
      const node = document.querySelector(selector);
      return node !== null && Number.parseFloat(getComputedStyle(node).translate) === 0;
    }, ARTIFACT_PANEL_SELECTOR);
    expect(
      await preview
        .locator("[data-chat-artifact-panel]")
        .first()
        .evaluate((node) => Number.parseFloat(getComputedStyle(node).translate)),
    ).toBe(0);
  });

  test("respects prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await trackScopedViewTransitions(page);
    await page.goto(CHAT_ARTIFACT_PAGE, { waitUntil: "networkidle" });
    await pauseVocabulary(page);

    const preview = page.locator('[data-demo-preview="ArtifactPanel"]');
    const close = preview.getByRole("button", { name: "Close panel" }).first();
    await close.scrollIntoViewIfNeeded();
    await close.click();
    await page.waitForTimeout(100);

    await page.evaluate(() => {
      window.__scopedViewTransitions = 0;
    });
    await startFixedSampler(page, ARTIFACT_PANEL_SELECTOR, 800);
    await preview.getByRole("button", { name: "Open artifact" }).first().click();
    const samples = await readSamples(page);

    // The reduced-motion path never starts a View Transition.
    expect(await page.evaluate(() => window.__scopedViewTransitions ?? 0)).toBe(0);
    expect(samples.length).toBeGreaterThan(0);
    expect(samples[0]?.transitionProperty).toBe("none");
    expect(hasMidTransition(translateValues(samples))).toBe(false);

    await page.waitForFunction((selector) => {
      const node = document.querySelector(selector);
      return node !== null && Number.parseFloat(getComputedStyle(node).translate) === 0;
    }, ARTIFACT_PANEL_SELECTOR);
  });
});

test.describe("ChatToolCall expansion", () => {
  const triggerName = /Scrubbing YouTube videos/;

  test("changes layout instantly and animates only opacity/translate", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(CHAT_TOOL_CALL_PAGE, { waitUntil: "networkidle" });
    await pauseVocabulary(page);

    const preview = page.locator('[data-demo-preview="ToolCalls"]');
    const trigger = preview.getByRole("button", { name: triggerName });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();

    const panel = preview.locator("[data-chat-tool-call-panel]").last();
    await expect(panel).toBeVisible();

    const result = await panel.evaluate((node) => {
      const property = getComputedStyle(node).transitionProperty;
      const layout = [node, ...node.querySelectorAll("*")]
        .map((element) => getComputedStyle(element).transitionProperty)
        .filter((value) => /height|width|grid-template|top|left/.test(value));
      return { property, layout };
    });

    expect(result.property).toContain("opacity");
    expect(result.property).toContain("translate");
    expect(result.property).not.toContain("height");
    expect(result.property).not.toContain("grid-template");
    expect(result.layout).toEqual([]);
  });

  test("respects prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(CHAT_TOOL_CALL_PAGE, { waitUntil: "networkidle" });
    await pauseVocabulary(page);

    const preview = page.locator('[data-demo-preview="ToolCalls"]');
    const trigger = preview.getByRole("button", { name: triggerName });
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();

    const panel = preview.locator("[data-chat-tool-call-panel]").last();
    await expect(panel).toBeVisible();
    await expect
      .poll(() => panel.evaluate((node) => getComputedStyle(node).transitionProperty))
      .toBe("none");
  });
});

test.describe("ChatMessageRail", () => {
  test("documents the minimap recording on the component page", async ({ page }) => {
    await page.goto(CHAT_MESSAGE_RAIL_PAGE, { waitUntil: "networkidle" });

    const video = page.getByLabel("Message minimap interaction recording");
    await video.scrollIntoViewIfNeeded();
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute("poster", "/media/chat-message-rail/minimap-poster.png");
    await expect(video.locator("source")).toHaveAttribute(
      "src",
      "/media/chat-message-rail/minimap-6s.mp4",
    );
  });

  test("uses the centered 8px strip and animates only tick scale", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(CHAT_MESSAGE_RAIL_PAGE, { waitUntil: "networkidle" });

    const rail = page.locator("[data-chat-message-rail]").first();
    const strip = page.locator("[data-chat-message-rail-strip]").first();
    await rail.scrollIntoViewIfNeeded();

    const box = await rail.boundingBox();
    if (!box) throw new Error("rail has no bounding box");

    const stripBox = await strip.boundingBox();
    if (!stripBox) throw new Error("strip has no bounding box");
    expect(stripBox.height).toBeCloseTo(32, 0);

    const restScale = await page
      .locator("[data-chat-message-rail-tick]")
      .first()
      .evaluate((node) => Number.parseFloat(getComputedStyle(node).scale));
    expect(restScale).toBeCloseTo(0.333, 2);

    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);

    await startFixedSampler(page, "[data-chat-message-rail-tick]", 500);
    await page.mouse.move(box.x + 8, box.y + 1);
    const samples = await readSamples(page);

    expect(samples.length).toBeGreaterThan(2);
    expect(samples[0]?.transitionProperty).toContain("scale");
    expect(samples[0]?.transitionDuration).toContain("0.15s");
    expect(intermediates(samples, "scale").length).toBeGreaterThan(0);
    expect(samples.at(-1)?.scale).toBeCloseTo(1, 1);
  });

  test("fades and scales the preview without sliding between ticks", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(CHAT_MESSAGE_RAIL_PAGE, { waitUntil: "networkidle" });

    const rail = page.locator("[data-chat-message-rail]").first();
    await rail.scrollIntoViewIfNeeded();
    const box = await rail.boundingBox();
    if (!box) throw new Error("rail has no bounding box");

    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);

    await startFixedSampler(page, "[data-chat-message-rail-preview]", 500);
    await page.mouse.move(box.x + 8, box.y + box.height / 2);
    const samples = await readSamples(page);

    expect(samples.length).toBeGreaterThan(2);
    expect(samples[0]?.transitionProperty).toContain("opacity");
    expect(samples[0]?.transitionProperty).toContain("scale");
    expect(samples[0]?.transitionDuration).toContain("0.15s");
    expect(intermediates(samples, "opacity").length).toBeGreaterThan(0);
    expect(intermediates(samples, "scale").length).toBeGreaterThan(0);
    expect(samples.at(-1)?.opacity).toBeCloseTo(1, 1);

    const positionerTransition = await page
      .locator("[data-chat-message-rail-preview-position]")
      .first()
      .evaluate((node) => getComputedStyle(node).transitionProperty);
    expect(positionerTransition).toBe("none");
  });

  test("respects prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(CHAT_MESSAGE_RAIL_PAGE, { waitUntil: "networkidle" });

    const rail = page.locator("[data-chat-message-rail]").first();
    await rail.scrollIntoViewIfNeeded();
    const box = await rail.boundingBox();
    if (!box) throw new Error("rail has no bounding box");

    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);

    await startFixedSampler(page, "[data-chat-message-rail-tick]", 350);
    await page.mouse.move(box.x + 8, box.y + 1);
    const tickSamples = await readSamples(page);

    expect(tickSamples.length).toBeGreaterThan(0);
    expect(tickSamples[0]?.transitionProperty).toBe("none");
    const tickScales = tickSamples.flatMap((sample) =>
      sample.scale === undefined ? [] : [sample.scale],
    );
    expect(
      tickScales.every((value) => Math.abs(value - 0.333) < 0.01 || Math.abs(value - 1) < 0.01),
    ).toBe(true);
    expect(tickSamples.at(-1)?.scale).toBeCloseTo(1, 1);

    await page.mouse.move(0, 0);
    await page.waitForTimeout(250);
    await startFixedSampler(page, "[data-chat-message-rail-preview]", 350);
    await page.mouse.move(box.x + 8, box.y + box.height / 2);
    const previewSamples = await readSamples(page);

    expect(previewSamples.length).toBeGreaterThan(0);
    expect(previewSamples[0]?.transitionProperty).toBe("none");
    expect(previewSamples.at(-1)?.opacity).toBeGreaterThan(0.99);
    expect(intermediates(previewSamples, "opacity")).toHaveLength(0);
    expect(intermediates(previewSamples, "scale")).toHaveLength(0);
    expect(
      await page
        .locator("[data-chat-message-rail-preview-position]")
        .first()
        .evaluate((node) => getComputedStyle(node).transitionProperty),
    ).toBe("none");
  });
});
