import { expect, test } from "@playwright/test";

test.describe("Tooltip", () => {
  test("shows the hint on hover and focus, links aria-describedby, and dismisses with Escape", async ({
    page,
  }) => {
    await page.goto("/docs/components/tooltip/", { waitUntil: "networkidle" });
    const preview = page.locator('[data-demo-preview="Basic"]');
    const trigger = preview.getByRole("button", { name: "Copy", exact: true });
    await expect(trigger).toBeVisible();

    await trigger.hover();
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toHaveText("Copy");
    const tooltipId = await tooltip.getAttribute("id");
    expect(tooltipId).toBeTruthy();
    await expect(trigger).toHaveAttribute("aria-describedby", tooltipId ?? "");
    await expect(trigger).toHaveAccessibleName("Copy");

    await page.mouse.move(0, 0);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    await trigger.focus();
    await expect(page.getByRole("tooltip")).toHaveText("Copy");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});
