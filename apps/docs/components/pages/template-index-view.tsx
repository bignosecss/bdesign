import { Badge } from "@bdesign-react/Badge";
import { Button } from "@bdesign-react/Button";
import { Card } from "@bdesign-react/Card";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { TemplateShell } from "@/components/templates/template-shell";
import { getTemplates } from "@/lib/content/pages";
import { getRoutes } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { buildJsonLdGraph, routeMetaFor } from "@/lib/seo";

const SOURCE_URL = "https://github.com/bignosecss/bdesign/tree/main/templates/ai-chat";

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Template gallery: currently the AI Chat template, linking to its live preview and source. */
export function TemplateIndexView({ locale }: { locale: Locale }) {
  const path = "/templates";
  const meta = routeMetaFor(locale, path);
  const content = getTemplates(locale);
  const card = content.index.card;
  const labels = getRoutes(locale).labels;
  const components = content.preview.components
    .map((slug) => registry.find((entry) => entry.slug === slug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <TemplateShell locale={locale} path={path}>
      <JsonLd graph={buildJsonLdGraph(locale, path, [{ label: labels.templates }])} />
      <article className="mx-auto flex w-full max-w-[72rem] flex-col gap-8">
        <header className="flex max-w-3xl flex-col gap-2">
          <Heading level={1} size="xl" className="text-balance">
            {meta.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
            {content.index.lead}
          </Text>
        </header>

        <Card className="overflow-hidden">
          <div className="grid gap-0 md:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="flex flex-col gap-4 p-6">
              <div className="flex flex-col gap-1.5">
                <Heading level={2} size="lg">
                  {card.name}
                </Heading>
                <Text as="p" size="label-md" tone="secondary">
                  {card.tagline}
                </Text>
              </div>
              <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
                {card.description}
              </Text>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-body-sm text-content-secondary marker:text-content-tertiary">
                {card.features.map((feature) => (
                  <li key={feature} className="pl-0.5">
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button
                  variant="filled"
                  render={<Link href={localePath(locale, "/templates/ai-chat")} />}
                >
                  {card.previewLabel}
                </Button>
                <Button
                  variant="outlined"
                  render={<a href={SOURCE_URL} target="_blank" rel="noreferrer" />}
                >
                  {card.sourceLabel}
                </Button>
              </div>
            </div>
            <aside className="flex flex-col gap-3 border-t border-border-default bg-surface-raised p-6 md:border-l md:border-t-0">
              <p className="text-label-sm text-content-tertiary">
                {content.preview.componentsHeading}
              </p>
              <ul className="flex flex-wrap gap-2">
                {components.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      href={localePath(locale, `/docs/components/${entry.slug}`)}
                      className={`inline-flex ${focusRing}`}
                    >
                      <Badge tone="neutral" size="md">
                        {entry.name}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </Card>
      </article>
    </TemplateShell>
  );
}
