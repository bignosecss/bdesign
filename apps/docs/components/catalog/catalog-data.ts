import { getAiPatternContent } from "@/lib/ai-patterns";
import { getComponentOverlay } from "@/lib/content/components";
import { getRoutes } from "@/lib/content/routes";
import { getUi } from "@/lib/content/ui";
import { formatMessage, localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";
import type { CatalogData, CatalogEntryItem, CatalogPatternItem } from "./types";

/**
 * Server-side catalog data for /docs/components. Reads the merged AI Patterns
 * manifest, the generated component registry and the localized content JSON,
 * then reduces them to the small serializable items the client switch renders.
 * The registry and content overlays never enter the client bundle; components
 * keep registry order and AI Elements follow their Conversation registry order.
 */
export function buildCatalogData(locale: Locale): CatalogData {
  const copy = getUi(locale).catalog;
  const patternContent = getAiPatternContent(locale);
  const routeLabels = getRoutes(locale).labels;
  const componentsMeta = routeMetaFor(locale, "/docs/components");
  const categories = copy.categories as Record<string, string | undefined>;

  const patterns: CatalogPatternItem[] = patternContent.patterns.map((pattern) => ({
    slug: pattern.slug,
    title: pattern.title,
    category: pattern.category,
    summary: pattern.summary,
    href: localePath(locale, `/docs/patterns/ai/${pattern.slug}`),
    elementCountLabel: formatMessage(copy.counts.elements, {
      count: pattern.elements.length,
    }),
  }));

  const entries: CatalogEntryItem[] = registry.map((item) => {
    const isAiElement = item.category === "Conversation";
    return {
      slug: item.slug,
      name: item.name,
      description: getComponentOverlay(locale, item.slug)?.description ?? item.description,
      href: localePath(locale, `/docs/components/${item.slug}`),
      categoryLabel: isAiElement ? "" : (categories[item.category] ?? item.category),
      demoName: item.demos[0]?.name ?? "",
      kind: isAiElement ? "ai" : "component",
    };
  });

  const components = entries.filter((entry) => entry.kind === "component");
  const aiElements = entries.filter((entry) => entry.kind === "ai");

  return {
    locale,
    patternsHeading: copy.patternsHeading,
    patternsCount: formatMessage(copy.counts.scenarios, { count: patterns.length }),
    componentsHeading: componentsMeta.heading,
    componentsCount: formatMessage(copy.counts.components, { count: components.length }),
    aiElementsHeading: routeLabels.aiElements,
    aiElementsCount: formatMessage(copy.counts.elements, { count: aiElements.length }),
    openPatternLabel: patternContent.labels.openPattern,
    densityLabel: copy.densityLabel,
    densityPreviewLabel: copy.density.preview,
    densityIndexLabel: copy.density.index,
    patterns,
    components,
    aiElements,
  };
}
