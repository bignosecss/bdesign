import { Badge, Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AskUserQuestionExtras,
  ChatMessageRailExtras,
} from "@/components/ai-chat/component-extras";
import { VocabularySection } from "@/components/ai-chat/vocabulary-grid";
import { CodeBlock } from "@/components/code-block";
import { ComponentInstallation } from "@/components/component-installation";
import { CopyButton } from "@/components/copy-button";
import { DemoRenderer } from "@/components/demo-renderer";
import { PropTable } from "@/components/prop-table";
import { a11yNotes } from "@/lib/a11y";
import { chatTermsForComponent } from "@/lib/chat-vocabulary";
import { componentSectionIds } from "@/lib/docs-nav";
import { highlight } from "@/lib/highlight";
import type { InstallCodeFile } from "@/lib/install";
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

async function highlightInstallFiles(
  files: { path: string; code: string }[],
): Promise<InstallCodeFile[]> {
  return Promise.all(
    files.map(async (file) => ({
      ...file,
      html: await highlight(file.code, file.path.endsWith(".css") ? "css" : "tsx"),
    })),
  );
}

function ProseList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <Heading level={3} size="sm">
        {title}
      </Heading>
      <ul className="flex flex-col gap-1">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span aria-hidden="true" className="text-content-tertiary">
              —
            </span>
            <Text size="body-md" tone="secondary">
              {item}
            </Text>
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
  const [installFiles, installStyles] = await Promise.all([
    highlightInstallFiles(install.files),
    highlightInstallFiles(install.styles),
  ]);
  const importCode = `import { ${entry.name} } from "@/components/ui/${slug}";`;

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{entry.category}</Badge>
          <Badge tone={entry.status === "stable" ? "success" : "warning"}>{entry.status}</Badge>
          <Badge tone="neutral">since {entry.since}</Badge>
        </div>
        <Heading level={1} size="lg">
          {entry.name}
        </Heading>
        <Text size="body-lg" tone="secondary" className="max-w-2xl">
          {entry.description}
        </Text>
        <div
          data-import-snippet
          className="flex w-full max-w-xl flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-muted px-3 py-1.5"
        >
          <code className="min-w-0 overflow-x-auto font-mono text-body-sm whitespace-nowrap text-content-primary">
            {importCode}
          </code>
          <CopyButton text={importCode} label="复制" ariaLabel="复制 import 语句" />
        </div>
      </header>

      <section data-installation className="flex flex-col gap-4">
        <Heading level={2} id={componentSectionIds.installation}>
          安装
        </Heading>
        <ComponentInstallation
          name={entry.name}
          slug={slug}
          cliCommands={install.cliCommands}
          dependencyCommands={install.dependencyCommands}
          files={installFiles}
          styles={installStyles}
          usesChatStyles={install.usesChatStyles}
        />
        <div data-npm-alternative>
          <Text as="p" size="body-sm" tone="secondary" className="max-w-2xl">
            不用 Tailwind 或需要编译版：安装{" "}
            <code className="font-mono text-content-primary">
              @pterosaurscannotfly/bdesign-react
            </code>
            ，见{" "}
            <Link
              href="/docs/getting-started/#install"
              className="rounded-sm text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              快速开始 · 通过 npm 安装
            </Link>
            。
          </Text>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} id={componentSectionIds.usage}>
          使用
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-2xl">
          从源码路径导入组件；<code>@/</code> 别名遵循项目的 <code>components.json</code>
          ，默认指向 <code>@/components/ui/{slug}</code> 与 <code>@/lib/*</code>。
        </Text>
        <div
          data-usage-snippet
          className="flex w-full max-w-xl flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-surface-muted px-3 py-1.5"
        >
          <code className="min-w-0 overflow-x-auto font-mono text-body-sm whitespace-nowrap text-content-primary">
            {importCode}
          </code>
          <CopyButton text={importCode} label="复制" ariaLabel="复制 usage import 语句" />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} id={componentSectionIds.examples}>
          示例
        </Heading>
        <DemoRenderer component={entry.name} demos={demos} />
      </section>

      {entry.name === "AskUserQuestion" ? <AskUserQuestionExtras /> : null}
      {entry.name === "ChatMessageRail" ? <ChatMessageRailExtras /> : null}

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border-default bg-surface-default p-4">
          <Heading level={2} size="sm" id={componentSectionIds.whenToUse}>
            什么时候用
          </Heading>
          <Text tone="secondary" className="mt-2">
            {meta.whenToUse}
          </Text>
        </div>
        <div className="rounded-lg border border-border-default bg-surface-default p-4">
          <Heading level={2} size="sm" id={componentSectionIds.whenNotToUse}>
            什么时候不用
          </Heading>
          <ul className="mt-2 flex flex-col gap-2">
            {(meta.whenNotToUse ?? []).map((item) => (
              <li key={item.case}>
                <Text size="body-sm" tone="secondary">
                  {item.case}
                </Text>
                <Text size="body-sm" className="text-accent-text">
                  → {item.useInstead}
                </Text>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {Object.keys(meta.variants ?? {}).length > 0 ? (
        <section className="flex flex-col gap-2">
          <Heading level={2} id={componentSectionIds.variants}>
            Variants
          </Heading>
          <dl className="flex flex-col gap-2">
            {Object.entries(meta.variants ?? {}).map(([name, description]) => (
              <div
                key={name}
                className="flex flex-wrap gap-x-4 border-b border-border-default pb-2"
              >
                <dt className="flex w-24 shrink-0 flex-wrap items-center gap-1 font-mono text-body-sm text-accent-text">
                  {name}
                  {meta.defaults?.variant === name ? <Badge tone="accent">默认</Badge> : null}
                </dt>
                <dd className="min-w-0 flex-1">
                  <Text size="body-sm" tone="secondary">
                    {description}
                  </Text>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {(["sizes", "tones", "states", "parts"] as const).map((key) =>
        meta[key] && Object.keys(meta[key]).length > 0 ? (
          <section key={key} className="flex flex-col gap-2">
            <Heading level={2} id={componentSectionIds[key]} className="capitalize">
              {key}
            </Heading>
            <dl className="flex flex-col gap-2">
              {Object.entries(meta[key] ?? {}).map(([name, description]) => (
                <div
                  key={name}
                  className="flex flex-wrap gap-x-4 border-b border-border-default pb-2"
                >
                  <dt className="flex w-24 shrink-0 flex-wrap items-center gap-1 font-mono text-body-sm text-accent-text">
                    {name}
                    {meta.defaults?.[key === "sizes" ? "size" : key === "tones" ? "tone" : key] ===
                    name ? (
                      <Badge tone="accent">默认</Badge>
                    ) : null}
                  </dt>
                  <dd className="min-w-0 flex-1">
                    <Text size="body-sm" tone="secondary">
                      {description}
                    </Text>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null,
      )}

      <section className="flex flex-col gap-3">
        <Heading level={2} id={componentSectionIds.props}>
          Props
        </Heading>
        <Text size="body-sm" tone="secondary">
          从 TypeScript 类型生成，不手抄。未列出的 DOM 属性会透传到底层元素。
        </Text>
        <PropTable props={entry.props} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} id={componentSectionIds.tokens}>
          使用的 token
        </Heading>
        <ul className="flex flex-wrap gap-2">
          {(meta.tokens ?? []).map((token) => (
            <li key={token}>
              <Link
                href={tokenHref(token)}
                className="inline-block rounded-md border border-border-default px-2 py-1 font-mono text-label-sm text-accent-text no-underline hover:border-border-strong"
              >
                {token}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} id={componentSectionIds.accessibility}>
          无障碍
        </Heading>
        {notes ? (
          <div className="grid gap-4 md:grid-cols-2">
            <ProseList title="键盘" items={notes.keyboard} />
            <ProseList title="语义" items={notes.semantics} />
          </div>
        ) : (
          <Text tone="secondary">遵循原生元素语义；没有额外的键盘约定。</Text>
        )}
      </section>

      {vocabularyCount > 0 ? (
        <section className="flex flex-col gap-4">
          <Heading level={2} id={componentSectionIds.vocabulary}>
            词汇表
          </Heading>
          <Text size="body-sm" tone="secondary" className="max-w-2xl">
            {`本页收录 ${vocabularyCount} 个 AI 对话动效术语；21 个术语按所属组件分布在相关组件文档中。` +
              `每张卡把效果、术语、状态语义、实现参数和 bdesign 的 token 放在一起；demo 进入视口后自动播放，顶部暂停控制冻结动效，Replay 只重播当前卡，reduced-motion 下默认暂停。`}
          </Text>
          <VocabularySection component={entry.name} />
        </section>
      ) : null}

      <section className="flex flex-col gap-4">
        <Heading level={2} id={componentSectionIds.doDont}>
          Do / Don&apos;t
        </Heading>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-2">
            <Heading level={3} size="sm">
              Do
            </Heading>
            {exampleHtml ? (
              <CodeBlock html={exampleHtml} code={meta.example ?? ""} title="example" />
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <Heading level={3} size="sm">
              Don&apos;t
            </Heading>
            {counterHtml ? (
              <CodeBlock html={counterHtml} code={meta.counterExample ?? ""} title="incorrect" />
            ) : null}
            <ul className="flex flex-col gap-2">
              {(meta.whenNotToUse ?? []).map((item) => (
                <li key={item.case}>
                  <Text size="body-sm" tone="secondary">
                    {item.case} → {item.useInstead}
                  </Text>
                </li>
              ))}
              {meta.limits
                ? Object.entries(meta.limits).map(([name, value]) => (
                    <li key={name}>
                      <Text size="body-sm" tone="secondary">
                        {name}: {String(value)}
                      </Text>
                    </li>
                  ))
                : null}
            </ul>
          </div>
        </div>
      </section>
    </article>
  );
}
