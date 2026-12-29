import { expect, test, type Page } from "@playwright/test";

function stage(page: Page, slug: string) {
  return page.locator(`[data-ai-pattern-stage="${slug}"]`);
}

async function startReducedStage(page: Page, slug: string) {
  const target = stage(page, slug);
  await expect(target).toBeVisible();
  await target.getByRole("button", { name: "Play", exact: true }).click();
  return target;
}

async function nextStep(target: ReturnType<typeof stage>) {
  await target.getByRole("button", { name: "Next step", exact: true }).click();
}

test.describe("batch three patterns and components", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("Suggestion pattern picks a starter prompt and answers it", async ({ page }) => {
    await page.goto("/docs/patterns/ai/suggestion/", { waitUntil: "networkidle" });
    const list = page.getByRole("list", { name: "Suggested prompts" });
    await expect(list.getByRole("button")).toHaveCount(3);
    await list.getByRole("button", { name: "Run the sync tests and summarize failures." }).click();
    await expect(list).toHaveCount(0);
    await expect(
      page.locator('[data-from="user"]').filter({
        hasText: "Run the sync tests and summarize failures.",
      }),
    ).toBeVisible();
    await expect(page.locator("[data-trace]")).toContainText("Answered");
    await expect(page.locator("[data-markdown]")).toContainText("All sync tests pass");
  });

  test("Stack trace pattern expands frames, copies and shows the fix", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            (window as unknown as { __copiedTrace?: string }).__copiedTrace = text;
          },
        },
      });
    });
    await page.goto("/docs/patterns/ai/stack-trace/", { waitUntil: "networkidle" });
    const target = await startReducedStage(page, "stack-trace");

    const group = target.getByRole("group", { name: "Stack trace for retrySync" });
    await expect(group).toBeVisible();
    await expect(group.locator("[data-stack-frame]")).toHaveCount(3);
    const trigger = group.getByRole("button", { name: /TypeError: Cannot read properties/ });
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await trigger.click();
    await expect(group.locator("[data-stack-frame]")).toHaveCount(0);
    await trigger.click();
    await expect(group.locator("[data-stack-frame]")).toHaveCount(3);

    await group.getByRole("button", { name: "Copy trace" }).click();
    const copiedTrace = group.getByRole("button", { name: "Copied: Copy trace" });
    await expect(copiedTrace).toBeVisible();
    await expect(copiedTrace).toHaveClass(/text-accent-text/);
    expect(
      await page.evaluate(
        () => (window as unknown as { __copiedTrace?: string }).__copiedTrace ?? "",
      ),
    ).toContain("at retrySync (src/lib/sync.ts:42:18)");

    await nextStep(target);
    await expect(target.getByText(/Patched src\/lib\/sync.ts/)).toBeVisible();
    await nextStep(target);
    await expect(target.getByText(/Fixed the sync failure/)).toBeVisible();
    await expect(target.locator("[data-markdown]")).toContainText("Guarded the empty payload");
  });

  test("Checkpoint pattern restores and hides post-checkpoint edits", async ({ page }) => {
    await page.goto("/docs/patterns/ai/checkpoint/", { waitUntil: "networkidle" });
    const target = await startReducedStage(page, "checkpoint");

    const checkpoint = target.locator("[data-checkpoint]");
    await expect(checkpoint).toHaveAttribute("data-state", "saved");
    await expect(target.getByText("Edited 3 files")).toBeVisible();
    await expect(target.locator("[data-markdown]")).toContainText("Renamed sync to retrySync");

    await checkpoint.getByRole("button", { name: "Restore" }).click();
    await expect(checkpoint).toHaveAttribute("data-state", "restored");
    await expect(checkpoint.getByRole("button", { name: "Restore" })).toHaveCount(0);
    await expect(checkpoint).toContainText("Restored");
    await expect(target.getByText("Edited 3 files")).toHaveCount(0);
    await expect(target).toContainText("Restored the checkpoint and undid 3 file edits.");
  });

  test("Task pattern advances checklist items, collapses and finishes", async ({ page }) => {
    await page.goto("/docs/patterns/ai/task/", { waitUntil: "networkidle" });
    const target = await startReducedStage(page, "task");

    const heading = target.getByRole("button", { name: /Refactor sync pipeline/ });
    const list = target.getByRole("list", { name: "Refactor tasks" });
    await expect(list.locator("[data-task-item]")).toHaveCount(4);
    expect(
      await list
        .locator("[data-task-item]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-status"))),
    ).toEqual(["done", "running", "queued", "queued"]);
    await expect(heading).toHaveText(/1 of 4 tasks done/);
    await expect(list.locator("[data-task-file]")).toHaveCount(4);

    await heading.click();
    await expect(list).toHaveCount(0);
    await heading.click();
    await expect(list).toBeVisible();

    await nextStep(target);
    await nextStep(target);
    await nextStep(target);
    await expect(heading).toHaveText(/4 of 4 tasks done/);
    expect(
      await list
        .locator("[data-task-item]")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-status"))),
    ).toEqual(["done", "done", "done", "done"]);
    await expect(target.locator("[data-markdown]")).toContainText(
      "Retry requests now go through the shared helper",
    );
  });
});
