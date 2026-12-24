import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";

export const metadata = {
  title: "快速开始",
  description:
    "环境要求、通过 shadcn CLI 源码安装、通过 npm 安装（备选）、样式与组件导入、Tailwind 可选配置、本地开发与验证命令。",
};

const COMMANDS = [
  [
    "pnpm check",
    "tokens、生成文件、组件契约、文档与 shadcn registry 的 schema/依赖图校验、上下文门禁与 DESIGN.md lint",
  ],
  [
    "pnpm test",
    "token round-trip、组件单元与 axe 测试，以及官方 shadcn CLI 对生成的 registry 的冒烟测试",
  ],
  ["pnpm build", "构建两个发布包并校验打包后的 npm 产物"],
  ["pnpm docs:build", "静态导出文档站、Pagefind 索引与旧路径重定向，并逐字节校验 out/r registry"],
  ["pnpm test:e2e", "Playwright 视觉与动效回归测试（需要先构建文档站）"],
  [
    "pnpm test:architecture",
    "架构图、页面新鲜度与导出校验（需要 ffprobe；重渲染需要 Chrome 与 ffmpeg）",
  ],
  ["pnpm lint", "ESLint"],
  ["pnpm format:check", "Prettier"],
] as const;

export default async function GettingStartedPage() {
  const version = releaseVersion;

  const installNpmCode = `pnpm add @pterosaurscannotfly/bdesign-react`;

  const registriesCode = `{
  "registries": {
    "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"
  }
}`;

  const registryAddCode = `pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json`;

  const addComponentCode = `pnpm dlx shadcn@latest add @bdesign/button`;

  const usageSourceCode = `import { Button } from "@/components/ui/button";

export function SaveButton() {
  return <Button variant="filled">保存</Button>;
}`;

  const usageCode = `import "@pterosaurscannotfly/bdesign-react/styles.css";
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

  const tailwindCode = `@import "tailwindcss";
@import "@pterosaurscannotfly/bdesign/tailwind.css";`;

  const devCode = `pnpm install
pnpm dev   # http://localhost:3000/docs/`;

  const [
    installNpmHtml,
    registriesHtml,
    registryAddHtml,
    addComponentHtml,
    usageSourceHtml,
    usageHtml,
    tailwindHtml,
    devHtml,
  ] = await Promise.all([
    highlight(installNpmCode, "bash"),
    highlight(registriesCode, "json"),
    highlight(registryAddCode, "bash"),
    highlight(addComponentCode, "bash"),
    highlight(usageSourceCode, "tsx"),
    highlight(usageCode, "tsx"),
    highlight(tailwindCode, "css"),
    highlight(devCode, "bash"),
  ]);

  return (
    <article className="flex flex-col gap-12">
      <header className="flex flex-col gap-3">
        <Heading level={1} size="xl">
          快速开始
        </Heading>
        <Text size="body-lg" tone="secondary" className="max-w-2xl">
          通过 shadcn CLI 把组件源码复制进项目（推荐），或安装编译后的 npm
          组件包作为备选，再导入样式与组件并跑通验证命令。当前版本 v{version}。
        </Text>
      </header>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="requirements">
          环境要求
        </Heading>
        <ul className="flex flex-col gap-2">
          {[
            "Node.js ≥ 22（根 package.json 的 engines 要求，CI 使用 Node 22）。",
            "React 与 React DOM 19 或更高版本（组件包的 peer 依赖）。",
            "pnpm 12（仓库脚本按 pnpm workspace 编写）。",
            "运行视觉 e2e 需要系统 Chrome；架构图测试需要 ffmpeg 与 ffprobe。",
          ].map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden="true" className="text-accent-text">
                —
              </span>
              <Text tone="secondary">{item}</Text>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli-install">
          通过 shadcn CLI 安装（源码分发）
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          shadcn CLI 把 @bdesign/&lt;slug&gt;
          条目的组件源码复制进你的项目（推荐方式）；复制后的文件归你所有，可以直接阅读和修改。@bdesign
          是 components.json 里的 registry 命名空间，与 npm 包名无关。
        </Text>
        <Text tone="secondary" className="max-w-2xl">
          前置条件：React 19、Tailwind v4，以及已初始化的 shadcn 项目（components.json 与
          tsconfig/jsconfig 的 @/* 路径别名；框架需受 shadcn 支持）。
        </Text>
        <Heading level={3} size="sm" id="cli-registry">
          配置 @bdesign 命名空间
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          在应用的 components.json 中加入 @bdesign 命名空间。手写 JSON 是权威配置；也可以运行 CLI
          命令添加同一项：
        </Text>
        <CodeBlock html={registriesHtml} code={registriesCode} title="components.json" />
        <CodeBlock html={registryAddHtml} code={registryAddCode} title="bash · 添加命名空间" />
        <Heading level={3} size="sm" id="cli-add">
          添加组件
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          按条目添加源码，把 button 换成任意组件 slug。完整目录见 catalog：
          <code className="font-mono text-body-sm break-all text-content-primary">
            https://bdesign.bignose.xyz/r/registry.json
          </code>
          ；全部 33 个组件的条目名称与安装命令见
          <Link
            href="/docs/resources/registry"
            className="mx-1 rounded-sm text-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            CLI 注册表
          </Link>
          。
        </Text>
        <CodeBlock html={addComponentHtml} code={addComponentCode} title="bash · 添加组件" />
        <Text tone="secondary" className="max-w-2xl break-words">
          CLI 把源码写入 components.json 配置的 aliases（默认 @/components/ui/&lt;slug&gt;.tsx 与
          @/lib/*.ts(x)），自动安装 npm 依赖 @pterosaurscannotfly/bdesign，并把 @import
          &quot;@pterosaurscannotfly/bdesign/tailwind.css&quot;、@import
          &quot;@pterosaurscannotfly/bdesign/styles.css&quot;、md-state 与 Chat 共享样式注入
          components.json 指定的 CSS 文件。token 始终来自 npm 包，不会复制 token CSS 快照。
        </Text>
        <Text tone="secondary" className="max-w-2xl break-words">
          需要可编辑源码、Tailwind v4 或按组件挑选时用 shadcn CLI（默认方式）；项目没有 Tailwind、
          想用版本化编译 CSS 或只消费稳定组件 API 时用下面的 npm
          安装（备选）。两条渠道可以混用，token 都来自 @pterosaurscannotfly/bdesign。
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="install">
          通过 npm 安装
        </Heading>
        <Text tone="secondary" className="max-w-2xl break-words">
          如果不使用 Tailwind，或更偏好版本化的编译 CSS，可以安装编译后的组件包作为备选。
          @pterosaurscannotfly/bdesign-react 依赖 token 包
          @pterosaurscannotfly/bdesign，两个包共享同一版本 v{version}。在应用目录安装组件包：
        </Text>
        <CodeBlock html={installNpmHtml} code={installNpmCode} title="bash · 安装 npm 包" />
        <Text tone="secondary" className="max-w-2xl">
          不需要安装 Tailwind。样式表已经包含 token 与组件用到的
          utility，导入方式见下方“样式与组件”。
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="usage">
          样式与组件
        </Heading>
        <Text tone="secondary" className="max-w-2xl break-words">
          通过 shadcn CLI 安装时，CLI 已把 token CSS 导入、md-state 与 Chat 共享样式注入
          components.json 指定的 CSS 文件；复制后的组件直接从 @/components/ui/&lt;slug&gt;
          导入（默认别名），源码归你所有、可以直接修改。
        </Text>
        <CodeBlock
          html={usageSourceHtml}
          code={usageSourceCode}
          title="SaveButton.tsx · 源码复制"
        />
        <Text tone="secondary" className="max-w-2xl break-words">
          使用 npm 编译包时，导入包含 token 与组件用到的 utility 的 styles.css，再从
          @pterosaurscannotfly/bdesign-react 按需导入组件；消费者不需要安装 Tailwind。
        </Text>
        <CodeBlock html={usageHtml} code={usageCode} title="SaveForm.tsx · 编译包" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="tailwind">
          Tailwind（可选）
        </Heading>
        <Text tone="secondary" className="max-w-2xl break-words">
          如果要在自己的代码里使用 token 工具类，在 @import &quot;tailwindcss&quot; 之后导入
          @pterosaurscannotfly/bdesign/tailwind.css。它把 DESIGN.md
          生成的语义色、圆角、字阶、阴影与缓动映射到 Tailwind v4。通过 shadcn CLI 安装时 Tailwind v4
          已配置，CLI 会自动注入这条导入。
        </Text>
        <CodeBlock html={tailwindHtml} code={tailwindCode} title="app.css" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="local-dev">
          本地开发
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          安装依赖后启动文档站开发服务器，地址为 http://localhost:3000/docs/。pnpm dev 是 docs:dev
          的别名；pnpm build 构建两个发布包。
        </Text>
        <CodeBlock html={devHtml} code={devCode} title="bash · 本地开发" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="verify">
          验证命令
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          在仓库根目录运行以下命令；改动完成后每一项都应通过。
        </Text>
        <div className="overflow-x-auto rounded-lg border border-border-default">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">验证命令与检查内容</caption>
            <thead>
              <tr className="bg-surface-muted">
                <th
                  scope="col"
                  className="border-b border-border-default px-3 py-2 text-label-sm text-content-secondary"
                >
                  命令
                </th>
                <th
                  scope="col"
                  className="border-b border-border-default px-3 py-2 text-label-sm text-content-secondary"
                >
                  检查内容
                </th>
              </tr>
            </thead>
            <tbody>
              {COMMANDS.map(([command, description]) => (
                <tr key={command} className="border-b border-border-default last:border-0">
                  <th
                    scope="row"
                    className="px-3 py-2 text-left align-top font-mono text-body-sm font-normal whitespace-nowrap text-content-primary"
                  >
                    {command}
                  </th>
                  <td className="px-3 py-2 align-top">
                    <Text size="body-sm" tone="secondary">
                      {description}
                    </Text>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  );
}
