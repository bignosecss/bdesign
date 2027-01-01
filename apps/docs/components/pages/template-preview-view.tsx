import { Badge } from "@bdesign-react/Badge";
import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { TemplatePreview } from "@/components/templates/template-preview";
import { TemplateShell } from "@/components/templates/template-shell";
import { getTemplates } from "@/lib/content/pages";
import { getRoutes } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { buildJsonLdGraph, routeMetaFor } from "@/lib/seo";

const SOURCE_URL = "https://github.com/bignosecss/bdesign/tree/main/templates/ai-chat";
const TEMPLATE_APP_PATH = "/templates/ai-chat/app/";
const RAIL_COMPONENT_COUNT = 8;

const focusRing =
  "rounded-sm underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const chipFocusRing =
  "inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

type ComponentEntry = (typeof registry)[number];

function ComponentChips({ entries, locale }: { entries: ComponentEntry[]; locale: Locale }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {entries.map((entry) => (
        <li key={entry.slug}>
          <Link
            href={localePath(locale, `/docs/components/${entry.slug}`)}
            className={chipFocusRing}
          >
            <Badge tone="neutral" size="md">
              {entry.name}
            </Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Live template preview: an editorial header with one primary action, a
 * bounded live-preview frame with a quiet toolbar, and a metadata rail that
 * keeps the at-a-glance facts and component links beside the demo instead of
 * stacking equal-weight sections below it.
 */
export function TemplatePreviewView({ locale }: { locale: Locale }) {
  const path = "/templates/ai-chat";
  const meta = routeMetaFor(locale, path);
  const content = getTemplates(locale).preview;
  const labels = getRoutes(locale).labels;
  const appUrl = `${TEMPLATE_APP_PATH}?lang=${encodeURIComponent(locale)}`;
  const components = content.components
    .map((slug) => registry.find((entry) => entry.slug === slug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const railComponents = components.slice(0, RAIL_COMPONENT_COUNT);
  const moreComponents = components.slice(RAIL_COMPONENT_COUNT);
  const crumbs = [{ label: labels.templates, href: "/templates" }, { label: meta.navLabel }];

  return (
    <TemplateShell locale={locale} path={path}>
      <JsonLd graph={buildJsonLdGraph(locale, path, crumbs)} />
      <article className="mx-auto flex w-full max-w-[72rem] flex-col gap-8">
        <div className="flex flex-col gap-5">
          <Breadcrumbs crumbs={crumbs} currentHref={localePath(locale, path)} locale={locale} />
          <header className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              <Heading level={1} size="xl" className="text-balance">
                {meta.heading}
              </Heading>
              <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
                {meta.description}
              </Text>
            </div>
            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-3"
              data-pagefind-ignore
              data-md-ignore
            >
              <Button
                variant="filled"
                size="md"
                render={<a href={TEMPLATE_APP_PATH} target="_blank" rel="noreferrer" />}
              >
                {content.openLabel}
              </Button>
              <a
                href={SOURCE_URL}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex min-h-11 items-center gap-1.5 text-label-md text-accent-text ${focusRing}`}
              >
                {content.sourceLabel}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </header>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10">
          <section
            aria-label={content.frameTitle}
            className="flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface-default shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border-default px-4 py-2.5">
              <p className="flex items-center gap-2 text-label-sm text-content-primary">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success-base" />
                {content.liveLabel}
              </p>
              <p className="text-body-sm text-content-tertiary">{content.liveNote}</p>
            </div>
            <div className="h-[min(40rem,calc(100dvh-18rem))] min-h-[26rem]">
              <TemplatePreview locale={locale} src={appUrl} title={content.frameTitle} />
            </div>
          </section>

          <aside className="flex flex-col gap-7">
            <section className="flex flex-col gap-3">
              <Text as="h2" size="label-sm" tone="secondary">
                {content.metaHeading}
              </Text>
              <dl className="flex flex-col gap-2.5">
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <dt className="text-body-sm text-content-tertiary">{content.metaStackLabel}</dt>
                  <dd className="text-body-sm text-content-secondary">{content.metaStackValue}</dd>
                </div>
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <dt className="text-body-sm text-content-tertiary">{content.metaScopeLabel}</dt>
                  <dd className="text-body-sm text-content-secondary">{content.metaScopeValue}</dd>
                </div>
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <dt className="text-body-sm text-content-tertiary">
                    {content.metaComponentsLabel}
                  </dt>
                  <dd className="text-body-sm text-content-secondary">
                    {components.length} {content.metaComponentsSuffix}
                  </dd>
                </div>
                <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                  <dt className="text-body-sm text-content-tertiary">{content.metaSourceLabel}</dt>
                  <dd className="text-body-sm text-content-secondary">
                    <a
                      href={SOURCE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1 text-accent-text ${focusRing}`}
                    >
                      {content.metaSourceValue}
                      <span aria-hidden="true">↗</span>
                    </a>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Text as="h2" size="label-sm" tone="secondary">
                  {content.componentsHeading}
                </Text>
                <Badge tone="neutral" size="sm">
                  {components.length}
                </Badge>
              </div>
              <ComponentChips entries={railComponents} locale={locale} />
              {moreComponents.length > 0 ? (
                <details className="group border-t border-border-default pt-3">
                  <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between gap-3 text-label-md text-content-secondary [&::-webkit-details-marker]:hidden">
                    {content.componentsAllLabel}
                    <span aria-hidden="true" className="text-content-tertiary group-open:hidden">
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden text-content-tertiary group-open:inline"
                    >
                      −
                    </span>
                  </summary>
                  <div className="pt-3">
                    <ComponentChips entries={moreComponents} locale={locale} />
                  </div>
                </details>
              ) : null}
            </section>
          </aside>
        </div>

        <div className="grid gap-8 border-t border-border-default pt-8 lg:grid-cols-2 lg:gap-10">
          <section className="flex flex-col gap-4">
            <Heading level={2} size="md">
              {content.interactiveHeading}
            </Heading>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-body-md text-content-secondary marker:text-content-tertiary">
              {content.interactive.map((item) => (
                <li key={item} className="pl-0.5">
                  {item}
                </li>
              ))}
            </ol>
          </section>
          <section className="flex flex-col gap-4">
            <Heading level={2} size="md">
              {content.notesHeading}
            </Heading>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-body-md text-content-secondary marker:text-content-tertiary">
              {content.notes.map((item) => (
                <li key={item} className="pl-0.5">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </article>
    </TemplateShell>
  );
}
