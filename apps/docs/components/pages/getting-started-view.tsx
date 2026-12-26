import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import { CodeBlock } from "@/components/code-block";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getGettingStarted } from "@/lib/content/pages";
import { type Locale } from "@/lib/i18n";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";
import { routeMetaFor } from "@/lib/seo";

const channelLinkClasses =
  "group flex min-w-0 flex-col gap-1 rounded-lg border border-border-default bg-surface-raised p-4 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const INSTALL_NPM_CODE = "pnpm add @pterosaurscannotfly/bdesign-react";
const REGISTRIES_CODE = `{
  "registries": {
    "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"
  }
}`;
const REGISTRY_ADD_CODE = `pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`;
const ADD_COMPONENT_CODE = `pnpm dlx shadcn@latest add @bdesign/button`;
const TAILWIND_CODE = `@import "tailwindcss";
@import "@pterosaurscannotfly/bdesign/tailwind.css";`;

export async function GettingStartedView({ locale }: { locale: Locale }) {
  const content = getGettingStarted(locale);
  const meta = routeMetaFor(locale, "/docs/getting-started");
  const version = releaseVersion;
  const values = { version };

  const [
    installNpmHtml,
    registriesHtml,
    registryAddHtml,
    addComponentHtml,
    usageSourceHtml,
    usageHtml,
    tailwindHtml,
  ] = await Promise.all([
    highlight(INSTALL_NPM_CODE, "bash"),
    highlight(REGISTRIES_CODE, "json"),
    highlight(REGISTRY_ADD_CODE, "bash"),
    highlight(ADD_COMPONENT_CODE, "bash"),
    highlight(content.usage.usageSourceCode, "tsx"),
    highlight(content.usage.usageCode, "tsx"),
    highlight(TAILWIND_CODE, "css"),
  ]);

  return (
    <article className="flex flex-col gap-12">
      <div className="flex flex-col gap-4">
        <PageHeader
          locale={locale}
          path="/docs/getting-started"
          title={meta.heading}
          description={meta.description}
        />
        <div className="flex flex-col gap-3">
          <Text as="p" tone="secondary" className="bd-measure-prose">
            {content.chooser.lead}
          </Text>
          <nav aria-label={content.chooser.aria}>
            <ul className="grid gap-3 sm:grid-cols-2">
              <li className="min-w-0">
                <a href="#cli-install" className={channelLinkClasses}>
                  <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                    {content.chooser.cli.title}
                  </span>
                  <span className="text-body-sm text-content-secondary">
                    {content.chooser.cli.description}
                  </span>
                </a>
              </li>
              <li className="min-w-0">
                <a href="#install" className={channelLinkClasses}>
                  <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                    {content.chooser.npm.title}
                  </span>
                  <span className="text-body-sm text-content-secondary">
                    {content.chooser.npm.description}
                  </span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli-install">
          {content.cli.heading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose">
          <RichText text={content.cli.intro} locale={locale} />
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
          <RichText text={content.cli.prereq} locale={locale} />
        </Text>
        <Heading level={3} size="sm" id="cli-registry">
          {content.cli.registryHeading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
          <RichText text={content.cli.registryLead} locale={locale} />
        </Text>
        <CodeBlock
          html={registriesHtml}
          code={REGISTRIES_CODE}
          title={content.cli.registriesTitle}
        />
        <CodeBlock
          html={registryAddHtml}
          code={REGISTRY_ADD_CODE}
          title={content.cli.registryAddTitle}
        />
        <Heading level={3} size="sm" id="cli-add">
          {content.cli.addHeading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.cli.addLead} locale={locale} />
        </Text>
        <CodeBlock html={addComponentHtml} code={ADD_COMPONENT_CODE} title={content.cli.addTitle} />
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.cli.rewriteNote} locale={locale} />
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
          <RichText text={content.cli.importNote} locale={locale} />
        </Text>
        <CodeBlock
          html={usageSourceHtml}
          code={content.usage.usageSourceCode}
          title={content.cli.cliTitle}
        />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="install">
          {content.npm.heading}
        </Heading>
        <Text as="p" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.npm.body} locale={locale} values={values} />
        </Text>
        <CodeBlock html={installNpmHtml} code={INSTALL_NPM_CODE} title={content.npm.installTitle} />
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.npm.importNote} locale={locale} />
        </Text>
        <CodeBlock html={usageHtml} code={content.usage.usageCode} title={content.npm.npmTitle} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="tailwind">
          {content.tailwind.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.tailwind.body} locale={locale} />
        </Text>
        <CodeBlock html={tailwindHtml} code={TAILWIND_CODE} title={content.tailwind.title} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="next-steps">
          {content.nextSteps.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.nextSteps.lead} locale={locale} />
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose break-words">
          <RichText text={content.nextSteps.repoNote} locale={locale} />
        </Text>
      </section>
    </article>
  );
}
