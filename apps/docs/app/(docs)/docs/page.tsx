import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Text,
} from "@pterosaurscannotfly/bdesign-react";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
import { ArchitectureFigure } from "@/components/architecture-figure";
import { DocsIntroDemos } from "@/components/docs-intro-demos";
import { quickStartHref } from "@/lib/nav";
import { registry } from "@/lib/registry";
import { releaseVersion } from "@/lib/release";

export const metadata = {
  title: "介绍",
  description: "bdesign 是什么、四个原则、运作方式与从哪里开始阅读文档。",
};

const spacing = tokens.spacing as unknown as Record<string, string>;

const principles = [
  {
    title: "单一事实源",
    body: "DESIGN.md 同时保存值、用法与理由；CSS、JSON、类型都由它生成，漂移就会失败。",
  },
  {
    title: "语义组件",
    body: "只暴露 variant / size / tone / state。没有 color、padding、fontSize 这类样式 API。",
  },
  {
    title: "可验证",
    body: "一条 pnpm check 验证结构、明暗 parity、WCAG 对比度、prose 覆盖、组件契约和 shadcn registry 的 schema/依赖图。",
  },
  {
    title: "自我展示",
    body: "这个文档站本身由 bdesign 构建。系统撑不起自己的文档，就不算完成。",
  },
];

const qualitySteps = [
  "build.mjs 把每个颜色转成 OKLCH，并断言能精确回到原始 hex。",
  "check.mjs 在内存里重新生成产物，磁盘旧了就失败。",
  "每个语义角色都必须有 Use / Avoid / Why 的 prose。",
  "每个组件的 meta.json 必须写明何时不用，并点名替代组件。",
];

const starts = [
  {
    href: "/docs/getting-started",
    title: "快速开始",
    body: "通过 shadcn CLI 把组件源码复制进项目（默认），或安装编译后的 npm 包（备选），再导入样式与组件并运行验证命令。",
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
    body: "13 个 Conversation 组件：消息、流式文本、状态、工具与产物，以及分布在各组件页的词汇表 live demo。",
  },
  {
    href: "/docs/resources/design-md",
    title: "DESIGN.md",
    body: "唯一事实源的结构、布局规则、生成管线与计数概览。",
  },
  {
    href: "/docs/resources/registry",
    title: "CLI 注册表",
    body: `全部 ${registry.length} 个组件的 @bdesign 条目名称与安装命令，按名称排序。`,
  },
];

export default function DocsIntroductionPage() {
  return (
    <div className="flex flex-col gap-12">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">文档</Badge>
          <Badge tone="neutral" className="font-mono">
            v{releaseVersion}
          </Badge>
        </div>
        <Heading level={1} size="xl">
          bdesign 设计系统
        </Heading>
        <Text size="body-lg" tone="secondary" className="max-w-2xl">
          bdesign 把颜色、字体、间距、布局、圆角、阴影和动效收进 DESIGN.md
          一个事实源，把组件收成语义
          API，再用一条命令证明它们没有漂移。它先服务自己的文档站，再服务别的产品。
        </Text>
        <div className="flex flex-wrap items-center gap-3">
          <Button render={<Link href={quickStartHref} />} variant="filled">
            快速开始
          </Button>
          <Button render={<Link href="/docs/components" />} variant="tonal">
            浏览组件
          </Button>
        </div>
      </header>

      <section className="flex flex-col gap-6 border-t border-border-default pt-8">
        <Heading level={2} size="lg" id="principles">
          四个原则
        </Heading>
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map((principle) => (
            <Card key={principle.title}>
              <CardHeader>
                <CardTitle>{principle.title}</CardTitle>
                <CardDescription>{principle.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-6 border-t border-border-default pt-8">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="live-demo">
            正在运行的组件
          </Heading>
          <Text tone="secondary" className="max-w-2xl">
            文档第一页也渲染真实组件。下面的示例来自选中的 demo 模块，可以直接输入、切换与显示通知。
          </Text>
        </div>
        <DocsIntroDemos />
      </section>

      <section className="flex flex-col gap-6 border-t border-border-default pt-8">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="how-it-works">
            运作方式
          </Heading>
          <Text tone="secondary" className="max-w-2xl">
            {`DESIGN.md 经 build.mjs 编译成 CSS、Tailwind bridge、JSON 与类型；check.mjs 重新生成一遍并比对磁盘；组件消费语义 token，文档站再用这些组件构建自己。` +
              `文档站同时导出 /r/*.json 的 @bdesign shadcn 源码 registry；Changesets 用 pnpm 发布两个包。` +
              `文档页自身也应用这套布局：全幅外壳与居中 ${spacing["content-max-width"]} 阅读列。`}
          </Text>
        </div>
        <ArchitectureFigure />
      </section>

      <section className="flex flex-col gap-4 border-t border-border-default pt-8">
        <Heading level={2} size="lg" id="quality">
          质量从哪里来
        </Heading>
        <ul className="flex flex-col gap-2">
          {qualitySteps.map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden="true" className="text-accent-text">
                —
              </span>
              <Text tone="secondary">{line}</Text>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-6 border-t border-border-default pt-8">
        <div className="flex flex-col gap-2">
          <Heading level={2} size="lg" id="start">
            从哪里开始
          </Heading>
          <Text tone="secondary">按目标选择下一页；左侧目录列出全部文档。</Text>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {starts.map((item) => (
            <Link key={item.href} href={item.href} className="no-underline">
              <Card className="h-full transition-colors hover:border-border-strong">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.body}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
