import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { DocsIntroDemos } from "@/components/docs-intro-demos";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getDocsIntro } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";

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
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="live-demo">
            {content.liveDemo.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
            {content.liveDemo.lead}
          </Text>
        </div>
        <DocsIntroDemos locale={locale} />
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="start">
            {content.start.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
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
              <span className="text-body-md text-content-secondary">
                <RichText text={item.body} locale={locale} values={{ count: registry.length }} />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
