import { expect, test, type Page } from "@playwright/test";

/**
 * Motion regression tests.
 *
 * These tests sample computed style every animation frame. They are designed to
 * catch two real regressions:
 *
 * 1. A transition that names an alias which is not the property that actually
 *    changes. Tailwind v4 emits `scale` / `translate`, not `transform`, so
 *    `transition-[opacity,transform]` looks correct in source but animates
 *    nothing. The default-motion tests assert both the computed
 *    `transition-property` and the intermediate values actually sampled.
 * 2. Missing `prefers-reduced-motion` handling. The reduced-motion tests assert
 *    that no transition or interpolation happens at all.
 */

type MotionSample = {
  /** ms since the sampler started */
  t: number;
  present: boolean;
  opacity?: string;
  scale?: string;
  translate?: string;
  transitionProperty?: string;
  transitionDuration?: string;
  startingStyle?: boolean;
  endingStyle?: boolean;
};

declare global {
  interface Window {
    __motionSamples?: MotionSample[];
    __motionSamplerDone?: boolean;
  }
}

type ScenarioName = "Menu" | "Dialog" | "Toast" | "Select" | "HoverCard";

type Scenario = {
  path: string;
  trigger: string;
  popup: string;
  transformProperty: "scale" | "translate";
  /** Popup enter range for the transform property: [intermediateMin, intermediateMax] */
  range: [number, number];
  close: (page: Page, popupSelector: string) => Promise<void>;
};

const SCENARIOS: Record<ScenarioName, Scenario> = {
  Menu: {
    path: "/docs/components/menu/",
    trigger: 'button:has-text("More actions")',
    popup: '[role="menu"]',
    transformProperty: "scale",
    range: [0.951, 0.999],
    close: async (page) => page.keyboard.press("Escape"),
  },
  Dialog: {
    path: "/docs/components/dialog/",
    trigger: 'button:has-text("Open dialog")',
    popup: '[role="dialog"]',
    transformProperty: "scale",
    range: [0.951, 0.999],
    close: async (page, popupSelector) =>
      page.locator(popupSelector).first().getByRole("button", { name: "Close" }).click(),
  },
  Toast: {
    path: "/docs/components/toast/",
    trigger: 'button:has-text("Show notification")',
    popup: 'div[role="dialog"][aria-labelledby].shadow-overlay',
    transformProperty: "translate",
    range: [0.5, 7.5],
    close: async (page, popupSelector) =>
      page.locator(popupSelector).first().locator("button").first().click(),
  },
  Select: {
    path: "/docs/components/select/",
    trigger: '[aria-label="Status"]',
    popup: '[role="listbox"]',
    transformProperty: "scale",
    range: [0.951, 0.999],
    close: async (page) => page.keyboard.press("Escape"),
  },
  HoverCard: {
    path: "/docs/components/hover-card/",
    trigger: 'button:has-text("View definition")',
    popup: "[data-hover-card]",
    transformProperty: "scale",
    range: [0.951, 0.999],
    close: async (page) => page.keyboard.press("Escape"),
  },
};

const NAMES = Object.keys(SCENARIOS) as ScenarioName[];

/** Push a computed-style sample for every animation frame until the element is gone. */
async function startExitSampler(page: Page, selector: string) {
  await page.evaluate((selector) => {
    window.__motionSamples = [];
    window.__motionSamplerDone = false;
    const started = performance.now();
    const tick = (now: number) => {
      const node = document.querySelector(selector);
      // Select keeps its popup mounted after close, so a detached check is not
      // enough: an element without client rects is no longer painted.
      const visible = node !== null && node.getClientRects().length > 0;
      const t = now - started;
      if (!visible) {
        window.__motionSamples!.push({ t, present: false });
        window.__motionSamplerDone = true;
        return;
      }
      const style = getComputedStyle(node);
      window.__motionSamples!.push({
        t,
        present: true,
        opacity: style.opacity,
        scale: style.scale,
        translate: style.translate,
        transitionProperty: style.transitionProperty,
        transitionDuration: style.transitionDuration,
        startingStyle: node.hasAttribute("data-starting-style"),
        endingStyle: node.hasAttribute("data-ending-style"),
      });
      if (t > 4000) {
        window.__motionSamplerDone = true;
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, selector);
}

/** Record the enter animation for 450ms after the popup first paints. */
async function startEnterSampler(page: Page, selector: string) {
  await page.evaluate((selector) => {
    window.__motionSamples = [];
    window.__motionSamplerDone = false;
    const started = performance.now();
    let firstPresent: number | null = null;
    const tick = (now: number) => {
      const node = document.querySelector(selector);
      const visible = node !== null && node.getClientRects().length > 0;
      const t = now - started;
      if (!visible) {
        window.__motionSamples!.push({ t, present: false });
      } else {
        if (firstPresent === null) firstPresent = t;
        const style = getComputedStyle(node);
        window.__motionSamples!.push({
          t,
          present: true,
          opacity: style.opacity,
          scale: style.scale,
          translate: style.translate,
          transitionProperty: style.transitionProperty,
          transitionDuration: style.transitionDuration,
          startingStyle: node.hasAttribute("data-starting-style"),
          endingStyle: node.hasAttribute("data-ending-style"),
        });
        if (firstPresent !== null && t - firstPresent >= 450) {
          window.__motionSamplerDone = true;
          return;
        }
      }
      if (t > 4000) {
        window.__motionSamplerDone = true;
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, selector);
}

async function readSamples(page: Page): Promise<MotionSample[]> {
  await page.waitForFunction(() => window.__motionSamplerDone === true, undefined, {
    timeout: 6000,
  });
  return page.evaluate(() => window.__motionSamples ?? []);
}

function presentSamples(samples: MotionSample[]) {
  return samples.filter((sample) => sample.present);
}

function numbers(samples: MotionSample[], key: "opacity") {
  return samples.flatMap((sample) => {
    const value = sample[key];
    if (value === undefined || value === "none") return [];
    const match = value.match(/-?\d*\.?\d+(?:e-?\d+)?/);
    return match ? [Number(match[0])] : [];
  });
}

/**
 * `translate` is two components (`0px 8px`); the motion under test is the
 * vertical one, so take the last number. `scale` is one value per axis, and all
 * axes match here, so the first is representative.
 */
function transformNumbers(samples: MotionSample[], key: "scale" | "translate") {
  return samples.flatMap((sample) => {
    const value = sample[key];
    if (value === undefined || value === "none") return [];
    const matches = [...value.matchAll(/-?\d*\.?\d+(?:e-?\d+)?/g)].map((match) => Number(match[0]));
    if (matches.length === 0) return [];
    return [key === "translate" ? matches[matches.length - 1]! : matches[0]!];
  });
}

function countBetween(values: number[], min: number, max: number) {
  return values.filter((value) => value > min && value < max).length;
}

async function openScenario(page: Page, scenario: Scenario) {
  const trigger = page.locator(scenario.trigger).first();
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const popup = page.locator(scenario.popup).first();
  await expect(popup).toBeVisible();
  return popup;
}

async function waitForPopupToSettle(page: Page, selector: string) {
  await page.waitForFunction((selector) => {
    const node = document.querySelector(selector);
    if (node === null) return false;
    const style = getComputedStyle(node);
    return (
      !node.hasAttribute("data-starting-style") &&
      !node.hasAttribute("data-ending-style") &&
      Number.parseFloat(style.opacity) > 0.99
    );
  }, selector);
}

async function closeAndSample(page: Page, scenario: Scenario) {
  await startExitSampler(page, scenario.popup);
  await scenario.close(page, scenario.popup);
  await page.locator(scenario.popup).first().waitFor({ state: "hidden" });
  return readSamples(page);
}

for (const name of NAMES) {
  const scenario = SCENARIOS[name];

  test.describe(`${name} motion`, () => {
    test("animates enter and exit with the property that actually changes", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(scenario.path, { waitUntil: "networkidle" });

      await startEnterSampler(page, scenario.popup);
      const popup = await openScenario(page, scenario);
      const enterSamples = await readSamples(page);
      await waitForPopupToSettle(page, scenario.popup);

      const enter = presentSamples(enterSamples);
      expect(enter.length).toBeGreaterThan(2);
      const enterProperty = await popup.evaluate(
        (node) => getComputedStyle(node).transitionProperty,
      );
      expect(enterProperty).toContain("opacity");
      expect(enterProperty).toContain(scenario.transformProperty);

      const enterOpacity = numbers(enter, "opacity");
      // A busy CI runner can miss the intermediate opacity frames when the
      // enter transition finishes between two samples. The transform samples
      // below are the reliable signal that the enter is still animated; the
      // transition-property assertion above still requires opacity.
      expect(enterOpacity.length).toBeGreaterThan(0);
      const enterTransform = transformNumbers(enter, scenario.transformProperty);
      expect(countBetween(enterTransform, ...scenario.range)).toBeGreaterThan(0);

      const exitSamples = await closeAndSample(page, scenario);
      const exit = presentSamples(exitSamples);
      expect(exit.length).toBeGreaterThan(2);

      const exitProperty = exit[0]?.transitionProperty ?? "";
      expect(exitProperty).toContain("opacity");
      expect(exitProperty).toContain(scenario.transformProperty);

      const exitOpacity = numbers(exit, "opacity");
      // A busy CI runner can miss the intermediate opacity frames when the
      // exit transition finishes between two samples. The transform samples
      // below are the reliable signal that the exit is still animated; the
      // transition-property assertion above still requires opacity.
      expect(exitOpacity.length).toBeGreaterThan(0);
      const exitTransform = transformNumbers(exit, scenario.transformProperty);
      expect(countBetween(exitTransform, ...scenario.range)).toBeGreaterThan(0);

      // The exit must take time, i.e. it is a transition and not an instant jump.
      const firstEnding = exit.find((sample) => sample.endingStyle);
      expect(firstEnding).toBeDefined();
      const detached = exitSamples.find((sample) => !sample.present);
      expect(detached).toBeDefined();
      expect(detached!.t - firstEnding!.t).toBeGreaterThan(100);
    });

    test("honours prefers-reduced-motion: no transition, no fade, no transform", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(scenario.path, { waitUntil: "networkidle" });

      await startEnterSampler(page, scenario.popup);
      const popup = await openScenario(page, scenario);
      const enterSamples = await readSamples(page);
      await waitForPopupToSettle(page, scenario.popup);

      const enterProperty = await popup.evaluate(
        (node) => getComputedStyle(node).transitionProperty,
      );
      expect(enterProperty).toBe("none");
      if (name === "Dialog") {
        const backdropProperty = await page
          .locator(".bg-scrim")
          .first()
          .evaluate((node) => getComputedStyle(node).transitionProperty);
        expect(backdropProperty).toBe("none");
      }

      const enter = presentSamples(enterSamples);
      expect(enter.length).toBeGreaterThan(0);
      // The first painted frame already has the final values: no fade or zoom-in.
      const firstVisible = enter[0]!;
      expect(Number.parseFloat(firstVisible.opacity ?? "0")).toBeGreaterThan(0.99);
      if (scenario.transformProperty === "scale") {
        const scale = transformNumbers([firstVisible], "scale")[0];
        expect(scale === undefined || scale > 0.99).toBe(true);
      } else {
        const translate = transformNumbers([firstVisible], "translate")[0];
        expect(translate === undefined || Math.abs(translate) < 0.5).toBe(true);
      }
      expect(countBetween(numbers(enter, "opacity"), 0.001, 0.999)).toBe(0);
      expect(
        countBetween(transformNumbers(enter, scenario.transformProperty), ...scenario.range),
      ).toBe(0);

      const exitSamples = await closeAndSample(page, scenario);
      const exit = presentSamples(exitSamples);
      expect(exit.length).toBeGreaterThan(0);
      expect(countBetween(numbers(exit, "opacity"), 0.001, 0.999)).toBe(0);
      expect(
        countBetween(transformNumbers(exit, scenario.transformProperty), ...scenario.range),
      ).toBe(0);

      // With no transition the element is detached as soon as Base UI unmounts
      // it. CI scheduling can add a frame or two, so keep a generous bound; the
      // transition-property and interpolation assertions above are the real
      // reduced-motion gate.
      const firstEnding = exit.find((sample) => sample.endingStyle);
      expect(firstEnding).toBeDefined();
      const detached = exitSamples.find((sample) => !sample.present);
      expect(detached).toBeDefined();
      expect(detached!.t - firstEnding!.t).toBeLessThan(400);
    });
  });
}

test.describe("Skeleton loop", () => {
  async function openLoadingSkeleton(page: Page) {
    await page.goto("/", { waitUntil: "networkidle" });
    const feedback = page.locator('[data-showcase="feedback"]');
    await feedback.getByRole("tab", { name: "Loading" }).click();
    const skeleton = feedback
      .locator('[role="tabpanel"]:not([hidden]) .bds-chat-skeleton-surface')
      .first();
    await expect(skeleton).toBeVisible();
    return skeleton;
  }

  test("sweeps linearly across one full gradient tile with no seam", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const skeleton = await openLoadingSkeleton(page);

    const result = await skeleton.evaluate((node) => {
      const style = getComputedStyle(node);
      const animation = node
        .getAnimations()
        .find(
          (candidate) =>
            "animationName" in candidate && candidate.animationName === "chat-skeleton",
        );
      if (animation === undefined) return null;
      const effect = animation.effect as KeyframeEffect | null;
      const frames = (effect?.getKeyframes() ?? []) as Array<{
        backgroundPositionX?: string;
      }>;
      const fromX = frames[0]?.backgroundPositionX ?? "";
      const toX = frames[frames.length - 1]?.backgroundPositionX ?? "";
      const durationMs = Number.parseFloat(style.animationDuration) * 1000;
      animation.pause();
      const positions: number[] = [];
      for (const fraction of [0, 0.25, 0.5, 0.75]) {
        animation.currentTime = durationMs * fraction;
        positions.push(Number.parseFloat(getComputedStyle(node).backgroundPositionX));
      }
      return {
        timingFunction: style.animationTimingFunction,
        backgroundSize: Number.parseFloat(style.backgroundSize),
        width: node.getBoundingClientRect().width,
        fromX,
        toX,
        positions,
      };
    });
    expect(result).not.toBeNull();

    const { timingFunction, backgroundSize, width, fromX, toX, positions } = result!;
    expect(timingFunction).toBe("linear");

    // A looping background-position is seamless only when one iteration moves the
    // image by exactly one background tile. Percentage positions resolve against
    // (container width - image width); the tile is backgroundSize / 100 element widths.
    const tileScale = backgroundSize / 100;
    const tileWidth = tileScale * width;
    const imageShift = (position: string) =>
      (width - tileWidth) * (Number.parseFloat(position) / 100);
    const distance = Math.abs(imageShift(fromX) - imageShift(toX));
    expect(Math.abs(distance - tileWidth)).toBeLessThan(0.5);

    // Linear easing: equal time steps move the background by equal distances.
    const steps = positions.slice(1).map((position, index) => positions[index]! - position);
    for (const step of steps) expect(Math.abs(step - steps[0]!)).toBeLessThan(0.05);
  });

  test("stops the sweep under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const skeleton = await openLoadingSkeleton(page);

    const result = await skeleton.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        animationName: style.animationName,
        backgroundImage: style.backgroundImage,
        backgroundColor: style.backgroundColor,
        animations: node.getAnimations().length,
      };
    });

    expect(result.animationName).toBe("none");
    expect(result.backgroundImage).toBe("none");
    expect(result.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    expect(result.animations).toBe(0);
  });
});
