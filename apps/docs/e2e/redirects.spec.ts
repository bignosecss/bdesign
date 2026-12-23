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
  ["resources/design-md", "docs/resources/design-md"],
] as const;

test.describe("legacy redirects", () => {
  for (const [from, to] of LEGACY) {
    test(`/${from}/ points at /${to}/`, async ({ request }) => {
      const response = await request.get(`/${from}/`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<meta http-equiv="refresh" content="0; url=/${to}/">`);
      expect(html).toContain(`<link rel="canonical" href="https://bdesign.bignose.xyz/${to}/">`);
      expect(html).toContain(`<a href="/${to}/">`);
    });
  }

  for (const from of ["patterns/ai-chat", "docs/patterns/ai-chat"]) {
    test(`/${from}/ points at the Chat component page`, async ({ request }) => {
      const response = await request.get(`/${from}/`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain('<meta http-equiv="refresh" content="0; url=/docs/components/chat/">');
      expect(html).toContain(
        '<link rel="canonical" href="https://bdesign.bignose.xyz/docs/components/chat/">',
      );
      expect(html).toContain('<a href="/docs/components/chat/">');
    });
  }

  test("a browser lands on the migrated docs route", async ({ page }) => {
    await page.goto("/components/dialog/");
    await expect(page).toHaveURL(/\/docs\/components\/dialog\/$/);
    await expect(page.getByRole("heading", { name: "Dialog", level: 1 })).toBeVisible();
  });
});
