import { expect, test, type Page } from "@playwright/test";

declare global {
  interface Window {
    __tocActiveLog?: string[];
    __tocObserver?: MutationObserver;
    __tocScrollEnded?: boolean;
    __dotSamples?: Array<{ t: number; opacity: number; property: string }>;
  }
}

const TOC_NAV = 'nav[aria-label="本页目录导航"]';

async function startActiveLog(page: Page) {
  await page.evaluate((selector) => {
    const nav = document.querySelector(selector);
    if (!(nav instanceof HTMLElement)) throw new Error("TOC navigation is missing");
    const read = () =>
      [...nav.querySelectorAll('a[aria-current="location"]')]
        .map((link) => link.getAttribute("href")?.replace(/^#/, "") ?? "")
        .join(",");
    window.__tocActiveLog = [read()];
    window.__tocObserver = new MutationObserver(() => {
      const value = read();
      const log = window.__tocActiveLog!;
      if (log[log.length - 1] !== value) log.push(value);
    });
    window.__tocObserver.observe(nav, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-current"],
    });
  }, TOC_NAV);
}

async function readActiveLog(page: Page) {
  return page.evaluate(() => window.__tocActiveLog ?? []);
}

/** Poll until the page has not moved for 300ms, covering smooth and instant jumps. */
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

test.describe("TOC active state", () => {
  test("a far anchor click activates only the target, never intermediate sections", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await startActiveLog(page);

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    const target = toc.getByRole("link", { name: "Do / Don't" });
    const targetHref = await target.getAttribute("href");
    expect(targetHref).toBe("#do-dont");
    const distance = await page.evaluate(() => {
      const node = document.getElementById("do-dont");
      if (!node) throw new Error("target section is missing");
      return node.getBoundingClientRect().top + window.scrollY;
    });
    expect(distance).toBeGreaterThan(1500);

    const [initial] = await readActiveLog(page);
    await target.click();
    await expect(page).toHaveURL(/#do-dont$/);
    await expect(page.locator("#do-dont")).toBeInViewport();
    await waitForScrollIdle(page);
    await page.waitForTimeout(200);

    const log = await readActiveLog(page);
    expect(log[log.length - 1]).toBe("do-dont");
    // Only the starting value and the clicked target are legal; any other id
    // means viewport geometry leaked into activeId while the jump was in flight.
    expect(log.filter((value) => value !== initial && value !== "do-dont")).toEqual([]);
    await expect(target).toHaveAttribute("aria-current", "location");
  });

  test("a newer TOC click supersedes an in-flight jump", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    await startActiveLog(page);

    const toc = page.getByRole("navigation", { name: "本页目录导航" });
    const [initial] = await readActiveLog(page);
    await toc.getByRole("link", { name: "Props" }).click();
    await expect(page).toHaveURL(/#props$/);
    await toc.getByRole("link", { name: "Do / Don't" }).click();
    await expect(page).toHaveURL(/#do-dont$/);
    await expect(page.locator("#do-dont")).toBeInViewport();
    await waitForScrollIdle(page);
    await page.waitForTimeout(200);

    const log = await readActiveLog(page);
    const allowed = new Set([initial, "props", "do-dont"]);
    expect(log.filter((value) => !allowed.has(value))).toEqual([]);
    expect(log[log.length - 1]).toBe("do-dont");
    await expect(toc.getByRole("link", { name: "Do / Don't" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });
});

test.describe("TOC dot motion", () => {
  const targetHref = "#do-dont";

  async function startDotSampler(page: Page) {
    await page.evaluate((href) => {
      const selector = `nav[aria-label="本页目录导航"] a[href="${href}"] span.rounded-full`;
      const read = () => document.querySelector(selector);
      window.__dotSamples = [];
      const started = performance.now();
      const tick = () => {
        const node = read();
        if (node) {
          const style = getComputedStyle(node);
          window.__dotSamples!.push({
            t: performance.now() - started,
            opacity: Number.parseFloat(style.opacity),
            property: style.transitionProperty,
          });
        }
        if (performance.now() - started < 500) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, targetHref);
  }

  test("dot fades through opacity with the state-change timing", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const dot = page.locator(TOC_NAV).locator(`a[href="${targetHref}"] span.rounded-full`);
    await expect(dot).toHaveCSS("opacity", "0");
    await expect(dot).toHaveCSS("transition-property", "opacity");
    await expect(dot).toHaveCSS("transition-duration", "0.15s");
    await expect(dot).toHaveCSS("transition-timing-function", "cubic-bezier(0.4, 0, 0.2, 1)");

    await startDotSampler(page);
    await page.locator(TOC_NAV).locator(`a[href="${targetHref}"]`).click();
    await page.waitForTimeout(500);

    const samples = await page.evaluate(() => window.__dotSamples ?? []);
    expect(samples.length).toBeGreaterThan(2);
    expect(samples.every((sample) => sample.property === "opacity")).toBe(true);
    const intermediate = samples.filter(
      (sample) => sample.opacity > 0.001 && sample.opacity < 0.999,
    );
    expect(intermediate.length).toBeGreaterThan(0);
    expect(samples[samples.length - 1]!.opacity).toBeGreaterThan(0.99);
  });

  test("dot has no transition or fade under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
    const dot = page.locator(TOC_NAV).locator(`a[href="${targetHref}"] span.rounded-full`);
    await expect(dot).toHaveCSS("transition-property", "none");
    await expect(dot).toHaveCSS("opacity", "0");

    await startDotSampler(page);
    await page.locator(TOC_NAV).locator(`a[href="${targetHref}"]`).click();
    await expect(page).toHaveURL(/#do-dont$/);
    await expect(page.locator("#do-dont")).toBeInViewport();
    await page.waitForTimeout(300);

    const samples = await page.evaluate(() => window.__dotSamples ?? []);
    expect(samples.length).toBeGreaterThan(0);
    expect(samples.every((sample) => sample.property === "none")).toBe(true);
    const intermediate = samples.filter(
      (sample) => sample.opacity > 0.001 && sample.opacity < 0.999,
    );
    expect(intermediate).toEqual([]);
    expect(samples[samples.length - 1]!.opacity).toBe(1);
    await expect(page.locator(TOC_NAV).locator(`a[href="${targetHref}"]`)).toHaveAttribute(
      "aria-current",
      "location",
    );
  });
});
