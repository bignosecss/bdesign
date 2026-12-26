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
  "label-lg": 24,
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
  if (!result.supported) {
    test.info().annotations.push({
      type: "note",
      description: "text-autospace is unsupported; progressive enhancement is inactive",
    });
    return;
  }
  expect(result.bodyValue).toBe("normal");
  expect(result.normalWidth).toBeGreaterThan(result.noAutospaceWidth);
});

test("Button sizes use label-role computed weights and sizes", async ({ page }) => {
  await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
  const sizes = page.locator('[data-demo-preview="Sizes"]');
  const expected = [
    { name: "Inline", fontSize: 11, fontWeight: "600", lineHeight: 11 * 1.333 },
    { name: "Small", fontSize: 12, fontWeight: "600", lineHeight: 16 },
    { name: "Default", fontSize: 14, fontWeight: "500", lineHeight: 20 },
    { name: "Large", fontSize: 16, fontWeight: "500", lineHeight: 24 },
  ];
  for (const item of expected) {
    const style = await sizes
      .getByRole("button", { name: item.name, exact: true })
      .evaluate((node) => {
        const computed = getComputedStyle(node);
        return {
          fontSize: Number.parseFloat(computed.fontSize),
          fontWeight: computed.fontWeight,
          lineHeight: Number.parseFloat(computed.lineHeight),
        };
      });
    expect(style.fontWeight, item.name).toBe(item.fontWeight);
    expect(style.fontSize, item.name).toBe(item.fontSize);
    expect(Math.abs(style.lineHeight - item.lineHeight), item.name).toBeLessThan(0.05);
  }
});

test("Markdown and StreamingText emphasis inherits size and keeps heading weight", async ({
  page,
}) => {
  await page.goto("/docs/components/markdown/", { waitUntil: "networkidle" });
  const markdown = page.locator('[data-demo-preview="Answer"] [data-markdown]');
  const samples = await markdown.evaluate((root) => {
    const read = (selector: string) => {
      const strong = root.querySelector<HTMLElement>(selector);
      const parent = strong?.parentElement;
      if (!strong || !parent) return null;
      const style = getComputedStyle(strong);
      const parentStyle = getComputedStyle(parent);
      return {
        fontSize: style.fontSize,
        lineHeight: style.lineHeight,
        fontWeight: style.fontWeight,
        parentFontSize: parentStyle.fontSize,
        parentLineHeight: parentStyle.lineHeight,
        parentFontWeight: parentStyle.fontWeight,
      };
    };
    return { h2: read("h2 strong"), td: read("td strong"), body: read("p strong") };
  });
  for (const [name, sample] of Object.entries(samples)) {
    expect(sample, name).not.toBeNull();
    if (!sample) continue;
    expect(sample.fontSize, name).toBe(sample.parentFontSize);
    expect(sample.lineHeight, name).toBe(sample.parentLineHeight);
    if (name === "h2") {
      expect(sample.parentFontWeight, name).toBe("700");
      expect(sample.fontWeight, name).toBe(sample.parentFontWeight);
    } else {
      expect(sample.parentFontWeight, name).toBe("400");
      expect(sample.fontWeight, name).toBe("600");
    }
  }

  await page.goto("/docs/components/streaming-text/", { waitUntil: "networkidle" });
  const streamingStrong = page.locator('[data-demo-preview="Streaming"] strong');
  const streaming = await streamingStrong.evaluate((node) => {
    const style = getComputedStyle(node);
    const parentStyle = getComputedStyle(node.parentElement ?? node);
    return {
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      fontWeight: style.fontWeight,
      parentFontSize: parentStyle.fontSize,
      parentLineHeight: parentStyle.lineHeight,
    };
  });
  expect(streaming.fontSize).toBe(streaming.parentFontSize);
  expect(streaming.lineHeight).toBe(streaming.parentLineHeight);
  expect(streaming.fontWeight).toBe("600");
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
