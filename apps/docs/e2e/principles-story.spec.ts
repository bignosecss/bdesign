import { expect, test, type Page } from "@playwright/test";

const EN_TITLES = [
  "Single source of truth",
  "Semantic components",
  "Verifiable",
  "Self-documenting",
];
const ZH_TITLES = ["单一事实源", "语义组件", "可验证", "自我展示"];

type StoryState = {
  pinPosition: string;
  pinTop: number;
  pinHeight: number;
  trackHeight: number;
  copyOpacity: number[];
  visualOpacity: number[];
  copyTranslateY: number[];
  railFill: number[];
  hintDisplay: string;
  numberOffset: number;
  numberHeight: number;
};

async function scrollToFraction(page: Page, fraction: number) {
  await page.evaluate((value) => {
    const track = document.querySelector<HTMLElement>(".bd-story__track");
    if (!track) throw new Error("story track missing");
    const rect = track.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    window.scrollTo(0, top + (rect.height - window.innerHeight) * value);
  }, fraction);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

async function readStory(page: Page): Promise<StoryState> {
  return page.evaluate(() => {
    const px = (value: string) => Number.parseFloat(value) || 0;
    const copy = [...document.querySelectorAll<HTMLElement>(".bd-step__copy")];
    const visual = [...document.querySelectorAll<HTMLElement>(".bd-step__content")];
    const segments = [...document.querySelectorAll<HTMLElement>(".bd-story__segfill")];
    const pin = document.querySelector<HTMLElement>(".bd-story__pin");
    const track = document.querySelector<HTMLElement>(".bd-story__track");
    const hint = document.querySelector<HTMLElement>(".bd-story__hint");
    const numWindow = document.querySelector<HTMLElement>(".bd-story__num-window");
    const firstNum = document.querySelector<HTMLElement>(".bd-story__num");
    if (!pin || !track || !hint) throw new Error("story elements missing");
    const pinRect = pin.getBoundingClientRect();
    const trackRect = track.getBoundingClientRect();
    return {
      pinPosition: getComputedStyle(pin).position,
      pinTop: pinRect.top,
      pinHeight: pinRect.height,
      trackHeight: trackRect.height,
      copyOpacity: copy.map((el) => px(getComputedStyle(el).opacity)),
      visualOpacity: visual.map((el) => px(getComputedStyle(el).opacity)),
      copyTranslateY: copy.map((el) => {
        const translate = getComputedStyle(el).translate;
        if (!translate || translate === "none") return 0;
        const parts = translate.split(/\s+/);
        return px((parts.length > 1 ? parts[1] : parts[0]) ?? "0");
      }),
      railFill: segments.map((el) => {
        const bar = el.parentElement;
        if (!bar) return 0;
        return el.getBoundingClientRect().width / bar.getBoundingClientRect().width;
      }),
      hintDisplay: getComputedStyle(hint).display,
      numberOffset:
        numWindow && firstNum
          ? firstNum.getBoundingClientRect().top - numWindow.getBoundingClientRect().top
          : 0,
      numberHeight: numWindow ? numWindow.getBoundingClientRect().height : 0,
    };
  });
}

test.describe("principles scroll story", () => {
  test("pins, scrubs the rail, and time-switches copy, numeral, and stage", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const story = page.locator("#principles");
    await expect(story).toBeVisible();
    await expect(story).toHaveAttribute("data-active-step", "1");
    await expect(story.locator("h2")).toHaveText("Principles");
    await expect(story.locator(".bd-step")).toHaveCount(4);
    await expect(story.locator(".bd-step__title")).toHaveText(EN_TITLES);
    await expect(story.locator(".bd-step__visual")).toHaveCount(4);

    const supportsScrollTimeline = await page.evaluate(
      () =>
        CSS.supports("animation-timeline", "view()") &&
        CSS.supports("animation-range", "contain 0% contain 100%"),
    );
    expect(supportsScrollTimeline).toBe(true);

    // Reference timing: copy uses 500ms opacity ease and 800ms translate/scale
    // ease-out, the plate swaps with a 260ms opacity enter and 420ms
    // translate/scale enter after the outgoing drawing clears, the numeral
    // turns over in 900ms ease-out; only the rail remains scroll-driven.
    const motion = await page.evaluate(() => {
      const nums = getComputedStyle(document.querySelector<HTMLElement>(".bd-story__nums")!);
      const copy = getComputedStyle(document.querySelector<HTMLElement>(".bd-step__copy")!);
      const visual = getComputedStyle(document.querySelector<HTMLElement>(".bd-step__content")!);
      const stageEl = document.querySelector<HTMLElement>(".bd-story__stage")!;
      const stage = getComputedStyle(stageEl);
      return {
        numsDuration: nums.transitionDuration,
        numsEasing: nums.transitionTimingFunction,
        copyProperty: copy.transitionProperty,
        copyDuration: copy.transitionDuration,
        copyEasing: copy.transitionTimingFunction,
        visualProperty: visual.transitionProperty,
        visualDuration: visual.transitionDuration,
        visualEasing: visual.transitionTimingFunction,
        stageOpacity: stage.opacity,
        stageTransform: stage.transform,
        stageTransition: stage.transitionDuration,
      };
    });
    expect(motion.numsDuration).toBe("0.9s");
    expect(motion.numsEasing).toBe("cubic-bezier(0.2, 0.8, 0.1, 1)");
    expect(motion.copyProperty).toBe("opacity, translate");
    expect(motion.copyDuration).toBe("0.5s, 0.8s");
    expect(motion.copyEasing).toBe("ease, cubic-bezier(0.2, 0.8, 0.1, 1)");
    expect(motion.visualProperty).toBe("opacity, translate, scale");
    expect(motion.visualDuration).toBe("0.26s, 0.42s, 0.42s");
    expect(motion.visualEasing).toBe(
      "cubic-bezier(0.2, 0.8, 0.1, 1), cubic-bezier(0.2, 0.8, 0.1, 1), cubic-bezier(0.2, 0.8, 0.1, 1)",
    );
    // The stage shell is persistent: it carries no transition or transform.
    expect(motion.stageOpacity).toBe("1");
    expect(motion.stageTransform).toBe("none");
    expect(motion.stageTransition).toBe("0s");

    // Start of the pin: step 1 is at rest, the pin fills the viewport.
    await scrollToFraction(page, 0.1);
    let state = await readStory(page);
    const viewportHeight = page.viewportSize()?.height ?? 0;
    expect(state.trackHeight).toBeGreaterThan(state.pinHeight * 3);
    expect(state.pinHeight).toBeCloseTo(viewportHeight, 0);
    expect(state.pinPosition).toBe("sticky");
    expect(state.pinTop).toBeCloseTo(0, 0);
    expect(state.copyOpacity[0]).toBeGreaterThan(0.95);
    expect(state.copyOpacity[1]).toBeLessThan(0.05);
    expect(state.visualOpacity[0]).toBeGreaterThan(0.95);
    expect(state.railFill[0]).toBeGreaterThan(0.3);
    expect(state.railFill[0]).toBeLessThan(0.5);
    expect(state.railFill[1]).toBeLessThan(0.05);
    expect(state.hintDisplay).not.toBe("none");
    expect(state.numberHeight).toBeGreaterThan(80);
    expect(state.numberOffset).toBeCloseTo(0, 0);

    // Crossing the first quarter switches the step; the tween runs on the clock,
    // so reaching the threshold and stopping scroll still completes the swap.
    const restStage = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>(".bd-story__stage")!;
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        opacity: style.opacity,
        transform: style.transform,
      };
    });

    await scrollToFraction(page, 0.26);
    await expect(story).toHaveAttribute("data-active-step", "2");
    await page.waitForTimeout(120);
    state = await readStory(page);
    const midStage = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>(".bd-story__stage")!;
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        opacity: style.opacity,
        transform: style.transform,
      };
    });
    expect(midStage).toEqual(restStage);
    expect(state.copyOpacity[0]).toBeGreaterThan(0.02);
    expect(state.copyOpacity[0]).toBeLessThan(0.98);
    expect(state.copyOpacity[1]).toBeGreaterThan(0.02);
    expect(state.copyOpacity[1]).toBeLessThan(0.98);
    expect(state.copyTranslateY[0]).toBeGreaterThan(1);
    expect(state.copyTranslateY[1]).toBeGreaterThan(1);
    expect(state.visualOpacity[0]).toBeGreaterThan(0.02);
    expect(state.visualOpacity[0]).toBeLessThan(0.98);
    expect(state.visualOpacity[1]).toBeGreaterThan(0.02);
    expect(state.visualOpacity[1]).toBeLessThan(0.98);
    expect(state.numberOffset).toBeLessThan(-1);
    expect(state.numberOffset).toBeGreaterThan(-state.numberHeight);

    await page.waitForTimeout(1000);
    state = await readStory(page);
    const numberHeight = state.numberHeight;
    expect(state.copyOpacity[0]).toBeLessThan(0.05);
    expect(state.copyOpacity[1]).toBeGreaterThan(0.95);
    expect(state.copyTranslateY[0]).toBeCloseTo(18, 0);
    expect(state.copyTranslateY[1]).toBeCloseTo(0, 0);
    expect(state.visualOpacity[0]).toBeLessThan(0.05);
    expect(state.visualOpacity[1]).toBeGreaterThan(0.95);
    expect(state.numberOffset).toBeCloseTo(-numberHeight, 0);
    // The rail is still scrubbed by scroll: quarter + 1% of the next segment.
    expect(state.railFill[0]).toBeCloseTo(1, 1);
    expect(state.railFill[1]).toBeGreaterThan(0.01);
    expect(state.railFill[1]).toBeLessThan(0.15);

    // Second step at rest: stage and rail hold the matching state.
    await scrollToFraction(page, 0.35);
    await page.waitForTimeout(1000);
    state = await readStory(page);
    expect(state.pinTop).toBeCloseTo(0, 0);
    expect(state.copyOpacity[0]).toBeLessThan(0.05);
    expect(state.copyOpacity[1]).toBeGreaterThan(0.95);
    expect(state.visualOpacity[1]).toBeGreaterThan(0.95);
    expect(state.railFill[0]).toBeCloseTo(1, 1);
    expect(state.railFill[1]).toBeGreaterThan(0.3);
    expect(state.railFill[1]).toBeLessThan(0.5);
    expect(state.railFill[2]).toBeLessThan(0.05);
    expect(state.numberOffset).toBeCloseTo(-state.numberHeight, 0);

    // Fourth step: held at full strength through the end of the pin.
    await scrollToFraction(page, 0.9);
    await page.waitForTimeout(1000);
    state = await readStory(page);
    expect(state.pinTop).toBeCloseTo(0, 0);
    expect(state.copyOpacity[3]).toBeGreaterThan(0.95);
    expect(state.visualOpacity[3]).toBeGreaterThan(0.95);
    expect(state.copyOpacity[2]).toBeLessThan(0.05);
    expect(state.railFill[2]).toBeCloseTo(1, 1);
    expect(state.railFill[3]).toBeGreaterThan(0.5);
    expect(state.numberOffset).toBeCloseTo(-3 * state.numberHeight, 0);

    // Scrolling back below the first threshold returns step 1.
    await scrollToFraction(page, 0.1);
    await page.waitForTimeout(1000);
    state = await readStory(page);
    expect(state.copyOpacity[0]).toBeGreaterThan(0.95);
    expect(state.copyOpacity[1]).toBeLessThan(0.05);
    expect(state.copyTranslateY[0]).toBeCloseTo(0, 0);
    expect(state.copyTranslateY[1]).toBeCloseTo(18, 0);
    expect(state.numberOffset).toBeCloseTo(0, 0);
    expect(state.pinTop).toBeCloseTo(0, 0);
  });

  test("reduced motion renders the same four steps as a static list", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    const story = page.locator("#principles");
    await expect(story.locator(".bd-step")).toHaveCount(4);
    await expect(story.locator(".bd-step__title")).toHaveText(EN_TITLES);

    const state = await readStory(page);
    expect(state.pinPosition).toBe("static");
    expect(state.trackHeight).toBeCloseTo(state.pinHeight, 0);
    expect(state.trackHeight).toBeLessThan(3000);
    expect(state.copyOpacity).toEqual([1, 1, 1, 1]);
    expect(state.visualOpacity).toEqual([1, 1, 1, 1]);
    expect(state.copyTranslateY).toEqual([0, 0, 0, 0]);
    expect(state.hintDisplay).toBe("none");

    const running = await story.evaluate((node) =>
      [...node.querySelectorAll(".bd-step__copy")].reduce(
        (total, el) => total + el.getAnimations().length,
        0,
      ),
    );
    expect(running).toBe(0);
  });

  test("mobile Chinese uses the static list with no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/zh/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");

    const story = page.locator("#principles");
    await expect(story.locator("h2")).toHaveText("原则");
    await expect(story.locator(".bd-step__title")).toHaveText(ZH_TITLES);
    await expect(story.locator(".bd-story__hint")).toHaveText("继续滚动");

    const state = await readStory(page);
    expect(state.pinPosition).toBe("static");
    expect(state.copyOpacity).toEqual([1, 1, 1, 1]);
    expect(state.hintDisplay).toBe("none");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
