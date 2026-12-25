import { Badge } from "@bdesign-react/Badge";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { Fragment } from "react";
import { PageHeader } from "@/components/page-header";
import { getAiPatternContent, getAiPatternElementIndex } from "@/lib/ai-patterns";
import { formatMessage, localePath, type Locale } from "@/lib/i18n";
import { routeMetaFor } from "@/lib/seo";

const linkClass =
  "rounded-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/**
 * AI Patterns hub: the two-layer explanation, six pattern cards with their
 * element sets, and the 13-element index derived from the bilingual pattern
 * manifest. Element backlinks and this index share the same manifest.
 */
export function AiPatternHubView({ locale }: { locale: Locale }) {
  const path = "/docs/patterns/ai";
  const meta = routeMetaFor(locale, path);
  const content = getAiPatternContent(locale);
  const elements = getAiPatternElementIndex(locale);
  const { hub, labels, patterns } = content;
  const layerItems = [hub.layers.items.patterns, hub.layers.items.elements];

  return (
    <article className="flex flex-col gap-12">
      <PageHeader locale={locale} path={path} title={meta.heading} description={meta.description} />

      <section className="flex flex-col gap-5">
        <Heading level={2} size="lg" id="layers">
          {hub.layers.heading}
        </Heading>
        <Text as="p" size="body-md" tone="secondary">
          {hub.layers.lead}
        </Text>
        <div className="grid gap-6 sm:grid-cols-2">
          {layerItems.map((item) => (
            <div
              key={item.title}
              className="flex min-w-0 flex-col gap-2 border-t border-border-default pt-3"
            >
              <Heading level={3} size="sm">
                {item.title}
              </Heading>
              <Text as="p" size="body-sm" tone="secondary">
                {item.body}
              </Text>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <Heading level={2} size="lg" id="patterns">
          {hub.patternList.heading}
        </Heading>
        <Text as="p" size="body-md" tone="secondary">
          {hub.patternList.lead}
        </Text>
        <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {patterns.map((pattern) => (
            <li
              key={pattern.slug}
              className="group relative flex min-w-0 flex-col gap-2 border-t border-border-default pt-3"
            >
              <p className="text-label-sm text-content-tertiary">{pattern.category}</p>
              <Heading level={3} size="sm">
                <Link
                  href={localePath(locale, `/docs/patterns/ai/${pattern.slug}`)}
                  aria-label={formatMessage(labels.openPatternAria, { name: pattern.title })}
                  className="rounded-sm no-underline after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring group-hover:underline group-hover:underline-offset-4"
                >
                  {pattern.title}
                </Link>
              </Heading>
              <Text as="p" size="body-sm" tone="secondary">
                {pattern.summary}
              </Text>
              <span className="flex flex-wrap gap-1.5">
                {pattern.elements.map((element) => (
                  <Badge key={element.component} tone="neutral">
                    {element.component}
                  </Badge>
                ))}
              </span>
              <span className="text-label-sm text-accent-text">
                {labels.openPattern} <span aria-hidden="true">→</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-5">
        <Heading level={2} size="lg" id="elements">
          {hub.elementList.heading}
        </Heading>
        <Text as="p" size="body-md" tone="secondary">
          {hub.elementList.lead}
        </Text>
        <ul className="flex flex-col">
          {elements.map((element) => (
            <li
              key={element.component}
              className="flex min-w-0 flex-col gap-1.5 border-t border-border-default py-3 last:border-b-0"
            >
              <Link
                href={localePath(locale, `/docs/components/${element.slug}`)}
                className="w-fit rounded-sm text-label-md font-semibold text-content-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {element.component}
              </Link>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-content-secondary">
                <span>{labels.usedIn}</span>
                {element.uses.map((use, index) => (
                  <Fragment key={use.slug}>
                    {index > 0 ? (
                      <span aria-hidden="true" className="text-content-tertiary">
                        ·
                      </span>
                    ) : null}
                    <Link
                      href={localePath(locale, `/docs/patterns/ai/${use.slug}`)}
                      className={linkClass}
                    >
                      {use.title}
                    </Link>
                  </Fragment>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
