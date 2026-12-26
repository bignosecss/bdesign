import { getAiPatternContent, getAiPatternElementIndex } from "@/lib/ai-patterns";
import { localePath, type Locale } from "@/lib/i18n";
import type { AiPatternHubData } from "./hub-types";

/**
 * Server-side hub data for /docs/patterns/ai. Reads the merged AI Patterns
 * manifest and element index, then reduces them to the serializable strings and
 * localized hrefs the client lens renders. Counts, element names, roles and
 * component links all derive here so the hub never hardcodes them.
 */
export function buildAiPatternHubData(locale: Locale): AiPatternHubData {
  const content = getAiPatternContent(locale);
  const index = getAiPatternElementIndex(locale);

  return {
    patterns: content.patterns.map((pattern) => ({
      slug: pattern.slug,
      title: pattern.title,
      category: pattern.category,
      summary: pattern.summary,
      href: localePath(locale, `/docs/patterns/ai/${pattern.slug}`),
      elements: pattern.elements.map((element) => ({
        component: element.component,
        role: element.role,
      })),
    })),
    elements: index.map((entry) => ({
      component: entry.component,
      href: localePath(locale, `/docs/components/${entry.slug}`),
    })),
    copy: {
      patternList: content.hub.patternList,
      elementList: content.hub.elementList,
      labels: {
        openPatternAria: content.labels.openPatternAria,
        filterAll: content.labels.filterAll,
        filterGroupAria: content.labels.filterGroupAria,
        showingAll: content.labels.showingAll,
        showingFiltered: content.labels.showingFiltered,
        componentPageLink: content.labels.componentPageLink,
        openComponentAria: content.labels.openComponentAria,
        elementsHeading: content.labels.elementsHeading,
        roleInPattern: content.labels.roleInPattern,
      },
    },
  };
}
