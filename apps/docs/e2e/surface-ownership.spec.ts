import { expect, test } from "@playwright/test";
import {
  colorAlpha,
  expectCatalogWells,
  expectDemoFrameChrome,
  expectReaderSurfaces,
  expectSurfaceColor,
  expectSurfaceOwnership,
  expectWorkspaceSurfaces,
  isOpaqueColor,
  isTransparentColor,
  readCatalogWells,
  readDemoCodeSurfaces,
  readDemoFrames,
  readReaderSurfaces,
  readSurfacePalette,
  readWorkspaceSurfaces,
  surfaceRolesOf,
  waitForScheme,
  type ColorScheme,
} from "./surfaces";

/**
 * Surface ownership gate (DESIGN.md Elevation & Depth).
 *
 * A frame owns one surface: panes inside it inherit that surface or paint the
 * same surface edge to edge, and nested groups step one level down instead of
 * repeating their parent's surface (surface.raised rows use surface.default or
 * surface.page).
 *
 * Scope: a fixed facade route set in both light and dark modes. The generic
 * nested-rounded sweep covers the docs-owned frames that hold one structural
 * surface — showcase tiles, catalog cards, the DESIGN.md reader, and demo
 * preview frames. Live demo specimens inside those frames (catalog previews,
 * the prompt composer transcript and shell contents, token swatches) are
 * skipped: their surfaces follow each component's own contract, not the docs
 * chrome. A whole-DOM sweep is not used because nested primitives (inputs on a
 * card, chat bubbles, token swatches) legitimately share a surface with a
 * bordered or specimen parent; explicit pattern checks below cover the known
 * regressions (member rows, reader selection, code panel fill).
 */
const FACADE_ROUTES = [
  "/",
  "/zh/",
  "/docs/",
  "/docs/components/",
  "/zh/docs/components/",
  "/docs/components/button/",
  "/docs/components/card/",
  "/docs/resources/design-md/",
] as const;

/** Primary card/frame containers that own a single surface. */
const SURFACE_ROOTS = "[data-showcase], [data-catalog-card], [data-md-reader]";

/** Subtrees inside those roots that render live demo specimens, not docs chrome. */
const DEMO_SPECIMENS = [
  // Token swatches deliberately display a surface token's own color.
  '[data-showcase="token"] [aria-hidden="true"]',
  // The compact chat showcase renders component-owned bubbles and composer contents.
  '[data-showcase="prompt-composer"] [data-transcript-column]',
  '[data-showcase="prompt-composer"] [data-part="shell"] *',
  // Catalog previews host the demo component itself inside the preview well.
  "[data-catalog-preview]",
].join(", ");

/** Routes whose primary card or frame must exist, so the sweep can never pass vacuously. */
const ROUTES_WITH_ROOT_CARDS = [
  "/",
  "/zh/",
  "/docs/components/",
  "/zh/docs/components/",
  "/docs/resources/design-md/",
];
const ROUTES_WITH_DEMO_FRAMES = ["/docs/components/button/", "/docs/components/card/"];

const SCHEMES: readonly ColorScheme[] = ["light", "dark"];

for (const scheme of SCHEMES) {
  test.describe(`surface ownership — ${scheme}`, () => {
    test("nested rounded surfaces step down from their card, reader and demo frames", async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const route of FACADE_ROUTES) {
        await page.goto(route, { waitUntil: "networkidle" });
        await waitForScheme(page, scheme);
        const palette = await readSurfacePalette(page);

        const report = await page.evaluate((selector) => {
          return document.querySelectorAll(selector).length;
        }, SURFACE_ROOTS);
        if (ROUTES_WITH_ROOT_CARDS.includes(route)) {
          expect(report, `${scheme} ${route}: primary surface roots`).toBeGreaterThan(0);
        }

        await expectSurfaceOwnership(page, {
          roots: SURFACE_ROOTS,
          ignore: DEMO_SPECIMENS,
        });

        if (route === "/docs/components/" || route === "/zh/docs/components/") {
          expectCatalogWells(await readCatalogWells(page), palette, `${scheme} ${route}`);
        }

        const frames = await readDemoFrames(page);
        if (ROUTES_WITH_DEMO_FRAMES.includes(route)) {
          expect(frames.length, `${scheme} ${route}: demo preview frames`).toBeGreaterThan(0);
        }
        expectDemoFrameChrome(frames, palette, `${scheme} ${route}`);
      }
    });

    test("workspace member rows and DESIGN.md reader selection step down one level", async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const route of ["/", "/zh/"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await waitForScheme(page, scheme);
        const palette = await readSurfacePalette(page);
        const card = page.locator('[data-showcase="workspace"]');
        await expect(card).toHaveCount(1);
        expectWorkspaceSurfaces(await readWorkspaceSurfaces(card), palette, `${scheme} ${route}`);
      }

      for (const route of ["/docs/resources/design-md/", "/zh/docs/resources/design-md/"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await waitForScheme(page, scheme);
        const palette = await readSurfacePalette(page);
        const reader = page.locator("[data-md-reader]");
        await expect(reader).toHaveCount(1);
        expectReaderSurfaces(await readReaderSurfaces(reader), palette, `${scheme} ${route}`);

        const buttons = reader.locator("button[aria-pressed]");
        await buttons.nth(1).click();
        await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
        await expect
          .poll(
            async () => {
              const report = await readReaderSurfaces(reader);
              const selectedRoles = surfaceRolesOf(report.selected ?? "", palette);
              return (
                report.selected !== null &&
                report.selected !== report.frame &&
                selectedRoles.some((role) => role === "default" || role === "page")
              );
            },
            { message: `${scheme} ${route}: selected reader section settles on a lower surface` },
          )
          .toBe(true);
        expectReaderSurfaces(
          await readReaderSurfaces(reader),
          palette,
          `${scheme} ${route} after switching section`,
        );
      }
    });

    test("the demo code panel fills its whole frame on the preview surface", async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/docs/components/button/", { waitUntil: "networkidle" });
      await waitForScheme(page, scheme);
      const palette = await readSurfacePalette(page);
      const previews = page.locator("[data-demo-preview]");
      const count = await previews.count();
      expect(count, `${scheme}: demo previews on the button page`).toBeGreaterThan(0);

      for (let index = 0; index < count; index += 1) {
        const preview = previews.nth(index);
        const name = (await preview.getAttribute("data-demo-preview")) ?? `#${index}`;

        // Preview tab: the visible pane inherits the frame surface or fills it.
        const before = await readDemoCodeSurfaces(preview);
        expect(before, `${scheme} ${name}`).not.toBeNull();
        expectSurfaceColor(before!.frame, palette, "raised", `${scheme} ${name}: frame`);
        expect(
          before!.codePanel,
          `${scheme} ${name}: the code panel paints the frame surface`,
        ).toBe(before!.frame);
        if (!isTransparentColor(before!.panel ?? "")) {
          expectSurfaceColor(before!.panel, palette, "raised", `${scheme} ${name}: preview pane`);
          expect(before!.coversFrame, `${scheme} ${name}: preview pane fills the frame`).toBe(true);
        }

        await preview.getByRole("tab", { name: "Code" }).click();
        await expect(
          preview.locator("[data-demo-code]"),
          `${scheme} ${name}: code panel`,
        ).toBeVisible();
        const code = await readDemoCodeSurfaces(preview);
        expect(code, `${scheme} ${name}`).not.toBeNull();
        expectSurfaceColor(code!.frame, palette, "raised", `${scheme} ${name}: frame`);
        expectSurfaceColor(code!.panel, palette, "raised", `${scheme} ${name}: code panel`);
        expect(code!.panel, `${scheme} ${name}: code panel repeats the frame surface`).toBe(
          code!.frame,
        );
        expectSurfaceColor(code!.codeBlock, palette, "raised", `${scheme} ${name}: code block`);
        expect(
          isTransparentColor(code!.header ?? "") || code!.header === code!.frame,
          `${scheme} ${name}: code header inherits the code panel, got ${code!.header}`,
        ).toBe(true);
        expect(
          code!.coversFrame,
          `${scheme} ${name}: code panel fills the whole frame, including min-height space`,
        ).toBe(true);

        await preview.getByRole("tab", { name: "Preview" }).click();
        await expect(
          preview.locator("[data-demo-code]"),
          `${scheme} ${name}: code hidden`,
        ).toBeHidden();
      }
    });

    test("Copy page and catalog previews inherit their parent surface", async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });

      for (const route of ["/docs/", "/docs/components/button/"]) {
        await page.goto(route, { waitUntil: "networkidle" });
        await waitForScheme(page, scheme);
        const palette = await readSurfacePalette(page);
        const group = page.locator("[data-copy-page]");
        await expect(group).toHaveCount(1);
        const surfaces = await group.evaluate((node) => {
          const copy = node.querySelector<HTMLElement>('button[data-copy-size="button"]');
          return {
            group: getComputedStyle(node).backgroundColor,
            copy: copy ? getComputedStyle(copy).backgroundColor : null,
          };
        });
        expectSurfaceColor(surfaces.group, palette, "raised", `${scheme} ${route}: copy group`);
        expect(
          TRANSPARENT_BACKGROUNDS,
          `${scheme} ${route}: copy action inherits its group surface, got ${surfaces.copy}`,
        ).toContain(surfaces.copy);
      }

      await page.goto("/docs/components/", { waitUntil: "networkidle" });
      await waitForScheme(page, scheme);
      const palette = await readSurfacePalette(page);
      const wells = page.locator("[data-catalog-well]");
      await expect(wells).toHaveCount(77);
      const backgrounds = await wells.evaluateAll((nodes) =>
        nodes.map((node) => getComputedStyle(node).backgroundColor),
      );
      for (const background of backgrounds) {
        expect(
          TRANSPARENT_BACKGROUNDS,
          `${scheme}: catalog preview well inherits the card surface, got ${background}`,
        ).toContain(background);
      }

      // The first pattern card mounts the shipped composer: its surface.default
      // shell must stay distinct from the raised tile it is previewed on.
      const card = page.locator('#ai-patterns article[data-catalog-card="research-answer"]');
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator('[data-ai-pattern-stage="research-answer"]')).toHaveCount(1, {
        timeout: 15_000,
      });
      const shell = card.locator('[data-part="shell"]');
      await expect(shell).toHaveCount(1);
      const composer = await shell.evaluate((node) => ({
        card: getComputedStyle(node.closest("[data-catalog-card]")!).backgroundColor,
        shell: getComputedStyle(node).backgroundColor,
      }));
      expectSurfaceColor(composer.card, palette, "raised", `${scheme}: catalog card`);
      expectSurfaceColor(composer.shell, palette, "default", `${scheme}: composer shell`);
      expect(composer.shell).not.toBe(composer.card);
    });
  });
}

test.describe("surface helper colour parsing", () => {
  test("parses alpha across computed CSS colour formats", () => {
    const cases: Array<[string, number]> = [
      ["transparent", 0],
      ["rgba(0, 0, 0, 0)", 0],
      ["rgba(0, 0, 0, 0.5)", 0.5],
      ["rgba(0, 0, 0, 50%)", 0.5],
      ["rgb(0, 0, 0, 0.5)", 0.5],
      ["rgb(0 0 0 / 0.5)", 0.5],
      ["rgb(0 0 0 / 50%)", 0.5],
      ["rgb(0 0 0 / 0)", 0],
      ["hsl(0 0% 0% / 0.25)", 0.25],
      ["hsla(120, 100%, 25%, 0.75)", 0.75],
      ["lab(93.7482 0 0)", 1],
      ["lab(93.7482 0 0 / 0.4)", 0.4],
      ["oklch(0.6 0.1 20 / 0.2)", 0.2],
      ["oklab(0.217787 -0.00000214577 0.0000050962 / 0.14)", 0.14],
      ["color(srgb 0.972549 0.972549 0.972549 / 0.3)", 0.3],
      ["color(srgb 0 0 0 / 0)", 0],
      ["color(display-p3 1 0 0 / 0.25)", 0.25],
      ["#0000", 0],
      ["#00000080", 128 / 255],
      ["#fff", 1],
      ["rgb(255, 255, 255)", 1],
    ];
    for (const [input, expected] of cases) {
      expect(colorAlpha(input), input).toBeCloseTo(expected, 5);
    }

    expect(isTransparentColor("transparent")).toBe(true);
    expect(isTransparentColor("rgba(0, 0, 0, 0)")).toBe(true);
    expect(isTransparentColor("rgb(0 0 0 / 0)")).toBe(true);
    expect(isTransparentColor("color(srgb 0 0 0 / 0)")).toBe(true);
    expect(isTransparentColor("rgba(0, 0, 0, 0.5)")).toBe(false);
    expect(isTransparentColor("rgb(0 0 0 / 0.5)")).toBe(false);

    expect(isOpaqueColor("lab(93.7482 0 0)")).toBe(true);
    expect(isOpaqueColor("color(srgb 0.972549 0.972549 0.972549)")).toBe(true);
    expect(isOpaqueColor("rgba(0, 0, 0, 0.5)")).toBe(false);
    expect(isOpaqueColor("rgb(0 0 0 / 0.5)")).toBe(false);
    expect(isOpaqueColor("hsla(120, 100%, 25%, 0.5)")).toBe(false);
    expect(isOpaqueColor("oklab(0.217787 -0.00000214577 0.0000050962 / 0.14)")).toBe(false);
    expect(isOpaqueColor("color(srgb 0.972549 0.972549 0.972549 / 0.3)")).toBe(false);
  });
});
