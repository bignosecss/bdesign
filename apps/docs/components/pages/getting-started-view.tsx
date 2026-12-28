import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import {
  GettingStartedPaths,
  type GettingStartedCodeMap,
} from "@/components/getting-started-paths";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getGettingStarted } from "@/lib/content/pages";
import { type Locale, localePath } from "@/lib/i18n";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";
import { routeMetaFor } from "@/lib/seo";

const REGISTRIES_CODE = `{
  "registries": {
    "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"
  }
}`;
const REGISTRY_ADD_CODE =
  "pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json";
const ADD_COMPONENT_CODE = "pnpm dlx shadcn@latest add @bdesign/button";
const INSTALL_NPM_CODE = "pnpm add @pterosaurscannotfly/bdesign-react";
const TAILWIND_CODE = `@import "tailwindcss";
@import "@pterosaurscannotfly/bdesign/tailwind.css";`;

function ArrowRightIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <path
        d="M3 8h9M9 4l3.5 4L9 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Getting started page: runtime and path requirements, then the two install
 * paths behind a segmented switch, optional Tailwind and dark-mode setup, and
 * four next steps.
 */
export async function GettingStartedView({ locale }: { locale: Locale }) {
  const content = getGettingStarted(locale);
  const meta = routeMetaFor(locale, "/docs/getting-started");
  const version = releaseVersion;

  const [
    registriesHtml,
    registryAddHtml,
    addComponentHtml,
    usageSourceHtml,
    installNpmHtml,
    usageNpmHtml,
    tailwindHtml,
  ] = await Promise.all([
    highlight(REGISTRIES_CODE, "json"),
    highlight(REGISTRY_ADD_CODE, "bash"),
    highlight(ADD_COMPONENT_CODE, "bash"),
    highlight(content.usage.usageSourceCode, "tsx"),
    highlight(INSTALL_NPM_CODE, "bash"),
    highlight(content.usage.usageCode, "tsx"),
    highlight(TAILWIND_CODE, "css"),
  ]);

  const codeBlocks: GettingStartedCodeMap = {
    registries: { html: registriesHtml, code: REGISTRIES_CODE },
    registryAdd: { html: registryAddHtml, code: REGISTRY_ADD_CODE },
    addComponent: { html: addComponentHtml, code: ADD_COMPONENT_CODE },
    usageSource: { html: usageSourceHtml, code: content.usage.usageSourceCode },
    installNpm: { html: installNpmHtml, code: INSTALL_NPM_CODE },
    usageNpm: { html: usageNpmHtml, code: content.usage.usageCode },
    tailwind: { html: tailwindHtml, code: TAILWIND_CODE },
  };

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/getting-started"
        title={meta.heading}
        description={meta.description}
      />

      <section
        id="before"
        aria-labelledby="before-heading"
        className="flex scroll-mt-24 flex-col gap-3"
      >
        <Heading level={2} size="md" id="before-heading">
          {content.before.heading}
        </Heading>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-body-md text-content-secondary">
          {content.before.items.map((item) => (
            <li key={item.label} className="bd-measure-prose pl-0.5">
              <RichText text={item.body} locale={locale} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-label={content.pathsAria} className="flex flex-col gap-4">
        <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
          <RichText text={content.channelNote} locale={locale} />
        </Text>
        <GettingStartedPaths
          content={content}
          locale={locale}
          version={version}
          codeBlocks={codeBlocks}
        />
      </section>

      <section
        id="optional"
        aria-labelledby="optional-title"
        className="flex scroll-mt-24 flex-col gap-5 border-t border-border-default pt-8"
      >
        <Heading level={2} size="md" id="optional-title">
          {content.optional.heading}
        </Heading>
        {content.optional.items.map((item) => (
          <div key={item.id} id={item.id} className="flex scroll-mt-24 flex-col gap-3">
            <Heading level={3} size="sm">
              {item.title}
            </Heading>
            <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
              <RichText text={item.body} locale={locale} />
            </Text>
            {item.code ? (
              <CodeBlock
                html={codeBlocks[item.code.key].html}
                code={codeBlocks[item.code.key].code}
                title={item.code.title}
                copyLabel={`${item.code.title} · ${item.title}`}
              />
            ) : null}
          </div>
        ))}
      </section>

      <section
        id="next-steps"
        aria-labelledby="next-title"
        className="flex scroll-mt-24 flex-col gap-5"
      >
        <Heading level={2} size="md" id="next-title">
          {content.next.heading}
        </Heading>
        <ul className="grid gap-3 sm:grid-cols-2">
          {content.next.items.map((item) => (
            <li key={item.href} className="min-w-0">
              <Link
                href={localePath(locale, item.href)}
                className="group flex h-full flex-col gap-1 rounded-lg border border-border-default bg-surface-raised p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <span className="flex items-center justify-between gap-3 text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                  {item.title}
                  <span className="text-content-secondary">
                    <ArrowRightIcon />
                  </span>
                </span>
                <span className="text-body-sm text-content-secondary">
                  <RichText text={item.body} locale={locale} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
