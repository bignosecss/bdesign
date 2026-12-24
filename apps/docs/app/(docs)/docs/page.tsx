import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { DocsIntroDemos } from "@/components/docs-intro-demos";
import { PageHeader } from "@/components/page-header";
import { registry } from "@/lib/registry";

export const metadata = {
  title: "介绍",
  description: "bdesign 是什么、四个原则、运作方式与文档入口。",
};

const spacing = tokens.spacing as unknown as Record<string, string>;

const principles = [
  {
    title: "单一事实源",
    body: "DESIGN.md 同时保存值、用法与理由；CSS、JSON 与类型由它生成，漂移即失败。",
  },
  {
    title: "语义组件",
    body: "组件只暴露 variant、size、tone、state，没有 color、padding、fontSize 这类样式 API。",
  },
  {
    title: "可验证",
    body: "一条 pnpm check 校验结构、明暗 parity、WCAG 对比度、prose 覆盖、组件契约与 registry 依赖图。",
  },
  {
    title: "自我展示",
    body: "文档站本身由 bdesign 构建。",
  },
];

const qualitySteps = [
  "build.mjs 把每个颜色转成 OKLCH，并断言能精确回到原始 hex。",
  "check.mjs 在内存里重新生成产物，磁盘旧了就失败。",
  "每个语义角色都写明 Use / Avoid / Why。",
  "每个组件的 meta.json 写明何时不用，并点名替代组件。",
];

const starts = [
  {
    href: "/docs/getting-started",
    title: "快速开始",
    body: "通过 shadcn CLI 获取源码，或安装编译后的 npm 包，再导入样式与组件。",
  },
  {
    href: "/docs/foundations",
    title: "基础",
    body: "颜色、字体、间距、圆角、层级与动效六页 token 基础。",
  },
  {
    href: "/docs/components",
    title: "组件",
    body: "语义组件的用法、props 表、live demo 与无障碍说明。",
  },
  {
    href: "/docs/components/chat",
    title: "AI 元素",
    body: "13 个 Conversation 组件与分布在各组件页的词汇表 live demo。",
  },
  {
    href: "/docs/resources/design-md",
    title: "DESIGN.md",
    body: "事实源的结构、布局规则与生成管线。",
  },
  {
    href: "/docs/resources/registry",
    title: "CLI 注册表",
    body: `全部 ${registry.length} 个组件的 @bdesign 条目名称与安装命令。`,
  },
];

export default function DocsIntroductionPage() {
  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs"
        title="bdesign 设计系统"
        description="把颜色、字体、间距、布局、圆角、阴影和动效收进 DESIGN.md 一个事实源，把组件收成语义 API，再用一条命令证明它们没有漂移。"
      />

      <section className="flex flex-col gap-5">
        <Heading level={2} size="lg" id="principles">
          四个原则
        </Heading>
        <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {principles.map((principle) => (
            <div key={principle.title} className="flex min-w-0 flex-col gap-1.5">
              <Heading level={3} size="sm">
                {principle.title}
              </Heading>
              <Text as="p" size="body-md" tone="secondary">
                {principle.body}
              </Text>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="live-demo">
            正在运行的组件
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
            第一页直接渲染 Field、Toast 与 Tabs 的真实组件。
          </Text>
        </div>
        <DocsIntroDemos />
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="how-it-works">
            运作方式
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
            {`DESIGN.md 经 build.mjs 编译成 CSS、Tailwind bridge、JSON 与类型；check.mjs 重新生成一遍并比对磁盘；组件消费语义 token，文档站再用这些组件构建自己，并导出 /r/*.json 的 @bdesign 源码 registry。文档页使用全幅外壳与居中 ${spacing["content-max-width"]} 阅读列。`}
          </Text>
        </div>
        <ArchitectureFigure />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="quality">
          质量从哪里来
        </Heading>
        <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary">
          {qualitySteps.map((line) => (
            <li key={line} className="pl-0.5">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="start">
            从哪里开始
          </Heading>
          <Text as="p" size="body-md" tone="secondary">
            按目标选择下一页；左侧目录列出 AI 元素与完整目录。
          </Text>
        </div>
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {starts.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex min-w-0 flex-col gap-1 rounded-sm no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <span className="text-headline-sm text-content-primary group-hover:underline group-hover:underline-offset-4">
                {item.title}
              </span>
              <span className="text-body-sm text-content-secondary">{item.body}</span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
