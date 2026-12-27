import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getResources } from "@/lib/content/pages";
import { highlight } from "@/lib/highlight";
import { formatMessage, type Locale } from "@/lib/i18n";
import { getLayoutRule } from "@/lib/layout-rule";
import { registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";

export function ChangelogView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, "/docs/resources/changelog");
  const content = getResources(locale);
  let changelog = content.changelog.fallback;
  try {
    changelog = readFileSync(join(process.cwd(), "../../CHANGELOG.md"), "utf8");
  } catch {
    // Keep the localized placeholder: the file only exists after the first version bump.
  }

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/resources/changelog"
        title={meta.heading}
        description={meta.description}
      />
      <pre
        data-md-lang="markdown"
        className="overflow-hidden rounded-lg bg-surface-raised p-4 font-mono text-code whitespace-pre-wrap break-words text-content-secondary"
      >
        {changelog}
      </pre>
    </article>
  );
}

export function DesignMdView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, "/docs/resources/design-md");
  const content = getResources(locale).designMd;
  const counts = [
    [content.counts.palette, Object.keys(tokens.colors.palette).length],
    [content.counts.semanticRoles, Object.keys(tokens.colors.light).length],
    [content.counts.componentTokens, Object.keys(tokens.components).length],
    [content.counts.typeScale, Object.keys(tokens.typography).length],
    [content.counts.spacing, Object.keys(tokens.spacing).length],
    [content.counts.rounded, Object.keys(tokens.rounded).length],
    [content.counts.motion, Object.keys(tokens.motion).length],
  ] as const;
  const layoutRule = getLayoutRule(locale);

  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/resources/design-md"
        title={meta.heading}
        description={meta.description}
      />

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="token-overview">
          {content.overviewHeading}
        </Heading>
        <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
          {counts.map(([label, count]) => (
            <li
              key={label}
              className="flex items-baseline justify-between gap-4 border-b border-border-default pb-2.5"
            >
              <Text size="body-sm" tone="secondary">
                {label}
              </Text>
              <span className="font-mono text-label-md text-content-primary">{count}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="layout">
          {content.layoutHeading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          {layoutRule}
        </Text>
        <Text as="p" size="body-sm" tone="secondary">
          <RichText text={content.spacingNote} locale={locale} />
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="pipeline">
          {content.pipelineHeading}
        </Heading>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-body-md text-content-secondary marker:text-content-tertiary">
          {content.pipeline.map((step) => (
            <li key={step} className="pl-0.5">
              {step}
            </li>
          ))}
        </ol>
        <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
          {content.sectionsNote}
        </Text>
        <ArchitectureFigure locale={locale} />
      </section>
    </div>
  );
}

const REGISTRIES_CODE = `{
  "registries": {
    "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"
  }
}`;
const REGISTRY_ADD_CODE = `pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`;
const ADD_COMPONENT_CODE = `pnpm dlx shadcn@latest add @bdesign/button`;

export async function RegistryView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, "/docs/resources/registry");
  const content = getResources(locale).registry;
  const entries = [...registry].sort((a, b) => a.name.localeCompare(b.name, "en"));
  const [registriesHtml, registryAddHtml, addComponentHtml] = await Promise.all([
    highlight(REGISTRIES_CODE, "json"),
    highlight(REGISTRY_ADD_CODE, "bash"),
    highlight(ADD_COMPONENT_CODE, "bash"),
  ]);

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/resources/registry"
        title={meta.heading}
        description={meta.description}
      />

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli">
          {content.cliHeading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.prereq} locale={locale} />
        </Text>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.registryLead} locale={locale} />
        </Text>
        <CodeBlock html={registriesHtml} code={REGISTRIES_CODE} title={content.registriesTitle} />
        <CodeBlock
          html={registryAddHtml}
          code={REGISTRY_ADD_CODE}
          title={content.registryAddTitle}
        />
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.addLead} locale={locale} />
        </Text>
        <CodeBlock html={addComponentHtml} code={ADD_COMPONENT_CODE} title={content.addTitle} />
        <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.catalogLead} locale={locale} values={{ count: entries.length }} />
        </Text>
        <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.installNote} locale={locale} />
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="components">
          {content.componentsHeading}
        </Heading>
        <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
          <RichText
            text={content.componentsLead}
            locale={locale}
            values={{ count: entries.length }}
          />
        </Text>
        <ul className="flex flex-col" data-registry-list>
          {entries.map((entry) => {
            const command = `pnpm dlx shadcn@latest add @bdesign/${entry.slug}`;
            return (
              <li
                key={entry.slug}
                data-registry-entry={entry.slug}
                className="flex flex-col gap-2 border-t border-border-default py-4 first:border-t-0 first:pt-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-label-md text-content-primary">{entry.name}</span>
                  <span className="font-mono text-caption text-content-tertiary">{entry.slug}</span>
                </div>
                <div className="flex min-h-11 w-full items-center gap-2.5 rounded-lg bg-surface-raised py-2 pr-2 pl-4">
                  <code
                    data-registry-command
                    data-md-lang="bash"
                    className="bd-no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-code whitespace-nowrap text-content-primary"
                  >
                    {command}
                  </code>
                  <CopyButton
                    text={command}
                    label={content.copyLabel}
                    ariaLabel={formatMessage(content.copyCommandAria, { name: entry.name })}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </article>
  );
}
