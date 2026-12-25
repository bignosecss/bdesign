import { expect, test } from "@playwright/test";

test.describe("DemoPreview", () => {
  test("switches preview and code tabs, keeps height, copies code and supports arrow keys", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/docs/components/button/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="Filled"]');
    const previewPanel = preview.getByRole("tabpanel", { name: "预览" });
    const codePanel = preview.getByRole("tabpanel", { name: "代码" });

    await expect(preview.getByRole("tab", { name: "预览" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(previewPanel).toBeVisible();
    await expect(preview.getByRole("button", { name: "保存" })).toBeVisible();
    await expect(codePanel).toBeHidden();

    const heightBefore = (await preview.boundingBox())?.height ?? 0;
    await preview.getByRole("tab", { name: "代码" }).click();
    await expect(preview.getByRole("tab", { name: "代码" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(previewPanel).toBeHidden();
    await expect(codePanel).toBeVisible();
    await expect(codePanel).toContainText("export const Filled");
    const heightAfter = (await preview.boundingBox())?.height ?? 0;
    expect(Math.abs(heightAfter - heightBefore)).toBeLessThanOrEqual(1);

    // Arrow keys move focus between tabs; Enter activates the focused tab.
    await preview.getByRole("tab", { name: "代码" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(preview.getByRole("tab", { name: "预览" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(preview.getByRole("tab", { name: "预览" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(preview.getByRole("button", { name: "保存" })).toBeVisible();

    await preview.getByRole("tab", { name: "代码" }).click();
    await preview.getByRole("button", { name: "复制代码：Filled" }).click();
    await expect(preview.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "export const Filled",
    );
  });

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
    await snippet.getByRole("button", { name: "复制 usage import 语句" }).click();
    await expect(snippet.getByRole("status")).toHaveText("已复制");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
  });

  test("reset remounts the demo and restores its initial state", async ({ page }) => {
    await page.goto("/docs/components/field/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="Basic"]');
    const input = preview.getByLabel("项目名称");
    await input.fill("临时输入");
    await expect(input).toHaveValue("临时输入");
    await preview.getByRole("button", { name: "重置 Basic 示例" }).click();
    await expect(preview.getByLabel("项目名称")).toHaveValue("");
  });

  test("pattern pages use the same preview frame", async ({ page }) => {
    await page.goto("/docs/patterns/forms/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="新建项目"]');
    await preview.getByLabel("项目名称").fill("移动端改版");
    await preview.getByRole("button", { name: "重置 新建项目 示例" }).click();
    await expect(preview.getByLabel("项目名称")).toHaveValue("");
    await preview.getByRole("tab", { name: "代码" }).click();
    await expect(
      preview.locator('[role="tabpanel"]').filter({ hasText: "export const NewProjectForm" }),
    ).toBeVisible();

    await page.goto("/docs/components/ask-user-question/", { waitUntil: "networkidle" });
    const question = page.locator('[data-demo-preview="QuestionPromptDemo"]');
    await expect(question.getByRole("tab", { name: "预览" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(question.getByRole("form", { name: "Launch post questions" })).toBeVisible();
    await question.getByRole("tab", { name: "代码" }).click();
    await expect(
      question.locator('[role="tabpanel"]').filter({ hasText: "export const QuestionPromptDemo" }),
    ).toBeVisible();
  });

  test("long demo keeps the same frame height when switching to code", async ({ page }) => {
    await page.goto("/docs/components/select/", { waitUntil: "networkidle" });

    const preview = page.locator('[data-demo-preview="InField"]');
    const previewPanel = preview.getByRole("tabpanel", { name: "预览" });
    const codePanel = preview.getByRole("tabpanel", { name: "代码" });
    const heightBefore = (await preview.boundingBox())?.height ?? 0;
    await preview.getByRole("tab", { name: "代码" }).click();
    await expect(previewPanel).toBeHidden();
    await expect(codePanel).toBeVisible();
    await expect
      .poll(
        async () => {
          const heightAfter = (await preview.boundingBox())?.height ?? 0;
          return Math.abs(heightAfter - heightBefore);
        },
        { message: `frame height should stay ${heightBefore}px after switching to code` },
      )
      .toBeLessThanOrEqual(1);
    const scrolls = await codePanel.evaluate(
      (node) => node.scrollHeight > node.clientHeight && node.clientHeight > 0,
    );
    expect(scrolls).toBe(true);
  });
});
