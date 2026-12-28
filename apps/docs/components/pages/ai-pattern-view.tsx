import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoPreview } from "@/components/demo-preview";
import { PageHeader } from "@/components/page-header";
import { getPatternDemoCodeEn } from "@/content/generated/pattern-registry-en";
import { getAiPatternContent, resolveAiPatternTarget } from "@/lib/ai-patterns";
import { highlight } from "@/lib/highlight";
import { formatMessage, localePath, type Locale } from "@/lib/i18n";
import { getPatternDemoCode } from "@/lib/pattern-registry";
import { registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";
import { PatternDemo } from "./pattern-demo";

const textLinkClass =
  "rounded-sm text-accent-text underline decoration-border-strong underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const cardLinkClass =
  "group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/**
 * One AI pattern page: a live scripted stage inside the shared DemoPreview
 * frame (code generated from the same localized demo source), followed by the
 * elements it composes, states and copy, manual decision points, usage rules
 * and related patterns. All content comes from the bilingual manifest.
 */
export async function AiPatternView({ locale, slug }: { locale: Locale; slug: string }) {
  const content = getAiPatternContent(locale);
  const pattern = content.patterns.find((entry) => entry.slug === slug);
  if (!pattern) notFound();
  const path = `/docs/patterns/ai/${slug}`;
  const meta = routeMetaFor(locale, path);
  const labels = content.labels;
  const file = `ai-${slug}`;
  const demoFile = `apps/docs/components/pattern-demos/${file}.demo${
    locale === "en" ? ".en" : ""
  }.tsx`;
  const code =
    locale === "en"
      ? getPatternDemoCodeEn(file, pattern.demoName)
      : getPatternDemoCode(file, pattern.demoName);
  const html = await highlight(code);
  const related = pattern.related
    .map((relatedSlug) => content.patterns.find((entry) => entry.slug === relatedSlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <article className="flex flex-col gap-12">
      <PageHeader locale={locale} path={path} title={meta.heading} description={meta.description} />

      <section className="flex flex-col gap-6">
        <Heading level={2} size="lg" id="demo">
          {labels.demoHeading}
        </Heading>
        <DemoPreview
          name={pattern.title}
          file={demoFile}
          code={code}
          html={html}
          resetLabel={labels.replay}
          resetAriaLabel={formatMessage(labels.replayAria, { name: pattern.title })}
        >
          <PatternDemo file={file} name={pattern.demoName} />
        </DemoPreview>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="elements">
          {labels.elementsHeading}
        </Heading>
        <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {pattern.elements.map((element) => {
            const entry = registry.find((item) => item.name === element.component);
            return (
              <li key={element.component} className="min-w-0 border-t border-border-default pt-3">
                <Link
                  href={localePath(locale, `/docs/components/${entry?.slug ?? ""}`)}
                  className={cardLinkClass}
                >
                  <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                    {element.component}
                  </span>
                </Link>
                <Text as="p" size="body-sm" tone="secondary" className="mt-1">
                  {element.role}
                </Text>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="states">
          {labels.statesHeading}
        </Heading>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">
              {formatMessage(labels.statesCaption, { name: pattern.title })}
            </caption>
            <thead>
              <tr>
                {[labels.stateColumn, labels.triggerColumn, labels.copyColumn].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pattern.states.map((row) => (
                <tr key={row.state} className="align-top">
                  <th
                    scope="row"
                    className="border-b border-border-default py-3 pr-3 text-label-sm whitespace-nowrap text-content-primary"
                  >
                    {row.state}
                  </th>
                  <td className="border-b border-border-default py-3 pr-3 text-body-sm text-content-secondary">
                    {row.trigger}
                  </td>
                  <td className="border-b border-border-default py-3 text-body-sm text-content-primary">
                    {row.copy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {pattern.decisions.length > 0 ? (
        <section className="flex flex-col gap-4">
          <Heading level={2} size="lg" id="decisions">
            {labels.decisionsHeading}
          </Heading>
          <dl className="flex flex-col gap-4">
            {pattern.decisions.map((decision) => (
              <div
                key={decision.title}
                className="flex min-w-0 flex-col gap-1 border-t border-border-default pt-3"
              >
                <dt className="text-label-md text-content-primary">{decision.title}</dt>
                <dd className="bd-measure-prose text-body-sm text-content-secondary">
                  {decision.body}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section className="grid gap-8 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="lg" id="when-to-use">
            {labels.whenToUseHeading}
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
            {pattern.whenToUse}
          </Text>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="lg" id="when-not-to-use">
            {labels.whenNotToUseHeading}
          </Heading>
          <ul className="flex flex-col gap-3.5">
            {pattern.whenNotToUse.map((item) => {
              const target = resolveAiPatternTarget(locale, item.target);
              return (
                <li key={item.case} className="min-w-0">
                  <Text as="p" size="body-md" className="bd-measure-prose text-content-primary">
                    {item.case}
                  </Text>
                  <Text as="p" size="body-sm" tone="secondary" className="mt-0.5">
                    {item.alternative}
                  </Text>
                  <p className="mt-0.5 text-body-sm text-content-secondary">
                    {labels.useInstead}{" "}
                    <Link href={target.href} className={textLinkClass}>
                      {target.label}
                    </Link>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="related">
          {labels.relatedHeading}
        </Heading>
        <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {related.map((item) => (
            <li
              key={item.slug}
              className="group relative flex min-w-0 flex-col gap-1 border-t border-border-default pt-3"
            >
              <span className="text-label-md text-content-primary">
                <Link
                  href={localePath(locale, `/docs/patterns/ai/${item.slug}`)}
                  aria-label={formatMessage(labels.openPatternAria, { name: item.title })}
                  className="rounded-sm no-underline after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring group-hover:underline group-hover:underline-offset-4"
                >
                  {item.title}
                </Link>
              </span>
              <Text as="p" size="body-sm" tone="secondary">
                {item.summary}
              </Text>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
