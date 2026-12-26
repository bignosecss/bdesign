import { expect, test } from "@playwright/test";

// Rendered line-heights before the lineHeight tokens moved from px to unitless ratios.
const EXPECTED_LINE_HEIGHT_PX: Record<string, number> = {
  "display-lg": 56,
  "headline-xl": 40,
  "headline-lg": 32,
  "headline-md": 28,
  "headline-sm": 24,
  "body-lg": 24,
  "body-md": 20,
  "body-sm": 16,
  "label-md": 20,
  "label-sm": 16,
  caption: 11 * 1.333,
  code: 13 * 1.5,
};

test("docs body opts into CJK/Latin autospace when the browser supports it", async ({ page }) => {
  await page.goto("/docs/", { waitUntil: "networkidle" });
  const result = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const probe = document.createElement("span");
    probe.style.fontFamily = body.fontFamily;
    probe.style.fontSize = "24px";
    probe.style.whiteSpace = "pre";
    probe.style.setProperty("text-autospace", "normal");
    probe.textContent = "中文abc123中文";
    const baseline = probe.cloneNode(true) as HTMLSpanElement;
    baseline.style.setProperty("text-autospace", "no-autospace");
    document.body.append(probe, baseline);
    const measured = {
      supported: CSS.supports("text-autospace", "normal"),
      bodyValue: body.getPropertyValue("text-autospace"),
      normalWidth: probe.getBoundingClientRect().width,
      noAutospaceWidth: baseline.getBoundingClientRect().width,
    };
    probe.remove();
    baseline.remove();
    return measured;
  });
  expect(result.supported).toBe(true);
  expect(result.bodyValue).toBe("normal");
  expect(result.normalWidth).toBeGreaterThan(result.noAutospaceWidth);
});

test("typography foundation keeps rendered line-heights at the authored pixel sizes", async ({
  page,
}) => {
  await page.goto("/docs/foundations/typography/", { waitUntil: "networkidle" });

  const rows = await page.evaluate(() => {
    const list = document.querySelector("#type-scale ~ div");
    if (!list) return [];
    return [...list.children].map((row) => {
      const role = row.querySelector("code")?.textContent ?? "";
      const sample = row.querySelector<HTMLElement>('span[style*="font-size"]');
      if (!sample) return { role, fontSize: "", lineHeight: "" };
      const style = getComputedStyle(sample);
      return { role, fontSize: style.fontSize, lineHeight: style.lineHeight };
    });
  });

  expect(rows.map((row) => row.role).sort()).toEqual(Object.keys(EXPECTED_LINE_HEIGHT_PX).sort());
  for (const row of rows) {
    const expectedPx = EXPECTED_LINE_HEIGHT_PX[row.role];
    if (expectedPx === undefined) throw new Error(`unexpected typography role "${row.role}"`);
    const actualPx = Number.parseFloat(row.lineHeight);
    expect(actualPx, `${row.role} line-height ${row.lineHeight}`).toBeGreaterThan(0);
    expect(Math.abs(actualPx - expectedPx), row.role).toBeLessThan(0.01);
  }
});
