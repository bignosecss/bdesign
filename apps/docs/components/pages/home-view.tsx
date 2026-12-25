import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { CodeBlock } from "@/components/code-block";
import { JsonLd } from "@/components/json-ld";
import { RichText } from "@/components/rich-text";
import { LiveShowcase } from "@/components/showcase/live-showcase";
import type { TokenSwatch, TypeSpecimen } from "@/components/showcase/token-card";
import { getChatCategories, getChatTerms } from "@/lib/chat-vocabulary";
import { getHome, getShowcase } from "@/lib/content/pages";
import { highlight } from "@/lib/highlight";
import { localePath, type Locale } from "@/lib/i18n";
import { foundations, quickStartHref } from "@/lib/nav";
import { categories, registry } from "@/lib/registry";
import { releaseVersion } from "@/lib/release";
import { buildJsonLdGraph, routeMetaFor } from "@/lib/seo";

const lightColors = tokens.colors.light as unknown as Record<string, { cssVar: string }>;
const typography = tokens.typography as unknown as Record<string, unknown>;

const SWATCH_PATHS = [
  "accent.base",
  "accent.text",
  "accent.container",
  "surface.raised",
  "content.primary",
  "border.default",
  "success.base",
  "error.base",
] as const;

const swatches: TokenSwatch[] = SWATCH_PATHS.flatMap((path) => {
  const entry = lightColors[path];
  return entry ? [{ token: entry.cssVar, label: path }] : [];
});

const linkClasses =
  "inline-flex min-h-6 w-fit items-center rounded-sm text-label-md text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function SectionHeader({
  title,
  titleId,
  children,
}: {
  title: string;
  titleId: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Heading level={2} size="xl" id={titleId}>
        {title}
      </Heading>
      {children ? (
        <Text as="p" size="body-lg" tone="secondary" className="max-w-2xl text-pretty">
          {children}
        </Text>
      ) : null}
    </div>
  );
}

export async function HomeView({ locale }: { locale: Locale }) {
  const content = getHome(locale);
  const showcase = getShowcase(locale);
  const meta = routeMetaFor(locale, "/");
  const usageHtml = await highlight(content.quickStart.code);
  const demoCount = registry.reduce((total, entry) => total + entry.demos.length, 0);
  const roleCount = Object.keys(tokens.colors.light).length;
  const chatTerms = getChatTerms(locale);
  const chatCategories = getChatCategories(locale);

  const typeSamples = [
    { key: "display-lg", className: "text-display-lg", sample: showcase.token.typeSamples.display },
    {
      key: "headline-lg",
      className: "text-headline-lg",
      sample: showcase.token.typeSamples.headline,
    },
    { key: "body-md", className: "text-body-md", sample: showcase.token.typeSamples.body },
    { key: "code", className: "font-mono text-code", sample: showcase.token.typeSamples.code },
  ] as const;
  const typeScale: TypeSpecimen[] = typeSamples
    .filter((item) => Object.hasOwn(typography, item.key))
    .map((item) => ({
      token: `--text-${item.key}`,
      className: item.className,
      sample: item.sample,
    }));

  const facts = [
    { value: registry.length, label: content.facts.components },
    { value: demoCount, label: content.facts.demos },
    { value: foundations.length, label: content.facts.foundations },
    { value: roleCount, label: content.facts.roles },
  ];
  const exploreValues = {
    terms: chatTerms.length,
    categories: chatCategories.length,
    components: registry.length,
  };

  return (
    <>
      <JsonLd graph={buildJsonLdGraph(locale, "/")} />
      <div className="flex flex-col gap-20 pb-16 sm:gap-24">
        <section
          aria-labelledby="hero-title"
          className="relative isolate -mx-5 flex flex-col gap-8 px-5 pt-10 pb-12 sm:gap-10 sm:pt-16 sm:pb-16"
        >
          <div
            aria-hidden="true"
            className="bd-paper-grid pointer-events-none absolute inset-0 -z-10"
          />
          <div className="flex flex-col gap-5">
            <Link
              href={localePath(locale, "/docs/resources/design-md")}
              className="inline-flex w-fit items-center gap-2 rounded-sm text-label-sm no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <span className="font-mono text-content-secondary">v{releaseVersion}</span>
              <span aria-hidden="true" className="text-content-tertiary">
                ·
              </span>
              <span className="text-content-secondary">{content.hero.versionLinkLabel}</span>
            </Link>

            <Heading level={1} size="display" id="hero-title" className="max-w-4xl text-balance">
              {content.hero.titleBefore}
              <span className="text-accent-text">{content.hero.titleAccent}</span>
              {content.hero.titleAfter}
            </Heading>

            <Text as="p" size="body-lg" tone="secondary" className="max-w-2xl text-pretty">
              {meta.description}
            </Text>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                render={<Link href={localePath(locale, quickStartHref)} />}
                variant="filled"
                size="md"
              >
                {content.hero.primaryAction}
              </Button>
              <Button
                render={<Link href={localePath(locale, "/docs/components")} />}
                variant="tonal"
                size="md"
              >
                {content.hero.secondaryAction}
              </Button>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-0.5">
                <dt className="text-label-sm text-content-secondary">{fact.label}</dt>
                <dd className="font-mono text-headline-md text-content-primary">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="showcase" aria-labelledby="showcase-title" className="flex flex-col gap-8">
          <SectionHeader title={content.showcase.title} titleId="showcase-title">
            {content.showcase.lead}
          </SectionHeader>
          <LiveShowcase swatches={swatches} typeScale={typeScale} />
        </section>

        <section
          id="principles"
          aria-labelledby="principles-title"
          className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16"
        >
          <div className="flex flex-col gap-6">
            <SectionHeader title={content.principles.title} titleId="principles-title">
              {content.principles.lead}
            </SectionHeader>
            <Link href={localePath(locale, "/docs/resources/design-md")} className={linkClasses}>
              {content.principles.linkLabel}
            </Link>
          </div>

          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {content.principles.items.map((principle) => (
              <div key={principle.title} className="flex min-w-0 flex-col gap-2">
                <Heading level={3} size="md">
                  {principle.title}
                </Heading>
                <Text as="p" size="body-md" tone="secondary">
                  {principle.body}
                </Text>
              </div>
            ))}
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-it-works-title"
          className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12"
        >
          <div className="flex flex-col gap-6">
            <SectionHeader title={content.howItWorks.title} titleId="how-it-works-title">
              {content.howItWorks.lead}
            </SectionHeader>

            <ol className="flex flex-col gap-3">
              {content.howItWorks.steps.map((step) => (
                <li key={step.name} className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-mono text-label-sm text-content-primary">{step.name}</span>
                  <span className="text-body-sm text-content-secondary">{step.body}</span>
                </li>
              ))}
            </ol>

            <Link href={localePath(locale, "/docs/resources/design-md")} className={linkClasses}>
              {content.howItWorks.linkLabel}
            </Link>
          </div>

          <ArchitectureFigure locale={locale} />
        </section>

        <section
          id="quick-start"
          aria-labelledby="quick-start-title"
          className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12"
        >
          <div className="flex min-w-0 flex-col gap-6">
            <SectionHeader title={content.quickStart.title} titleId="quick-start-title">
              <RichText text={content.quickStart.lead} locale={locale} />
            </SectionHeader>
            <div>
              <Button
                render={<Link href={localePath(locale, quickStartHref)} />}
                variant="tonal"
                size="md"
              >
                {content.quickStart.linkLabel}
              </Button>
            </div>
          </div>
          <div className="min-w-0">
            <CodeBlock
              html={usageHtml}
              code={content.quickStart.code}
              title={content.quickStart.codeTitle}
            />
          </div>
        </section>

        <section id="explore" aria-labelledby="explore-title" className="flex flex-col gap-8">
          <SectionHeader title={content.explore.title} titleId="explore-title" />

          <div className="grid gap-10 lg:grid-cols-2">
            <article className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-1">
                <Heading level={3} size="lg">
                  {content.explore.aiTitle}
                </Heading>
                <Text as="p" size="body-sm" tone="secondary">
                  <RichText text={content.explore.aiLead} locale={locale} values={exploreValues} />
                </Text>
              </div>
              <dl className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
                {content.explore.aiMoments.map((moment) => (
                  <div key={moment.title} className="flex flex-col gap-0.5">
                    <dt>
                      <span className="text-label-sm text-content-primary">{moment.title}</span>
                      <span
                        lang={locale === "zh-CN" ? "zh-CN" : "en"}
                        className="ml-1.5 text-caption text-content-tertiary"
                      >
                        {moment.gloss}
                      </span>
                    </dt>
                    <dd className="text-body-sm text-content-secondary">{moment.body}</dd>
                  </div>
                ))}
              </dl>
              <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-caption text-content-secondary">
                {chatTerms.slice(0, 12).map((term) => (
                  <li key={term.id} lang="en">
                    {term.term}
                  </li>
                ))}
              </ul>
              <Link
                href={localePath(locale, "/docs/components/chat")}
                className={`mt-auto ${linkClasses}`}
              >
                {content.explore.aiLinkLabel}
              </Link>
            </article>

            <article className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-1">
                <Heading level={3} size="lg">
                  {content.explore.categoriesTitle}
                </Heading>
                <Text as="p" size="body-sm" tone="secondary">
                  <RichText
                    text={content.explore.categoriesLead}
                    locale={locale}
                    values={exploreValues}
                  />
                </Text>
              </div>
              <ul className="flex flex-col">
                {categories.map((category) => {
                  const names = category.components
                    .map((slug) => registry.find((entry) => entry.slug === slug)?.name)
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <li
                      key={category.name}
                      className="flex flex-col gap-0.5 border-t border-border-default py-2 first:border-t-0 first:pt-0"
                    >
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="text-label-md text-content-primary">{category.name}</span>
                        <span className="font-mono text-caption text-content-tertiary">
                          {String(category.components.length).padStart(2, "0")}
                        </span>
                      </span>
                      <span className="text-body-sm text-content-secondary">{names}</span>
                    </li>
                  );
                })}
              </ul>
              <Link
                href={localePath(locale, "/docs/components")}
                className={`mt-auto ${linkClasses}`}
              >
                {content.explore.categoriesLinkLabel}
              </Link>
            </article>
          </div>
        </section>
      </div>
    </>
  );
}
