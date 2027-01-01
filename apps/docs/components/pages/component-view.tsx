import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { QuestionnaireExtras, MessageRailExtras } from "@/components/ai-chat/component-extras";
import { CodeBlock } from "@/components/code-block";
import { ComponentInstallation } from "@/components/component-installation";
import { CopyButton } from "@/components/copy-button";
import { DemoRenderer } from "@/components/demo-renderer";
import { VocabularyLoader } from "@/components/vocabulary-loader";
import { PageHeader } from "@/components/page-header";
import { PropTable } from "@/components/prop-table";
import { getA11yNote } from "@/lib/a11y";
import { getPatternsForComponent } from "@/lib/ai-patterns";
import { chatTermsForComponent } from "@/lib/chat-vocabulary";
import { getComponentOverlay } from "@/lib/content/components";
import { getRoutes } from "@/lib/content/routes";
import { getUi } from "@/lib/content/ui";
import { componentSectionIds } from "@/lib/docs-nav";
import { demoCodeEn } from "@/content/generated/demo-code-en";
import { highlight } from "@/lib/highlight";
import { formatMessage, localePath, type Locale } from "@/lib/i18n";
import { getComponentInstallation } from "@/lib/install-data";
import { getEntry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";

function tokenHref(token: string): string {
  if (token.startsWith("--text-") || token.startsWith("--font-"))
    return "/docs/foundations/typography";
  if (token.startsWith("--rounded-") || token.endsWith("-radius"))
    return "/docs/foundations/radius";
  if (token.startsWith("--elevation-")) return "/docs/foundations/elevation";
  if (token.startsWith("--motion-")) return "/docs/foundations/motion";
  if (token.startsWith("--spacing-")) return "/docs/foundations/spacing";
  return "/docs/foundations/color";
}

const META_GROUPS = ["variants", "sizes", "tones", "states", "parts"] as const;
type MetaGroup = (typeof META_GROUPS)[number];

const META_DEFAULT_KEYS: Record<MetaGroup, string> = {
  variants: "variant",
  sizes: "size",
  tones: "tone",
  states: "states",
  parts: "parts",
};

function MetaDefinitionList({
  entries,
  defaultName,
  defaultLabel,
}: {
  entries: Record<string, string>;
  defaultName?: string | number;
  defaultLabel: string;
}) {
  return (
    <dl className="grid grid-cols-[minmax(5.5rem,8.5rem)_minmax(0,1fr)] gap-x-4 gap-y-3.5 sm:gap-x-5">
      {Object.entries(entries).map(([name, description]) => (
        <Fragment key={name}>
          <dt className="min-w-0 font-mono text-code wrap-anywhere text-content-primary">
            {name}
            {defaultName === name ? (
              <span className="ml-1 font-sans text-caption text-content-secondary">
                {defaultLabel}
              </span>
            ) : null}
          </dt>
          <dd className="min-w-0">
            <Text size="body-md" tone="secondary">
              {description}
            </Text>
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

function ProseList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2.5">
      <Heading level={3} size="sm">
        {title}
      </Heading>
      <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary">
        {items.map((item) => (
          <li key={item} className="pl-0.5">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export async function ComponentView({ locale, slug }: { locale: Locale; slug: string }) {
  const entry = getEntry(slug);
  if (!entry) notFound();
  const path = `/docs/components/${slug}`;
  const meta = routeMetaFor(locale, path);
  const overlay = getComponentOverlay(locale, slug);
  if (!overlay) notFound();
  const ui = getUi(locale);
  const sectionLabels = getRoutes(locale).sectionLabels;
  const entryMeta = entry.meta as {
    limits?: Record<string, unknown>;
    defaults?: Record<string, string | number>;
    tokens?: string[];
    aliases?: string[];
  };
  const sourceDemos = locale === "en" ? (demoCodeEn[entry.name] ?? entry.demos) : entry.demos;
  const demos = await Promise.all(
    sourceDemos.map(async (demo) => ({
      ...demo,
      html: await highlight(demo.code),
    })),
  );
  const exampleHtml = overlay.example ? await highlight(overlay.example) : null;
  const counterHtml = overlay.counterExample ? await highlight(overlay.counterExample) : null;
  const notes = getA11yNote(locale, entry.name);
  const patternUses = getPatternsForComponent(locale, entry.name);
  const vocabularyCount = chatTermsForComponent(locale, entry.name).length;
  const install = getComponentInstallation(slug);
  const importCode = `import { ${entry.name} } from "@/components/ui/${slug}";`;
  const limits = Object.entries(overlay.limits ?? entryMeta.limits ?? {});
  const tokens = entryMeta.tokens ?? [];

  return (
    <article className="flex flex-col gap-12">
      <PageHeader locale={locale} path={path} title={meta.heading} description={meta.description} />

      <section data-installation className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.installation}>
          {sectionLabels.installation}
        </Heading>
        <ComponentInstallation
          name={entry.name}
          slug={slug}
          cliCommands={install.cliCommands}
          dependencyCommands={install.dependencyCommands}
          files={install.files}
          styles={install.styles}
          usesChatStyles={install.usesChatStyles}
        />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.usage}>
          {sectionLabels.usage}
        </Heading>
        <div
          data-usage-snippet
          className="flex min-h-11 w-full items-center gap-2.5 rounded-lg bg-surface-raised py-2 pr-2 pl-4"
        >
          <code
            data-md-lang="tsx"
            className="bd-no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-code whitespace-nowrap text-content-primary"
          >
            {importCode}
          </code>
          <CopyButton
            text={importCode}
            label={ui.docs.usageCopy}
            ariaLabel={ui.docs.usageCopyAria}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.examples}>
          {sectionLabels.examples}
        </Heading>
        <DemoRenderer component={entry.name} demos={demos} />
      </section>

      {patternUses.length > 0 ? (
        <section className="flex flex-col gap-4">
          <Heading level={2} size="lg" id={componentSectionIds.patterns}>
            {sectionLabels.patterns}
          </Heading>
          <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {patternUses.map((use) => (
              <li key={use.slug} className="min-w-0 border-t border-border-default pt-3">
                <Link
                  href={localePath(locale, `/docs/patterns/ai/${use.slug}`)}
                  className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                    {use.title}
                  </span>
                  <Text as="p" size="body-sm" tone="secondary">
                    {use.role}
                  </Text>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {entry.name === "Questionnaire" ? <QuestionnaireExtras locale={locale} /> : null}
      {entry.name === "MessageRail" ? <MessageRailExtras locale={locale} /> : null}

      <section className="grid gap-8 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="lg" id={componentSectionIds.whenToUse}>
            {sectionLabels.whenToUse}
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
            {overlay.whenToUse}
          </Text>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="lg" id={componentSectionIds.whenNotToUse}>
            {sectionLabels.whenNotToUse}
          </Heading>
          <ul className="flex flex-col gap-3.5">
            {overlay.whenNotToUse.map((item) => (
              <li key={item.case}>
                <Text as="p" size="body-md" className="bd-measure-prose text-content-primary">
                  {item.case}
                </Text>
                <Text as="p" size="body-sm" tone="secondary" className="mt-0.5">
                  {formatMessage(ui.docs.useInstead, { component: item.useInstead })}
                </Text>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {META_GROUPS.map((key) => {
        const entries = overlay[key];
        if (!entries || Object.keys(entries).length === 0) return null;
        return (
          <section key={key} className="flex flex-col gap-3">
            <Heading level={2} size="lg" id={componentSectionIds[key]}>
              {sectionLabels[key]}
            </Heading>
            <MetaDefinitionList
              entries={entries}
              defaultName={entryMeta.defaults?.[META_DEFAULT_KEYS[key]]}
              defaultLabel={ui.docs.default}
            />
          </section>
        );
      })}

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.props}>
          {sectionLabels.props}
        </Heading>
        <PropTable props={entry.props} locale={locale} defaultOverrides={overlay.propDefaults} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id={componentSectionIds.tokens}>
          {sectionLabels.tokens}
        </Heading>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {tokens.map((token) => (
            <li key={token}>
              <Link
                href={localePath(locale, tokenHref(token))}
                className="rounded-sm font-mono text-body-sm text-content-secondary underline decoration-border-default underline-offset-4 hover:text-content-primary hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {token}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.accessibility}>
          {sectionLabels.accessibility}
        </Heading>
        {notes ? (
          <div className="grid gap-6 md:grid-cols-2">
            <ProseList title={ui.docs.a11yKeyboard} items={notes.keyboard} />
            <ProseList title={ui.docs.a11ySemantics} items={notes.semantics} />
          </div>
        ) : (
          <Text as="p" tone="secondary" className="bd-measure-prose">
            {ui.docs.a11yFallback}
          </Text>
        )}
      </section>

      {vocabularyCount > 0 ? (
        <section className="flex flex-col gap-4">
          <Heading level={2} size="lg" id={componentSectionIds.vocabulary}>
            {sectionLabels.vocabulary}
          </Heading>
          <VocabularyLoader component={entry.name} />
        </section>
      ) : null}

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.doDont}>
          {sectionLabels.doDont}
        </Heading>
        <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
          {ui.docs.doDontLead}
        </Text>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3">
            <Heading level={3} size="sm">
              {ui.docs.do}
            </Heading>
            {exampleHtml ? (
              <CodeBlock
                html={exampleHtml}
                code={overlay.example ?? ""}
                title={ui.docs.exampleTitle}
              />
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <Heading level={3} size="sm">
              {ui.docs.dont}
            </Heading>
            {counterHtml ? (
              <CodeBlock
                html={counterHtml}
                code={overlay.counterExample ?? ""}
                title={ui.docs.counterExampleTitle}
              />
            ) : null}
          </div>
        </div>
        {limits.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-2.5">
            <Heading level={3} size="sm" className="text-content-secondary">
              {ui.docs.whyLabel}
            </Heading>
            <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary">
              {limits.map(([name, value]) => (
                <li key={name} className="pl-0.5">
                  <span className="font-mono text-code text-content-primary">{name}</span>
                  {" — "}
                  {String(value)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </article>
  );
}
