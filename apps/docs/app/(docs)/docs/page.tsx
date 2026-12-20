import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Text,
} from "@bignosecss/bdesign-react";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";

const qualities = [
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
    body: "一条 pnpm check 验证结构、明暗 parity、WCAG 对比度、prose 覆盖和组件契约。",
  },
  {
    title: "自我展示",
    body: "这个文档站本身由 bdesign 构建。系统撑不起自己的文档，就不算完成。",
  },
];

const USAGE_CODE = `import "@bignosecss/bdesign-react/styles.css";
import { Button } from "@bignosecss/bdesign-react";

export function Save() {
  return <Button variant="filled">保存</Button>;
}`;

export default async function HomePage() {
  const usage = await highlight(USAGE_CODE);

  return (
    <div className="flex flex-col gap-16 pb-10">
      <section className="flex flex-col gap-5 pt-8">
        <Badge tone="accent">v{releaseVersion}</Badge>
        <Heading level={1} size="lg">
          一套能自我验证的设计系统
        </Heading>
        <Text size="body-lg" tone="secondary" className="max-w-2xl">
          bdesign 把颜色、字体、间距、圆角、阴影和动效收进一个事实源，把组件收成语义 API，
          再用一条命令证明它们没有漂移。它先服务自己的文档站，再服务别的产品。
        </Text>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="filled">
            <Link href="/docs/components">浏览组件</Link>
          </Button>
          <Button asChild variant="tonal">
            <Link href="/docs/foundations/color">查看 token</Link>
          </Button>
          <Button asChild variant="text">
            <Link href="/docs/patterns/ai-chat">浏览 AI 对话词汇</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {qualities.map((quality) => (
          <Card key={quality.title}>
            <CardHeader>
              <CardTitle>{quality.title}</CardTitle>
              <CardDescription>{quality.body}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2}>快速开始</Heading>
        <Text tone="secondary" className="max-w-2xl">
          v0.1 通过 workspace 或 git tag 使用，暂不发布 npm。样式表已包含 token 与组件用到的
          utility，消费者不需要安装 Tailwind。
        </Text>
        <CodeBlock html={usage} code={USAGE_CODE} title="Save.tsx" />
        <Card>
          <CardContent className="pt-5">
            <Text size="body-sm" tone="secondary">
              需要自己写 token 工具类时，再加导入{" "}
              <code className="font-mono text-accent-text">@bignosecss/bdesign/tailwind.css</code>{" "}
              和 <code className="font-mono text-accent-text">tailwindcss</code>。
            </Text>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2}>质量从哪里来</Heading>
        <ul className="flex flex-col gap-2">
          {[
            "build.mjs 把每个颜色转成 OKLCH，并断言能精确回到原始 hex。",
            "check.mjs 在内存里重新生成产物，磁盘旧了就失败。",
            "每个语义角色都必须有 Use / Avoid / Why 的 prose。",
            "每个组件的 meta.json 必须写明何时不用，并点名替代组件。",
          ].map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden="true" className="text-accent-text">
                —
              </span>
              <Text tone="secondary">{line}</Text>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
