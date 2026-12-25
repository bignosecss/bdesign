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

const bodyListClasses =
  "flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary";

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
const DEV_CODE = `pnpm install
pnpm dev   # http://localhost:3000/docs/`;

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
    devHtml,
  ] = await Promise.all([
    highlight(INSTALL_NPM_CODE, "bash"),
    highlight(REGISTRIES_CODE, "json"),
    highlight(REGISTRY_ADD_CODE, "bash"),
    highlight(ADD_COMPONENT_CODE, "bash"),
    highlight(content.usage.usageSourceCode, "tsx"),
    highlight(content.usage.usageCode, "tsx"),
    highlight(TAILWIND_CODE, "css"),
    highlight(DEV_CODE, "bash"),
  ]);

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path="/docs/getting-started"
        title={meta.heading}
        description={meta.description}
      />

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="requirements">
          {content.requirements.heading}
        </Heading>
        <ul className={bodyListClasses}>
          {content.requirements.items.map((item) => (
            <li key={item} className="pl-0.5">
              <RichText text={item} locale={locale} />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli-install">
          {content.cli.heading}
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          <RichText text={content.cli.intro} locale={locale} />
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          <RichText text={content.cli.prereq} locale={locale} />
        </Text>
        <Heading level={3} size="sm" id="cli-registry">
          {content.cli.registryHeading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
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
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          <RichText text={content.cli.addLead} locale={locale} />
        </Text>
        <CodeBlock html={addComponentHtml} code={ADD_COMPONENT_CODE} title={content.cli.addTitle} />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          <RichText text={content.cli.rewriteNote} locale={locale} />
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          <RichText text={content.cli.mixNote} locale={locale} />
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="install">
          {content.npm.heading}
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem] break-words">
          <RichText text={content.npm.body} locale={locale} values={values} />
        </Text>
        <CodeBlock html={installNpmHtml} code={INSTALL_NPM_CODE} title={content.npm.installTitle} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="usage">
          {content.usage.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          <RichText text={content.usage.cliNote} locale={locale} />
        </Text>
        <CodeBlock
          html={usageSourceHtml}
          code={content.usage.usageSourceCode}
          title={content.usage.cliTitle}
        />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          <RichText text={content.usage.npmNote} locale={locale} />
        </Text>
        <CodeBlock html={usageHtml} code={content.usage.usageCode} title={content.usage.npmTitle} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="tailwind">
          {content.tailwind.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          <RichText text={content.tailwind.body} locale={locale} />
        </Text>
        <CodeBlock html={tailwindHtml} code={TAILWIND_CODE} title={content.tailwind.title} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="local-dev">
          {content.localDev.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          <RichText text={content.localDev.body} locale={locale} />
        </Text>
        <CodeBlock html={devHtml} code={DEV_CODE} title={content.localDev.title} />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="verify">
          {content.verify.heading}
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          {content.verify.lead}
        </Text>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">{content.verify.caption}</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
                >
                  {content.verify.commandHeading}
                </th>
                <th
                  scope="col"
                  className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
                >
                  {content.verify.descriptionHeading}
                </th>
              </tr>
            </thead>
            <tbody>
              {content.verify.commands.map(({ command, description }) => (
                <tr key={command}>
                  <th
                    scope="row"
                    className="border-b border-border-default py-2.5 pr-3 text-left align-top font-mono text-body-sm font-normal whitespace-nowrap text-content-primary"
                  >
                    {command}
                  </th>
                  <td className="border-b border-border-default py-2.5 pr-3 align-top text-body-sm text-content-secondary">
                    {description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
