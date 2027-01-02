import { expect, test } from "@playwright/test";
import { routeContent } from "./helpers";

test.describe("templates", () => {
  test("index presents the AI Chat template as a card linking to its preview", async ({ page }) => {
    await page.goto("/templates/", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: routeContent("en", "/templates").heading ?? "Templates",
      }),
    ).toBeVisible();
    const card = page.getByRole("link", { name: /AI Chat/ });
    await expect(card).toHaveAttribute("href", "/templates/ai-chat/");
    await expect(
      card.getByRole("heading", { level: 2, name: "AI Chat", exact: true }),
    ).toBeVisible();
    await expect(card).toContainText("Open live template");
    const light = card.locator(".template-shot-light");
    await expect(light).toBeVisible();
    await expect(card.locator(".template-shot-dark")).toBeHidden();
    await expect
      .poll(() => light.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBe(1440);
  });

  test("index thumbnail follows the color theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/templates/", { waitUntil: "networkidle" });
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
    const card = page.getByRole("link", { name: /AI Chat/ });
    await expect(card.locator(".template-shot-light")).toBeHidden();
    const dark = card.locator(".template-shot-dark");
    await expect(dark).toBeVisible();
    await expect
      .poll(() => dark.evaluate((image) => (image as HTMLImageElement).naturalWidth))
      .toBe(1440);
  });

  test(
    "preview embeds the built app, syncs theme and locale, and runs the scripted chat",
    { tag: "@smoke" },
    async ({ page }) => {
      await page.emulateMedia({ colorScheme: "dark" });
      await page.goto("/templates/ai-chat/", { waitUntil: "networkidle" });
      await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
      await expect(page.getByRole("heading", { level: 1, name: "AI Chat template" })).toBeVisible();
      await expect(page.getByRole("link", { name: "Open full screen" })).toHaveAttribute(
        "href",
        "/templates/ai-chat/app/",
      );

      const frame = page.frameLocator("iframe[title='AI Chat template preview']");
      await expect(frame.locator("[data-sidebar-item-id='seed-research']")).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect
        .poll(() => frame.locator("html").evaluate((element) => element.classList.contains("dark")))
        .toBe(true);
      await expect(frame.locator("[data-code-block][data-code-highlighted='true']")).toBeVisible();

      const rail = frame.locator("[data-message-rail]");
      await expect(rail).toBeVisible();
      await expect(frame.locator("[data-message-rail-tick]")).toHaveCount(2);
      await rail.hover();
      await expect(frame.locator("[data-message-rail-preview]")).toHaveAttribute(
        "data-state",
        "open",
      );

      await frame.locator("[data-sidebar-item-id='seed-math']").click();
      await expect(frame.locator(".katex").first()).toBeVisible();

      await frame.locator("[data-sidebar-panel]").getByRole("button", { name: "New chat" }).click();
      const frameBody = frame.locator("body");
      await frameBody.evaluate(() => {
        const w = window as unknown as { __katexErrors?: number };
        w.__katexErrors = 0;
        const observer = new MutationObserver(() => {
          if (document.querySelector(".katex-error")) {
            w.__katexErrors = (w.__katexErrors ?? 0) + 1;
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
      });
      await frame.getByRole("button", { name: "Explain the Gaussian integral" }).click();
      await expect(frame.locator("[data-markdown-pending='math']").first()).toBeVisible();
      await expect(frame.locator(".katex-error")).toHaveCount(0);
      await expect(frame.locator("[data-from='assistant'][data-state='complete']")).toBeVisible({
        timeout: 15_000,
      });
      await expect(frame.locator("[data-markdown-pending='math']")).toHaveCount(0);
      await expect(frame.locator(".katex-display")).toHaveCount(2);
      await expect
        .poll(() =>
          frameBody.evaluate(
            () => (window as unknown as { __katexErrors?: number }).__katexErrors ?? 0,
          ),
        )
        .toBe(0);

      await frame.locator("[data-sidebar-panel]").getByRole("button", { name: "New chat" }).click();
      await frame.getByRole("button", { name: "Show a flowchart of a reply" }).click();
      await expect(frame.locator("[data-from='assistant'][data-state='streaming']")).toBeVisible();
      await expect(frame.locator("[data-markdown-pending='code']")).toBeVisible();
      await expect(frame.locator("figure[role='img']")).toHaveCount(0);
      await expect(frame.locator("[role='alert']")).toHaveCount(0);
      await expect(frame.locator("[data-chat-caret]")).toHaveCount(0);
      await expect(frame.locator("figure[role='img'] svg")).toBeVisible({ timeout: 15_000 });
      await expect(frame.locator("[data-markdown-pending='code']")).toHaveCount(0);
      await expect(frame.locator("[role='alert']")).toHaveCount(0);
    },
  );

  test("settings dialog defaults to System and switches appearance and language persistently", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/templates/ai-chat/app/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.getByRole("button", { name: "Settings" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Settings" })).toBeVisible();
    await expect(dialog.getByRole("radio", { name: "System" })).toBeChecked();
    await expect(dialog.getByRole("button", { name: "Done" })).toHaveCount(0);

    const dark = dialog.getByRole("radio", { name: "Dark" });
    await dialog.getByText("Dark", { exact: true }).click();
    await expect(dark).toBeChecked();
    await expect(dialog.getByRole("radio", { name: "System" })).not.toBeChecked();
    await expect(page.locator("html")).toHaveClass(/dark/);

    const chinese = dialog.getByRole("radio", { name: "简体中文" });
    await dialog.getByText("简体中文", { exact: true }).click();
    await expect(chinese).toBeChecked();
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(dialog.getByRole("heading", { name: "设置" })).toBeVisible();
    await dialog.getByRole("button", { name: "关闭设置" }).click();
    await expect(dialog).toHaveCount(0);

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    await expect(page.getByRole("button", { name: "设置" })).toBeVisible();

    await page.getByRole("button", { name: "设置" }).click();
    const reopened = page.getByRole("dialog");
    await expect(reopened.getByRole("radio", { name: "深色" })).toBeChecked();
    await reopened.getByText("系统", { exact: true }).click();
    await expect(reopened.getByRole("radio", { name: "系统" })).toBeChecked();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("bdesign-template-theme")))
      .toBe("system");
  });

  test("settings typography uses calm roles and neutral segmented controls", async ({ page }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Settings" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const metrics = await dialog.evaluate((element) => {
      const styleOf = (node: Element) => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        return {
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          lineHeight: style.lineHeight,
          color: style.color,
          background: style.backgroundColor,
          boxShadow: style.boxShadow,
          radius: style.borderTopLeftRadius,
          center: rect.top + rect.height / 2,
          left: rect.left,
          right: rect.right,
        };
      };
      const dialogRect = element.getBoundingClientRect();
      const title = element.querySelector("h2") as HTMLElement;
      const close = element.querySelector('button[aria-label="Close settings"]') as HTMLElement;
      const closeIcon = close.querySelector("svg") as SVGElement;
      const labels = Array.from(element.querySelectorAll("fieldset label"));
      const selected = element.querySelector("fieldset label:has(input:checked)") as HTMLElement;
      const track = selected.parentElement as HTMLElement;
      const note = element.querySelector("p") as HTMLElement;
      const titleStyle = styleOf(title);
      const closeStyle = styleOf(closeIcon);
      return {
        title: titleStyle,
        rowLabels: Array.from(element.querySelectorAll("h3")).map(styleOf),
        selected: styleOf(selected),
        unselected: styleOf(labels.find((label) => !label.querySelector("input:checked"))!),
        track: styleOf(track),
        note: styleOf(note),
        notes: element.querySelectorAll("p").length,
        buttons: Array.from(element.querySelectorAll("button")).map(
          (button) => button.getAttribute("aria-label") ?? button.textContent?.trim(),
        ),
        closeCenter: closeStyle.center,
        titleCenter: titleStyle.center,
        iconRightGap: dialogRect.right - closeStyle.right,
        titleLeftGap: titleStyle.left - dialogRect.left,
      };
    });
    expect(metrics.title.fontSize).toBe("16px");
    expect(metrics.title.fontWeight).toBe("700");
    expect(metrics.title.lineHeight).toBe("24px");
    for (const label of metrics.rowLabels) {
      expect(label.fontSize).toBe("14px");
      expect(label.fontWeight).toBe("500");
    }
    expect(metrics.selected.fontSize).toBe("14px");
    expect(metrics.selected.fontWeight).toBe("500");
    expect(metrics.unselected.fontSize).toBe("14px");
    expect(metrics.unselected.fontWeight).toBe("500");
    expect(metrics.selected.background).not.toBe(metrics.track.background);
    expect(metrics.selected.boxShadow).not.toBe("none");
    expect(metrics.selected.radius).toBe("9999px");
    expect(metrics.track.radius).toBe("9999px");
    expect(metrics.note.fontSize).toBe("12px");
    expect(metrics.note.fontWeight).toBe("400");
    expect(metrics.notes).toBe(1);
    expect(metrics.buttons).toEqual(["Close settings", "Reset demo"]);
    expect(Math.abs(metrics.closeCenter - metrics.titleCenter)).toBeLessThanOrEqual(1);
    expect(Math.abs(metrics.iconRightGap - metrics.titleLeftGap)).toBeLessThanOrEqual(2);
  });

  test("work log folds reasoning and tool calls into a quiet summary and reveals flat rows", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const workLog = page.locator("[data-worklog]").first();
    await expect(workLog).toHaveAttribute("data-status", "done");
    const trigger = workLog.locator("button").first();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toContainText("Worked for 3s");
    await expect(trigger).toContainText("2 thoughts · 2 tools");
    expect(await workLog.locator("[data-tool-status-mark]").count()).toBe(0);
    await expect(workLog).not.toContainText("Thought");

    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(workLog).toContainText("Thought");
    await expect(workLog).toContainText(
      "Collect the strongest signals from this week's research notes.",
    );
    await expect(workLog).toContainText("Searched research notes");
    await expect(workLog).toContainText("Queried metrics");
    await expect(workLog.locator("[data-tool-status-mark]")).toHaveCount(0);
    await expect(workLog.locator("button[aria-expanded]")).toHaveCount(4);

    const sources = page.locator("[data-sources]").first();
    const sourcesTrigger = sources.getByRole("button");
    await expect(sourcesTrigger).toContainText("Sources");
    await expect(sourcesTrigger).toContainText("2 sources");
    await expect(sourcesTrigger.locator(":scope > svg")).toHaveCount(1);
  });

  test("message actions are icon buttons with tooltips and copied feedback", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const firstAssistant = page.locator('[data-from="assistant"]').first();
    await firstAssistant.hover();
    const copy = firstAssistant.getByRole("button", { name: "Copy", exact: true });
    await expect(copy).toBeVisible();
    await copy.hover();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toHaveText("Copy");
    const tooltipId = await tooltip.getAttribute("id");
    expect(tooltipId).toBeTruthy();
    await expect(copy).toHaveAttribute("aria-describedby", tooltipId ?? "");
    await copy.click();
    await expect(tooltip).toHaveText("Copied");
    await expect(copy).toHaveAccessibleName("Copy");
    await expect(page.getByText("Copied to clipboard")).toHaveCount(0);

    const lastAssistant = page.locator('[data-from="assistant"]').last();
    await lastAssistant.hover();
    const regenerate = lastAssistant.getByRole("button", { name: "Regenerate" });
    await expect(regenerate).toBeVisible();
    await regenerate.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Regenerate");
  });

  test("row action menu restores focus on keyboard close but not after pointer outside click", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const row = page.locator("[data-sidebar-item-id='seed-math']");
    const more = page.getByRole("button", { name: "Actions for Gaussian integral" });
    await row.hover();
    await more.click();
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(more).toBeFocused();

    await row.hover();
    await more.click();
    await expect(page.getByRole("menu")).toBeVisible();
    const nav = page.locator("nav[aria-label]");
    const navBox = await nav.boundingBox();
    expect(navBox).not.toBeNull();
    if (navBox) {
      await page.mouse.click(navBox.x + navBox.width / 2, navBox.y + navBox.height / 2);
    }
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(more).not.toBeFocused();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test("long conversation lists scroll behind an edge fade on borderless chrome", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const now = Date.now();
      const conversations = Array.from({ length: 28 }, (_, index) => ({
        id: `long-${index}`,
        title: `Conversation ${index + 1} with a deliberately long descriptive title that must truncate`,
        createdAt: now - index * 1000,
        updatedAt: now - index * 1000,
        messages: [],
      }));
      window.localStorage.setItem(
        "bdesign-template-ai-chat:v1",
        JSON.stringify({
          conversations,
          activeId: "long-0",
          model: "chat",
          effort: "medium",
        }),
      );
    });
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const chrome = await page.evaluate(() => {
      const aside = document.querySelector("aside");
      const header = document.querySelector("header");
      const nav = document.querySelector("nav[aria-label]");
      const panel = document.querySelector("[data-sidebar-panel]") as HTMLElement;
      const collapse = document.querySelector("[data-sidebar-collapse]") as HTMLElement;
      const shell = aside?.getBoundingClientRect();
      return {
        asideBorder: aside ? getComputedStyle(aside).borderRightWidth : null,
        headerBorder: header ? getComputedStyle(header).borderBottomWidth : null,
        overflow: nav ? nav.scrollHeight > nav.clientHeight : false,
        timeline: nav ? getComputedStyle(nav).getPropertyValue("animation-timeline") : null,
        panelWidth: panel.getBoundingClientRect().width,
        shellWidth: shell?.width ?? 0,
        collapseRight: collapse?.getBoundingClientRect().right ?? Infinity,
        navHorizontalOverflow: nav ? nav.scrollWidth > nav.clientWidth : false,
      };
    });
    expect(chrome.asideBorder).toBe("0px");
    expect(chrome.headerBorder).toBe("0px");
    expect(chrome.overflow).toBe(true);
    expect(chrome.timeline).toContain("scroll");
    expect(chrome.panelWidth).toBe(chrome.shellWidth);
    expect(chrome.collapseRight).toBeLessThanOrEqual(chrome.shellWidth);
    expect(chrome.navHorizontalOverflow).toBe(false);
    await expect(page.getByRole("button", { name: "Hide sidebar" })).toBeVisible();

    const maskMid = await page.evaluate(async () => {
      const nav = document.querySelector("nav[aria-label]") as HTMLElement;
      nav.scrollTop = Math.round((nav.scrollHeight - nav.clientHeight) / 2);
      await new Promise((resolve) => requestAnimationFrame(() => resolve(null)));
      return getComputedStyle(nav).maskImage || getComputedStyle(nav).webkitMaskImage;
    });
    expect(maskMid).toContain("28px");

    const row = page.locator("[data-sidebar-item-id='long-1']");
    const rowTitle = row.locator(".bd-sidebar-item-title");
    const rowTrack = row.locator(".bd-sidebar-item-title-track");
    const rowItem = row.locator("xpath=..");
    await expect(rowTrack).toHaveAttribute("data-overflowing", "true");
    await expect
      .poll(() => rowTitle.evaluate((el) => getComputedStyle(el).maskImage))
      .toContain("linear-gradient");
    const typography = await page.evaluate(() => {
      const title = document.querySelector(
        "[data-sidebar-item-id='long-1'] .bd-sidebar-item-title",
      ) as HTMLElement;
      const activeTitle = document.querySelector(
        "[data-sidebar-item-id='long-0'] .bd-sidebar-item-title",
      ) as HTMLElement;
      const newChat = [...document.querySelectorAll("button")].find((button) =>
        button.textContent?.includes("New chat"),
      ) as HTMLElement;
      const settings = [...document.querySelectorAll("button")].find((button) =>
        button.textContent?.includes("Settings"),
      ) as HTMLElement;
      const activeRow = document.querySelector("[data-sidebar-item-id='long-0']")
        ?.parentElement as HTMLElement;
      return {
        titleSize: getComputedStyle(title).fontSize,
        titleWeight: getComputedStyle(title).fontWeight,
        newChatSize: getComputedStyle(newChat).fontSize,
        newChatWeight: getComputedStyle(newChat).fontWeight,
        settingsWeight: getComputedStyle(settings).fontWeight,
        newChatBg: getComputedStyle(newChat).backgroundColor,
        activeBg: getComputedStyle(activeRow).backgroundColor,
        titleColor: getComputedStyle(title).color,
        activeTitleColor: getComputedStyle(activeTitle).color,
        newChatColor: getComputedStyle(newChat).color,
        settingsColor: getComputedStyle(settings).color,
      };
    });
    expect(typography.titleSize).toBe("14px");
    expect(typography.titleWeight).toBe("400");
    expect(typography.newChatSize).toBe("14px");
    expect(typography.newChatWeight).toBe("400");
    expect(typography.newChatWeight).toBe(typography.titleWeight);
    expect(typography.settingsWeight).toBe("400");
    expect(typography.newChatBg).toBe("rgba(0, 0, 0, 0)");
    expect(typography.newChatBg).not.toBe(typography.activeBg);
    expect(typography.titleColor).toBe(typography.newChatColor);
    expect(typography.titleColor).toBe(typography.settingsColor);
    expect(typography.titleColor).not.toBe(typography.activeTitleColor);

    const alphaOf = (color: string) => Number(color.match(/\/\s*([\d.]+)\)/)?.[1] ?? 1);
    const newChat = page.getByRole("button", { name: "New chat" });
    expect(
      alphaOf(
        await newChat.evaluate((element) => getComputedStyle(element, "::after").backgroundColor),
      ),
    ).toBe(0);
    await newChat.hover();
    await expect
      .poll(async () =>
        alphaOf(
          await newChat.evaluate((element) => getComputedStyle(element, "::after").backgroundColor),
        ),
      )
      .toBeGreaterThan(0.02);
    await page.mouse.move(900, 500);

    await row.hover();
    await expect
      .poll(() => rowTitle.evaluate((el) => getComputedStyle(el).color))
      .toBe(typography.activeTitleColor);
    await expect
      .poll(() => rowItem.evaluate((el) => getComputedStyle(el).backgroundColor))
      .toBe(typography.activeBg);
    await expect
      .poll(() => rowTrack.evaluate((el) => getComputedStyle(el).animationName))
      .toContain("bd-sidebar-item-marquee");
    const firstTransform = await rowTrack.evaluate((el) => getComputedStyle(el).transform);
    await page.waitForTimeout(300);
    const nextTransform = await rowTrack.evaluate((el) => getComputedStyle(el).transform);
    expect(nextTransform).not.toBe(firstTransform);
    await page.mouse.move(900, 500);
    await expect
      .poll(() => rowTrack.evaluate((el) => getComputedStyle(el).animationName))
      .toBe("none");
  });

  test("sidebar collapses into an icon rail and expands with persisted state", async ({ page }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const app = page.locator(".template-app");
    const shell = page.locator("[data-sidebar-open]");
    const aside = page.locator("aside");
    const rail = page.locator("[data-sidebar-rail]");
    const panel = page.locator("[data-sidebar-panel]");
    const edge = page.locator("[data-sidebar-edge]");
    const edgeVar = () =>
      app.evaluate((el) => getComputedStyle(el).getPropertyValue("--bd-sidebar-edge").trim());
    await expect(shell).toHaveAttribute("data-sidebar-open", "true");
    await expect.poll(() => aside.evaluate((el) => el.getBoundingClientRect().width)).toBe(272);
    await expect(panel).toHaveAttribute("data-open", "true");
    await expect.poll(edgeVar).toBe("272px");
    await expect(edge).toHaveCSS("transform", "matrix(1, 0, 0, 1, 272, 0)");
    await expect(rail).toBeHidden();
    await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
    await expect(page.getByRole("separator", { name: "Resize sidebar" })).toHaveCount(1);

    await page.evaluate(() => {
      const w = window as unknown as { __flipAnimations?: number; __flipDuration?: number };
      w.__flipAnimations = 0;
      w.__flipDuration = 0;
      const original = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        w.__flipAnimations = (w.__flipAnimations ?? 0) + 1;
        const options = args[1];
        if (options && typeof options === "object" && "duration" in options) {
          w.__flipDuration = Number(options.duration);
        }
        return original.apply(this, args);
      };
    });

    await page.getByRole("button", { name: "Hide sidebar" }).click();
    await expect(shell).toHaveAttribute("data-sidebar-open", "false");
    await expect(page.getByRole("button", { name: "Show sidebar" })).toBeVisible();
    await expect(rail).toBeVisible();
    await expect(panel).toHaveAttribute("data-open", "false");
    await expect(panel).toHaveAttribute("aria-hidden", "true");
    await expect.poll(() => panel.evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
    await expect.poll(() => rail.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    await expect.poll(edgeVar).toBe("56px");
    await expect(edge).toHaveCSS("transform", "matrix(1, 0, 0, 1, 56, 0)");
    await expect
      .poll(() => aside.evaluate((el) => getComputedStyle(el).clipPath))
      .toContain("56px");
    await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
    await expect(page.getByRole("separator", { name: "Resize sidebar" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "New chat" })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { __flipAnimations?: number }).__flipAnimations ?? 0,
        ),
      )
      .toBeGreaterThan(0);
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __flipDuration?: number }).__flipDuration ?? 0),
      )
      .toBeGreaterThan(200);
    await expect(page.getByRole("button", { name: "Show sidebar" })).toBeFocused();

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("[data-sidebar-open]")).toHaveAttribute("data-sidebar-open", "false");
    await expect(page.getByRole("button", { name: "Show sidebar" })).toBeVisible();
    await expect(page.locator("[data-sidebar-rail]")).toBeVisible();
    await expect(page.locator("[data-sidebar-panel]")).toBeHidden();
    await expect(page.locator("[data-sidebar-edge]")).toHaveCSS(
      "transform",
      "matrix(1, 0, 0, 1, 56, 0)",
    );
    const logoMark = page.locator('[data-rail-logo="mark"]');
    const logoToggle = page.locator('[data-rail-logo="toggle"]');
    const showButton = page.getByRole("button", { name: "Show sidebar" });
    const newChatButton = page.getByRole("button", { name: "New chat" });
    const showBox = await showButton.boundingBox();
    const newChatBox = await newChatButton.boundingBox();
    expect(showBox?.width).toBe(newChatBox?.width);
    expect(showBox?.height).toBe(newChatBox?.height);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const hide = document.querySelector("[data-sidebar-collapse] svg")?.innerHTML;
          const show = document.querySelector('[data-rail-logo="toggle"] svg')?.innerHTML;
          return Boolean(hide) && hide === show;
        }),
      )
      .toBe(true);
    await expect(logoMark).toHaveCSS("opacity", "1");
    await expect(logoToggle).toHaveCSS("opacity", "0");
    await page.getByRole("button", { name: "Show sidebar" }).hover();
    await expect(logoMark).toHaveCSS("opacity", "0");
    await expect(logoToggle).toHaveCSS("opacity", "1");
    await expect(page.getByRole("tooltip")).toHaveText("Show sidebar");
    await page.mouse.move(640, 400);

    await page.getByRole("button", { name: "Show sidebar" }).click();
    await expect(page.locator("[data-sidebar-open]")).toHaveAttribute("data-sidebar-open", "true");
    await expect
      .poll(() => page.locator("aside").evaluate((el) => el.getBoundingClientRect().width))
      .toBe(272);
    await expect
      .poll(() =>
        page
          .locator(".template-app")
          .evaluate((el) => getComputedStyle(el).getPropertyValue("--bd-sidebar-edge").trim()),
      )
      .toBe("272px");
    await expect
      .poll(() =>
        page.locator("[data-sidebar-panel]").evaluate((el) => getComputedStyle(el).opacity),
      )
      .toBe("1");
    await expect(page.locator("[data-sidebar-rail]")).toBeHidden();
    await expect(page.getByRole("button", { name: "Hide sidebar" })).toBeFocused();
  });

  test("sidebar edge resizes by keyboard and drag, persists width, and highlights along Y", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const aside = page.locator("aside");
    const handle = page.getByRole("separator", { name: "Resize sidebar" });
    await expect(handle).toHaveAttribute("aria-valuenow", "272");

    const edge = await handle.evaluate((el) => {
      const after = getComputedStyle(el, "::after");
      return {
        afterBackground: after.backgroundImage,
        afterOpacity: after.opacity,
        afterFilter: after.filter,
        afterShadow: after.boxShadow,
      };
    });
    expect(edge.afterBackground).toContain("linear-gradient");
    expect(edge.afterOpacity).toBe("0");
    expect(edge.afterFilter).toBe("none");
    expect(edge.afterShadow).toBe("none");

    const box = await handle.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.25);
      const highlighted = await handle.evaluate((el) => ({
        y: el.style.getPropertyValue("--bd-sidebar-highlight-y"),
        opacity: getComputedStyle(el, "::after").opacity,
      }));
      expect(Number.parseFloat(highlighted.y)).toBeGreaterThan(15);
      expect(Number.parseFloat(highlighted.y)).toBeLessThan(35);
      await expect
        .poll(() => handle.evaluate((el) => Number(getComputedStyle(el, "::after").opacity)))
        .toBeGreaterThan(0.5);
    }

    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await expect(handle).toHaveAttribute("aria-valuenow", "288");
    await expect.poll(() => aside.evaluate((el) => el.getBoundingClientRect().width)).toBe(288);
    await expect
      .poll(() =>
        page.locator("[data-sidebar-edge]").evaluate((el) => getComputedStyle(el).transform),
      )
      .toBe("matrix(1, 0, 0, 1, 288, 0)");

    const dragBox = await handle.boundingBox();
    expect(dragBox).not.toBeNull();
    if (dragBox) {
      await page.mouse.move(dragBox.x + dragBox.width / 2, dragBox.y + 200);
      await page.mouse.down();
      await page.mouse.move(dragBox.x + dragBox.width / 2 + 40, dragBox.y + 200, { steps: 4 });
      await page.mouse.up();
    }
    await expect
      .poll(async () => Number(await handle.getAttribute("aria-valuenow")))
      .toBeGreaterThan(280);
    const resized = Number(await handle.getAttribute("aria-valuenow"));
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.getByRole("separator", { name: "Resize sidebar" })).toHaveAttribute(
      "aria-valuenow",
      String(resized),
    );
  });

  test("long sidebar titles keep the fade but stay still under reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const now = Date.now();
      window.localStorage.setItem(
        "bdesign-template-ai-chat:v1",
        JSON.stringify({
          conversations: [
            {
              id: "long-motion",
              title: "A very long conversation title that needs a calm static treatment",
              createdAt: now,
              updatedAt: now,
              messages: [],
            },
          ],
          activeId: "long-motion",
          model: "chat",
          effort: "medium",
        }),
      );
    });
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const row = page.locator("[data-sidebar-item-id='long-motion']");
    const track = row.locator(".bd-sidebar-item-title-track");
    const title = row.locator(".bd-sidebar-item-title");
    await expect(track).toHaveAttribute("data-overflowing", "true");
    await expect
      .poll(() => title.evaluate((el) => getComputedStyle(el).maskImage))
      .toContain("linear-gradient");
    await row.hover();
    await expect(row).toBeVisible();
    await expect
      .poll(() => track.evaluate((el) => getComputedStyle(el).animationName))
      .toBe("none");
    await expect.poll(() => track.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  });

  test("inline rename edits the row in place and supports Enter, Escape and blur", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const row = page.locator("[data-sidebar-item-id='seed-research']");
    const openRename = async () => {
      await row.hover();
      await page
        .getByRole("button", { name: /Actions for/ })
        .first()
        .click();
      await page.getByRole("menuitem", { name: "Rename" }).click();
      const input = page.getByRole("textbox", { name: "Conversation name" });
      await expect(input).toBeFocused();
      return input;
    };

    const rowBox = await row.boundingBox();
    let input = await openRename();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(input).toHaveValue("Weekly research digest");
    expect(
      await input.evaluate(
        (element) =>
          (element as HTMLInputElement).selectionStart === 0 &&
          (element as HTMLInputElement).selectionEnd === "Weekly research digest".length,
      ),
    ).toBe(true);
    const inputBox = await input.boundingBox();
    expect(inputBox?.height).toBe(rowBox?.height);

    await page.keyboard.type("Quarterly notes");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("textbox", { name: "Conversation name" })).toHaveCount(0);
    await expect(row).toHaveText("Quarterly notes");
    await expect(row).toBeFocused();
    await expect(page.locator("h1")).toHaveText("Quarterly notes");

    input = await openRename();
    await page.keyboard.type("Discard me");
    await page.keyboard.press("Escape");
    await expect(row).toHaveText("Quarterly notes");
    await expect(row).toBeFocused();

    input = await openRename();
    await page.keyboard.type("Blurred title");
    await page.getByRole("region", { name: "Conversation" }).click({ position: { x: 8, y: 8 } });
    await expect(row).toHaveText("Blurred title");
    await expect(page.locator("h1")).toHaveText("Blurred title");

    await row.dblclick();
    input = page.getByRole("textbox", { name: "Conversation name" });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("Blurred title");
    await page.keyboard.type("Double click edit");
    await page.keyboard.press("Enter");
    await expect(row).toHaveText("Double click edit");

    await row.focus();
    await page.keyboard.press("F2");
    input = page.getByRole("textbox", { name: "Conversation name" });
    await expect(input).toBeFocused();
    await page.keyboard.type("F2 edit");
    await page.keyboard.press("Enter");
    await expect(row).toHaveText("F2 edit");
  });

  test("delete asks for confirmation before removing a conversation", async ({ page }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const row = page.locator("[data-sidebar-item-id='seed-math']");
    const openDelete = async () => {
      await row.hover();
      await page.getByRole("button", { name: "Actions for Gaussian integral" }).click();
      await page.getByRole("menuitem", { name: "Delete" }).click();
      const dialog = page.getByRole("dialog", { name: "Delete chat?" });
      await expect(dialog).toBeVisible();
      return dialog;
    };

    let dialog = await openDelete();
    await expect(dialog).toContainText("“Gaussian integral” will be permanently deleted");
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
    const closeMetrics = await dialog.evaluate((element) => {
      const title = element.querySelector("h2") as HTMLElement;
      const close = element.querySelector(
        'button[aria-label="Close delete confirmation"]',
      ) as HTMLElement;
      const icon = close.querySelector("svg") as SVGElement;
      const iconRect = icon.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();
      const closeRect = close.getBoundingClientRect();
      const dialogRect = element.getBoundingClientRect();
      return {
        titleCenter: titleRect.top + titleRect.height / 2,
        closeCenter: closeRect.top + closeRect.height / 2,
        iconRightGap: dialogRect.right - iconRect.right,
        titleLeftGap: titleRect.left - dialogRect.left,
      };
    });
    expect(Math.abs(closeMetrics.titleCenter - closeMetrics.closeCenter)).toBeLessThanOrEqual(1);
    expect(Math.abs(closeMetrics.iconRightGap - closeMetrics.titleLeftGap)).toBeLessThanOrEqual(2);
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(row).toBeVisible();

    dialog = await openDelete();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(row).toBeVisible();

    dialog = await openDelete();
    await dialog.getByRole("button", { name: "Delete chat" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(row).toHaveCount(0);
    await expect(page.getByText("Deleted “Gaussian integral”")).toBeVisible();
  });

  test("scrolling content passes under a progressive top blur", async ({ page }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=dark", { waitUntil: "networkidle" });
    const region = page.getByRole("region", { name: "Conversation" });
    await region.evaluate((element) => {
      element.scrollTop = 420;
    });
    const layout = await page.evaluate(() => {
      const chat = document.querySelector(".template-chat") as HTMLElement;
      const header = chat.querySelector("header") as HTMLElement;
      const region = chat.querySelector('[role="region"]') as HTMLElement;
      const fade = chat.querySelector('[data-part="progressive-blur"]') as HTMLElement;
      const layers = Array.from(chat.querySelectorAll('[data-part="progressive-blur-layer"]'));
      const scrim = chat.querySelector('[data-part="progressive-blur-scrim"]') as HTMLElement;
      return {
        chatPosition: getComputedStyle(chat).position,
        headerPosition: getComputedStyle(header).position,
        headerZ: Number(getComputedStyle(header).zIndex),
        fadeZ: Number(getComputedStyle(fade).zIndex),
        fadeHeight: parseFloat(getComputedStyle(fade).height),
        fadePointerEvents: getComputedStyle(fade).pointerEvents,
        fadeInsideRegion: region.contains(fade),
        fadePosition: getComputedStyle(fade).position,
        fadePlacement: fade.getAttribute("data-placement"),
        fadeTop: fade.getBoundingClientRect().top,
        fadeRight: fade.getBoundingClientRect().right,
        regionTop: region.getBoundingClientRect().top,
        regionRight: region.getBoundingClientRect().right,
        regionPaddingRight: Number.parseFloat(getComputedStyle(region).paddingRight),
        regionScrollbarWidth: region.offsetWidth - region.clientWidth,
        headerBottom: header.getBoundingClientRect().bottom,
        scrolled: region.scrollTop,
        blurs: layers.map((layer) => getComputedStyle(layer).backdropFilter),
        masks: layers.map((layer) => getComputedStyle(layer).maskImage),
        scrim: getComputedStyle(scrim).backgroundImage,
      };
    });
    expect(layout.chatPosition).toBe("relative");
    expect(layout.headerPosition).toBe("absolute");
    expect(layout.headerZ).toBeGreaterThan(layout.fadeZ);
    expect(layout.fadeHeight).toBe(88);
    expect(layout.fadePointerEvents).toBe("none");
    expect(layout.fadeInsideRegion).toBe(true);
    expect(layout.fadePosition).toBe("sticky");
    expect(layout.fadePlacement).toBe("sticky");
    expect(Math.abs(layout.fadeTop - layout.regionTop)).toBeLessThanOrEqual(1);
    // The blur halts at the scroll region's content box, before the scrollbar gutter.
    expect(layout.fadeRight).toBeLessThanOrEqual(
      layout.regionRight - layout.regionPaddingRight - layout.regionScrollbarWidth + 1,
    );
    expect(layout.regionTop).toBe(0);
    expect(layout.headerBottom).toBe(56);
    expect(layout.scrolled).toBeGreaterThan(0);
    expect(layout.blurs).toEqual([
      "blur(0.5px)",
      "blur(1px)",
      "blur(2px)",
      "blur(4px)",
      "blur(8px)",
    ]);
    expect(layout.masks.every((mask) => mask.includes("linear-gradient"))).toBe(true);
    expect(layout.scrim).toContain("linear-gradient");
  });

  test("composer keeps a leading options button, an external model picker and quiet ghost states", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const send = page.getByRole("button", { name: "Send" });
    const options = page.getByRole("button", { name: "Composer options" });
    const model = page.getByRole("button", { name: "Model and effort: Chat · Medium" });
    await expect(send).toBeDisabled();
    await expect(send).toHaveClass(/disabled:bg-surface-muted/);
    await expect(options).toBeVisible();
    await expect(options).toHaveClass(/text-content-navigation/);
    await expect(options).not.toHaveClass(/bg-surface-raised/);
    await expect(model).toBeVisible();
    await expect(model).toHaveClass(/text-label-md/);
    await expect(model).toHaveClass(/text-content-navigation/);
    await expect(model).not.toHaveClass(/bg-surface-raised/);

    const alphaOf = (color: string) => Number(color.match(/\/\s*([\d.]+)\)/)?.[1] ?? 1);
    const resting = await options.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        background: style.backgroundColor,
        stateLayer: getComputedStyle(element, "::after").backgroundColor,
        fontSize: style.fontSize,
        height: element.getBoundingClientRect().height,
      };
    });
    expect(resting.background).toBe("rgba(0, 0, 0, 0)");
    expect(alphaOf(resting.stateLayer)).toBe(0);
    expect(resting.height).toBeCloseTo(40, 0);

    const modelStyle = await model.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        background: style.backgroundColor,
        stateLayer: getComputedStyle(element, "::after").backgroundColor,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        height: element.getBoundingClientRect().height,
      };
    });
    expect(modelStyle.background).toBe("rgba(0, 0, 0, 0)");
    expect(alphaOf(modelStyle.stateLayer)).toBe(0);
    expect(modelStyle.fontSize).toBe("14px");
    expect(modelStyle.fontWeight).toBe("500");
    expect(modelStyle.height).toBeCloseTo(40, 0);
    const modelLabel = await model.evaluate((element) => {
      const label = element.querySelector("span") as HTMLElement;
      const rect = element.getBoundingClientRect();
      return {
        width: rect.width,
        truncates: label.scrollWidth > label.clientWidth + 1,
      };
    });
    expect(modelLabel.width).toBeGreaterThan(100);
    expect(modelLabel.truncates).toBe(false);

    await options.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Composer options");
    await expect
      .poll(async () =>
        alphaOf(
          await options.evaluate((element) => getComputedStyle(element, "::after").backgroundColor),
        ),
      )
      .toBeGreaterThan(0.02);

    const metrics = await page.evaluate(() => {
      const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
      const textarea = document.querySelector('[data-part="shell"] textarea') as HTMLElement;
      const send = document.querySelector(
        '[data-part="shell"] button[type="submit"]',
      ) as HTMLElement;
      const leading = document.querySelector('[data-part="leading"] button') as HTMLElement;
      const model = document.querySelector(
        '[data-part="shell"] button[aria-label^="Model and effort"]',
      ) as HTMLElement;
      const shellRect = shell.getBoundingClientRect();
      const textareaRect = textarea.getBoundingClientRect();
      const sendRect = send.getBoundingClientRect();
      const leadingRect = leading.getBoundingClientRect();
      const modelRect = model.getBoundingClientRect();
      const shellStyle = getComputedStyle(shell);
      const form = shell.closest("form") as HTMLElement;
      const lane = form.parentElement as HTMLElement;
      const laneStyle = getComputedStyle(lane);
      return {
        shellHeight: shellRect.height,
        shellWidth: shellRect.width,
        radius: shellStyle.borderTopLeftRadius,
        paddingTop: shellStyle.paddingTop,
        paddingLeft: shellStyle.paddingLeft,
        shellBackground: shellStyle.backgroundColor,
        formPointerEvents: getComputedStyle(form).pointerEvents,
        lanePointerEvents: laneStyle.pointerEvents,
        laneBackground: laneStyle.backgroundImage,
        laneBackgroundColor: laneStyle.backgroundColor,
        textareaBottom: textareaRect.bottom,
        sendBottom: sendRect.bottom,
        leadingBottom: leadingRect.bottom,
        modelBottom: modelRect.bottom,
        leadingLeft: leadingRect.left,
        textareaLeft: textareaRect.left,
        modelLeft: modelRect.left,
        sendLeft: sendRect.left,
        sendHeight: sendRect.height,
        textareaHeight: textareaRect.height,
      };
    });
    expect(metrics.shellWidth).toBeGreaterThan(512);
    expect(metrics.shellHeight).toBeCloseTo(62, 0);
    expect(metrics.radius).toBe("24px");
    expect(metrics.paddingTop).toBe("10px");
    expect(metrics.paddingLeft).toBe("12px");
    expect(metrics.textareaHeight).toBe(40);
    expect(metrics.sendHeight).toBe(40);
    expect(metrics.leadingLeft).toBeLessThan(metrics.textareaLeft);
    expect(metrics.textareaLeft).toBeLessThan(metrics.modelLeft);
    expect(metrics.modelLeft).toBeLessThan(metrics.sendLeft);
    expect(Math.abs(metrics.textareaBottom - metrics.sendBottom)).toBeLessThanOrEqual(1);
    expect(Math.abs(metrics.leadingBottom - metrics.sendBottom)).toBeLessThanOrEqual(1);
    expect(Math.abs(metrics.modelBottom - metrics.sendBottom)).toBeLessThanOrEqual(1);
    expect(metrics.formPointerEvents).toBe("none");
    expect(metrics.lanePointerEvents).toBe("none");
    expect(metrics.laneBackgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(metrics.laneBackground).toContain("linear-gradient");
    expect(metrics.laneBackground).toMatch(/transparent|rgba\(0, 0, 0, 0\)/);
    expect(metrics.shellBackground).not.toBe("rgba(0, 0, 0, 0)");
    await expect(page.locator('[data-part="shell"]')).toHaveClass(/bg-surface-default/);
    await expect(page.locator('[data-part="shell"]')).toHaveClass(/rounded-3xl/);
    await expect(page.locator('[data-part="shell"]')).toHaveClass(/pointer-events-auto/);

    await page.mouse.move(600, 200);
    await options.click();
    const menu = page.getByRole("menu", { name: "Composer options" });
    await expect(menu).toBeVisible();
    const menuGeometry = await menu.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const trigger = document
        .querySelector('[data-part="leading"] button')
        ?.getBoundingClientRect() as DOMRect;
      return { top: rect.top, bottom: rect.bottom, triggerTop: trigger.top };
    });
    expect(menuGeometry.bottom).toBeLessThanOrEqual(menuGeometry.triggerTop);
    await expect(menu.getByRole("menuitem")).toHaveCount(1);
    await expect(menu.getByRole("menuitem", { name: "Attach a file" })).toBeVisible();
    await menu.getByRole("menuitem", { name: "Attach a file" }).click();
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Remove brief.pdf" })).toBeVisible();
    await expect(send).toBeEnabled();
    await expect(options).toBeFocused();

    await model.click();
    const modelMenu = page.getByRole("menu", { name: "Model and effort" });
    await expect(modelMenu).toBeVisible();
    await expect(modelMenu.getByRole("menuitemradio", { name: "Chat" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(modelMenu.getByRole("menuitemradio", { name: "Medium" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await modelMenu.getByRole("menuitemradio", { name: "Pro" }).click();
    await expect(modelMenu.getByRole("menuitemradio", { name: "Pro" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(modelMenu).toBeVisible();
    await modelMenu.getByRole("menuitemradio", { name: "High" }).click();
    await expect(modelMenu.getByRole("menuitemradio", { name: "High" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page.getByRole("button", { name: "Model and effort: Pro · High" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modelMenu).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Model and effort: Pro · High" })).toBeFocused();
  });

  test("long wrapping composer text never crashes or oscillates and stays capped at five lines", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const textarea = page.getByRole("textbox", { name: "Message" });
    const shell = page.locator('[data-part="shell"]');
    // Wraps in the inline text column (about 492px) but fits on one line when stacked (about 718px).
    const unstable = "暗示冬奥请问附近请问".repeat(4);
    await textarea.click();
    await page.keyboard.insertText(unstable);
    await expect(shell).toHaveAttribute("data-multiline", "true");
    await expect(textarea).toHaveValue(unstable);
    await page.waitForTimeout(300);
    await expect(shell).toHaveAttribute("data-multiline", "true");
    await expect(shell).toHaveCount(1);
    await expect(shell).toHaveJSProperty("tagName", "DIV");
    expect(errors).toEqual([]);

    const longUrl = `https://example.com/${"a".repeat(160)}`;
    await textarea.fill(longUrl);
    const wrapped = await textarea.evaluate((node) => ({
      clientWidth: node.clientWidth,
      scrollWidth: node.scrollWidth,
      overflowX: getComputedStyle(node).overflowX,
      bodyOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(wrapped.scrollWidth).toBeLessThanOrEqual(wrapped.clientWidth + 1);
    expect(wrapped.overflowX).toBe("hidden");
    expect(wrapped.bodyOverflow).toBeLessThanOrEqual(0);

    const manyLines = Array.from({ length: 12 }, (_, index) => `第${index + 1}行：长文本`).join(
      "\n",
    );
    await textarea.fill(manyLines);
    const metrics = await textarea.evaluate((node) => {
      const style = getComputedStyle(node);
      const shell = node.closest('[data-part="shell"]') as HTMLElement;
      return {
        height: node.getBoundingClientRect().height,
        scrollHeight: node.scrollHeight,
        clientHeight: node.clientHeight,
        lineHeight: Number.parseFloat(style.lineHeight),
        paddingY: Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom),
        overflowY: style.overflowY,
        scrollbarWidth: style.scrollbarWidth,
        shellHeight: shell.getBoundingClientRect().height,
        animations: shell.getAnimations().length,
      };
    });
    const fiveLines = metrics.lineHeight * 5 + metrics.paddingY;
    expect(metrics.height).toBeLessThanOrEqual(fiveLines + 1);
    expect(metrics.height).toBeGreaterThanOrEqual(fiveLines - 1);
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
    expect(metrics.overflowY).toBe("auto");
    expect(metrics.scrollbarWidth).toBe("thin");
    expect(metrics.animations).toBe(0);
    expect(metrics.shellHeight).toBeLessThanOrEqual(fiveLines + 70);
    expect(errors).toEqual([]);
  });

  test("composer shell aligns with the transcript column at every width and fades only its scrolled top", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    for (const width of [1440, 1024, 820, 600]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(120);
      const bounds = await page.evaluate(() => {
        const region = document.querySelector('[role="region"]') as HTMLElement;
        const inner = region.firstElementChild?.firstElementChild as HTMLElement;
        const column = inner.querySelector(".max-w-3xl") as HTMLElement;
        const columnStyle = getComputedStyle(column);
        const columnRect = column.getBoundingClientRect();
        const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
        const shellRect = shell.getBoundingClientRect();
        return {
          textLeft: columnRect.left + Number.parseFloat(columnStyle.paddingLeft),
          textRight: columnRect.right - Number.parseFloat(columnStyle.paddingRight),
          shellLeft: shellRect.left,
          shellRight: shellRect.right,
        };
      });
      expect(Math.abs(bounds.shellLeft - bounds.textLeft), `left at ${width}`).toBeLessThanOrEqual(
        1,
      );
      expect(
        Math.abs(bounds.shellRight - bounds.textRight),
        `right at ${width}`,
      ).toBeLessThanOrEqual(1);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    const textarea = page.getByRole("textbox", { name: "Message" });
    await textarea.fill(
      Array.from({ length: 12 }, (_, index) => `第${index + 1}行：长文本`).join("\n"),
    );
    await textarea.evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });
    await expect(textarea).toHaveAttribute("data-scrolled", "true");
    const scrolled = await textarea.evaluate((node) => ({
      scrollTop: node.scrollTop,
      maskImage: getComputedStyle(node).maskImage,
    }));
    expect(scrolled.scrollTop).toBeGreaterThan(0);
    expect(scrolled.maskImage).toContain("linear-gradient");
    expect(scrolled.maskImage).toContain("24px");
    await textarea.evaluate((node) => {
      node.scrollTop = 0;
    });
    await expect(textarea).not.toHaveAttribute("data-scrolled");
    await expect
      .poll(() => textarea.evaluate((node) => getComputedStyle(node).maskImage))
      .toBe("none");
  });

  test("composer stacks rows when multiline and leaves transcript actions clickable", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const region = page.getByRole("region", { name: "Conversation" });
    await region.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    const textarea = page.getByRole("textbox", { name: "Message" });
    await textarea.click();
    await page.keyboard.type("Line one");
    for (const line of [
      "Line two",
      "Line three",
      "Line four",
      "Line five",
      "Line six",
      "Line seven",
      "Line eight",
    ]) {
      await page.keyboard.press("Shift+Enter");
      await page.keyboard.type(line);
    }
    const shell = page.locator('[data-part="shell"]');
    await expect(shell).toHaveAttribute("data-multiline", "true");
    await expect
      .poll(() => shell.evaluate((element) => element.getAnimations().length), { timeout: 2000 })
      .toBe(0);
    const layout = await page.evaluate(() => {
      const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
      const row = document.querySelector('[data-part="input-row"]') as HTMLElement;
      const textarea = shell.querySelector("textarea") as HTMLElement;
      const leading = document.querySelector('[data-part="leading"] button') as HTMLElement;
      const model = shell.querySelector('button[aria-label^="Model and effort"]') as HTMLElement;
      const send = shell.querySelector('button[type="submit"]') as HTMLElement;
      const rect = (element: HTMLElement) => element.getBoundingClientRect();
      return {
        areas: getComputedStyle(row).gridTemplateAreas,
        textLeft: rect(textarea).left,
        leadingLeft: rect(leading).left,
        textBottom: rect(textarea).bottom,
        leadingTop: rect(leading).top,
        modelBottom: rect(model).bottom,
        sendBottom: rect(send).bottom,
        leadingBottom: rect(leading).bottom,
        shellHeight: rect(shell).height,
      };
    });
    expect(layout.areas).toContain("leading");
    expect(layout.areas).toContain("text");
    expect(layout.areas).toContain("tools");
    expect(Math.abs(layout.textLeft - layout.leadingLeft)).toBeLessThanOrEqual(1);
    expect(layout.leadingTop).toBeGreaterThanOrEqual(layout.textBottom);
    expect(Math.abs(layout.leadingBottom - layout.sendBottom)).toBeLessThanOrEqual(1);
    expect(Math.abs(layout.modelBottom - layout.sendBottom)).toBeLessThanOrEqual(1);
    expect(layout.shellHeight).toBeGreaterThan(100);

    const hit = await page.evaluate(() => {
      const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
      const shellRect = shell.getBoundingClientRect();
      const outsideCorner = document.elementFromPoint(shellRect.left + 3, shellRect.top + 3);
      const insideShell = document.elementFromPoint(shellRect.left + 20, shellRect.top + 20);
      return {
        outsideCornerIsShell: outsideCorner !== null && shell.contains(outsideCorner),
        insideShellIsShell:
          insideShell !== null && (shell === insideShell || shell.contains(insideShell)),
      };
    });
    expect(hit.outsideCornerIsShell).toBe(false);
    expect(hit.insideShellIsShell).toBe(true);

    // Growing the composer updates --chat-composer-inset; the transcript must
    // stay pinned instead of sliding under the shell.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const region = document.querySelector('[role="region"]') as HTMLElement;
          return region.scrollHeight - region.scrollTop - region.clientHeight;
        }),
      )
      .toBeLessThanOrEqual(2);
  });

  test("transcript scrollport reaches the viewport edge so the scrollbar sits like a page scrollbar", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const metrics = await page.evaluate(() => {
      const region = document.querySelector('[role="region"]') as HTMLElement;
      const rect = region.getBoundingClientRect();
      const style = getComputedStyle(region);
      return {
        right: rect.right,
        innerWidth: window.innerWidth,
        overflowY: style.overflowY,
      };
    });
    expect(metrics.overflowY).toBe("auto");
    expect(Math.abs(metrics.right - metrics.innerWidth)).toBeLessThanOrEqual(1);
  });

  test("transcript keeps a 16px clearance above the composer without a blank band", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const region = page.getByRole("region", { name: "Conversation" });
    await region.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect
      .poll(() =>
        region.evaluate(
          (element) => element.scrollHeight - element.scrollTop - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(2);
    const layout = await page.evaluate(() => {
      const region = document.querySelector('[role="region"]') as HTMLElement;
      const inner = region.firstElementChild as HTMLElement;
      const wrapper = inner.firstElementChild as HTMLElement;
      const lastMessage = wrapper.lastElementChild as HTMLElement;
      const lane = document.querySelector('[data-part="composer-lane"]') as HTMLElement;
      const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
      return {
        innerPaddingBottom: Number.parseFloat(getComputedStyle(inner).paddingBottom),
        laneHeight: lane.getBoundingClientRect().height,
        messageBottom: lastMessage.getBoundingClientRect().bottom,
        shellTop: shell.getBoundingClientRect().top,
      };
    });
    expect(Math.abs(layout.innerPaddingBottom - Math.round(layout.laneHeight))).toBeLessThanOrEqual(
      1,
    );
    const gap = layout.shellTop - layout.messageBottom;
    expect(gap).toBeGreaterThanOrEqual(15);
    expect(gap).toBeLessThanOrEqual(17);
  });

  test("transcript stays pinned when the composer wraps at a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 500 });
    await page.goto("/templates/ai-chat/app/?lang=en&theme=dark", { waitUntil: "networkidle" });
    await page.locator("[data-sidebar-item-id='seed-math']").click();
    const region = page.getByRole("region", { name: "Conversation" });
    await expect
      .poll(() =>
        region.evaluate(
          (element) => element.scrollHeight - element.scrollTop - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(2);
    const gap = await page.evaluate(() => {
      const assistant = document.querySelectorAll('[data-from="assistant"]');
      const message = assistant[assistant.length - 1] as HTMLElement;
      const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
      return shell.getBoundingClientRect().top - message.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(15);
    expect(gap).toBeLessThanOrEqual(17);
  });

  test("message rail jumps keep targets below the header and track active turns", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const region = page.getByRole("region", { name: "Conversation" });
    const rail = page.locator("[data-message-rail]");
    const ticks = page.locator("[data-message-rail-tick]");
    await expect(ticks).toHaveCount(2);
    await expect
      .poll(() =>
        region.evaluate(
          (element) => element.scrollHeight - element.scrollTop - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(2);
    await expect(ticks.nth(1)).toHaveAttribute("data-active", "true");

    await rail.focus();
    await page.keyboard.press("Home");
    const preview = page.locator("[data-message-rail-preview]");
    await expect(preview).toHaveAttribute("data-state", "open");
    await expect(preview).toContainText("Summarise the weekly research");
    await page.keyboard.press("Enter");

    await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeLessThanOrEqual(1);
    const clearance = await page.evaluate(() => {
      const header = document.querySelector("header") as HTMLElement;
      const anchor = document.querySelector('[data-rail-message="0"]') as HTMLElement;
      return anchor.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    });
    expect(clearance).toBeGreaterThanOrEqual(15);
    expect(clearance).toBeLessThanOrEqual(17);
    await expect(ticks.nth(0)).toHaveAttribute("data-active", "true");

    await rail.focus();
    await page.keyboard.press("End");
    await page.keyboard.press("Enter");
    await expect
      .poll(() =>
        region.evaluate(
          (element) => element.scrollHeight - element.scrollTop - element.clientHeight,
        ),
      )
      .toBeLessThanOrEqual(2);
    await expect(ticks.nth(1)).toHaveAttribute("data-active", "true");

    await region.evaluate((element) => {
      element.scrollTop = 0;
      element.dispatchEvent(new Event("scroll"));
    });
    await expect(ticks.nth(0)).toHaveAttribute("data-active", "true");
    await region.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      element.dispatchEvent(new Event("scroll"));
    });
    await expect(ticks.nth(1)).toHaveAttribute("data-active", "true");

    await page.locator("[data-sidebar-item-id='seed-math']").click();
    await expect(page.locator("[data-rail-message]")).toHaveCount(1);
    await expect(page.locator("[data-message-rail-group]")).toHaveCount(0);
    await page.locator("[data-sidebar-item-id='seed-research']").click();
    await expect(ticks).toHaveCount(2);
    await expect(ticks.nth(1)).toHaveAttribute("data-active", "true");
  });

  test("message rail jumps to another turn below the header at a short viewport", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 340 });
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const region = page.getByRole("region", { name: "Conversation" });
    const rail = page.locator("[data-message-rail]");
    const ticks = page.locator("[data-message-rail-tick]");
    await expect(ticks).toHaveCount(2);
    const box = await rail.boundingBox();
    if (!box) throw new Error("rail has no bounding box");
    await rail.click({ position: { x: box.width / 2, y: box.height - 1 } });

    await expect
      .poll(() =>
        page.evaluate(() => {
          const header = document.querySelector("header") as HTMLElement;
          const anchor = document.querySelector('[data-rail-message="1"]') as HTMLElement;
          return anchor.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
        }),
      )
      .toBeGreaterThanOrEqual(15);
    const clearance = await page.evaluate(() => {
      const header = document.querySelector("header") as HTMLElement;
      const anchor = document.querySelector('[data-rail-message="1"]') as HTMLElement;
      return anchor.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    });
    expect(clearance).toBeLessThanOrEqual(17);
    await expect(ticks.nth(1)).toHaveAttribute("data-active", "true");
    const scrolled = await region.evaluate((element) => element.scrollTop);
    expect(scrolled).toBeGreaterThan(0);
  });

  test("message rail jumps instantly under reduced motion and keeps the target clear", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 340 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    const region = page.getByRole("region", { name: "Conversation" });
    const rail = page.locator("[data-message-rail]");
    await rail.focus();
    await page.keyboard.press("Home");
    await page.keyboard.press("Enter");
    await expect.poll(() => region.evaluate((element) => element.scrollTop)).toBeLessThanOrEqual(1);
    const clearance = await page.evaluate(() => {
      const header = document.querySelector("header") as HTMLElement;
      const anchor = document.querySelector('[data-rail-message="0"]') as HTMLElement;
      return anchor.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    });
    expect(clearance).toBeGreaterThanOrEqual(15);
    expect(clearance).toBeLessThanOrEqual(17);
  });

  test("search finds conversations by title and message text and selects a result", async ({
    page,
  }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: "Search chats" });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole("combobox", { name: "Search conversations" });
    await expect(input).toBeFocused();
    await expect(dialog.getByText("Recent chats")).toBeVisible();
    await expect(dialog.getByRole("option")).toHaveCount(2);

    await input.fill("Gaussian");
    await expect(dialog.getByRole("option")).toHaveCount(1);
    const titleMatch = dialog.getByRole("option").first();
    await expect(titleMatch).toContainText("Gaussian integral");
    await expect(titleMatch.locator("mark")).toHaveText("Gaussian");
    await expect(titleMatch).toContainText(/Today|Yesterday/);
    await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("h1")).toHaveText("Gaussian integral");
    await expect(page.locator("[data-sidebar-item-id='seed-math']")).toHaveAttribute(
      "aria-current",
      "page",
    );

    await page.getByRole("button", { name: "Search chats" }).click();
    await expect(dialog).toBeVisible();
    await page.keyboard.type("activation");
    await expect(dialog.getByRole("option")).toHaveCount(1);
    const messageMatch = dialog.getByRole("option").first();
    await expect(messageMatch).toContainText("Weekly research digest");
    await expect(messageMatch.locator("mark")).toHaveText("activation");
    await expect(messageMatch).toContainText("4.2%");
    await messageMatch.click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("h1")).toHaveText("Weekly research digest");

    await page.getByRole("button", { name: "Search chats" }).click();
    await expect(input).toBeFocused();
    await input.fill("nothing-matches-this");
    await expect(dialog.getByText("No chats match “nothing-matches-this”")).toBeVisible();
    await expect(dialog.getByRole("option")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Clear" }).click();
    await expect(input).toHaveValue("");
    await expect(input).toBeFocused();
    await expect(dialog.getByRole("option")).toHaveCount(2);
    const closeButton = dialog.getByRole("button", { name: "Close search" });
    await closeButton.hover();
    await expect(page.getByRole("tooltip")).toHaveText("Close search");
    await closeButton.click();
    await expect(dialog).toHaveCount(0);

    await page.getByRole("button", { name: "Hide sidebar" }).click();
    await expect(page.locator("[data-sidebar-open]")).toHaveAttribute("data-sidebar-open", "false");
    await page.getByRole("button", { name: "Search chats" }).click();
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("Chinese preview starts the embedded app in Chinese", async ({ page }) => {
    await page.goto("/zh/templates/ai-chat/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
    const iframe = page.locator("iframe[title='AI Chat 模板预览']");
    const frame = page.frameLocator("iframe[title='AI Chat 模板预览']");
    await expect.poll(async () => await iframe.getAttribute("src")).toContain("lang=zh-CN");
    await expect
      .poll(() => frame.locator("html").evaluate((element) => (element as HTMLElement).lang))
      .toBe("zh-CN");
    await expect(frame.locator("h1")).toHaveText("本周调研摘要");
  });
});

test.describe("templates on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("composer shell aligns with the transcript text column", async ({ page }) => {
    await page.goto("/templates/ai-chat/app/?lang=en&theme=light", { waitUntil: "networkidle" });
    await expect(page.locator("[data-message-rail-group]")).toBeHidden();
    const bounds = await page.evaluate(() => {
      const region = document.querySelector('[role="region"]') as HTMLElement;
      const inner = region.firstElementChild?.firstElementChild as HTMLElement;
      const column = inner.querySelector(".max-w-3xl") as HTMLElement;
      const columnStyle = getComputedStyle(column);
      const columnRect = column.getBoundingClientRect();
      const shell = document.querySelector('[data-part="shell"]') as HTMLElement;
      const shellRect = shell.getBoundingClientRect();
      return {
        textLeft: columnRect.left + Number.parseFloat(columnStyle.paddingLeft),
        textRight: columnRect.right - Number.parseFloat(columnStyle.paddingRight),
        shellLeft: shellRect.left,
        shellRight: shellRect.right,
      };
    });
    expect(Math.abs(bounds.shellLeft - bounds.textLeft)).toBeLessThanOrEqual(1);
    expect(Math.abs(bounds.shellRight - bounds.textRight)).toBeLessThanOrEqual(1);
  });
});
