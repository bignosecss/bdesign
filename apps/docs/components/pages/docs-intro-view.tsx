import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { DocsIntroDemos } from "@/components/docs-intro-demos";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getDocsIntro } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";

const spacing = tokens.spacing as unknown as Record<string, string>;

export function DocsIntroView({ locale }: { locale: Locale }) {
  const content = getDocsIntro(locale);
  const meta = routeMetaFor(locale, "/docs");
  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs"
        title={meta.heading}
        description={meta.description}
      />

      <section className="flex flex-col gap-5">
        <Heading level={2} size="lg" id="principles">
          {content.principlesHeading}
        </Heading>
        <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {content.principles.map((principle) => (
            <div key={principle.title} className="flex min-w-0 flex-col gap-1.5">
              <Heading level={3} size="sm">
                {principle.title}
              </Heading>
              <Text as="p" size="body-md" tone="secondary">
                {principle.body}
              </Text>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="live-demo">
            {content.liveDemo.heading}
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
            {content.liveDemo.lead}
          </Text>
        </div>
        <DocsIntroDemos locale={locale} />
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="how-it-works">
            {content.howItWorks.heading}
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
            <RichText
              text={content.howItWorks.lead}
              locale={locale}
              values={{ contentMaxWidth: spacing["content-max-width"] ?? "" }}
            />
          </Text>
        </div>
        <ArchitectureFigure locale={locale} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="quality">
          {content.quality.heading}
        </Heading>
        <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary">
          {content.quality.items.map((line) => (
            <li key={line} className="pl-0.5">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="start">
            {content.start.heading}
          </Heading>
          <Text as="p" size="body-md" tone="secondary">
            {content.start.lead}
          </Text>
        </div>
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {content.start.items.map((item) => (
            <Link
              key={item.href}
              href={localePath(locale, item.href)}
              className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <span className="text-headline-sm text-content-primary group-hover:underline group-hover:underline-offset-4">
                {item.title}
              </span>
              <span className="text-body-sm text-content-secondary">
                <RichText text={item.body} locale={locale} values={{ count: registry.length }} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
