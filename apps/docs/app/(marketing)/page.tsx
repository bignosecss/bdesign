import { Button, Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { CodeBlock } from "@/components/code-block";
import { LiveShowcase } from "@/components/showcase/live-showcase";
import type { TokenSwatch, TypeSpecimen } from "@/components/showcase/token-card";
import { chatCategories, chatTerms } from "@/lib/chat-vocabulary";
import { highlight } from "@/lib/highlight";
import { docsRoot, foundations, quickStartHref } from "@/lib/nav";
import { categories, registry } from "@/lib/registry";
import { releaseVersion } from "@/lib/release";

export const metadata = {
  title: { absolute: "bdesign — 一套能自我验证的设计系统" },
  description:
    "bdesign 是一套可验证、能自我展示的产品界面设计系统：单一事实源的 DESIGN.md、语义组件、强制校验与由自己组件构建的文档站。",
};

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

const TYPE_SAMPLES = [
  { key: "display-lg", className: "text-display-lg", sample: "设计" },
  { key: "headline-lg", className: "text-headline-lg", sample: "标题" },
  { key: "body-md", className: "text-body-md", sample: "正文 14/20" },
  { key: "code", className: "font-mono text-code", sample: "const token" },
] as const;

const swatches: TokenSwatch[] = SWATCH_PATHS.flatMap((path) => {
  const entry = lightColors[path];
  return entry ? [{ token: entry.cssVar, label: path }] : [];
});

const typeScale: TypeSpecimen[] = TYPE_SAMPLES.filter((item) => {
  return Object.hasOwn(typography, item.key);
}).map((item) => ({
  token: `--text-${item.key}`,
  className: item.className,
  sample: item.sample,
}));

const USAGE_CODE = `import "@pterosaurscannotfly/bdesign-react/styles.css";
import { Button, Field, Input } from "@pterosaurscannotfly/bdesign-react";

export function SaveForm() {
  return (
    <form>
      <Field label="项目名称" description="用于看板展示">
        <Input placeholder="例如：移动端改版" />
      </Field>
      <Button variant="filled">保存</Button>
    </form>
  );
}`;

const PRINCIPLES = [
  {
    title: "单一事实源",
    body: "值、用法与理由都在 DESIGN.md；样式表、Tailwind bridge、JSON 与类型由它生成，漂移即失败。",
  },
  {
    title: "语义组件",
    body: "组件只暴露 variant、size、tone、state，不接受 color 或 padding；每个颜色经过语义 token 或组件 token。",
  },
  {
    title: "可验证",
    body: "一条 pnpm check 校验结构、明暗 parity、WCAG 对比度、prose 覆盖、生成物新鲜度与组件契约。",
  },
  {
    title: "自我展示",
    body: "文档站由 bdesign 的组件和 token 构建。",
  },
] as const;

const CHAT_MOMENTS = [
  { title: "Think", zh: "思考", body: "用状态词与阶段名说明模型在做什么。" },
  { title: "Write", zh: "书写", body: "把网络分块翻译成 blur-in、caret 与渐进 markdown。" },
  { title: "Act", zh: "调用", body: "工具行、时间轴与审批卡追踪 agent 的行动。" },
  { title: "Deliver", zh: "交付", body: "完成态用 crossfade 收束，产物在 drawer 中打开。" },
] as const;

const ARCH_STEPS = [
  { name: "DESIGN.md", body: "唯一事实源：token 与 prose" },
  { name: "packages/tokens", body: "styles.css、tailwind.css、tokens.json、tokens.d.ts" },
  { name: "packages/react", body: "cva 与语义 token 构成的组件" },
  { name: "apps/docs", body: "用同一套组件构建的文档站" },
] as const;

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

export default async function MarketingHomePage() {
  const usageHtml = await highlight(USAGE_CODE);
  const demoCount = registry.reduce((total, entry) => total + entry.demos.length, 0);
  const roleCount = Object.keys(tokens.colors.light).length;

  const facts = [
    { value: registry.length, label: "语义组件" },
    { value: demoCount, label: "live demo" },
    { value: foundations.length, label: "基础页面" },
    { value: roleCount, label: "语义角色（明/暗各一套）" },
  ];

  return (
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
            href="/docs/resources/design-md"
            className="inline-flex w-fit items-center gap-2 rounded-sm text-label-sm no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <span className="font-mono text-content-secondary">v{releaseVersion}</span>
            <span aria-hidden="true" className="text-content-tertiary">
              ·
            </span>
            <span className="text-content-secondary">DESIGN.md 规范</span>
          </Link>

          <Heading level={1} size="display" id="hero-title" className="max-w-4xl text-balance">
            一套能<span className="text-accent-text">自我验证</span>的设计系统
          </Heading>

          <Text as="p" size="body-lg" tone="secondary" className="max-w-2xl text-pretty">
            把颜色、字体、间距、布局、圆角、阴影和动效收进 DESIGN.md
            一个事实源；组件只暴露语义角色，一条 pnpm check 验证生成物没有漂移。
          </Text>

          <div className="flex flex-wrap items-center gap-3">
            <Button render={<Link href={quickStartHref} />} variant="filled" size="md">
              快速开始
            </Button>
            <Button render={<Link href="/docs/components" />} variant="tonal" size="md">
              浏览组件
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
        <SectionHeader title="正在运行的组件" titleId="showcase-title">
          输入、校验、弹层、对话与复制都在当前页面里运行；明暗主题与减少动态遵循系统设置。
        </SectionHeader>
        <LiveShowcase swatches={swatches} typeScale={typeScale} />
      </section>

      <section
        id="principles"
        aria-labelledby="principles-title"
        className="grid gap-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16"
      >
        <div className="flex flex-col gap-6">
          <SectionHeader title="四个原则" titleId="principles-title">
            系统不靠约定维持一致；偏离在命令里失败。
          </SectionHeader>
          <Link href="/docs/resources/design-md" className={linkClasses}>
            阅读 DESIGN.md 说明 →
          </Link>
        </div>

        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          {PRINCIPLES.map((principle) => (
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
          <SectionHeader title="从一份规范到一个站点" titleId="how-it-works-title">
            DESIGN.md 是唯一事实源。build.mjs 把它编译成 CSS、Tailwind bridge、JSON
            与类型；check.mjs 重新生成并比对磁盘；组件消费语义 token，文档站再用这些组件构建自己。
          </SectionHeader>

          <ol className="flex flex-col gap-3">
            {ARCH_STEPS.map((step) => (
              <li key={step.name} className="flex min-w-0 flex-col gap-0.5">
                <span className="font-mono text-label-sm text-content-primary">{step.name}</span>
                <span className="text-body-sm text-content-secondary">{step.body}</span>
              </li>
            ))}
          </ol>

          <Link href="/docs/resources/design-md" className={linkClasses}>
            查看 DESIGN.md 文档 →
          </Link>
        </div>

        <ArchitectureFigure />
      </section>

      <section
        id="quick-start"
        aria-labelledby="quick-start-title"
        className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-12"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <SectionHeader title="从两个包开始" titleId="quick-start-title">
            styles.css 已包含 token 与组件样式，消费者不需要 Tailwind。在自己的代码里写 token
            工具类时，再导入{" "}
            <code className="font-mono text-body-md break-all">
              @pterosaurscannotfly/bdesign/tailwind.css
            </code>
            。
          </SectionHeader>
          <div>
            <Button render={<Link href={quickStartHref} />} variant="tonal" size="md">
              阅读快速开始
            </Button>
          </div>
        </div>
        <div className="min-w-0">
          <CodeBlock html={usageHtml} code={USAGE_CODE} title="SaveForm.tsx" />
        </div>
      </section>

      <section id="explore" aria-labelledby="explore-title" className="flex flex-col gap-8">
        <SectionHeader title="AI 元素与完整目录" titleId="explore-title" />

        <div className="grid gap-10 lg:grid-cols-2">
          <article className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Heading level={3} size="lg">
                AI 元素组件
              </Heading>
              <Text as="p" size="body-sm" tone="secondary">
                {chatTerms.length} 个 agent chat 动效术语分布在 Conversation 组件文档中，覆盖{" "}
                {chatCategories.length} 类状态；每页收录术语、实现参数与 live demo。
              </Text>
            </div>
            <dl className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
              {CHAT_MOMENTS.map((moment) => (
                <div key={moment.title} className="flex flex-col gap-0.5">
                  <dt>
                    <span className="text-label-sm text-content-primary">{moment.title}</span>
                    <span className="ml-1.5 text-caption text-content-tertiary">{moment.zh}</span>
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
            <Link href="/docs/components/chat" className={`mt-auto ${linkClasses}`}>
              浏览 AI 元素组件 →
            </Link>
          </article>

          <article className="flex min-w-0 flex-col gap-4">
            <div className="flex flex-col gap-1">
              <Heading level={3} size="lg">
                组件分类概览
              </Heading>
              <Text as="p" size="body-sm" tone="secondary">
                {categories.length} 类 · {registry.length} 个组件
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
            <Link href={`${docsRoot}/components`} className={`mt-auto ${linkClasses}`}>
              浏览全部组件 →
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}
