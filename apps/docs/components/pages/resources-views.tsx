import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import type { DesignMdSectionKey } from "@/content/types";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { DesignMdCopyButton } from "@/components/design-md-copy";
import { DesignMdReader } from "@/components/design-md-reader";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getResources } from "@/lib/content/pages";
import { getUi } from "@/lib/content/ui";
import { highlight } from "@/lib/highlight";
import { formatMessage, type Locale } from "@/lib/i18n";
import { getLayoutRule } from "@/lib/layout-rule";
import { registry } from "@/lib/registry";
import { releaseVersion } from "@/lib/release";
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

const DESIGN_MD_PATH = "/docs/resources/design-md";
const DESIGN_MD_RAW_HREF = "/design.md";

/**
 * DESIGN.md heading → localized short label key, YAML token flag, and whether
 * the section sits outside the spec's ten. Sections are parsed from the file
 * so the reader always shows the current source, never a copied excerpt.
 */
const DESIGN_MD_SECTION_META: Record<
  string,
  { shortKey: DesignMdSectionKey; tokens: boolean; extension?: boolean }
> = {
  Overview: { shortKey: "overview", tokens: false },
  Colors: { shortKey: "colors", tokens: true },
  Typography: { shortKey: "typography", tokens: true },
  Layout: { shortKey: "layout", tokens: true },
  "Elevation & Depth": { shortKey: "elevation", tokens: false },
  Shapes: { shortKey: "shapes", tokens: true },
  "Motion & Micro-interaction": { shortKey: "motion", tokens: true },
  "Voice & Content Strategy": { shortKey: "voice", tokens: false },
  Components: { shortKey: "components", tokens: true },
  "Do's and Don'ts": { shortKey: "dos", tokens: false },
  "Appendix — Token naming": { shortKey: "appendix", tokens: false, extension: true },
};

type DesignMdSection = {
  key: string;
  name: string;
  short: string;
  tokens: boolean;
  extension: boolean;
  body: string;
};

function parseDesignMdSections(
  source: string,
  shortLabels: Record<DesignMdSectionKey, string>,
): DesignMdSection[] {
  const found: Array<{ name: string; lines: string[] }> = [];
  let current: { name: string; lines: string[] } | null = null;

  for (const line of source.split("\n")) {
    const heading = line.match(/^## (.+)$/)?.[1];
    if (heading) {
      if (current) found.push(current);
      current = { name: heading.trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) found.push(current);

  return found.map(({ name, lines }) => {
    const meta = DESIGN_MD_SECTION_META[name];
    return {
      key: name,
      name,
      short: meta ? shortLabels[meta.shortKey] : name,
      tokens: meta?.tokens ?? false,
      extension: meta?.extension ?? false,
      body: lines.join("\n").trim(),
    };
  });
}

export function DesignMdView({ locale }: { locale: Locale }) {
  const meta = routeMetaFor(locale, DESIGN_MD_PATH);
  const content = getResources(locale).designMd;
  const ui = getUi(locale);
  const source = readFileSync(join(process.cwd(), "../../DESIGN.md"), "utf8");
  const format = source.match(/^version:\s*(\S+)/m)?.[1] ?? "alpha";
  const lines = source.trimEnd().split("\n").length;
  const sections = parseDesignMdSections(source, content.sectionShort);
  const appendix = sections.find((section) => section.extension);
  const counts = [
    { label: content.counts.palette, value: Object.keys(tokens.colors.palette).length },
    { label: content.counts.semanticRoles, value: Object.keys(tokens.colors.light).length },
    { label: content.counts.componentTokens, value: Object.keys(tokens.components).length },
    { label: content.counts.typeScale, value: Object.keys(tokens.typography).length },
    { label: content.counts.spacing, value: Object.keys(tokens.spacing).length },
    { label: content.counts.rounded, value: Object.keys(tokens.rounded).length },
    { label: content.counts.motion, value: Object.keys(tokens.motion).length },
  ];
  const layoutRule = getLayoutRule(locale);

  return (
    <article className="flex flex-col gap-14">
      <div className="flex flex-col gap-5">
        <PageHeader
          locale={locale}
          path={DESIGN_MD_PATH}
          title={meta.heading}
          description={meta.description}
        />
        <Text as="p" tone="secondary" className="bd-measure-prose">
          {content.character}
        </Text>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="font-mono text-code text-content-tertiary tabular-nums">
            {formatMessage(content.meta, { version: releaseVersion, format, lines })}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <DesignMdCopyButton text={source} label={content.copyFile} />
            <a
              href={DESIGN_MD_RAW_HREF}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-body-md text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              {content.rawLink}
              <span aria-hidden="true">↗</span>
              <span className="sr-only">{ui.copyPage.newTabSuffix}</span>
            </a>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="sections">
          {content.sectionsHeading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.sectionsIntro} locale={locale} />
        </Text>
        <DesignMdReader
          sections={sections}
          labels={{
            ariaLabel: content.readerAria,
            fileLabel: content.readerFileLabel,
            yamlShort: content.yamlShort,
            yamlLong: content.yamlLong,
            yamlSr: content.yamlSr,
          }}
        />
        {appendix ? (
          <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
            <RichText
              text={content.appendixNote}
              locale={locale}
              values={{ appendix: appendix.name }}
            />
          </Text>
        ) : null}
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="compiles">
          {content.compilesHeading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.compilesBody} locale={locale} />
        </Text>
        <dl className="mt-1 grid border-t border-border-default sm:grid-cols-2 sm:gap-x-10">
          {counts.map(({ label, value }) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-4 border-b border-border-default py-2.5"
            >
              <dt className="text-body-sm text-content-secondary">{label}</dt>
              <dd className="font-mono text-label-md text-content-primary tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="checked">
          {content.checkedHeading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.checkedBody} locale={locale} />
        </Text>
        <ol className="mt-1 flex flex-col gap-3">
          {content.steps.map((step, index) => (
            <li key={step} className="flex gap-4">
              <span
                aria-hidden="true"
                className="w-6 shrink-0 font-mono text-code text-content-tertiary tabular-nums"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <Text as="p" tone="secondary" className="bd-measure-prose">
                <RichText text={step} locale={locale} />
              </Text>
            </li>
          ))}
        </ol>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
          {layoutRule}
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
          <RichText text={content.spacingNote} locale={locale} />
        </Text>
        <ArchitectureFigure locale={locale} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="agents">
          {content.agentsHeading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.agentsBody} locale={locale} />
        </Text>
      </section>
    </article>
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
