import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import { TemplatePreview } from "@/components/templates/template-preview";
import { JsonLd } from "@/components/json-ld";
import { TemplateShell } from "@/components/templates/template-shell";
import { getTemplates } from "@/lib/content/pages";
import { getRoutes } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { buildJsonLdGraph, routeMetaFor } from "@/lib/seo";

const SOURCE_URL = "https://github.com/bignosecss/bdesign/tree/main/templates/ai-chat";
const TEMPLATE_APP_PATH = "/templates/ai-chat/app/";

const focusRing =
  "rounded-sm underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/**
 * Live template preview: page header with standalone/source actions, the
 * embedded static app in a full-height frame, usage notes and the component
 * links the template composes.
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

  return (
    <TemplateShell locale={locale} path={path}>
      <JsonLd
        graph={buildJsonLdGraph(locale, path, [
          { label: labels.templates, href: "/templates" },
          { label: meta.navLabel },
        ])}
      />
      <article className="mx-auto flex w-full max-w-[88rem] flex-col gap-8">
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 max-w-3xl flex-col gap-2">
            <Heading level={1} size="xl" className="text-balance">
              {meta.heading}
            </Heading>
            <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
              {meta.description}
            </Text>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:shrink-0" data-pagefind-ignore>
            <Button
              variant="filled"
              render={<a href={TEMPLATE_APP_PATH} target="_blank" rel="noreferrer" />}
            >
              {content.openLabel}
            </Button>
            <Button
              variant="outlined"
              render={<a href={SOURCE_URL} target="_blank" rel="noreferrer" />}
            >
              {content.sourceLabel}
            </Button>
          </div>
        </header>

        <section
          aria-label={content.frameTitle}
          className="h-[min(48rem,calc(100dvh-16rem))] min-h-[32rem] overflow-hidden rounded-lg border border-border-default bg-surface-raised"
        >
          <TemplatePreview locale={locale} src={appUrl} title={content.frameTitle} />
        </section>

        <div className="grid gap-10 lg:grid-cols-2">
          <section className="flex flex-col gap-4">
            <Heading level={2} size="lg">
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
            <Heading level={2} size="lg">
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

        <section className="flex flex-col gap-4 border-t border-border-default pt-8">
          <div className="flex flex-col gap-1">
            <Heading level={2} size="lg">
              {content.componentsHeading}
            </Heading>
            <Text as="p" size="body-sm" tone="secondary">
              {content.componentsNote}
            </Text>
          </div>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {components.map((entry) => (
              <li key={entry.slug} className="min-w-0">
                <a
                  href={localePath(locale, `/docs/components/${entry.slug}`)}
                  className={`text-label-md text-accent-text ${focusRing}`}
                >
                  {entry.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </TemplateShell>
  );
}
