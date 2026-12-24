import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { PageHeader } from "@/components/page-header";
import { highlight } from "@/lib/highlight";
import { registry } from "@/lib/registry";

export const metadata = {
  title: "CLI 注册表",
  description:
    "通过 shadcn CLI 从 @bdesign 注册表复制组件源码：前置条件、命名空间配置与全部组件安装命令。",
};

const linkClasses =
  "rounded-sm text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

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
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/resources/registry"
        title="CLI 注册表"
        description="bdesign 同时提供编译版 npm 包与 shadcn 源码复制注册表；CLI 把组件源码写入项目，token 始终来自 @pterosaurscannotfly/bdesign。"
      />

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli">
          安装方式
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          前置条件：React 19、Tailwind v4 与已初始化的 shadcn 项目（components.json 与 @/*
          路径别名）。源码落盘位置与样式注入见{" "}
          <Link href="/docs/getting-started/#cli-install" className={linkClasses}>
            快速开始 · 通过 shadcn CLI 安装
          </Link>
          。
        </Text>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          在 components.json 的 registries 中加入 @bdesign。手写 JSON 是权威配置，也可以用 CLI
          添加同一项：
        </Text>
        <CodeBlock html={registriesHtml} code={registriesCode} title="components.json" />
        <CodeBlock html={registryAddHtml} code={registryAddCode} title="bash · 添加命名空间" />
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          按条目添加源码，例如：
        </Text>
        <CodeBlock html={addComponentHtml} code={addComponentCode} title="bash · 添加组件" />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          完整条目以 catalog 为准：
          <a
            href="https://bdesign.bignose.xyz/r/registry.json"
            className="mx-1 font-mono text-body-sm text-accent-text underline underline-offset-2 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            https://bdesign.bignose.xyz/r/registry.json
          </a>
          。项目没有 Tailwind 或只需要版本化编译 CSS 时，改用 npm 包
          @pterosaurscannotfly/bdesign-react，见{" "}
          <Link href="/docs/getting-started/#install" className={linkClasses}>
            快速开始 · 通过 npm 安装
          </Link>
          。
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="components">
          组件命令
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          {`全部 ${entries.length} 个组件条目；源码写入 components.json 的 aliases（默认 @/components/ui/<slug>.tsx），归你所有并可直接修改。`}
        </Text>
        <ul className="flex flex-col" data-registry-list>
          {entries.map((entry) => {
            const command = `pnpm dlx shadcn@latest add @bdesign/${entry.slug}`;
            return (
              <li
                key={entry.slug}
                data-registry-entry={entry.slug}
                className="flex flex-col gap-2 border-t border-border-default py-4 first:border-t-0 first:pt-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-label-md text-content-primary">{entry.name}</span>
                  <span className="font-mono text-caption text-content-tertiary">{entry.slug}</span>
                </div>
                <div className="flex min-h-11 w-full items-center gap-2.5 rounded-lg bg-surface-raised py-2 pr-2 pl-4">
                  <code
                    data-registry-command
                    data-md-lang="bash"
                    className="bd-no-scrollbar min-w-0 flex-1 overflow-x-auto font-mono text-code whitespace-nowrap text-content-primary"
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
    </article>
  );
}
