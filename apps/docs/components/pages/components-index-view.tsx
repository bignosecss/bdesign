import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { getComponentOverlay } from "@/lib/content/components";
import { localePath, type Locale } from "@/lib/i18n";
import { categories, registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";

export function ComponentsIndexView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, "/docs/components");
  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/components"
        title={meta.heading}
        description={meta.description}
      />

      {categories.map((category) => (
        <section key={category.name} className="flex flex-col gap-4">
          <Heading level={2} size="lg">
            {category.name}
          </Heading>
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {category.components.map((slug) => {
              const entry = registry.find((item) => item.slug === slug);
              if (!entry) return null;
              const description =
                getComponentOverlay(locale, slug)?.description ?? entry.description;
              return (
                <li key={slug} className="min-w-0 border-t border-border-default pt-3">
                  <Link
                    href={localePath(locale, `/docs/components/${slug}`)}
                    className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <span className="text-label-md font-semibold text-content-primary group-hover:underline group-hover:underline-offset-4">
                      {entry.name}
                    </span>
                    <Text as="p" size="body-sm" tone="secondary">
                      {description}
                    </Text>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
