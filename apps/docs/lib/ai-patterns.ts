import type { AiPattern, AiPatternLinkTarget, AiPatternsContent } from "@/content/types";
import { getAiPatterns } from "@/lib/content/pages";
import { getRoute } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";

export type AiPatternUse = {
  slug: string;
  title: string;
  role: string;
};

export type AiPatternElementSummary = {
  component: string;
  slug: string;
  uses: { slug: string; title: string }[];
};

export type AiPatternTargetLink = {
  href: string;
  label: string;
};

export function getAiPatternContent(locale: Locale): AiPatternsContent {
  return getAiPatterns(locale);
}

export function getAiPattern(locale: Locale, slug: string): AiPattern | undefined {
  return getAiPatterns(locale).patterns.find((pattern) => pattern.slug === slug);
}

/** Patterns that compose a component, derived from the manifest in pattern order. */
export function getPatternsForComponent(locale: Locale, component: string): AiPatternUse[] {
  const uses: AiPatternUse[] = [];
  for (const pattern of getAiPatterns(locale).patterns) {
    const element = pattern.elements.find((entry) => entry.component === component);
    if (element) uses.push({ slug: pattern.slug, title: pattern.title, role: element.role });
  }
  return uses;
}

/** Every component referenced by the manifest, in alphabetical order of component name. */
export function getAiPatternElementIndex(locale: Locale): AiPatternElementSummary[] {
  const byComponent = new Map<string, { slug: string; title: string }[]>();
  for (const pattern of getAiPatterns(locale).patterns) {
    for (const element of pattern.elements) {
      const uses = byComponent.get(element.component) ?? [];
      if (!uses.some((use) => use.slug === pattern.slug)) {
        uses.push({ slug: pattern.slug, title: pattern.title });
      }
      byComponent.set(element.component, uses);
    }
  }
  return [...byComponent.entries()]
    .map(([component, uses]) => ({
      component,
      slug: registry.find((entry) => entry.name === component)?.slug ?? "",
      uses,
    }))
    .sort((a, b) => a.component.localeCompare(b.component, "en"));
}

/** Resolve a manifest link target to a localized href and visible label. */
export function resolveAiPatternTarget(
  locale: Locale,
  target: AiPatternLinkTarget,
): AiPatternTargetLink {
  if (target.kind === "component") {
    const entry = registry.find((item) => item.name === target.name);
    return {
      href: localePath(locale, `/docs/components/${entry?.slug ?? ""}`),
      label: target.name,
    };
  }
  if (target.kind === "pattern") {
    const pattern = getAiPattern(locale, target.slug);
    return {
      href: localePath(locale, `/docs/patterns/ai/${target.slug}`),
      label: pattern?.title ?? target.slug,
    };
  }
  return {
    href: localePath(locale, target.href),
    label: getRoute(locale, target.href)?.navLabel ?? target.href,
  };
}
