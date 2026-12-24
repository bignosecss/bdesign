import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import {
  AskUserQuestionExtras,
  ChatMessageRailExtras,
} from "@/components/ai-chat/component-extras";
import { VocabularySection } from "@/components/ai-chat/vocabulary-grid";
import { CodeBlock } from "@/components/code-block";
import { ComponentInstallation } from "@/components/component-installation";
import { CopyButton } from "@/components/copy-button";
import { DemoRenderer } from "@/components/demo-renderer";
import { PageHeader } from "@/components/page-header";
import { PropTable } from "@/components/prop-table";
import { a11yNotes } from "@/lib/a11y";
import { chatTermsForComponent } from "@/lib/chat-vocabulary";
import { componentSectionIds } from "@/lib/docs-nav";
import { highlight } from "@/lib/highlight";
import { getComponentInstallation } from "@/lib/install-data";
import { getEntry, registry } from "@/lib/registry";

export function generateStaticParams() {
  return registry.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getEntry(slug);
  return { title: entry?.name ?? "组件", description: entry?.description };
}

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

const META_HEADINGS: Record<MetaGroup, string> = {
  variants: "Variants",
  sizes: "Sizes",
  tones: "Tones",
  states: "States",
  parts: "Parts",
};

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
}: {
  entries: Record<string, string>;
  defaultName?: string | number;
}) {
  return (
    <dl className="grid grid-cols-[minmax(5.5rem,8.5rem)_minmax(0,1fr)] gap-x-4 gap-y-3.5 sm:gap-x-5">
      {Object.entries(entries).map(([name, description]) => (
        <Fragment key={name}>
          <dt className="min-w-0 font-mono text-body-sm leading-5 wrap-anywhere text-accent-text">
            {name}
            {defaultName === name ? (
              <span className="ml-1 font-sans text-caption text-content-secondary">默认</span>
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

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();

  const meta = entry.meta as {
    whenToUse?: string;
    whenNotToUse?: Array<{ case: string; useInstead: string }>;
    variants?: Record<string, string>;
    sizes?: Record<string, string>;
    tones?: Record<string, string>;
    states?: Record<string, string>;
    parts?: Record<string, string>;
    limits?: Record<string, unknown>;
    aliases?: string[];
    replaces?: string[];
    example?: string;
    counterExample?: string;
    defaults?: Record<string, string | number>;
    tokens?: string[];
  };

  const demos = await Promise.all(
    entry.demos.map(async (demo) => ({
      ...demo,
      html: await highlight(demo.code),
    })),
  );
  const exampleHtml = meta.example ? await highlight(meta.example) : null;
  const counterHtml = meta.counterExample ? await highlight(meta.counterExample) : null;
  const notes = a11yNotes[entry.name];
  const vocabularyCount = chatTermsForComponent(entry.name).length;
  const install = getComponentInstallation(slug);
  const importCode = `import { ${entry.name} } from "@/components/ui/${slug}";`;
  const limits = meta.limits ? Object.entries(meta.limits) : [];

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname={`/docs/components/${slug}`}
        title={entry.name}
        description={entry.description}
      />

      <section data-installation className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.installation}>
          安装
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
          使用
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
          <CopyButton text={importCode} label="复制" ariaLabel="复制 usage import 语句" />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.examples}>
          示例
        </Heading>
        <DemoRenderer component={entry.name} demos={demos} />
      </section>

      {entry.name === "AskUserQuestion" ? <AskUserQuestionExtras /> : null}
      {entry.name === "ChatMessageRail" ? <ChatMessageRailExtras /> : null}

      <section className="grid gap-8 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="lg" id={componentSectionIds.whenToUse}>
            什么时候用
          </Heading>
          <Text as="p" size="body-md" tone="secondary">
            {meta.whenToUse}
          </Text>
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <Heading level={2} size="lg" id={componentSectionIds.whenNotToUse}>
            什么时候不用
          </Heading>
          <ul className="flex flex-col gap-3.5">
            {(meta.whenNotToUse ?? []).map((item) => (
              <li key={item.case}>
                <Text as="p" size="body-md" className="text-content-primary">
                  {item.case}
                </Text>
                <Text as="p" size="body-sm" tone="secondary" className="mt-0.5">
                  改用 {item.useInstead}
                </Text>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {META_GROUPS.map((key) => {
        const entries = meta[key];
        if (!entries || Object.keys(entries).length === 0) return null;
        return (
          <section key={key} className="flex flex-col gap-3">
            <Heading level={2} size="lg" id={componentSectionIds[key]}>
              {META_HEADINGS[key]}
            </Heading>
            <MetaDefinitionList
              entries={entries}
              defaultName={meta.defaults?.[META_DEFAULT_KEYS[key]]}
            />
          </section>
        );
      })}

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.props}>
          Props
        </Heading>
        <PropTable props={entry.props} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id={componentSectionIds.tokens}>
          使用的 token
        </Heading>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
          {(meta.tokens ?? []).map((token) => (
            <li key={token}>
              <Link
                href={tokenHref(token)}
                className="rounded-sm font-mono text-body-sm text-accent-text no-underline hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {token}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.accessibility}>
          无障碍
        </Heading>
        {notes ? (
          <div className="grid gap-6 md:grid-cols-2">
            <ProseList title="键盘" items={notes.keyboard} />
            <ProseList title="语义" items={notes.semantics} />
          </div>
        ) : (
          <Text as="p" tone="secondary">
            遵循原生元素语义；没有额外的键盘约定。
          </Text>
        )}
      </section>

      {vocabularyCount > 0 ? (
        <section className="flex flex-col gap-4">
          <Heading level={2} size="lg" id={componentSectionIds.vocabulary}>
            词汇表
          </Heading>
          <VocabularySection component={entry.name} />
        </section>
      ) : null}

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id={componentSectionIds.doDont}>
          Do / Don&apos;t
        </Heading>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-3">
            <Heading level={3} size="sm">
              Do
            </Heading>
            {exampleHtml ? (
              <CodeBlock html={exampleHtml} code={meta.example ?? ""} title="example" />
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <Heading level={3} size="sm">
              Don&apos;t
            </Heading>
            {counterHtml ? (
              <CodeBlock html={counterHtml} code={meta.counterExample ?? ""} title="incorrect" />
            ) : null}
            {limits.length > 0 ? (
              <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-sm text-content-secondary marker:text-content-tertiary">
                {limits.map(([name, value]) => (
                  <li key={name} className="pl-0.5">
                    {name}: {String(value)}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </section>
    </article>
  );
}
