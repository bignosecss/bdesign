import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import { ElementLens } from "@/components/ai-patterns/element-lens";
import { buildAiPatternHubData } from "@/components/ai-patterns/hub-data";
import { PageHeader } from "@/components/page-header";
import { getAiPatternContent } from "@/lib/ai-patterns";
import type { Locale } from "@/lib/i18n";
import { routeMetaFor } from "@/lib/seo";

/**
 * AI Patterns hub: a compact explanation of patterns and elements followed by
 * the element-lens filter. The server view builds the serializable pattern and
 * element data from the bilingual manifest and passes it to the client lens;
 * headings, counts and links derive from that manifest.
 */
export function AiPatternHubView({ locale }: { locale: Locale }) {
  const path = "/docs/patterns/ai";
  const meta = routeMetaFor(locale, path);
  const { hub } = getAiPatternContent(locale);
  const layerItems = [hub.layers.items.patterns, hub.layers.items.elements];
  const data = buildAiPatternHubData(locale);

  return (
    <article className="flex flex-col gap-12">
      <PageHeader locale={locale} path={path} title={meta.heading} description={meta.description} />

      <section
        id="layers"
        aria-labelledby="layers-title"
        className="flex scroll-mt-20 flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="layers-title" className="text-balance">
            {hub.layers.heading}
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose text-pretty">
            {hub.layers.lead}
          </Text>
        </div>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {layerItems.map((item) => (
            <div
              key={item.title}
              className="flex min-w-0 flex-col gap-1.5 border-t border-border-default pt-3"
            >
              <dt className="text-label-md text-content-primary">{item.title}</dt>
              <dd className="m-0 text-body-sm text-content-secondary text-pretty">{item.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ElementLens data={data} />
    </article>
  );
}
