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

export const TRANSPARENT_BACKGROUNDS = ["rgba(0, 0, 0, 0)", "transparent"];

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

/**
 * Reusable nested-surface audit: inside every root, each opaque rounded
 * surface must not repeat its nearest opaque ancestor's surface, unless it is
 * a full-bleed pane covering that ancestor edge to edge.
 */
export async function collectNestedSurfaceIssues(
  page: Page,
  options: NestedSurfaceOptions,
): Promise<NestedSurfaceReport> {
  return page.evaluate(
    ({ roots: rootSelector, ignore, allowFullBleed, surfaceRoles }) => {
      const opaque = (color: string) =>
        color !== "transparent" && color !== "rgba(0, 0, 0, 0)" && !color.includes("/");
      const tokens: Record<string, string> = {};
      for (const role of surfaceRoles) {
        const probe = document.createElement("div");
        probe.style.position = "absolute";
        probe.style.visibility = "hidden";
        probe.style.pointerEvents = "none";
        probe.style.backgroundColor = `var(--surface-${role})`;
        document.body.appendChild(probe);
        tokens[role] = getComputedStyle(probe).backgroundColor;
        probe.remove();
      }
      const rolesOf = (color: string) => surfaceRoles.filter((role) => tokens[role] === color);
      const label = (element: Element) => {
        const parts = [element.tagName.toLowerCase()];
        for (const attribute of [
          "data-showcase",
          "data-catalog-card",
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
      const rootElements = [...document.querySelectorAll(rootSelector)];
      const issues: NestedSurfaceIssue[] = [];
      let checked = 0;
      for (const root of rootElements) {
        const rootLabel = label(root);
        const rootColor = getComputedStyle(root).backgroundColor;
        for (const element of root.querySelectorAll("*")) {
          if (ignore && element.closest(ignore)) continue;
          const style = getComputedStyle(element);
          const background = style.backgroundColor;
          if (!opaque(background)) continue;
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
          const box = element.getBoundingClientRect();
          if (box.width === 0 || box.height === 0) continue;
          checked += 1;
          let ancestor: Element | null = element.parentElement;
          while (
            ancestor &&
            ancestor !== root &&
            !opaque(getComputedStyle(ancestor).backgroundColor)
          ) {
            ancestor = ancestor.parentElement;
          }
          if (!ancestor) continue;
          const ancestorColor =
            ancestor === root ? rootColor : getComputedStyle(ancestor).backgroundColor;
          if (ancestorColor !== background) continue;
          if (allowFullBleed) {
            const ancestorBox = ancestor.getBoundingClientRect();
            const covers =
              Math.abs(box.left - ancestorBox.left) <= 1 &&
              Math.abs(box.top - ancestorBox.top) <= 1 &&
              Math.abs(box.right - ancestorBox.right) <= 1 &&
              Math.abs(box.bottom - ancestorBox.bottom) <= 1;
            if (covers) continue;
          }
          issues.push({
            root: rootLabel,
            element: label(element),
            background,
            roles: rolesOf(background).join("|") || "other",
            ancestor: ancestor === root ? "root" : label(ancestor),
            ancestorBackground: ancestorColor,
            ancestorRoles: rolesOf(ancestorColor).join("|") || "other",
          });
        }
      }
      return {
        roots: rootElements.map((root) => ({
          label: label(root),
          background: getComputedStyle(root).backgroundColor,
          roles: rolesOf(getComputedStyle(root).backgroundColor),
        })),
        issues,
        checked,
      };
    },
    {
      roots: options.roots,
      ignore: options.ignore ?? "",
      allowFullBleed: options.allowFullBleed ?? true,
      surfaceRoles: [...SURFACE_ROLES],
    },
  );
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
      TRANSPARENT_BACKGROUNDS.includes(background),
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
      const inherits = TRANSPARENT_BACKGROUNDS.includes(pane.background);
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
        TRANSPARENT_BACKGROUNDS.includes(frame.header) || frame.header === frame.frame,
        `${message} ${frame.label}: code header inherits the code panel, got ${frame.header}`,
      ).toBe(true);
    }
    expectSurfaceColor(frame.codeBlock, palette, "raised", `${message} ${frame.label}: code block`);
  }
}
