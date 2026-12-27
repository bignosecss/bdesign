import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { siteUrl } from "../lib/site";

/**
 * DESIGN.md Typography (Descenders and clipping): system UI fonts reach an
 * ascent + descent of up to 1.4em, so a role with a tighter line-height lets
 * glyph ink leave its line box by `(1.4 - ratio) / 2 * font-size`. A clipping
 * box (own or ancestor `overflow`) must keep its padding edge outside that band.
 */
const FONT_CONTENT_RATIO = 1.4;
const CLIP_TOLERANCE_PX = 0.5;
const PAGES_PER_TEST = 16;

type ClippedText = {
  text: string;
  elementClass: string;
  clipClass: string;
  clipOverflowY: string;
  bleedTop: number;
  bleedBottom: number;
};

/**
 * Browser-side audit: walks every visible text fragment and returns those
 * whose 1.4em ink band crosses a clipping box's padding edge. The band uses
 * the line-box center from Range rects, so wrapped lines and nested spans are
 * measured independently of each element's padding. The function must stay
 * self-contained: Playwright serializes it into the page.
 */
function auditClippedText({ ratio, tolerance }: { ratio: number; tolerance: number }) {
  const findings: ClippedText[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const clippingOverflow = new Set(["hidden", "clip", "auto", "scroll"]);
  let node: Node | null;

  while ((node = walker.nextNode())) {
    const text = node.nodeValue?.trim();
    if (!text) continue;
    const element = node.parentElement;
    if (!element || element.closest("script, style, noscript, template")) continue;
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") continue;

    const fontSize = Number.parseFloat(style.fontSize);
    const lineHeight = Number.parseFloat(style.lineHeight);
    if (!Number.isFinite(fontSize) || !Number.isFinite(lineHeight)) continue;
    const halfBand = (ratio * fontSize) / 2;
    if (halfBand - lineHeight / 2 <= tolerance) continue;

    range.selectNodeContents(node);
    const fragments = [...range.getClientRects()].filter(
      (fragment) => fragment.width > 0 && fragment.height > 0,
    );
    if (fragments.length === 0) continue;
    const bands = fragments.map((fragment) => {
      const center = (fragment.top + fragment.bottom) / 2;
      return { top: center - halfBand, bottom: center + halfBand };
    });

    let finding: ClippedText | null = null;
    for (let box: Element | null = element; box && !finding; box = box.parentElement) {
      const boxStyle = getComputedStyle(box);
      if (boxStyle.display === "inline" || boxStyle.display === "contents") continue;
      if (!clippingOverflow.has(boxStyle.overflowY)) continue;
      const rect = box.getBoundingClientRect();
      const clipTop = rect.top + Number.parseFloat(boxStyle.borderTopWidth);
      const clipBottom = rect.bottom - Number.parseFloat(boxStyle.borderBottomWidth);
      const bleed = bands.reduce(
        (worst, band) => ({
          top: Math.max(worst.top, clipTop - band.top),
          bottom: Math.max(worst.bottom, band.bottom - clipBottom),
        }),
        { top: 0, bottom: 0 },
      );
      if (bleed.top <= tolerance && bleed.bottom <= tolerance) continue;
      finding = {
        text: text.slice(0, 80),
        elementClass: element.getAttribute("class") ?? "",
        clipClass: box.getAttribute("class") ?? "",
        clipOverflowY: boxStyle.overflowY,
        bleedTop: Number(bleed.top.toFixed(2)),
        bleedBottom: Number(bleed.bottom.toFixed(2)),
      };
    }
    if (finding) findings.push(finding);
  }
  return findings;
}

function sitemapPaths(): string[] {
  const sitemap = [
    resolve(process.cwd(), "out/sitemap.xml"),
    resolve(process.cwd(), "apps/docs/out/sitemap.xml"),
  ].find((candidate) => existsSync(candidate));
  if (!sitemap) {
    throw new Error("typography overflow gate needs the exported site: run pnpm docs:build first");
  }
  const xml = readFileSync(sitemap, "utf8");
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => match[1] ?? "")
    .filter((loc) => loc.startsWith(siteUrl))
    .map((loc) => loc.slice(siteUrl.length));
  if (paths.length === 0) {
    throw new Error(`${sitemap} lists no ${siteUrl} pages for the typography overflow gate`);
  }
  return paths;
}

const ALL_PATHS = sitemapPaths();
const PATH_CHUNKS = Array.from(
  { length: Math.ceil(ALL_PATHS.length / PAGES_PER_TEST) },
  (_, index) => ALL_PATHS.slice(index * PAGES_PER_TEST, (index + 1) * PAGES_PER_TEST),
);

test.describe("rendered typography stays clear of clipping boxes", () => {
  for (const [index, paths] of PATH_CHUNKS.entries()) {
    test(`sitemap pages ${index + 1}/${PATH_CHUNKS.length}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      for (const path of paths) {
        await page.goto(path, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        const findings = await page.evaluate(auditClippedText, {
          ratio: FONT_CONTENT_RATIO,
          tolerance: CLIP_TOLERANCE_PX,
        });
        expect(findings, `${path} clips tight-leading text`).toEqual([]);
      }
    });
  }
});

test("descender clipping audit flags an unpadded clip and accepts cleared boxes", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    const addFixture = (id: string, style: string) => {
      const box = document.createElement("div");
      box.style.cssText = style;
      const sample = document.createElement("span");
      sample.className = "block text-display-lg text-content-primary";
      sample.textContent = `Fixture ${id}`;
      box.append(sample);
      document.body.append(box);
    };
    addFixture("unpadded-clip", "overflow: hidden;");
    addFixture("padded-clip", "overflow: hidden; padding-block: 12px;");
    addFixture("visible-overflow", "overflow: visible;");
  });

  const findings = await page.evaluate(auditClippedText, {
    ratio: FONT_CONTENT_RATIO,
    tolerance: CLIP_TOLERANCE_PX,
  });
  const fixtures = findings.filter((finding) => finding.text.startsWith("Fixture "));
  expect(fixtures.map((finding) => finding.text)).toEqual(["Fixture unpadded-clip"]);
  expect(fixtures[0]?.bleedTop).toBeGreaterThan(10);
  expect(fixtures[0]?.bleedBottom).toBeGreaterThan(10);
});

test("landing token specimens wrap without clipping and reserve descender room", async ({
  page,
}) => {
  for (const [path, sample] of [
    ["/", "Design"],
    ["/zh/", "设计"],
  ] as const) {
    await page.goto(path, { waitUntil: "networkidle" });
    const specimens = await page
      .locator('[data-showcase="token"] button[aria-label*="--text-"] > span:first-child')
      .evaluateAll(
        (nodes, ratio) =>
          nodes.map((node) => {
            const style = getComputedStyle(node);
            const fontSize = Number.parseFloat(style.fontSize);
            const lineHeight = Number.parseFloat(style.lineHeight);
            let clipClass: string | null = null;
            for (let el: Element | null = node; el; el = el.parentElement) {
              const computed = getComputedStyle(el);
              const overflowY = computed.overflowY;
              if (
                computed.display !== "inline" &&
                (overflowY === "hidden" ||
                  overflowY === "clip" ||
                  overflowY === "auto" ||
                  overflowY === "scroll")
              ) {
                clipClass = el.getAttribute("class") ?? overflowY;
                break;
              }
              if (el.matches('[data-showcase="token"]')) break;
            }
            return {
              text: (node.textContent ?? "").trim(),
              clipClass,
              paddingBottom: Number.parseFloat(style.paddingBottom),
              descenderBand: Math.max(0, (ratio * fontSize - lineHeight) / 2),
            };
          }),
        FONT_CONTENT_RATIO,
      );

    expect(specimens).toHaveLength(4);
    expect(specimens[0]?.text).toBe(sample);
    for (const specimen of specimens) {
      expect(specimen.clipClass, `${specimen.text} clipping box`).toBeNull();
      expect(specimen.paddingBottom, `${specimen.text} descender room`).toBeGreaterThanOrEqual(
        specimen.descenderBand - 0.01,
      );
    }
  }
});
