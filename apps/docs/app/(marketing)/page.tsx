import { Badge, Button, Heading, Text } from "@bignosecss/bdesign-react";
import tokens from "@bignosecss/bdesign/tokens.json";
import Link from "next/link";
import type { ReactNode } from "react";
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
    "bdesign 是一套小而可验证、能自我展示的产品界面设计系统：单一事实源的 DESIGN.md、语义组件、强制的校验与由自己组件构建的文档站。",
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/bdesign";
const ARCH_MEDIA = `${BASE_PATH}/media/architecture`;
const ARCH_ALT =
  "bdesign 架构循环：DESIGN.md 经 tokens build.mjs 编译为 styles.css、tailwind.css、tokens.json 与 tokens.d.ts；check.mjs 校验 lint、对比度、parity 与新鲜度；组件在 bdesign-react 中就位；文档站由这些组件构建。";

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

const USAGE_CODE = `import "@bignosecss/bdesign-react/styles.css";
import { Button, Field, Input } from "@bignosecss/bdesign-react";

export function SaveForm() {
  return (
    <form className="flex flex-col gap-4">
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
    body: "值、用法与理由都写在 DESIGN.md 里。样式表、Tailwind bridge、JSON 与类型由它生成，生成物漂移即失败。",
  },
  {
    title: "语义组件",
    body: "组件只暴露 variant、size、tone、state 这些角色，不接受 color 或 padding。每个颜色都经过语义 token 或组件 token。",
  },
  {
    title: "可验证",
    body: "一条 pnpm check 校验结构、明暗 parity、WCAG 对比度、prose 覆盖、生成物新鲜度与组件契约。",
  },
  {
    title: "自我展示",
    body: "这个文档站由 bdesign 的组件和 token 构建。系统撑不起自己的文档，就不算完成。",
  },
] as const;

const CHAT_MOMENTS = [
  { title: "Think", zh: "思考", body: "用状态词与阶段名说明模型在做什么。" },
  { title: "Write", zh: "书写", body: "把网络分块翻译成 blur-in、caret 与渐进 markdown。" },
  { title: "Act", zh: "调用", body: "工具行、时间轴与审批卡让 agent 的行动可追踪。" },
  { title: "Deliver", zh: "交付", body: "完成态用 crossfade 收束，产物在 drawer 中打开。" },
] as const;

const ARCH_STEPS = [
  { name: "DESIGN.md", body: "唯一事实源：token 与 prose" },
  { name: "packages/tokens", body: "styles.css、tailwind.css、tokens.json、tokens.d.ts" },
  { name: "packages/react", body: "cva 与语义 token 构成的组件" },
  { name: "apps/docs", body: "用同一套组件构建的文档站" },
] as const;

function SectionHeader({
  index,
  kicker,
  title,
  titleId,
  children,
}: {
  index: string;
  kicker: string;
  title: string;
  titleId: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-caption text-accent-text">
        {index} / {kicker}
      </p>
      <Heading level={2} size="xl" id={titleId}>
        {title}
      </Heading>
      {children ? (
        <Text size="body-lg" tone="secondary" className="max-w-2xl">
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
    { value: roleCount, label: "语义角色 × 明暗" },
  ];

  return (
    <div className="flex flex-col gap-20 pb-16 sm:gap-24">
      <section
        aria-labelledby="hero-title"
        className="relative isolate -mx-5 flex flex-col gap-8 px-5 pt-10 pb-12 sm:gap-10 sm:pt-16"
      >
        <div
          aria-hidden="true"
          className="bd-paper-grid pointer-events-none absolute inset-0 -z-10"
        />
        <div className="flex flex-col gap-5">
          <Link
            href="/docs/resources/design-md"
            className="w-fit rounded-full no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <Badge tone="accent" className="h-7 gap-1.5 px-3 text-label-sm">
              <span className="font-mono">v{releaseVersion}</span>
              <span aria-hidden="true">·</span>
              <span>DESIGN.md 规范</span>
            </Badge>
          </Link>

          <Heading level={1} size="display" id="hero-title" className="max-w-4xl text-balance">
            一套能<span className="text-accent-text">自我验证</span>的设计系统
          </Heading>

          <Text size="body-lg" tone="secondary" className="max-w-2xl">
            bdesign 把颜色、字体、间距、圆角、阴影和动效收进 DESIGN.md 一个事实源，把组件收成语义
            API，再用一条命令证明它们没有漂移。它先服务自己的文档站，再服务别的产品。
          </Text>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="filled" size="md">
              <Link href={quickStartHref}>快速开始</Link>
            </Button>
            <Button asChild variant="tonal" size="md">
              <Link href="/docs/components">浏览组件</Link>
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border-default bg-border-default sm:grid-cols-4">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col-reverse gap-0.5 bg-surface-page px-4 py-3"
            >
              <dt className="text-label-sm text-content-tertiary">{fact.label}</dt>
              <dd className="font-mono text-headline-md text-content-primary">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        id="showcase"
        aria-labelledby="showcase-title"
        className="flex flex-col gap-8 border-t border-border-default pt-10"
      >
        <SectionHeader
          index="01"
          kicker="Live showcase"
          title="正在运行的组件"
          titleId="showcase-title"
        >
          每张卡片都渲染 bdesign
          的真实组件：输入、校验、弹层、对话和复制都在当前页面里工作。明暗主题与减少动态遵循系统设置。
        </SectionHeader>
        <LiveShowcase swatches={swatches} typeScale={typeScale} />
      </section>

      <section
        id="principles"
        aria-labelledby="principles-title"
        className="grid gap-10 border-t border-border-default pt-10 lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16"
      >
        <div className="flex flex-col gap-6">
          <SectionHeader index="02" kicker="Principles" title="四个原则" titleId="principles-title">
            这套系统不靠约定维持一致，而是让偏离在命令里失败。
          </SectionHeader>
          <Link
            href="/docs/resources/design-md"
            className="w-fit rounded-sm text-label-md text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            阅读 DESIGN.md 说明 →
          </Link>
        </div>

        <ol className="flex flex-col">
          {PRINCIPLES.map((principle, index) => (
            <li
              key={principle.title}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-border-default py-6 last:border-b sm:grid-cols-[4rem_1fr] sm:gap-6"
            >
              <span className="font-mono text-label-sm text-content-tertiary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-2">
                <Heading level={3} size="md">
                  {principle.title}
                </Heading>
                <Text size="body-md" tone="secondary" className="max-w-2xl">
                  {principle.body}
                </Text>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-title"
        className="grid gap-10 border-t border-border-default pt-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12"
      >
        <div className="flex flex-col gap-6">
          <SectionHeader
            index="03"
            kicker="How it works"
            title="从一份规范到一个站点"
            titleId="how-it-works-title"
          >
            DESIGN.md 是唯一事实源。build.mjs 把它编译成 CSS、Tailwind bridge、JSON
            与类型；check.mjs 重新生成一遍并比对磁盘；组件消费语义
            token，文档站再用这些组件构建自己。
          </SectionHeader>

          <ol className="flex flex-col">
            {ARCH_STEPS.map((step, index) => (
              <li
                key={step.name}
                className="flex items-baseline gap-3 border-t border-border-default py-2.5 last:border-b"
              >
                <span className="font-mono text-caption text-content-tertiary">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-mono text-label-sm text-content-primary">{step.name}</span>
                  <span className="text-body-sm text-content-secondary">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>

          <Link
            href="/docs/resources/design-md"
            className="w-fit rounded-sm text-label-md text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            查看 DESIGN.md 文档 →
          </Link>
        </div>

        <figure className="flex min-w-0 flex-col gap-3">
          <div className="relative aspect-[960/620] w-full overflow-hidden rounded-lg border border-border-default bg-surface-page">
            <img
              data-arch-media="light-motion"
              className="arch-media arch-media-light-motion absolute inset-0 h-full w-full object-contain"
              src={`${ARCH_MEDIA}/bdesign-architecture-loop-light.gif`}
              alt={ARCH_ALT}
              width={960}
              height={620}
              loading="lazy"
              decoding="async"
            />
            <img
              data-arch-media="dark-motion"
              className="arch-media arch-media-dark-motion absolute inset-0 h-full w-full object-contain"
              src={`${ARCH_MEDIA}/bdesign-architecture-loop-dark.gif`}
              alt={ARCH_ALT}
              width={960}
              height={620}
              loading="lazy"
              decoding="async"
            />
            <img
              data-arch-media="light-still"
              className="arch-media arch-media-light-still absolute inset-0 h-full w-full object-contain"
              src={`${ARCH_MEDIA}/bdesign-architecture-light.png`}
              alt={ARCH_ALT}
              width={1440}
              height={929}
              loading="lazy"
              decoding="async"
            />
            <img
              data-arch-media="dark-still"
              className="arch-media arch-media-dark-still absolute inset-0 h-full w-full object-contain"
              src={`${ARCH_MEDIA}/bdesign-architecture-dark.png`}
              alt={ARCH_ALT}
              width={1440}
              height={929}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>
            <Text as="p" size="body-sm" tone="secondary">
              10 秒无缝循环。系统开启“减少动态”时显示静态终帧。
            </Text>
          </figcaption>
        </figure>
      </section>

      <section
        id="quick-start"
        aria-labelledby="quick-start-title"
        className="grid gap-8 border-t border-border-default pt-10 lg:grid-cols-2 lg:items-start lg:gap-12"
      >
        <div className="flex flex-col gap-6">
          <SectionHeader
            index="04"
            kicker="Quick start"
            title="从两个包开始"
            titleId="quick-start-title"
          >
            样式表已经包含 token 与组件用到的样式，消费者不需要安装 Tailwind。需要在自己的代码里写
            token 工具类时，再导入{" "}
            <code className="font-mono text-label-md">@bignosecss/bdesign/tailwind.css</code>。
          </SectionHeader>
          <div>
            <Button asChild variant="outlined" size="md">
              <Link href={quickStartHref}>阅读快速开始</Link>
            </Button>
          </div>
        </div>
        <div className="min-w-0">
          <CodeBlock html={usageHtml} code={USAGE_CODE} title="SaveForm.tsx" />
        </div>
      </section>

      <section
        id="explore"
        aria-labelledby="explore-title"
        className="flex flex-col gap-8 border-t border-border-default pt-10"
      >
        <SectionHeader index="05" kicker="Explore" title="模式与完整目录" titleId="explore-title" />

        <div className="grid gap-6 lg:grid-cols-2">
          <article className="flex min-w-0 flex-col gap-4 rounded-lg border border-border-default bg-surface-default p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">模式</Badge>
              <Badge tone="neutral">{chatTerms.length} terms</Badge>
              <Badge tone="neutral">{chatCategories.length} 类</Badge>
            </div>
            <Heading level={3} size="lg">
              AI 对话界面词汇表
            </Heading>
            <Text size="body-md" tone="secondary">
              {chatTerms.length} 个 agent chat 动效术语，覆盖 {chatCategories.length}{" "}
              类状态；每张卡把效果、术语、实现参数与 bdesign token 放在一起。
            </Text>
            <dl className="grid grid-cols-1 gap-x-5 gap-y-3 border-y border-border-default py-3 sm:grid-cols-2">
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
            <ul className="flex flex-wrap gap-1.5">
              {chatTerms.slice(0, 12).map((term) => (
                <li key={term.id}>
                  <Badge tone="neutral" lang="en">
                    {term.term}
                  </Badge>
                </li>
              ))}
            </ul>
            <Link
              href="/docs/patterns/ai-chat"
              className="mt-auto w-fit rounded-sm text-label-md text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              浏览 AI 对话词汇 →
            </Link>
          </article>

          <article className="flex min-w-0 flex-col gap-4 rounded-lg border border-border-default bg-surface-default p-5">
            <Badge tone="neutral" className="w-fit">
              {categories.length} 类 · {registry.length} 个组件
            </Badge>
            <Heading level={3} size="lg">
              组件分类概览
            </Heading>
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
            <Link
              href={`${docsRoot}/components`}
              className="mt-auto w-fit rounded-sm text-label-md text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              浏览全部组件 →
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}
