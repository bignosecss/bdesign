import type { Locale } from "@/lib/i18n";

/** One AI Pattern card in the catalog (serializable from the server page). */
export type CatalogPatternItem = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  href: string;
  /** Localized "N elements" count for the card footer. */
  elementCountLabel: string;
};

/** One building-block card or flat-index row. */
export type CatalogEntryItem = {
  slug: string;
  name: string;
  description: string;
  href: string;
  /** Localized category label for components; empty for AI Elements. */
  categoryLabel: string;
  /** First demo export name used by the lazy preview card. */
  demoName: string;
  kind: "component" | "ai";
};

/** Serializable catalog payload passed from the server page to the client switch. */
export type CatalogData = {
  locale: Locale;
  patternsHeading: string;
  patternsCount: string;
  componentsHeading: string;
  componentsCount: string;
  aiElementsHeading: string;
  aiElementsCount: string;
  openPatternLabel: string;
  densityLabel: string;
  densityPreviewLabel: string;
  densityIndexLabel: string;
  patterns: CatalogPatternItem[];
  components: CatalogEntryItem[];
  aiElements: CatalogEntryItem[];
};
