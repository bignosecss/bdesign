import { Badge, Heading, Text } from "@bignosecss/bdesign-react";
import tokens from "@bignosecss/bdesign/tokens.json";
import Link from "next/link";

export const metadata = {
  title: "DESIGN.md",
  description: "DESIGN.md 的结构、布局规则、token 计数与生成管线。",
};

const spacing = tokens.spacing as unknown as Record<string, string>;
const layoutRule =
  `站点外壳全幅铺满视口、不设最大宽度，以 spacing.page-gutter（${spacing["page-gutter"]}）作为左右内边距；` +
  `文档外壳以 spacing.page-block（${spacing["page-block"]}）作为上下内边距。` +
  `文档正文位于居中的阅读列，宽度上限为 spacing.content-max-width（${spacing["content-max-width"]}）；` +
  `live demo、代码块、表格、卡片网格和图表等宽内容可突破阅读列，铺满侧栏与本页目录之间。`;

const counts = [
  ["Palette", Object.keys(tokens.colors.palette).length],
  ["语义角色（每套）", Object.keys(tokens.colors.light).length],
  ["组件 token", Object.keys(tokens.components).length],
  ["Type scale", Object.keys(tokens.typography).length],
  ["Spacing", Object.keys(tokens.spacing).length],
  ["Rounded", Object.keys(tokens.rounded).length],
  ["Motion", Object.keys(tokens.motion).length],
] as const;

export default function DesignMdPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          DESIGN.md
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          DESIGN.md 是唯一事实源：值、用法、理由在同一处。构建脚本把它编译成 CSS、Tailwind
          bridge、JSON 和类型；校验器重新生成一遍并比对磁盘。
        </Text>
      </div>

      <section className="flex flex-col gap-3">
        <Heading level={2} id="token-overview">
          Token 概览
        </Heading>
        <ul className="grid gap-2 sm:grid-cols-2">
          {counts.map(([label, count]) => (
            <li
              key={label}
              className="flex items-center justify-between rounded-md border border-border-default px-3 py-2"
            >
              <Text size="body-sm" tone="secondary">
                {label}
              </Text>
              <Badge tone="accent">{String(count)}</Badge>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} id="layout">
          布局规则
        </Heading>
        <Text tone="secondary">{layoutRule}</Text>
        <Text size="body-sm" tone="secondary">
          Token 值与完整说明见{" "}
          <Link
            href="/docs/foundations/spacing"
            className="rounded-sm text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            间距基础页
          </Link>
          。
        </Text>
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} id="pipeline">
          生成管线
        </Heading>
        <ol className="flex flex-col gap-2">
          {[
            "build.mjs 解析 front matter 与 fenced yaml，合并顶层 section。",
            "解析 {colors.*} 引用，把每个颜色转成 OKLCH 并断言 round-trip。",
            "输出 styles.css、tailwind.css、tokens.json、tokens.d.ts。",
            "check.mjs 在内存里重新生成，比对磁盘；同时跑结构、parity、对比度与 prose 覆盖。",
          ].map((step, index) => (
            <li key={step} className="flex gap-3">
              <span className="font-mono text-label-sm text-content-tertiary">{index + 1}.</span>
              <Text size="body-sm" tone="secondary">
                {step}
              </Text>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-lg border border-border-default bg-surface-muted p-4">
        <Text size="body-sm" tone="secondary">
          {`仓库内的 DESIGN.md 包含 Overview、Colors、Typography、Layout、Elevation & Depth、Shapes、` +
            `Motion & Micro-interaction、Voice & Content Strategy、Components、Do's and Don'ts 各节，` +
            `每节同时给出规则 prose 与 YAML token；文末 Appendix — Token naming 列出规范 token 名。` +
            `此页面展示 token 计数与生成管线；源文件在仓库根目录。`}
        </Text>
      </section>
    </div>
  );
}
