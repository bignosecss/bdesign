import { expect, test } from "@playwright/test";

/**
 * Legacy URLs are plain static redirect pages written by postbuild, because a
 * static export has no server-side redirects. Each page carries a meta refresh,
 * a canonical link and a visible fallback link.
 */
const LEGACY = [
  ["components", "docs/components"],
  ["components/button", "docs/components/button"],
  ["foundations", "docs/foundations"],
  ["foundations/color", "docs/foundations/color"],
  ["patterns/ai-chat", "docs/patterns/ai-chat"],
  ["resources/design-md", "docs/resources/design-md"],
] as const;

test.describe("legacy redirects", () => {
  for (const [from, to] of LEGACY) {
    test(`/${from}/ points at /${to}/`, async ({ request }) => {
      const response = await request.get(`/bdesign/${from}/`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<meta http-equiv="refresh" content="0; url=/bdesign/${to}/">`);
      expect(html).toContain(
        `<link rel="canonical" href="https://bignosecss.github.io/bdesign/${to}/">`,
      );
      expect(html).toContain(`<a href="/bdesign/${to}/">`);
    });
  }

  test("a browser lands on the migrated docs route", async ({ page }) => {
    await page.goto("/bdesign/components/dialog/");
    await expect(page).toHaveURL(/\/bdesign\/docs\/components\/dialog\/$/);
    await expect(page.getByRole("heading", { name: "Dialog", level: 1 })).toBeVisible();
  });
});
