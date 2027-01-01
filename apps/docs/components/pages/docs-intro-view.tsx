/**
 * Docs introduction: the Plate direction (DECISIONS.md D41). It draws the
 * system pipeline, runs three shipped components in a ruled specimen strip,
 * and indexes the next pages by their localized paths. Copy and labels live in
 * content/{en,zh-CN}/docs.json; the route description and TOC live in routes.json.
 */
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import type { ReactNode } from "react";
import { DocsIntroDemos } from "@/components/docs-intro-demos";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import type { DocsIntroContent } from "@/content/types";
import { getDocsIntro } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { registry } from "@/lib/registry";
import { routeMetaFor } from "@/lib/seo";

const SOURCE_LABEL = "DESIGN.md";
const BUILD_LABEL = "build";
const COMPONENTS_LABEL = "bdesign-react";
const CHECK_COMMAND = "pnpm check";
const OUTPUTS = ["styles.css", "tailwind.css", "tokens.json", "tokens.d.ts"];
const ROLES = ["variant", "size", "tone", "state"];

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="flex items-center justify-center font-mono text-code text-content-tertiary"
    >
      <span className="hidden md:inline">→</span>
      <span className="md:hidden">↓</span>
    </span>
  );
}

function PlateNode({
  label,
  note,
  children,
}: {
  label: string;
  note?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg bg-surface-page p-3.5">
      <span className="font-mono text-code text-content-primary wrap-anywhere">{label}</span>
      {children}
      {note ? (
        <span className="text-body-sm text-content-secondary text-pretty">{note}</span>
      ) : null}
    </div>
  );
}

function PipelinePlate({ copy }: { copy: DocsIntroContent["howItWorks"] }) {
  return (
    <figure className="relative overflow-hidden rounded-2xl bg-surface-raised">
      <div aria-hidden="true" className="bd-paper-grid pointer-events-none absolute inset-0" />
      <div className="relative flex flex-col gap-4 p-4 sm:p-6">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_1rem_minmax(0,1.35fr)_1rem_minmax(0,1fr)] md:items-stretch md:gap-2">
          <PlateNode label={SOURCE_LABEL} note={copy.sourceNote} />
          <Arrow />
          <PlateNode label={BUILD_LABEL}>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
              {OUTPUTS.map((output) => (
                <li
                  key={output}
                  className="min-w-0 font-mono text-code text-content-primary wrap-anywhere"
                >
                  {output}
                </li>
              ))}
            </ul>
          </PlateNode>
          <Arrow />
          <PlateNode label={COMPONENTS_LABEL} note={copy.componentsNote}>
            <span className="flex flex-wrap gap-1">
              {ROLES.map((role) => (
                <span
                  key={role}
                  className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-caption text-content-secondary"
                >
                  {role}
                </span>
              ))}
            </span>
          </PlateNode>
        </div>
        <div className="flex flex-col gap-2 rounded-lg bg-surface-page px-3.5 py-3 sm:flex-row sm:items-center sm:gap-4">
          <span className="flex shrink-0 items-center gap-2 font-mono text-code text-content-primary">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent-base" />
            {CHECK_COMMAND}
          </span>
          <span className="text-body-sm text-content-secondary text-pretty">{copy.checkNote}</span>
        </div>
      </div>
    </figure>
  );
}

export function DocsIntroView({ locale }: { locale: Locale }) {
  const content = getDocsIntro(locale);
  const meta = routeMetaFor(locale, "/docs");

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs"
        title={meta.heading}
        description={<RichText text={content.lead} locale={locale} />}
      />

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-title"
        className="flex scroll-mt-20 flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="how-it-works-title" className="text-balance">
            {content.howItWorks.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose text-pretty">
            {content.howItWorks.lead}
          </Text>
        </div>
        <PipelinePlate copy={content.howItWorks} />
        <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose text-pretty">
          {content.howItWorks.note}
        </Text>
      </section>

      <section
        id="live-components"
        aria-labelledby="live-components-title"
        className="flex scroll-mt-20 flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="live-components-title" className="text-balance">
            {content.liveDemo.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose text-pretty">
            {content.liveDemo.lead}
          </Text>
        </div>
        <DocsIntroDemos locale={locale} />
      </section>

      <section
        id="where-to-start"
        aria-labelledby="where-to-start-title"
        className="flex scroll-mt-20 flex-col gap-6"
      >
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="where-to-start-title" className="text-balance">
            {content.start.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose text-pretty">
            {content.start.lead}
          </Text>
        </div>
        <ul className="divide-y divide-border-default border-y border-border-default">
          {content.start.items.map((item) => {
            const href = localePath(locale, item.href);
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={href}
                  className="group grid gap-1 rounded-sm py-3.5 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring sm:grid-cols-[max-content_minmax(0,1fr)] sm:gap-x-6"
                >
                  <span className="min-w-0 pt-0.5 font-mono text-code text-content-tertiary wrap-anywhere">
                    {href.replace(/\/$/, "")}
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                      {item.title}
                    </span>
                    <span className="text-body-sm text-content-secondary text-pretty">
                      <RichText
                        text={item.body}
                        locale={locale}
                        values={{ count: registry.length }}
                      />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </article>
  );
}
