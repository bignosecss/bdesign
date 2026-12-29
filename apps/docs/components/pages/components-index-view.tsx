import { CatalogSwitch } from "@/components/catalog/catalog-switch";
import { buildCatalogData } from "@/components/catalog/catalog-data";
import { PageHeader } from "@/components/page-header";
import type { Locale } from "@/lib/i18n";
import { routeMetaFor } from "@/lib/seo";

/**
 * Components catalog route view: the server page builds the localized catalog
 * data from the registry, AI Patterns manifest and content JSON and passes only
 * the serializable card items to the client Switch island. The server-rendered
 * header keeps metadata, JSON-LD and the visible lead aligned, and the wide
 * shell leaves the grid room for three component columns without a right TOC.
 */
export function ComponentsIndexView({ locale }: { locale: Locale }) {
  const path = "/docs/components";
  const meta = routeMetaFor(locale, path);
  const data = buildCatalogData(locale);

  return (
    <div className="flex flex-col gap-10">
      <PageHeader locale={locale} path={path} title={meta.heading} description={meta.description} />
      <CatalogSwitch data={data} />
    </div>
  );
}
