import { getRoutes } from "./content/routes";
import { localePath, logicalPath, type Locale } from "./i18n";

export const docsRoot = "/docs";
export const quickStartHref = "/docs/getting-started";
export const githubUrl = "https://github.com/bignosecss/bdesign";
export const licenseUrl = "https://github.com/bignosecss/bdesign/blob/main/LICENSE";

export type NavMatch = { exact?: string[]; prefixes?: string[]; exclude?: string[] };

export type PrimaryNavItem = NavMatch & {
  id: "docs" | "components" | "foundations";
  href: string;
  label: string;
};

/**
 * Canonical list of category-"Conversation" components; check-docs keeps these
 * slugs in sync with lib/registry.ts in both directions.
 */
const conversationPaths = [
  "/docs/components/artifact-panel",
  "/docs/components/bubble",
  "/docs/components/chat",
  "/docs/components/checkpoint",
  "/docs/components/code-block",
  "/docs/components/confirmation",
  "/docs/components/context",
  "/docs/components/diff",
  "/docs/components/file-tree",
  "/docs/components/inline-citation",
  "/docs/components/markdown",
  "/docs/components/message",
  "/docs/components/message-rail",
  "/docs/components/message-scroller",
  "/docs/components/model-selector",
  "/docs/components/permission-mode",
  "/docs/components/plan",
  "/docs/components/prompt-input",
  "/docs/components/questionnaire",
  "/docs/components/reasoning",
  "/docs/components/sources",
  "/docs/components/stack-trace",
  "/docs/components/status-indicator",
  "/docs/components/streaming-text",
  "/docs/components/subagent",
  "/docs/components/suggestion",
  "/docs/components/task",
  "/docs/components/terminal",
  "/docs/components/test-results",
  "/docs/components/tool-call",
  "/docs/components/tool-timeline",
  "/docs/components/trace",
];

export const conversationComponentPaths: readonly string[] = conversationPaths;

/** AI Patterns hub and its scenarios, grouped under Components navigation. */
const aiPatternPaths = ["/docs/patterns/ai"];

/** Path matches per primary-nav id; Components owns the catalog and pattern guides. */
const NAV_MATCHES: Record<PrimaryNavItem["id"], NavMatch> = {
  docs: { exact: ["/docs", "/docs/getting-started"] },
  components: {
    prefixes: [
      ...aiPatternPaths,
      "/docs/components",
      "/docs/patterns/forms",
      "/docs/patterns/feedback",
    ],
  },
  foundations: { prefixes: ["/docs/foundations"] },
};

/** Main navigation shared by the header, mobile menu and footer. */
export function getPrimaryNav(locale: Locale): PrimaryNavItem[] {
  return getRoutes(locale).primaryNav.map((item) => ({
    id: item.id,
    href: item.href.replace(/\/+$/, "") || "/",
    label: item.label,
    ...NAV_MATCHES[item.id],
  }));
}

function trimPath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

/** True when a pathname belongs to a nav item; locale prefix and trailing slashes are ignored. */
export function matchesPath(pathname: string, match: NavMatch): boolean {
  const path = trimPath(logicalPath(pathname));
  if (match.exclude?.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return false;
  }
  if (match.exact?.includes(path)) return true;
  return Boolean(
    match.prefixes?.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)),
  );
}

/**
 * `aria-current` for a primary-nav item: `page` only when the pathname is the item's
 * own route, `true` when it is a descendant of that section.
 */
export function ariaCurrentFor(
  pathname: string,
  item: PrimaryNavItem,
): "page" | "true" | undefined {
  if (!matchesPath(pathname, item)) return undefined;
  return trimPath(logicalPath(pathname)) === trimPath(item.href) ? "page" : "true";
}

export const docStartPages = [{ href: "/docs" }, { href: "/docs/getting-started" }] as const;

export const foundations = [
  { slug: "color" },
  { slug: "typography" },
  { slug: "spacing" },
  { slug: "radius" },
  { slug: "elevation" },
  { slug: "motion" },
] as const;

export const patterns = [
  { href: "/docs/patterns/forms", slug: "forms" },
  { href: "/docs/patterns/feedback", slug: "feedback" },
] as const;

export const resources = [
  { href: "/docs/resources/design-md" },
  { href: "/docs/resources/registry" },
  { href: "/docs/resources/changelog" },
] as const;

/** Footer navigation groups with localized labels and hrefs for the locale. */
export function getFooterNav(locale: Locale) {
  const routes = getRoutes(locale);
  return routes.footer.map((group) => ({
    title: group.title,
    items: group.routes.map((route) => ({
      href: localePath(locale, route),
      label: routes.routes[route]?.navLabel ?? route,
    })),
  }));
}
