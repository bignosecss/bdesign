import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Surface ownership helpers for the docs e2e gates (DESIGN.md Elevation & Depth).
 *
 * A frame owns one surface: panes inside it inherit that surface or paint the
 * same surface edge to edge, and nested groups step one surface level down
 * instead of repeating their parent's surface. These helpers resolve the
 * surface tokens to the exact computed colors the browser reports, so tests
 * compare roles (surface.default, surface.raised, ...) instead of color
 * literals and hold in both light and dark mode.
 */
export const SURFACE_ROLES = [
  "page",
  "default",
  "raised",
  "raised-high",
  "raised-highest",
  "muted",
] as const;

export type SurfaceRole = (typeof SURFACE_ROLES)[number];
export type SurfacePalette = Record<SurfaceRole, string>;
export type ColorScheme = "light" | "dark";

/**
 * Exact transparent strings common in computed styles. Prefer the alpha helpers
 * below for arbitrary computed colors (`rgb(0 0 0 / 0)`, `color(srgb ... / 0)`, ...).
 * Kept exported for existing specs that compare computed strings directly.
 */
export const TRANSPARENT_BACKGROUNDS = ["rgba(0, 0, 0, 0)", "transparent"];

const ALPHA_EPSILON = 1e-6;

function findTopLevelIndex(value: string, target: string): number {
  let depth = 0;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (char === target && depth === 0) return index;
  }
  return -1;
}

function splitTopLevel(value: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === "(") depth += 1;
    else if (char === ")") depth -= 1;
    else if (char === separator && depth === 0) {
      parts.push(value.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(value.slice(start));
  return parts;
}

function parseAlphaComponent(raw: string): number {
  const token = raw.trim();
  if (token === "") return 1;
  const percent = token.endsWith("%");
  const parsed = Number.parseFloat(percent ? token.slice(0, -1) : token);
  if (!Number.isFinite(parsed)) return 1;
  const alpha = percent ? parsed / 100 : parsed;
  return Math.min(1, Math.max(0, alpha));
}

/**
 * Parse the alpha channel (0..1) of any CSS color string a browser may return
 * from `getComputedStyle`: `transparent`, hex (#rgba / #rrggbbaa), comma-form
 * `rgba()` / `hsla()` (and legacy 4-argument `rgb()` / `hsl()`), and the
 * space-separated ` / alpha` form used by `rgb()`, `hsl()`, `lab()`, `lch()`,
 * `oklab()`, `oklch()`, `hwb()`, `color()` and resolved `color-mix()` output.
 */
export function colorAlpha(color: string): number {
  const value = color.trim().toLowerCase();
  if (value === "") return 1;
  if (value === "transparent") return 0;
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 4) {
      const alpha = Number.parseInt(hex[3]!, 16);
      return Number.isNaN(alpha) ? 1 : alpha / 15;
    }
    if (hex.length === 8) {
      const alpha = Number.parseInt(hex.slice(6), 16);
      return Number.isNaN(alpha) ? 1 : alpha / 255;
    }
    return 1;
  }
  const open = value.indexOf("(");
  if (open === -1 || !value.endsWith(")")) return 1;
  const fn = value.slice(0, open).trim();
  const body = value.slice(open + 1, -1);
  const slash = findTopLevelIndex(body, "/");
  if (slash !== -1) return parseAlphaComponent(body.slice(slash + 1));
  if (fn === "rgb" || fn === "rgba" || fn === "hsl" || fn === "hsla") {
    const parts = splitTopLevel(body, ",");
    if (parts.length === 4) return parseAlphaComponent(parts[3]!);
  }
  return 1;
}

/** True when the color contributes no paint (alpha === 0). */
export function isTransparentColor(color: string): boolean {
  return colorAlpha(color) <= ALPHA_EPSILON;
}

/** True when the color is fully opaque (alpha === 1); translucent fills are not surfaces. */
export function isOpaqueColor(color: string): boolean {
  return colorAlpha(color) >= 1 - ALPHA_EPSILON;
}

/** Resolve every surface token to the browser's computed backgroundColor string. */
export async function readSurfacePalette(page: Page): Promise<SurfacePalette> {
  return page.evaluate((roles) => {
    const palette: Record<string, string> = {};
    for (const role of roles) {
      const probe = document.createElement("div");
      probe.style.position = "absolute";
      probe.style.visibility = "hidden";
      probe.style.pointerEvents = "none";
      probe.style.backgroundColor = `var(--surface-${role})`;
      document.body.appendChild(probe);
      palette[role] = getComputedStyle(probe).backgroundColor;
      probe.remove();
    }
    return palette as Record<(typeof roles)[number], string>;
  }, SURFACE_ROLES);
}

/** Surface roles whose resolved color matches `color` (modes may share values). */
export function surfaceRolesOf(color: string, palette: SurfacePalette): SurfaceRole[] {
  return SURFACE_ROLES.filter((role) => palette[role] === color);
}

/**
 * Fail unless `color` resolves to one of the allowed surface roles.
 * Modes intentionally share values (dark page/default, raised-highest/muted),
 * so every matching role counts.
 */
export function expectSurfaceColor(
  color: string | null | undefined,
  palette: SurfacePalette,
  allowed: SurfaceRole | SurfaceRole[],
  message: string,
): void {
  const roles = Array.isArray(allowed) ? allowed : [allowed];
  const actual = color ? surfaceRolesOf(color, palette) : [];
  expect(
    actual.some((role) => roles.includes(role)),
    `${message}: expected surface.${roles.join(" or surface.")}, got ${color ?? "none"}` +
      ` [${actual.length > 0 ? actual.map((role) => `surface.${role}`).join(", ") : "not a surface token"}]`,
  ).toBe(true);
}

/** Wait until next-themes has applied the emulated color scheme to <html>. */
export async function waitForScheme(page: Page, scheme: ColorScheme): Promise<void> {
  await page.waitForFunction(
    (dark) => document.documentElement.classList.contains("dark") === dark,
    scheme === "dark",
  );
}

export type NestedSurfaceOptions = {
  /** Selector for the surface-owning roots (card, frame, reader). */
  roots: string;
  /** Subtrees that hold live demo specimens rather than docs chrome. */
  ignore?: string;
  /** Expected role of each root; defaults to surface.raised. */
  expectedRoot?: SurfaceRole | SurfaceRole[];
  /** A pane that covers its ancestor's box edge to edge may repeat it. Defaults to true. */
  allowFullBleed?: boolean;
};

export type NestedSurfaceIssue = {
  root: string;
  element: string;
  background: string;
  roles: string;
  ancestor: string;
  ancestorBackground: string;
  ancestorRoles: string;
};

export type NestedSurfaceReport = {
  roots: Array<{ label: string; background: string; roles: SurfaceRole[] }>;
  issues: NestedSurfaceIssue[];
  checked: number;
};

type RawNestedRect = { left: number; top: number; right: number; bottom: number };

type RawNestedAncestor = {
  label: string;
  background: string;
  box: RawNestedRect;
  isRoot: boolean;
};

type RawNestedItem = {
  element: string;
  background: string;
  box: RawNestedRect;
  ancestors: RawNestedAncestor[];
};

type RawNestedRoot = {
  label: string;
  background: string;
  items: RawNestedItem[];
};

function coversBox(box: RawNestedRect, ancestorBox: RawNestedRect): boolean {
  return (
    Math.abs(box.left - ancestorBox.left) <= 1 &&
    Math.abs(box.top - ancestorBox.top) <= 1 &&
    Math.abs(box.right - ancestorBox.right) <= 1 &&
    Math.abs(box.bottom - ancestorBox.bottom) <= 1
  );
}

/**
 * Reusable nested-surface audit: inside every root, each opaque rounded
 * surface must not repeat its nearest opaque ancestor's surface, unless it is
 * a full-bleed pane covering that ancestor edge to edge. Alpha is classified
 * in Node with `colorAlpha`, so translucent fills (comma or slash syntax) are
 * never mistaken for opaque surfaces.
 */
export async function collectNestedSurfaceIssues(
  page: Page,
  options: NestedSurfaceOptions,
): Promise<NestedSurfaceReport> {
  const palette = await readSurfacePalette(page);
  const raw = await page.evaluate(
    ({ roots: rootSelector, ignore }) => {
      const label = (element: Element) => {
        const parts = [element.tagName.toLowerCase()];
        for (const attribute of [
          "data-showcase",
          "data-catalog-card",
          "data-catalog-well",
          "data-demo-frame",
          "data-md-reader",
          "data-workspace-member",
          "data-demo-code",
        ]) {
          if (!element.hasAttribute(attribute)) continue;
          const value = element.getAttribute(attribute);
          parts.push(value ? `[${attribute}="${value}"]` : `[${attribute}]`);
        }
        const classes = (element.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
        if (classes.length > 0) parts.push(`.${classes.slice(0, 4).join(".")}`);
        return parts.join("");
      };
      const rect = (element: Element) => {
        const box = element.getBoundingClientRect();
        return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
      };
      return [...document.querySelectorAll(rootSelector)].map((root) => {
        const rootColor = getComputedStyle(root).backgroundColor;
        const items = [];
        for (const element of root.querySelectorAll("*")) {
          if (ignore && element.closest(ignore)) continue;
          const style = getComputedStyle(element);
          const radius = Math.max(
            ...(
              [
                "borderTopLeftRadius",
                "borderTopRightRadius",
                "borderBottomRightRadius",
                "borderBottomLeftRadius",
              ] as const
            ).map((key) => Number.parseFloat(style[key]) || 0),
          );
          if (radius <= 0) continue;
          const elementBox = element.getBoundingClientRect();
          if (elementBox.width === 0 || elementBox.height === 0) continue;
          const ancestors = [];
          let ancestor: Element | null = element.parentElement;
          while (ancestor) {
            const isRoot = ancestor === root;
            ancestors.push({
              label: isRoot ? "root" : label(ancestor),
              background: isRoot ? rootColor : getComputedStyle(ancestor).backgroundColor,
              box: rect(ancestor),
              isRoot,
            });
            if (isRoot) break;
            ancestor = ancestor.parentElement;
          }
          items.push({
            element: label(element),
            background: style.backgroundColor,
            box: rect(element),
            ancestors,
          });
        }
        return { label: label(root), background: rootColor, items };
      }) as RawNestedRoot[];
    },
    { roots: options.roots, ignore: options.ignore ?? "" },
  );

  const rolesOfColor = (color: string) => surfaceRolesOf(color, palette).join("|") || "other";
  const allowFullBleed = options.allowFullBleed ?? true;
  const issues: NestedSurfaceIssue[] = [];
  let checked = 0;
  for (const root of raw) {
    for (const item of root.items) {
      if (!isOpaqueColor(item.background)) continue;
      checked += 1;
      const ancestor = item.ancestors.find((candidate) => isOpaqueColor(candidate.background));
      if (!ancestor) continue;
      if (ancestor.background !== item.background) continue;
      if (allowFullBleed && coversBox(item.box, ancestor.box)) continue;
      issues.push({
        root: root.label,
        element: item.element,
        background: item.background,
        roles: rolesOfColor(item.background),
        ancestor: ancestor.isRoot ? "root" : ancestor.label,
        ancestorBackground: ancestor.background,
        ancestorRoles: rolesOfColor(ancestor.background),
      });
    }
  }
  return {
    roots: raw.map((root) => ({
      label: root.label,
      background: root.background,
      roles: surfaceRolesOf(root.background, palette),
    })),
    issues,
    checked,
  };
}

/** Assert every root owns the expected surface and no nested rounded surface repeats its parent. */
export async function expectSurfaceOwnership(
  page: Page,
  options: NestedSurfaceOptions,
): Promise<void> {
  const report = await collectNestedSurfaceIssues(page, options);
  const palette = await readSurfacePalette(page);
  const expectedRoot = options.expectedRoot ?? "raised";
  for (const root of report.roots) {
    expectSurfaceColor(root.background, palette, expectedRoot, `frame ${root.label}`);
  }
  expect(
    report.issues,
    `nested rounded surfaces must not repeat their parent's surface:\n${report.issues
      .map(
        (issue) =>
          `  - ${issue.element} (${issue.roles || issue.background}) inside ${issue.root} repeats ${issue.ancestor} (${issue.ancestorRoles || issue.ancestorBackground})`,
      )
      .join("\n")}`,
  ).toEqual([]);
}

export type WorkspaceSurfaceReport = {
  card: string;
  cardWidth: number;
  cardHeight: number;
  rows: Array<{ background: string; width: number; height: number }>;
};

/** Read the workspace showcase card and its nested member rows. */
export async function readWorkspaceSurfaces(card: Locator): Promise<WorkspaceSurfaceReport> {
  return card.evaluate((cardElement) => {
    const cardBox = cardElement.getBoundingClientRect();
    return {
      card: getComputedStyle(cardElement).backgroundColor,
      cardWidth: cardBox.width,
      cardHeight: cardBox.height,
      rows: [...cardElement.querySelectorAll<HTMLElement>("[data-workspace-member]")].map((row) => {
        const box = row.getBoundingClientRect();
        return {
          background: getComputedStyle(row).backgroundColor,
          width: box.width,
          height: box.height,
        };
      }),
    };
  });
}

/** Assert workspace member rows step down from the raised showcase card. */
export function expectWorkspaceSurfaces(
  report: WorkspaceSurfaceReport,
  palette: SurfacePalette,
  message: string,
): void {
  expect(report.rows.length, `${message}: workspace member rows`).toBeGreaterThan(0);
  expectSurfaceColor(report.card, palette, "raised", `${message}: workspace card`);
  for (const [index, row] of report.rows.entries()) {
    expectSurfaceColor(
      row.background,
      palette,
      ["default", "page"],
      `${message}: workspace member row ${index + 1}`,
    );
    expect(
      row.background,
      `${message}: workspace member row ${index + 1} repeats the card surface`,
    ).not.toBe(report.card);
    expect(
      row.width < report.cardWidth || row.height < report.cardHeight,
      `${message}: workspace member row ${index + 1} is nested inside the card, not a full-bleed pane`,
    ).toBe(true);
  }
}

export type ReaderSurfaceReport = {
  frame: string;
  selected: string | null;
  selectedCount: number;
  unselected: string[];
};

/** Read the DESIGN.md reader frame and its section buttons. */
export async function readReaderSurfaces(reader: Locator): Promise<ReaderSurfaceReport> {
  return reader.evaluate((frameElement) => {
    const buttons = [...frameElement.querySelectorAll<HTMLElement>("button[aria-pressed]")];
    const selected = buttons.filter((button) => button.getAttribute("aria-pressed") === "true");
    return {
      frame: getComputedStyle(frameElement).backgroundColor,
      selected: selected[0] ? getComputedStyle(selected[0]).backgroundColor : null,
      selectedCount: selected.length,
      unselected: buttons
        .filter((button) => button.getAttribute("aria-pressed") !== "true")
        .map((button) => getComputedStyle(button).backgroundColor),
    };
  });
}

/** Assert the selected DESIGN.md reader section steps down from the raised frame. */
export function expectReaderSurfaces(
  report: ReaderSurfaceReport,
  palette: SurfacePalette,
  message: string,
): void {
  expectSurfaceColor(report.frame, palette, "raised", `${message}: reader frame`);
  expect(report.selectedCount, `${message}: selected reader section`).toBe(1);
  expectSurfaceColor(
    report.selected,
    palette,
    ["default", "page"],
    `${message}: selected reader section`,
  );
  expect(report.selected, `${message}: selected reader section repeats the frame surface`).not.toBe(
    report.frame,
  );
  for (const [index, background] of report.unselected.entries()) {
    expect(
      isTransparentColor(background),
      `${message}: unselected reader section ${index + 1} should inherit the frame surface, got ${background}`,
    ).toBe(true);
  }
}

export type DemoCodeSurfaceReport = {
  frame: string;
  panel: string | null;
  codePanel: string | null;
  header: string | null;
  codeContainer: string | null;
  codeBlock: string | null;
  coversFrame: boolean;
};

/**
 * Wait for Base UI's keepMounted tab panel transition to settle so exactly one
 * panel is visible before reading computed surfaces.
 */
export async function waitForDemoPanelsSettled(section: Locator): Promise<void> {
  await expect(section.locator('[role="tabpanel"][hidden]')).toHaveCount(1);
}

/** Read the DemoPreview frame, its visible pane and its code chrome. */
export async function readDemoCodeSurfaces(
  section: Locator,
): Promise<DemoCodeSurfaceReport | null> {
  return section.evaluate((sectionElement) => {
    const frame = sectionElement.querySelector<HTMLElement>("[data-demo-frame]");
    if (!frame) return null;
    const panels = [...frame.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
    const panel =
      panels.find(
        (candidate) =>
          !candidate.hasAttribute("hidden") && candidate.getBoundingClientRect().height > 0,
      ) ?? null;
    const codeContainer = frame.querySelector<HTMLElement>("[data-demo-code]");
    const codePanel = codeContainer?.closest<HTMLElement>('[role="tabpanel"]') ?? null;
    const codeBlock = codeContainer?.querySelector<HTMLElement>("pre") ?? null;
    const header = frame.querySelector<HTMLElement>("[data-demo-code-header]");
    const background = (element: Element | null | undefined) =>
      element ? getComputedStyle(element).backgroundColor : null;
    let coversFrame = false;
    if (panel) {
      const frameBox = frame.getBoundingClientRect();
      const panelBox = panel.getBoundingClientRect();
      coversFrame =
        Math.abs(frameBox.left - panelBox.left) <= 1 &&
        Math.abs(frameBox.top - panelBox.top) <= 1 &&
        Math.abs(frameBox.right - panelBox.right) <= 1 &&
        Math.abs(frameBox.bottom - panelBox.bottom) <= 1;
    }
    return {
      frame: getComputedStyle(frame).backgroundColor,
      panel: background(panel),
      codePanel: background(codePanel),
      header: background(header),
      codeContainer: background(codeContainer),
      codeBlock: background(codeBlock),
      coversFrame,
    };
  });
}

export type DemoFrameSurfaceReport = {
  label: string;
  frame: string;
  panes: Array<{ label: string; background: string; visible: boolean; coversFrame: boolean }>;
  codePanel: string | null;
  header: string | null;
  codeBlock: string | null;
};

/** Read every DemoPreview frame's structural chrome on the current page. */
export async function readDemoFrames(page: Page): Promise<DemoFrameSurfaceReport[]> {
  return page.evaluate(() => {
    const background = (element: Element | null | undefined) =>
      element ? getComputedStyle(element).backgroundColor : null;
    return [...document.querySelectorAll<HTMLElement>("[data-demo-frame]")].map((frame) => {
      const frameBox = frame.getBoundingClientRect();
      const codeContainer = frame.querySelector<HTMLElement>("[data-demo-code]");
      const codePanel = codeContainer?.closest<HTMLElement>('[role="tabpanel"]') ?? null;
      return {
        label:
          frame.closest("[data-demo-preview]")?.getAttribute("data-demo-preview") ??
          frame.tagName.toLowerCase(),
        frame: getComputedStyle(frame).backgroundColor,
        panes: [...frame.querySelectorAll<HTMLElement>('[role="tabpanel"]')].map((panel) => {
          const box = panel.getBoundingClientRect();
          const visible = !panel.hasAttribute("hidden") && box.height > 0;
          return {
            label: panel.getAttribute("aria-labelledby") ?? panel.getAttribute("value") ?? "pane",
            background: getComputedStyle(panel).backgroundColor,
            visible,
            coversFrame:
              visible &&
              Math.abs(frameBox.left - box.left) <= 1 &&
              Math.abs(frameBox.top - box.top) <= 1 &&
              Math.abs(frameBox.right - box.right) <= 1 &&
              Math.abs(frameBox.bottom - box.bottom) <= 1,
          };
        }),
        codePanel: background(codePanel),
        header: background(frame.querySelector<HTMLElement>("[data-demo-code-header]")),
        codeBlock: background(codeContainer?.querySelector<HTMLElement>("pre")),
      };
    });
  });
}

/**
 * Assert every DemoPreview frame on the page owns surface.raised and its panes
 * either inherit that surface or paint it edge to edge.
 */
export function expectDemoFrameChrome(
  frames: DemoFrameSurfaceReport[],
  palette: SurfacePalette,
  message: string,
): void {
  for (const frame of frames) {
    expectSurfaceColor(frame.frame, palette, "raised", `${message} ${frame.label}: frame`);
    for (const pane of frame.panes) {
      const inherits = isTransparentColor(pane.background);
      if (!inherits) {
        expectSurfaceColor(
          pane.background,
          palette,
          "raised",
          `${message} ${frame.label}: pane ${pane.label}`,
        );
      }
      if (pane.visible && !inherits) {
        expect(
          pane.coversFrame,
          `${message} ${frame.label}: opaque pane fills the whole frame`,
        ).toBe(true);
      }
    }
    expectSurfaceColor(frame.codePanel, palette, "raised", `${message} ${frame.label}: code panel`);
    if (frame.header !== null) {
      expect(
        isTransparentColor(frame.header) || frame.header === frame.frame,
        `${message} ${frame.label}: code header inherits the code panel, got ${frame.header}`,
      ).toBe(true);
    }
    expectSurfaceColor(frame.codeBlock, palette, "raised", `${message} ${frame.label}: code block`);
  }
}

export type CatalogWellReport = {
  cards: number;
  wells: Array<{ background: string; marked: boolean }>;
};

/**
 * Read the catalog preview well for every card. The facade-polished DOM marks
 * each well with `[data-catalog-well]`; the base docs DOM exposes the same
 * window as the parent of `[data-catalog-preview]`, so both resolve to one
 * well per card without depending on a card count.
 */
export async function readCatalogWells(page: Page): Promise<CatalogWellReport> {
  return page.evaluate(() => {
    const cards = [...document.querySelectorAll<HTMLElement>("[data-catalog-card]")];
    return {
      cards: cards.length,
      wells: cards.map((card) => {
        const marked = card.querySelector<HTMLElement>("[data-catalog-well]");
        const preview = card.querySelector<HTMLElement>("[data-catalog-preview]");
        const well = marked ?? preview?.parentElement ?? null;
        return {
          background: well ? getComputedStyle(well).backgroundColor : "",
          marked: marked !== null,
        };
      }),
    };
  });
}

/**
 * Assert every catalog card has one preview well and that the well follows the
 * card surface: transparent when marked `[data-catalog-well]` (the raised card
 * owns the surface), or stepped down to surface.default on the base DOM; it
 * never repeats the raised card. The count is derived from the page's cards so
 * adding or removing a catalog entry never needs a hardcoded total, while the
 * `> 0`, per-card and surface checks keep the gate from passing vacuously.
 */
export function expectCatalogWells(
  report: CatalogWellReport,
  palette: SurfacePalette,
  message: string,
): void {
  expect(report.cards, `${message}: catalog cards`).toBeGreaterThan(0);
  expect(report.wells.length, `${message}: every catalog card has a preview well`).toBe(
    report.cards,
  );
  for (const [index, well] of report.wells.entries()) {
    expect(well.background, `${message}: card ${index + 1} preview well is missing`).not.toBe("");
    if (well.marked) {
      expect(
        isTransparentColor(well.background),
        `${message}: card ${index + 1} preview well inherits its card surface, got ${well.background}`,
      ).toBe(true);
    } else {
      expect(
        isTransparentColor(well.background) ||
          surfaceRolesOf(well.background, palette).includes("default"),
        `${message}: card ${index + 1} preview well must inherit the card or step down to surface.default, got ${well.background}`,
      ).toBe(true);
    }
  }
}
