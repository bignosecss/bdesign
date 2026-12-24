import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { highlight } from "@/lib/highlight";
import { registry } from "@/lib/registry";

export const metadata = {
  title: "CLI 注册表",
  description:
    "通过 shadcn CLI 从 @bdesign 注册表复制组件源码：双渠道定位、前置条件、命名空间配置与全部组件安装命令。",
};

const entries = [...registry].sort((a, b) => a.name.localeCompare(b.name, "en"));

export default async function RegistryPage() {
  const registriesCode = `{
  "registries": {
    "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"
  }
}`;
  const registryAddCode = `pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`;
  const addComponentCode = `pnpm dlx shadcn@latest add @bdesign/button`;

  const [registriesHtml, registryAddHtml, addComponentHtml] = await Promise.all([
    highlight(registriesCode, "json"),
    highlight(registryAddCode, "bash"),
    highlight(addComponentCode, "bash"),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          CLI 注册表
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          bdesign 同时提供编译版 npm 包与 shadcn 源码复制注册表。@bdesign 是 components.json 里的
          registry 命名空间，与 npm 包名无关；CLI 把组件源码写入你的项目，并安装 npm 依赖
          @pterosaurscannotfly/bdesign。
        </Text>
      </div>

      <section className="flex flex-col gap-3">
        <Heading level={2} id="cli">
          安装方式
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          前置条件：React 19、Tailwind v4 与已初始化的 shadcn 项目（components.json 与 @/*
          路径别名）。命名空间配置步骤、源码落盘位置与注入样式见
          <Link
            href="/docs/getting-started/#cli-install"
            className="mx-1 rounded-sm text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            快速开始 · 通过 shadcn CLI 安装
          </Link>
          。
        </Text>
        <Text tone="secondary" className="max-w-2xl">
          在应用的 components.json 中加入 @bdesign 命名空间。手写 JSON 是权威配置；也可以运行 CLI
          命令添加同一项：
        </Text>
        <CodeBlock html={registriesHtml} code={registriesCode} title="components.json" />
        <CodeBlock html={registryAddHtml} code={registryAddCode} title="bash · 添加命名空间" />
        <Text tone="secondary" className="max-w-2xl">
          然后按条目添加源码，例如：
        </Text>
        <CodeBlock html={addComponentHtml} code={addComponentCode} title="bash · 添加组件" />
        <Text tone="secondary" className="max-w-2xl">
          完整条目以 catalog 为准：
          <a
            href="https://bdesign.bignose.xyz/r/registry.json"
            className="mx-1 break-all rounded-sm font-mono text-body-sm text-accent-text underline underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            https://bdesign.bignose.xyz/r/registry.json
          </a>
          。项目没有 Tailwind 或只需要版本化编译 CSS 时，改用 npm 包
          @pterosaurscannotfly/bdesign-react，安装方式见
          <Link
            href="/docs/getting-started/#install"
            className="mx-1 rounded-sm text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            快速开始 · 通过 npm 安装
          </Link>
          。
        </Text>
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} id="components">
          组件命令
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          全部 {entries.length} 个组件条目。每个条目给出组件名、slug 与安装命令；源码写入
          components.json 的 aliases（默认
          @/components/ui/&lt;slug&gt;.tsx），归你所有并可直接修改。 token 始终来自 npm 包
          @pterosaurscannotfly/bdesign，不会复制 token CSS 快照。
        </Text>
        <ul className="flex flex-col gap-2" data-registry-list>
          {entries.map((entry) => {
            const command = `pnpm dlx shadcn@latest add @bdesign/${entry.slug}`;
            return (
              <li
                key={entry.slug}
                data-registry-entry={entry.slug}
                className="flex flex-col gap-2 rounded-lg border border-border-default bg-surface-default p-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-label-md text-content-primary">{entry.name}</span>
                  <span className="font-mono text-caption text-content-tertiary">{entry.slug}</span>
                </div>
                <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-md border border-border-default bg-surface-muted px-3 py-1.5">
                  <code
                    data-registry-command
                    className="min-w-0 overflow-x-auto font-mono text-body-sm whitespace-nowrap text-content-primary"
                  >
                    {command}
                  </code>
                  <CopyButton
                    text={command}
                    label="复制"
                    ariaLabel={`复制安装命令：${entry.name}`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
