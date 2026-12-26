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

test.describe("batch two patterns and components", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("Context pattern updates its meter through compaction and opens the usage card", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/context/", { waitUntil: "networkidle" });
    const target = stage(page, "context");
    await expect(target).toBeVisible();
    await expect(page.getByRole("button", { name: "Context usage: 33%" })).toBeVisible();

    await startReducedStage(page, "context");
    await expect(page.getByRole("button", { name: "Context usage: 76%" })).toBeVisible();
    await nextStep(target);
    const trigger = page.getByRole("button", { name: "Context usage: 24%" });
    await expect(trigger).toBeVisible();

    await trigger.click();
    const card = page.getByRole("group", { name: "Context usage" });
    await expect(card).toBeVisible();
    await expect(card).toContainText("31,000 / 128,000 tokens");
    await expect(card.getByRole("list", { name: "Token breakdown" })).toContainText(
      "Compacted summary",
    );
    await expect(card.getByRole("progressbar", { name: "Context usage" })).toBeVisible();
  });

  test("File changes pattern switches Diff files and toggles folders", async ({ page }) => {
    await page.goto("/docs/patterns/ai/file-changes/", { waitUntil: "networkidle" });
    await startReducedStage(page, "file-changes");

    const tree = page.locator("[data-file-tree]");
    const diffPath = page.locator("[data-diff-path]");
    await expect(tree).toBeVisible();
    await expect(diffPath).toHaveText("src/lib/sync.ts");

    await tree.getByRole("button", { name: /sync\.test\.ts/ }).click();
    await expect(diffPath).toHaveText("src/lib/sync.test.ts");
    await expect(page.locator('[data-diff-line="added"]')).toHaveCount(8);

    const srcFolder = tree.getByRole("button", { name: "src", exact: true });
    await srcFolder.click();
    await expect(srcFolder).toHaveAttribute("aria-expanded", "false");
    await expect(tree.getByRole("button", { name: /sync\.test\.ts/ })).toHaveCount(0);
    await srcFolder.click();
    await expect(tree.getByRole("button", { name: /sync\.test\.ts/ })).toBeVisible();
  });

  test("Queue pattern edits and steers queued follow-ups during generation", async ({ page }) => {
    await page.goto("/docs/patterns/ai/queue/", { waitUntil: "networkidle" });
    await startReducedStage(page, "queue");

    const queue = page.getByRole("list", { name: "Queued messages" });
    await expect(queue.getByRole("listitem")).toHaveCount(2);

    const first = queue.getByRole("listitem").nth(0);
    await first.getByRole("button", { name: "Steer", exact: true }).click();
    await expect(queue.getByRole("listitem")).toHaveCount(1);
    await expect(
      page.locator('[data-from="user"]').filter({ hasText: "Make the subject line shorter." }),
    ).toBeVisible();

    await queue.getByRole("button", { name: "Edit queued message" }).click();
    await expect(queue).toHaveCount(0);
    await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue(
      "Lead with the 20% launch discount.",
    );
  });

  test("Subagent pattern collapses a child log and returns a combined summary", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/subagent/", { waitUntil: "networkidle" });
    const target = stage(page, "subagent");
    await expect(target.locator("[data-subagent]")).toHaveCount(2);

    const audit = target.getByRole("button", { name: /Auditing the auth middleware/ });
    await expect(target.getByText("Reading src/auth/session.ts")).toBeVisible();
    await audit.click();
    await expect(target.getByText("Reading src/auth/session.ts")).toHaveCount(0);
    await audit.click();
    await expect(target.getByText("Reading src/auth/session.ts")).toBeVisible();

    await startReducedStage(page, "subagent");
    await nextStep(target);
    await expect(target.getByRole("button", { name: /Audited the auth middleware/ })).toBeVisible();
    await nextStep(target);
    await expect(target).toContainText("Both delegated tasks finished");
  });

  test("Test results pattern reruns a failed test in place", async ({ page }) => {
    await page.goto("/docs/patterns/ai/test-results/", { waitUntil: "networkidle" });
    const target = await startReducedStage(page, "test-results");
    await nextStep(target);

    const list = target.getByRole("list", { name: "Sync tests" });
    await expect(target.locator('[data-test-result="banner"]')).toHaveAttribute(
      "data-status",
      "failed",
    );
    await expect(list).toContainText("Expected the retry button to say “Saved”");
    await target.getByRole("button", { name: "Rerun failed" }).click();
    await expect(target.locator('[data-test-result="banner"]')).toHaveAttribute(
      "data-status",
      "passed",
    );
    await expect(target).toContainText("3 passed · 1 skipped");
    await expect(target.getByRole("button", { name: "Rerun failed" })).toHaveCount(0);
  });
});
