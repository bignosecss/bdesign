import { expect, test, type Page } from "@playwright/test";

function stage(page: Page, slug: string) {
  return page.locator(`[data-ai-pattern-stage="${slug}"]`);
}

async function nextStep(target: ReturnType<typeof stage>) {
  await target.getByRole("button", { name: "Next step", exact: true }).click();
}

test.describe("batch four permission mode", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("PermissionMode component previews and switches modes", async ({ page }) => {
    await page.goto("/docs/components/permission-mode/", { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: "Permission mode: Supervised" });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const menu = page.getByRole("menu", { name: "Permission mode" });
    await expect(menu).toBeVisible();
    await expect(menu.locator("[data-permission-mode-menu]")).toContainText(
      "Ask before commands and file changes.",
    );
    const full = menu.getByRole("menuitemradio", { name: "Full access" });
    await full.hover();
    await expect(menu).toContainText("Allow commands and edits without prompts.");

    await full.click();
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Permission mode: Full access" })).toBeVisible();
    await expect(
      page.getByRole("status").filter({ hasText: "Current mode: Full access" }),
    ).toBeVisible();
  });

  test("Permission mode pattern asks for Supervised approval or denies the rename", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/permission-mode/", { waitUntil: "networkidle" });
    const target = stage(page, "permission-mode");
    await expect(target).toBeVisible();
    await expect(target.getByRole("button", { name: "Permission mode: Supervised" })).toBeVisible();

    await target.getByRole("button", { name: "Play", exact: true }).click();
    await expect(target).toHaveAttribute("data-scenario-step", "1");
    await expect(target).toContainText("Checked 3 references");
    await nextStep(target);
    await expect(target).toHaveAttribute("data-scenario-gate", "permission");

    const confirmation = target.getByRole("group", {
      name: "Rename sync to retrySync in 3 files?",
    });
    await expect(confirmation).toBeVisible();
    await expect(confirmation.getByRole("button", { name: "Allow edits" })).toBeVisible();
    await confirmation.getByRole("button", { name: "Deny" }).click();
    await expect(confirmation).toContainText("Denied — no files changed");

    await nextStep(target);
    await expect(target).toContainText("No files changed");
    await nextStep(target);
    await expect(target).toHaveAttribute("data-scenario-phase", "done");
    await expect(target.locator("[data-markdown]")).toContainText(
      "Nothing changed — sync is still the helper name.",
    );
  });

  test("Permission mode pattern auto-approves once switched to a permissive mode", async ({
    page,
  }) => {
    await page.goto("/docs/patterns/ai/permission-mode/", { waitUntil: "networkidle" });
    const target = stage(page, "permission-mode");
    await target.getByRole("button", { name: "Play", exact: true }).click();
    await nextStep(target);
    await expect(target).toHaveAttribute("data-scenario-gate", "permission");
    await expect(target.getByRole("group", { name: /Rename sync to retrySync/ })).toBeVisible();

    await target.getByRole("button", { name: "Permission mode: Supervised" }).click();
    const menu = page.getByRole("menu", { name: "Permission mode" });
    await expect(menu).toBeVisible();
    await expect(menu).toContainText("Ask before commands and file changes.");
    await menu.getByRole("menuitemradio", { name: "Auto-accept edits" }).click();
    await expect(menu).toHaveCount(0);

    await expect(target.getByRole("group", { name: /Rename sync to retrySync/ })).toHaveCount(0);
    await expect(target).toContainText("Auto-approved by Auto-accept edits");
    await expect(target).not.toHaveAttribute("data-scenario-gate", "permission");

    await nextStep(target);
    await expect(target).toContainText("Renaming sync to retrySync");
    await nextStep(target);
    await expect(target).toHaveAttribute("data-scenario-phase", "done");
    await expect(target.locator("[data-markdown]")).toContainText(
      "Renamed sync to retrySync across 3 files and updated every import.",
    );
  });
});
