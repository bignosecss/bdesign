import { getPatternsForComponent } from "./ai-patterns";
import { chatTermsForComponent } from "./chat-vocabulary";
import { getRoute, getRoutes } from "./content/routes";
import { localePath, normalizeRoute, stripLocale, type Locale } from "./i18n";
import { registry } from "./registry";

export type TocItem = { id: string; label: string };
export type Crumb = { label: string; href?: string };
export type PagerEntry = { href: string; title: string };
export type SidebarLink = { href: string; title: string };
export type SidebarGroup = { id: string; title: string; items: SidebarLink[] };
export type TocTreeNode = {
  id?: string;
  href?: string;
  label: string;
  active?: boolean;
  children?: TocTreeNode[];
};

/** Stable heading ids shared by component pages and the table of contents. */
export const componentSectionIds = {
  installation: "installation",
  usage: "usage",
  whenToUse: "when-to-use",
  whenNotToUse: "when-not-to-use",
  examples: "examples",
  vocabulary: "vocabulary",
  variants: "variants",
  sizes: "sizes",
  tones: "tones",
  states: "states",
  parts: "parts",
  props: "props",
  tokens: "tokens",
  accessibility: "accessibility",
  doDont: "do-dont",
  patterns: "patterns",
} as const;

/** Logical route path with trailing slashes trimmed; the root stays "/". */
export function normalizePath(pathname: string): string {
  return normalizeRoute(logicalOnly(pathname));
}

function logicalOnly(pathname: string): string {
  return stripLocale(pathname).path;
}

function routeLabel(locale: Locale, route: string, fallback?: string): string {
  return getRoute(locale, route)?.navLabel ?? fallback ?? route;
}

/** Ordered docs pages used by the previous/next pager for the locale. */
export function getDocPages(locale: Locale): PagerEntry[] {
  const routes = getRoutes(locale);
  return routes.pagerOrder
    .filter((route) => routes.routes[route])
    .map((route) => ({
      href: localePath(locale, route),
      title: routes.routes[route]?.navLabel ?? route,
    }));
}

/**
 * Flat sidebar sections: Start, Components, AI Patterns, AI Elements, Resources.
 * Component and AI-element lists are flat (no category subheads); guide pages
 * (forms/feedback) live in Components, AI Patterns holds the hub and six
 * scenarios, every Conversation component is a real AI Elements page, and
 * Foundations is one item whose page hierarchy lives in the right-hand TOC.
 */
export function getSidebarGroups(locale: Locale): SidebarGroup[] {
  return getRoutes(locale).sidebar.map((group) => ({
    id: group.id,
    title: group.label,
    items: group.routes.map((route) => ({
      href: localePath(locale, route),
      title: routeLabel(locale, route),
    })),
  }));
}

/** Exact link match, plus Foundations staying active on every foundation subpage. */
export function isSidebarLinkActive(href: string, pathname: string): boolean {
  const path = normalizePath(pathname);
  const target = normalizePath(href);
  if (path === target) return true;
  return target === "/docs/foundations" && path.startsWith("/docs/foundations/");
}

/** Breadcrumb trail for the current docs pathname; hrefs are logical routes. */
export function getBreadcrumbs(pathname: string): Crumb[] {
  const { locale, path } = stripLocale(pathname);
  const routes = getRoutes(locale);
  const labels = routes.labels;
  if (path === "/docs") return [{ label: labels.docs }];

  const root: Crumb = { label: labels.docs, href: "/docs" };
  const parts = path.split("/").filter(Boolean);

  if (parts[1] === "getting-started") {
    return [root, { label: routeLabel(locale, path) }];
  }

  if (parts[1] === "foundations") {
    const slug = parts[2];
    if (!slug)
      return [root, { label: routeLabel(locale, "/docs/foundations", labels.foundations) }];
    return [
      root,
      {
        label: routeLabel(locale, "/docs/foundations", labels.foundations),
        href: "/docs/foundations",
      },
      { label: routeLabel(locale, path, slug) },
    ];
  }

  if (parts[1] === "components") {
    const slug = parts[2];
    const entry = slug ? registry.find((item) => item.slug === slug) : undefined;
    if (!slug) return [root, { label: routeLabel(locale, "/docs/components", labels.components) }];
    return [
      root,
      {
        label: routeLabel(locale, "/docs/components", labels.components),
        href: "/docs/components",
      },
      { label: entry?.name ?? slug },
    ];
  }

  if (parts[1] === "patterns" && parts[2] === "ai") {
    const components: Crumb = {
      label: routeLabel(locale, "/docs/components", labels.components),
      href: "/docs/components",
    };
    const aiPatterns = routeLabel(locale, "/docs/patterns/ai", labels.aiElements);
    if (!parts[3]) return [root, components, { label: aiPatterns }];
    return [
      root,
      components,
      { label: aiPatterns, href: "/docs/patterns/ai" },
      { label: routeLabel(locale, path, parts[3]) },
    ];
  }

  if (parts[1] === "patterns") {
    return [
      root,
      {
        label: routeLabel(locale, "/docs/components", labels.components),
        href: "/docs/components",
      },
      { label: routeLabel(locale, path, parts[2]) },
    ];
  }

  if (parts[1] === "resources") {
    return [
      root,
      { label: labels.resources },
      { label: routeLabel(locale, path, parts[2] ?? labels.resources) },
    ];
  }

  return [root];
}

/** Table of contents for the current docs pathname; empty when the page has no sections. */
export function getToc(pathname: string): TocItem[] {
  const { locale, path } = stripLocale(pathname);
  const routes = getRoutes(locale);
  const route = routes.routes[path];
  if (route?.toc) return route.toc;
  if (route?.kind !== "component" || !route.slug) return [];

  const entry = registry.find((item) => item.slug === route.slug);
  if (!entry) return [];
  const meta = entry.meta as Record<string, Record<string, string> | undefined>;
  const has = (key: string) => Object.keys(meta[key] ?? {}).length > 0;
  const labels = routes.sectionLabels;
  const ids = componentSectionIds;
  const items: TocItem[] = [
    { id: ids.installation, label: labels.installation },
    { id: ids.usage, label: labels.usage },
    { id: ids.examples, label: labels.examples },
  ];
  if (getPatternsForComponent(locale, entry.name).length > 0) {
    items.push({ id: ids.patterns, label: labels.patterns });
  }
  if (entry.name === "Questionnaire") {
    items.push(
      { id: "interaction", label: labels.interaction },
      { id: "recording", label: labels.recording },
    );
  }
  if (entry.name === "MessageRail") {
    items.push({ id: "recording", label: labels.recording });
  }
  items.push(
    { id: ids.whenToUse, label: labels.whenToUse },
    { id: ids.whenNotToUse, label: labels.whenNotToUse },
  );
  if (has("variants")) items.push({ id: ids.variants, label: labels.variants });
  if (has("sizes")) items.push({ id: ids.sizes, label: labels.sizes });
  if (has("tones")) items.push({ id: ids.tones, label: labels.tones });
  if (has("states")) items.push({ id: ids.states, label: labels.states });
  if (has("parts")) items.push({ id: ids.parts, label: labels.parts });
  items.push(
    { id: ids.props, label: labels.props },
    { id: ids.tokens, label: labels.tokens },
    { id: ids.accessibility, label: labels.accessibility },
  );
  if (chatTermsForComponent(locale, entry.name).length > 0) {
    items.push({ id: ids.vocabulary, label: labels.vocabulary });
  }
  items.push({ id: ids.doDont, label: labels.doDont });
  return items;
}

/**
 * Right-hand TOC tree for foundations: Foundations → six pages → the active page's
 * sections. Every other route (including component pages) uses the flat page-section TOC.
 */
export function getTocTree(pathname: string): TocTreeNode[] | null {
  const { locale, path } = stripLocale(pathname);
  if (path !== "/docs/foundations" && !path.startsWith("/docs/foundations/")) return null;
  const routes = getRoutes(locale);
  const foundationRoutes = Object.keys(routes.routes).filter(
    (route) => routes.routes[route]?.kind === "foundation",
  );
  const sections = path === "/docs/foundations" ? [] : getToc(pathname);
  return [
    {
      href: localePath(locale, "/docs/foundations"),
      label: routeLabel(locale, "/docs/foundations", routes.labels.foundations),
      active: path === "/docs/foundations",
      children: foundationRoutes.map((route) => {
        const href = localePath(locale, route);
        const active = path === route;
        return {
          href,
          label: routeLabel(locale, route),
          active,
          children:
            active && sections.length > 0
              ? sections.map((section) => ({ id: section.id, label: section.label }))
              : undefined,
        };
      }),
    },
  ];
}

/** Previous and next docs pages for the pager. */
export function getPager(pathname: string): { prev?: PagerEntry; next?: PagerEntry } {
  const { locale, path } = stripLocale(pathname);
  const pages = getDocPages(locale);
  const index = pages.findIndex((page) => stripLocale(page.href).path === path);
  if (index === -1) return {};
  return {
    prev: index > 0 ? pages[index - 1] : undefined,
    next: index < pages.length - 1 ? pages[index + 1] : undefined,
  };
}

/** Compatibility export for e2e specs: zh-order docs page hrefs without trailing slash. */
export const docPages: PagerEntry[] = getDocPages("zh-CN").map((page) => ({
  href: stripLocale(page.href).path,
  title: page.title,
}));
