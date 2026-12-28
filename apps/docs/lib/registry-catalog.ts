import { getComponentOverlay } from "./content/components";
import { getRoutes } from "./content/routes";
import { localePath, type Locale } from "./i18n";
import { registry } from "./registry";

/** One serializable entry the registry workbench renders for the current locale. */
export type RegistryCatalogEntry = {
  name: string;
  slug: string;
  /** Group the workbench lists the entry under; Conversation renders as AI Elements. */
  group: "components" | "ai";
  /** Localized category label for the detail pane. */
  categoryLabel: string;
  /** One-line registry description, at most 80 characters. */
  description: string;
  variants: string[];
  sizes: string[];
  tones: string[];
  defaults: Record<string, string | number>;
  since: string;
  /** Localized route to the component documentation page. */
  href: string;
};

function roleKeys(value: unknown): string[] {
  return value && typeof value === "object" ? Object.keys(value) : [];
}

function defaultValues(value: unknown): Record<string, string | number> {
  return value && typeof value === "object" ? (value as Record<string, string | number>) : {};
}

/**
 * Server-side catalog projection for the CLI registry workbench: reads the
 * generated component registry, metadata roles and localized overlay copy, and
 * returns only the fields the client island renders. Registry order is kept, so
 * components follow the docs category order and AI Elements stay contiguous.
 */
export function buildRegistryEntries(locale: Locale): RegistryCatalogEntry[] {
  const labels = getRoutes(locale).labels;
  return registry.map((entry) => {
    const meta = entry.meta;
    const overlay = getComponentOverlay(locale, entry.slug);
    const isAi = entry.category === "Conversation";
    return {
      name: entry.name,
      slug: entry.slug,
      group: isAi ? "ai" : "components",
      categoryLabel: isAi ? labels.aiElements : entry.category,
      description: overlay?.registryDescription ?? overlay?.description ?? entry.description,
      variants: roleKeys(meta.variants),
      sizes: roleKeys(meta.sizes),
      tones: roleKeys(meta.tones),
      defaults: defaultValues(meta.defaults),
      since: entry.since,
      href: localePath(locale, `/docs/components/${entry.slug}/`),
    };
  });
}
