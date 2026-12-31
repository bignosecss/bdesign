import { expect, test, type Page } from "@playwright/test";
import { routeIn } from "./helpers";

const NEW_COMPONENTS = [
  "model-selector",
  "plan",
  "reasoning",
  "sources",
  "terminal",
  "trace",
  "work-log",
] as const;

const NEW_PATTERNS = ["basic-answer", "coding-agent", "composer"] as const;

const NEW_ROUTES = [
  ...NEW_COMPONENTS.map((slug) => `/docs/components/${slug}`),
  ...NEW_PATTERNS.map((slug) => `/docs/patterns/ai/${slug}`),
];

function demo(page: Page, name: string) {
  return page.locator(`[data-demo-preview="${name}"]`);
}

test.describe("new Conversation components", () => {
  test("Trace expands and collapses its body from the keyboard", async ({ page }) => {
    await page.goto("/docs/components/trace/", { waitUntil: "networkidle" });
    const preview = demo(page, "TraceSteps");
    await preview.scrollIntoViewIfNeeded();
    const trigger = preview.getByRole("button", { name: /Read the sync hook/i });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAccessibleName(/Done/);
    await expect(preview.locator("[data-trace]")).toHaveCount(3);
    await expect(preview.locator('[data-trace][data-status="running"]')).toHaveCount(1);
    await expect(preview.locator('[data-trace][data-status="queued"]')).toHaveCount(1);

    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(preview.getByText(/failure banner can call its retry callback/)).toHaveCount(0);
    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(preview.getByText(/failure banner can call its retry callback/)).toBeVisible();
  });

  test("Reasoning toggles steps, exposes status and drops motion under reduced motion", async ({
    page,
  }) => {
    await page.goto("/docs/components/reasoning/", { waitUntil: "networkidle" });
    const preview = demo(page, "ReasoningSteps");
    await preview.scrollIntoViewIfNeeded();
    const trigger = preview.getByRole("button", { name: /Thinking through the fix/i });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(trigger).toHaveAccessibleName(/Running/);
    const steps = preview.locator("[data-trace]").first().locator("[data-reasoning-step]");
    await expect(steps).toHaveCount(2);
    await expect(steps.nth(1)).toHaveText(
      "The hook exposes a retry callback, so the banner can reuse it.",
    );
    await expect(preview.locator("[data-chat-caret]")).toHaveCount(1);

    await trigger.focus();
    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    const done = preview.getByRole("button", { name: /Thought for 3 seconds/i });
    await expect(done).toHaveAttribute("aria-expanded", "true");
    await expect(done).toHaveAccessibleName(/Done/);
    await expect(preview.getByRole("list")).toHaveCount(2);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    const reducedPreview = demo(page, "ReasoningSteps");
    await reducedPreview.scrollIntoViewIfNeeded();
    const reducedCaret = reducedPreview.locator("[data-chat-caret]").first();
    await expect(reducedCaret).toBeVisible();
    await expect(reducedCaret).toHaveCSS("animation-name", "none");
    const running = await reducedPreview.evaluate(
      (node) =>
        [...node.querySelectorAll("*")].filter((element) => {
          const style = getComputedStyle(element);
          return style.animationName !== "none" && style.animationPlayState === "running";
        }).length,
    );
    expect(running).toBe(0);
  });

  test("WorkLog opens while running, folds completed work and keeps failures static", async ({
    page,
  }) => {
    await page.goto("/docs/components/work-log/", { waitUntil: "networkidle" });
    const preview = demo(page, "WorkLogStates");
    await preview.scrollIntoViewIfNeeded();

    const running = preview.locator('[data-worklog][data-status="running"]');
    const runningTrigger = running.locator("button").first();
    await expect(runningTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(running).toContainText("Running pnpm test src/retry");
    expect(
      await runningTrigger.evaluate((node) => {
        const first = node.firstElementChild as HTMLElement | null;
        return { tag: first?.tagName, text: first?.textContent ?? "" };
      }),
    ).toEqual({ tag: "SPAN", text: "Running pnpm test src/retry" });
    await expect(running).toContainText(
      "Check the API's current paging and error conventions first.",
    );
    expect(await running.locator("[data-tool-status-mark]").count()).toBe(0);

    const done = preview.locator('[data-worklog][data-status="done"]');
    const doneTrigger = done.locator("button").first();
    await expect(doneTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(doneTrigger).toHaveAccessibleName(/Worked for 3s/);
    await expect(done).not.toContainText("docs/api-reference.md");
    expect(await done.locator("[data-tool-status-mark]").count()).toBe(0);

    const error = preview.locator('[data-worklog][data-status="error"]');
    await expect(error).toContainText("Failed after 2s");
    await expect(error).toContainText("Expected 2 retries, received 3");
    expect(await error.evaluate((node) => node.firstElementChild?.tagName)).toBe("DIV");

    const stopped = preview.locator('[data-worklog][data-status="stopped"]');
    await expect(stopped).toContainText("Stopped after 2s");
    expect(await stopped.evaluate((node) => node.firstElementChild?.tagName)).toBe("DIV");
  });

  test("Plan renders ordered steps, statuses, summaries and collapses from the keyboard", async ({
    page,
  }) => {
    await page.goto("/docs/components/plan/", { waitUntil: "networkidle" });
    const preview = demo(page, "PlanSteps");
    await preview.scrollIntoViewIfNeeded();
    const list = preview.getByRole("list", { name: "Refactor steps" });
    await expect(list).toBeVisible();
    expect(await list.evaluate((node) => node.tagName)).toBe("OL");
    await expect(list.getByRole("listitem")).toHaveCount(3);
    await expect(preview).toContainText("1 of 3 steps done");
    await expect(list.locator('li[data-status="running"]')).toHaveCount(1);
    const trigger = preview.getByRole("button", { name: /^Plan\b/ }).first();
    await expect(trigger).toHaveAccessibleName(/Running/);
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(list).toHaveCount(0);
    await page.keyboard.press("Space");
    await expect(list).toBeVisible();

    const failed = preview.getByRole("button", { name: /^Plan\b/ }).nth(1);
    await expect(failed).toHaveAccessibleName(/Error/);
    await expect(preview.getByRole("list", { name: "Failed plan" })).toBeVisible();
    await expect(preview).toContainText("1 of 2 steps done · 1 failed");
  });

  test("Terminal copies its command with fixed-width feedback and keyboard access", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/terminal/", { waitUntil: "networkidle" });
    const preview = demo(page, "TerminalRuns");
    await preview.scrollIntoViewIfNeeded();
    const running = preview.getByRole("group", { name: "Test run" });
    const done = preview.getByRole("group", { name: "Build command" });
    await expect(running).toHaveAttribute("data-status", "running");
    await expect(done).toHaveAttribute("data-status", "done");
    await expect(running).toContainText("pnpm test src/sync");
    await expect(running).toContainText("retries a failed sync");
    await expect(running).toContainText("Running");
    await expect(done).toContainText("Done");
    await expect(running.locator("[data-chat-caret]")).toHaveCount(1);
    await expect(done.locator("[data-chat-caret]")).toHaveCount(0);

    const copy = running.getByRole("button");
    await expect(copy).toHaveAccessibleName("Copy command");
    await copy.press("Enter");
    await expect(copy).toHaveAccessibleName("Copied: Copy command");
    await expect(running.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("pnpm test src/sync");
    const width = await copy.evaluate((node) => node.getBoundingClientRect().width);
    expect(width).toBeGreaterThan(0);
  });

  test("ModelSelector combines model and effort in one trigger and keeps the menu open", async ({
    page,
  }) => {
    await page.goto("/docs/components/model-selector/", { waitUntil: "networkidle" });
    const preview = demo(page, "ModelAndEffort");
    await preview.scrollIntoViewIfNeeded();
    const trigger = preview.getByRole("button", {
      name: "Model and effort: Wrenfield 2 · Medium",
    });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const menu = page.getByRole("menu", { name: "Model and effort" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("menuitemradio", { name: "Wrenfield 2" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(menu.getByRole("menuitemradio", { name: "Medium" })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    await menu.getByRole("menuitemradio", { name: "Wrenfield 1", exact: true }).click();
    await expect(menu).toBeVisible();
    await expect(preview.locator('p[role="status"]')).toHaveText("Selected: Wrenfield 1 · Medium");
    await menu.getByRole("menuitemradio", { name: "High", exact: true }).click();
    await expect(menu).toBeVisible();
    await expect(preview.locator('p[role="status"]')).toHaveText("Selected: Wrenfield 1 · High");
    await expect(
      preview.getByRole("button", { name: "Model and effort: Wrenfield 1 · High" }),
    ).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(
      preview.getByRole("button", { name: "Model and effort: Wrenfield 1 · High" }),
    ).toBeFocused();
  });

  test("Sources lists cited links in order with titles and domains", async ({ page }) => {
    await page.goto("/docs/components/sources/", { waitUntil: "networkidle" });
    const pause = page.getByRole("button", { name: "Pause all demos" });
    if ((await pause.count()) > 0) await pause.click();
    await expect(page.getByTestId("chat-vocabulary")).toHaveAttribute("data-playing", "false");
    const preview = demo(page, "CitedSources");
    await preview.scrollIntoViewIfNeeded();
    const trigger = preview.getByRole("button", { name: /^Sources\b/ });
    if ((await trigger.getAttribute("aria-expanded")) !== "true") await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const list = preview.getByRole("list", { name: "Cited sources" });
    await expect(list).toBeVisible();
    expect(await list.evaluate((node) => node.tagName)).toBe("OL");
    const links = list.getByRole("link");
    await expect(links).toHaveCount(2);
    expect(await links.allInnerTexts()).toEqual([
      "E-bike battery life and health: the 2026 buyer guide",
      "Cold-weather range test",
    ]);
    await expect(links.nth(0)).toHaveAttribute("href", "https://wrenfield.com/battery-guide");
    await expect(links.nth(1)).toHaveAttribute(
      "href",
      "https://ebike-review.com/cold-weather-range",
    );
    await expect(list.getByRole("listitem").nth(0)).toContainText("wrenfield.com");
    await expect(list.getByRole("listitem").nth(1)).toContainText("ebike-review.com");
    await links.nth(0).focus();
    await page.keyboard.press("Tab");
    await expect(links.nth(1)).toBeFocused();
  });
});

test.describe("new pages across themes, widths, overflow and console", () => {
  for (const locale of ["en", "zh-CN"] as const) {
    for (const [theme, width] of [
      ["light", 1440],
      ["dark", 1440],
      ["light", 390],
      ["dark", 390],
    ] as const) {
      test(`${locale} ${theme} @ ${width}px loads cleanly without overflow`, async ({ page }) => {
        test.setTimeout(180_000);
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme });
        const errors: string[] = [];
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        page.on("pageerror", (error) => errors.push(error.message));

        for (const logical of NEW_ROUTES) {
          const path = routeIn(locale, logical);
          const response = await page.goto(path, { waitUntil: "networkidle" });
          expect(response?.status(), path).toBe(200);
          await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
          const unnamed = await page.evaluate(
            () =>
              [...document.querySelectorAll("main button")].filter((button) => {
                const label = button.getAttribute("aria-label") ?? button.textContent?.trim() ?? "";
                return label.length === 0;
              }).length,
          );
          expect(unnamed, `${path} unnamed buttons`).toBe(0);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${path} overflow @ ${width}px`).toBeLessThanOrEqual(0);
        }
        expect(errors).toEqual([]);
      });
    }
  }

  test("reduced motion leaves new component pages static and operable at 320px", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const slug of NEW_COMPONENTS) {
      await page.goto(`/docs/components/${slug}/`, { waitUntil: "networkidle" });
      const running = await page.evaluate(
        () =>
          [...document.querySelectorAll("main article *")].filter((element) => {
            const style = getComputedStyle(element);
            return style.animationName !== "none" && style.animationPlayState === "running";
          }).length,
      );
      expect(running, slug).toBe(0);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${slug} overflow @ 320px`).toBeLessThanOrEqual(0);
    }
    await page.goto("/docs/components/model-selector/", { waitUntil: "networkidle" });
    const preview = demo(page, "ModelAndEffort");
    await preview.scrollIntoViewIfNeeded();
    await preview.getByRole("button", { name: /Model and effort:/ }).click();
    const menu = page.getByRole("menu", { name: "Model and effort" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveCSS("transition-property", "none");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
