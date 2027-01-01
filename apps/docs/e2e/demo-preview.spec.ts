import { expect, test } from "@playwright/test";
import enPatterns from "../content/en/ai-patterns.json" with { type: "json" };
import type { AiPatternsContent } from "../content/types";
import { registry } from "../lib/registry";
import {
  expectSurfaceColor,
  readDemoCodeSurfaces,
  readSurfacePalette,
  waitForScheme,
  waitForDemoPanelsSettled,
} from "./surfaces";

const PATTERNS = enPatterns as unknown as AiPatternsContent;
const PREVIEW_ROUTES = [
  ...registry.map((entry) => `/docs/components/${entry.slug}/`),
  "/docs/patterns/forms/",
  "/docs/patterns/feedback/",
  ...PATTERNS.patterns.map((pattern) => `/docs/patterns/ai/${pattern.slug}/`),
];

test.describe("DemoPreview", () => {
  test("switches preview and code tabs, copies code and supports arrow keys", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="Filled"]');
    const previewPanel = preview.getByRole("tabpanel", { name: "Preview" });
    const codePanel = preview.getByRole("tabpanel", { name: "Code" });

    await expect(preview.getByRole("tab", { name: "Preview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(previewPanel).toBeVisible();
    await expect(preview.getByRole("button", { name: "Save" })).toBeVisible();
    await expect(preview.getByRole("button", { name: "Copy code: Filled" })).toBeVisible();
    await expect(codePanel).toBeHidden();

    const heightBefore = (await preview.boundingBox())?.height ?? 0;
    await preview.getByRole("tab", { name: "Code" }).click();
    await expect(preview.getByRole("tab", { name: "Code" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(previewPanel).toBeHidden();
    await expect(codePanel).toBeVisible();
    await expect(codePanel).toContainText(
      "packages/react/src/components/Button/Button.demo.en.tsx",
    );
    await expect(codePanel).toContainText("export const Filled");
    await expect(codePanel.getByRole("region", { name: "Code: Filled" })).toBeVisible();
    const heightAfter = (await preview.boundingBox())?.height ?? 0;
    expect(Math.abs(heightAfter - heightBefore)).toBeLessThanOrEqual(1);

    // Arrow keys move focus between tabs; Enter activates the focused tab.
    await preview.getByRole("tab", { name: "Code" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(preview.getByRole("tab", { name: "Preview" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(preview.getByRole("tab", { name: "Preview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(preview.getByRole("button", { name: "Save" })).toBeVisible();

    await previewPanel.getByRole("button", { name: "Copy code: Filled" }).click();
    await expect(previewPanel.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "export const Filled",
    );

    await preview.getByRole("tab", { name: "Code" }).click();
    await expect(previewPanel).toBeHidden();
    await codePanel.getByRole("button", { name: "Copy code: Filled" }).click();
    await expect(codePanel.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "export const Filled",
    );
  });

  for (const theme of ["light", "dark"] as const) {
    test(`code panel fills the frame with one surface — ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      const previews: Array<[string, string]> = [
        ["/docs/components/button/", "Filled"],
        ["/docs/components/button/", "Variants"],
        ["/docs/components/select/", "InField"],
      ];
      for (const [path, name] of previews) {
        await page.goto(path, { waitUntil: "networkidle" });
        await waitForScheme(page, theme);
        const palette = await readSurfacePalette(page);
        const preview = page.locator(`[data-demo-preview="${name}"]`);
        await preview.getByRole("tab", { name: "Code" }).click();
        await expect(preview.locator("[data-demo-code]")).toBeVisible();
        await waitForDemoPanelsSettled(preview);
        const surfaces = await readDemoCodeSurfaces(preview);
        expect(surfaces, `${path} ${name}`).not.toBeNull();
        // The frame owns surface.raised; the code tab panel paints that same
        // surface edge to edge, so no strip of another surface shows through.
        expectSurfaceColor(surfaces!.frame, palette, "raised", `${path} ${name}: frame`);
        expectSurfaceColor(surfaces!.codePanel, palette, "raised", `${path} ${name}: code panel`);
        expect(surfaces!.codePanel, `${path} ${name}: code panel`).toBe(surfaces!.frame);
        expect(surfaces!.codeBlock, `${path} ${name}: code block`).toBe(surfaces!.frame);
        expect(["rgba(0, 0, 0, 0)", surfaces!.frame], `${path} ${name}`).toContain(
          surfaces!.header,
        );
        expect(surfaces!.coversFrame, `${path} ${name}: code panel fills frame`).toBe(true);
      }
    });
  }

  test("keeps the Usage section as the single import snippet", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    // The approved redesign removed the duplicate header import snippet.
    await expect(page.locator("[data-import-snippet]")).toHaveCount(0);
    const snippet = page.locator("[data-usage-snippet]");
    const expected = 'import { Button } from "@/components/ui/button";';
    await expect(snippet).toHaveCount(1);
    await expect(snippet).toContainText(expected);
    await expect(snippet).not.toContainText("@pterosaurscannotfly/bdesign-react");
    await snippet.getByRole("button", { name: "Copy usage import statement" }).click();
    await expect(snippet.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
  });

  test("reset remounts the demo and restores its initial state", async ({ page }) => {
    await page.goto("/docs/components/field/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="Basic"]');
    const input = preview.getByLabel("Project name");
    await input.fill("Temporary input");
    await expect(input).toHaveValue("Temporary input");
    await preview.getByRole("button", { name: "Reset Basic demo" }).click();
    await expect(preview.getByLabel("Project name")).toHaveValue("");
  });

  test("pattern pages use the same preview frame", async ({ page }) => {
    await page.goto("/docs/patterns/forms/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="New project"]');
    await preview.getByLabel("Project name").fill("Mobile redesign");
    await preview.getByRole("button", { name: "Reset New project demo" }).click();
    await expect(preview.getByLabel("Project name")).toHaveValue("");
    await preview.getByRole("tab", { name: "Code" }).click();
    await expect(preview.getByRole("tabpanel", { name: "Code" })).toContainText(
      "apps/docs/components/pattern-demos/forms.demo.en.tsx",
    );
    await expect(
      preview.locator('[role="tabpanel"]').filter({ hasText: "export const NewProjectForm" }),
    ).toBeVisible();

    await page.goto("/docs/components/questionnaire/", { waitUntil: "networkidle" });
    const question = page.locator('[data-demo-preview="QuestionPromptDemo"]');
    await expect(question.getByRole("tab", { name: "Preview" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(question.getByRole("form", { name: "Launch post questions" })).toBeVisible();
    await question.getByRole("tab", { name: "Code" }).click();
    await expect(
      question.locator('[role="tabpanel"]').filter({ hasText: "export const QuestionPromptDemo" }),
    ).toBeVisible();
  });

  test("preview state survives a tab switch and long code scrolls inside 288px", async ({
    page,
  }) => {
    await page.goto("/docs/components/field/", { waitUntil: "networkidle" });

    const fieldPreview = page.locator('[data-demo-preview="Basic"]');
    const input = fieldPreview.getByLabel("Project name");
    await input.fill("Temporary input");
    await fieldPreview.getByRole("tab", { name: "Code" }).click();
    await expect(fieldPreview.getByRole("tabpanel", { name: "Code" })).toBeVisible();
    await fieldPreview.getByRole("tab", { name: "Preview" }).click();
    await expect(input).toHaveValue("Temporary input");

    await page.goto("/docs/components/select/", { waitUntil: "networkidle" });
    const preview = page.locator('[data-demo-preview="InField"]');
    await preview.getByRole("tab", { name: "Code" }).click();
    const codePanel = preview.getByRole("tabpanel", { name: "Code" });
    await expect(codePanel).toBeVisible();
    const metrics = await codePanel
      .getByRole("region", { name: "Code: InField" })
      .evaluate((node) => ({
        clientHeight: node.clientHeight,
        scrollHeight: node.scrollHeight,
      }));
    expect(metrics.clientHeight).toBeLessThanOrEqual(288);
    expect(metrics.scrollHeight).toBeGreaterThan(metrics.clientHeight);
  });
});

test.describe("DemoPreview Chinese locale", () => {
  test("tabs, reset, pattern titles and copy feedback are localized under /zh", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/zh/docs/components/field/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="Basic"]');
    await expect(preview.getByRole("tab", { name: "预览" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(preview.getByRole("tab", { name: "代码" })).toBeVisible();
    await preview.getByLabel("项目名称").fill("临时输入");
    await preview.getByRole("button", { name: "重置 Basic 示例" }).click();
    await expect(preview.getByLabel("项目名称")).toHaveValue("");

    await page.goto("/zh/docs/components/button/", { waitUntil: "networkidle" });
    const buttonDemo = page.locator('[data-demo-preview="Filled"]');
    await expect(buttonDemo.getByRole("button", { name: "复制代码：Filled" })).toBeVisible();
    await buttonDemo.getByRole("tab", { name: "代码" }).click();
    const codePanel = buttonDemo.getByRole("tabpanel", { name: "代码" });
    await expect(codePanel.getByRole("region", { name: "代码：Filled" })).toBeVisible();
    await codePanel.getByRole("button", { name: "复制代码：Filled" }).click();
    await expect(codePanel.getByRole("status")).toHaveText("已复制");

    await page.goto("/zh/docs/patterns/forms/", { waitUntil: "networkidle" });
    await expect(page.locator('[data-demo-preview="新建项目"]')).toBeVisible();
    await expect(page.locator('[data-demo-preview="校验失败"]')).toBeVisible();
  });
});

test.describe("DemoPreview slot width", () => {
  test("every preview slot spans the panel and max-width demo roots fill up to their bound", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const path of PREVIEW_ROUTES) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const previews = await page.evaluate(() =>
        [...document.querySelectorAll("[data-demo-preview]")]
          .map((preview) => {
            const panel = preview.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])');
            if (!panel) return null;
            const slot = [...panel.children].find(
              (child) => getComputedStyle(child).position !== "absolute",
            ) as HTMLElement | undefined;
            const root = slot?.firstElementChild as HTMLElement | null;
            if (!slot || !root) return null;
            const panelStyle = getComputedStyle(panel);
            const rootStyle = getComputedStyle(root);
            const maxWidth = /^\d+(?:\.\d+)?px$/.test(rootStyle.maxWidth)
              ? Number.parseFloat(rootStyle.maxWidth)
              : null;
            return {
              name: preview.getAttribute("data-demo-preview") ?? "",
              slotWidth: slot.getBoundingClientRect().width,
              availableWidth:
                panel.getBoundingClientRect().width -
                Number.parseFloat(panelStyle.paddingLeft) -
                Number.parseFloat(panelStyle.paddingRight),
              rootWidth: root.getBoundingClientRect().width,
              maxWidth,
            };
          })
          .filter((item): item is NonNullable<typeof item> => item !== null),
      );
      expect(previews.length, path).toBeGreaterThan(0);
      for (const preview of previews) {
        expect(preview.slotWidth, `${path} :: ${preview.name} slot`).toBeCloseTo(
          preview.availableWidth,
          0,
        );
        if (preview.maxWidth !== null) {
          const expected = Math.min(preview.maxWidth, preview.availableWidth);
          expect(
            preview.rootWidth,
            `${path} :: ${preview.name} max-width root`,
          ).toBeGreaterThanOrEqual(expected - 1);
        }
      }
    }
  });
});
