import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { layoutRule } from "@/lib/layout-rule";

export const metadata = {
  title: "DESIGN.md",
  description: "DESIGN.md 的结构、布局规则、token 计数与生成管线。",
};

const counts = [
  ["Palette", Object.keys(tokens.colors.palette).length],
  ["语义角色（每套）", Object.keys(tokens.colors.light).length],
  ["组件 token", Object.keys(tokens.components).length],
  ["Type scale", Object.keys(tokens.typography).length],
  ["Spacing", Object.keys(tokens.spacing).length],
  ["Rounded", Object.keys(tokens.rounded).length],
  ["Motion", Object.keys(tokens.motion).length],
] as const;

const linkClasses =
  "rounded-sm text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export default function DesignMdPage() {
  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/resources/design-md"
        title="DESIGN.md"
        description="唯一事实源：值、用法与理由写在同一处。构建脚本编译出 CSS、Tailwind bridge、JSON 和类型；校验器重新生成一遍并比对磁盘。"
      />

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="token-overview">
          Token 概览
        </Heading>
        <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
          {counts.map(([label, count]) => (
            <li
              key={label}
              className="flex items-baseline justify-between gap-4 border-b border-border-default pb-2.5"
            >
              <Text size="body-sm" tone="secondary">
                {label}
              </Text>
              <span className="font-mono text-label-md text-content-primary">{count}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="layout">
          布局规则
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          {layoutRule}
        </Text>
        <Text as="p" size="body-sm" tone="secondary">
          Token 值与完整说明见{" "}
          <Link href="/docs/foundations/spacing" className={linkClasses}>
            间距基础页
          </Link>
          。
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="pipeline">
          生成管线
        </Heading>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-body-md text-content-secondary marker:text-content-tertiary">
          {[
            "build.mjs 解析 front matter 与 fenced yaml，合并顶层 section。",
            "解析 {colors.*} 引用，把每个颜色转成 OKLCH 并断言 round-trip。",
            "输出 styles.css、tailwind.css、tokens.json、tokens.d.ts。",
            "check.mjs 在内存里重新生成并比对磁盘，同时跑结构、parity、对比度与 prose 覆盖。",
          ].map((step) => (
            <li key={step} className="pl-0.5">
              {step}
            </li>
          ))}
        </ol>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          {`仓库内的 DESIGN.md 包含 Overview、Colors、Typography、Layout、Elevation & Depth、Shapes、Motion & Micro-interaction、Voice & Content Strategy、Components、Do's and Don'ts 各节；其中 Colors、Typography、Layout、Shapes、Motion & Micro-interaction 与 Components 给出 YAML token，文末 Appendix — Token naming 列出规范 token 名。`}
        </Text>
      </section>
    </div>
  );
}
