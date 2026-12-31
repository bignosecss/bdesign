import { expect, test, type Locator, type Page } from "@playwright/test";
import { EN, ZH, fill } from "./helpers";

type SearchCopy = typeof EN.search;

async function openSearch(page: Page, copy: SearchCopy) {
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: copy.title });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole("combobox", { name: copy.title });
  await expect(input).toBeFocused();
  return { dialog, input };
}

const pageOption = (dialog: Locator, url: string) =>
  dialog.locator(`[role="option"][data-search-option="page"][data-url="${url}"]`);

const firstPageOption = (dialog: Locator) =>
  dialog.locator('[role="option"][data-search-option="page"]').first();

test.describe("search panel", () => {
  test("combobox exposes listbox state and arrow keys move the active option", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);

    await expect(input).toHaveAttribute("aria-expanded", "true");
    await expect(input).toHaveAttribute("aria-autocomplete", "list");
    const listboxId = await input.getAttribute("aria-controls");
    expect(listboxId).toBeTruthy();
    const listbox = dialog.locator(`#${listboxId}`);
    await expect(listbox).toBeVisible();
    await expect(listbox).toHaveAttribute("role", "listbox");
    await expect(listbox).toHaveAttribute("aria-label", EN.search.suggestLabel);

    const options = dialog.getByRole("option");
    await expect(options.first()).toBeVisible();
    const optionCount = await options.count();
    expect(optionCount).toBeGreaterThan(1);
    const firstId = await input.getAttribute("aria-activedescendant");
    expect(firstId).toBeTruthy();
    await expect(dialog.locator(`#${firstId}`)).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("ArrowUp");
    const lastId = await input.getAttribute("aria-activedescendant");
    expect(lastId).not.toBe(firstId);
    await expect(dialog.locator(`#${lastId}`)).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-activedescendant", firstId ?? "");
    await page.keyboard.press("ArrowDown");
    const secondId = await input.getAttribute("aria-activedescendant");
    expect(secondId).not.toBe(firstId);
    await expect(input).toBeFocused();

    await page.keyboard.press("ArrowUp");
    await expect(input).toHaveAttribute("aria-activedescendant", firstId ?? "");
  });

  test("typing ranks the intended page first and Enter opens it without a reload", async ({
    page,
  }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);

    await input.fill("dialog focus trap");
    const dialogOption = pageOption(dialog, "/docs/components/dialog/");
    await expect(dialogOption).toBeVisible();
    await expect(dialogOption).toHaveAttribute("aria-selected", "true");
    await expect(dialog.getByRole("listbox")).toHaveAttribute("aria-label", EN.search.listLabel);
    await expect(dialog.getByRole("status")).toHaveText("10 results");

    const activeId = await input.getAttribute("aria-activedescendant");
    await expect(dialog.locator(`#${activeId}`)).toHaveAttribute(
      "data-url",
      "/docs/components/dialog/",
    );

    await page.evaluate(() => {
      (window as Window & { __searchMarker?: string }).__searchMarker = "kept";
    });
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/$/);
    await expect(dialog).toBeHidden();
    expect(
      await page.evaluate(() => (window as Window & { __searchMarker?: string }).__searchMarker),
    ).toBe("kept");
    await expect(page.getByRole("heading", { level: 1, name: "Dialog" })).toBeVisible();
  });

  test("a section sub-result is an option that opens its in-page anchor", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);

    await input.fill("dialog focus trap");
    await expect(pageOption(dialog, "/docs/components/dialog/")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("ArrowDown");
    const propsOption = dialog.locator(
      '[role="option"][data-search-option="section"][data-url="/docs/components/dialog/#props"]',
    );
    await expect(propsOption).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/#props$/);
    await expect(page.locator("#props")).toBeInViewport();
    await expect(dialog).toBeHidden();
  });

  test("same-page results close the dialog and jump to the anchor", async ({ page }) => {
    await page.goto("/docs/components/dialog/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);

    await input.fill("dialog focus trap");
    await expect(pageOption(dialog, "/docs/components/dialog/")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("ArrowDown");
    const activeUrl = await dialog
      .locator('[role="option"][aria-selected="true"]')
      .getAttribute("data-url");
    expect(activeUrl).toBe("/docs/components/dialog/#props");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/#props$/);
    await expect(page.locator("#props")).toBeInViewport();
  });

  test("typos, synonyms, and Chinese aliases resolve to the expected pages", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    let { dialog, input } = await openSearch(page, EN.search);

    for (const [query, target] of [
      ["buton", "/docs/components/button/"],
      ["border radius nesting", "/docs/foundations/radius/"],
      ["feedback pattern", "/docs/patterns/feedback/"],
      ["command palette", "/docs/components/menu/"],
      ["text area multiline", "/docs/components/textarea/"],
    ] as const) {
      await input.fill(query);
      await expect(firstPageOption(dialog)).toHaveAttribute("data-url", target);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.goto("/zh/docs/", { waitUntil: "networkidle" });
    ({ dialog, input } = await openSearch(page, ZH.search));
    for (const [query, target] of [
      ["弹窗", "/zh/docs/components/dialog/"],
      ["图标按钮", "/zh/docs/components/icon-button/"],
      ["对化框", "/zh/docs/components/dialog/"],
      ["圆角", "/zh/docs/foundations/radius/"],
      ["圆角嵌套", "/zh/docs/foundations/radius/"],
      ["轻提示", "/zh/docs/components/toast/"],
      ["对话布局", "/zh/docs/components/chat/"],
    ] as const) {
      await input.fill(query);
      await expect(firstPageOption(dialog)).toHaveAttribute("data-url", target);
    }
  });

  test("hidden panels, demo code, and registry lists do not leak into results", async ({
    page,
  }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);

    await input.fill("pnpmnpmyarnbun");
    await expect(
      dialog.getByText(fill(EN.search.zeroTitle, { query: "pnpmnpmyarnbun" })),
    ).toBeVisible();
    await expect(dialog.getByRole("option")).toHaveCount(0);
    await expect(dialog.getByRole("status")).toHaveText(EN.search.noResultsCount);
    await expect(input).toHaveAttribute("aria-expanded", "false");

    for (const demoText of ["Approved — drafts are live", "HeadingTextButtonIconButton"]) {
      await input.fill(demoText);
      await expect(dialog.getByText(fill(EN.search.zeroTitle, { query: demoText }))).toBeVisible();
      await expect(dialog.getByRole("option")).toHaveCount(0);
    }

    await input.fill("qxzjvkwp");
    await expect(dialog.getByText(fill(EN.search.zeroTitle, { query: "qxzjvkwp" }))).toBeVisible();
    await expect(dialog.getByRole("button", { name: EN.search.zeroBrowse })).toBeVisible();
    await dialog.getByRole("button", { name: EN.search.zeroBrowse }).click();
    await expect(page).toHaveURL(/\/docs\/components\/$/);
    await expect(dialog).toBeHidden();
  });

  test("post-load Pagefind failure shows the error state and Retry recovers", async ({ page }) => {
    // Pagefind swallows index fetch failures as an empty result set; a failed
    // fragment fetch is what tests the retryable error state after load.
    const assetRoute = /\/pagefind\/fragment\//;
    await page.route(assetRoute, (route) => route.abort());
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);
    await input.fill("dialog focus trap");

    const alert = dialog.getByRole("alert");
    await expect(alert).toContainText(EN.search.errorTitle, { timeout: 15_000 });
    await page.unroute(assetRoute);
    await alert.getByRole("button", { name: EN.search.retry }).click();
    await expect(dialog.getByRole("alert")).toBeHidden({ timeout: 15_000 });
    await expect(firstPageOption(dialog)).toHaveAttribute("data-url", "/docs/components/dialog/");
  });

  test("recent pages persist, reopen clears the query, and Enter reopens the recent page", async ({
    page,
  }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    let { dialog, input } = await openSearch(page, EN.search);
    await input.fill("dialog focus trap");
    await expect(firstPageOption(dialog)).toHaveAttribute("data-url", "/docs/components/dialog/");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/$/);
    await expect(dialog).toBeHidden();

    ({ dialog, input } = await openSearch(page, EN.search));
    await expect(input).toHaveValue("");
    const recent = dialog.locator(
      '[role="option"][data-search-option="recent"][data-url="/docs/components/dialog/"]',
    );
    await expect(recent).toBeVisible();
    await expect(recent).toHaveAttribute("aria-selected", "true");
    await expect(dialog.getByText(EN.search.groups.recent, { exact: true })).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/$/);

    await page.reload({ waitUntil: "networkidle" });
    ({ dialog, input } = await openSearch(page, EN.search));
    await expect(
      dialog.locator(
        '[role="option"][data-search-option="recent"][data-url="/docs/components/dialog/"]',
      ),
    ).toBeVisible();
  });

  test("browse categories work without typing and typing returns to search", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    let { dialog, input } = await openSearch(page, EN.search);

    await dialog.locator('[role="option"][data-search-category="Foundations"]').click();
    await expect(dialog.getByRole("status")).toHaveText("6 pages");
    await expect(dialog.getByRole("listbox")).toHaveAttribute(
      "aria-label",
      EN.search.categories.Foundations,
    );
    await expect(dialog.getByRole("option")).toHaveCount(6);
    await expect(input).toBeFocused();

    // Backspace on an empty input returns to the home groups.
    await page.keyboard.press("Backspace");
    await expect(dialog.getByRole("option").getByText("Foundations")).toBeVisible();
    await expect(input).toHaveValue("");

    await dialog.locator('[role="option"][data-search-category="Foundations"]').click();
    await dialog.locator('[role="option"][data-url="/docs/foundations/spacing/"]').click();
    await expect(page).toHaveURL(/\/docs\/foundations\/spacing\/$/);
    await expect(dialog).toBeHidden();

    ({ dialog, input } = await openSearch(page, EN.search));
    await dialog.locator('[role="option"][data-search-category="Components"]').click();
    await expect(dialog.getByRole("status")).toHaveText("57 pages");
    await input.fill("button");
    await expect(firstPageOption(dialog)).toHaveAttribute("data-url", "/docs/components/button/");
    await expect(dialog.getByRole("button", { name: EN.search.clearAria })).toBeVisible();
  });

  test("Tab leaves the input for dialog chrome instead of walking every result", async ({
    page,
  }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);
    await input.fill("dialog focus trap");
    await expect(firstPageOption(dialog)).toBeVisible();

    expect(
      await dialog
        .locator('[role="option"]')
        .evaluateAll((items) => items.filter((item) => item.hasAttribute("tabindex")).length),
    ).toBe(0);

    await input.focus();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: EN.search.clearAria })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: EN.search.closeAria })).toBeFocused();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.getAttribute("role"))).toBe("group");
    await page.keyboard.press("Tab");
    await expect(input).toBeFocused();
  });

  test("stopword-only and single-character queries still return results", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    let { dialog, input } = await openSearch(page, EN.search);
    for (const query of ["how to use", "use", "example"]) {
      await input.fill(query);
      await expect
        .poll(async () => dialog.locator('[role="option"][data-search-option="page"]').count(), {
          timeout: 5_000,
        })
        .toBeGreaterThan(0);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.goto("/zh/docs/", { waitUntil: "networkidle" });
    ({ dialog, input } = await openSearch(page, ZH.search));
    await input.fill("圆");
    await expect(firstPageOption(dialog)).toHaveAttribute(
      "data-url",
      "/zh/docs/foundations/radius/",
    );
  });

  test("Enter while composing or right after compositionend does not open a result", async ({
    page,
  }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog, input } = await openSearch(page, EN.search);
    await input.fill("dialog focus trap");
    await expect(firstPageOption(dialog)).toHaveAttribute("data-url", "/docs/components/dialog/");

    await page.evaluate(() => {
      const node = document.querySelector('[role="dialog"] [role="combobox"]');
      if (!node) throw new Error("missing combobox");
      const fire = (type: string, init: Record<string, unknown>) => {
        node.dispatchEvent(
          new KeyboardEvent(type, {
            bubbles: true,
            cancelable: true,
            ...init,
          } as KeyboardEventInit),
        );
      };
      node.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      fire("keydown", { key: "Enter", code: "Enter", keyCode: 229, which: 229 });
      node.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
      fire("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13 });
    });
    await page.waitForTimeout(60);
    await expect(dialog).toBeVisible();
    expect(page.url()).not.toContain("/docs/components/dialog/");

    await page.waitForTimeout(40);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/$/);
  });

  test("Escape and the shortcut return focus to the trigger", async ({ page }) => {
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: EN.search.triggerLabel });

    const { dialog } = await openSearch(page, EN.search);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.locator("main h1").click();
    const reopened = await openSearch(page, EN.search);
    await page.keyboard.press("Control+k");
    await expect(reopened.dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("reduced motion removes the dialog transitions", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/docs/", { waitUntil: "networkidle" });
    const { dialog } = await openSearch(page, EN.search);
    expect(
      await dialog.evaluate((element) => {
        const style = getComputedStyle(element);
        return style.transitionProperty === "none" || style.transitionDuration === "0s";
      }),
    ).toBe(true);
    expect(
      await dialog.evaluate((element) =>
        element
          .getAnimations({ subtree: true })
          .filter((animation) => {
            const effect = animation.effect as KeyframeEffect | null;
            const target = effect?.target;
            return (
              target instanceof Element &&
              target.tagName !== "INPUT" &&
              Number(effect?.getTiming().duration) > 0
            );
          })
          .map((animation) => animation.constructor.name),
      ),
    ).toEqual([]);
  });
});

test.describe("search panel on mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("fits the viewport with 16px input text and accessible touch targets", async ({ page }) => {
    await page.goto("/zh/docs/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: ZH.search.triggerAria }).click();
    const dialog = page.getByRole("dialog", { name: ZH.search.title });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox", { name: ZH.search.title });
    await expect(input).toBeFocused();
    expect(await input.evaluate((element) => getComputedStyle(element).fontSize)).toBe("16px");

    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(8 - 1);
    expect(box!.y).toBeGreaterThanOrEqual(8 - 1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375 - 8 + 1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(812 - 8 + 1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);

    const chip = dialog.locator('[role="option"][data-search-category="Components"]');
    expect((await chip.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(43.5);

    await input.fill("按钮");
    const button = pageOption(dialog, "/zh/docs/components/button/");
    await expect(button).toBeVisible();
    expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
    await expect(dialog.getByRole("status")).toContainText("条结果");
    expect(
      await dialog
        .getByRole("status")
        .evaluate(
          (element) =>
            element.closest('[aria-hidden="true"]') === null &&
            getComputedStyle(element).display !== "none",
        ),
    ).toBe(true);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/zh\/docs\/components\/button\/$/);
    await expect(dialog).toBeHidden();
  });
});
