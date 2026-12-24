import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { PageHeader } from "@/components/page-header";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";

export const metadata = {
  title: "快速开始",
  description:
    "环境要求、通过 shadcn CLI 源码安装、通过 npm 安装、样式与组件导入、Tailwind 可选配置、本地开发与验证命令。",
};

const COMMANDS = [
  [
    "pnpm check",
    "tokens、生成文件、组件契约、文档与 shadcn registry 校验、上下文门禁与 DESIGN.md lint",
  ],
  [
    "pnpm test",
    "token round-trip、组件单元与 axe 测试，以及 shadcn CLI 对生成的 registry 的冒烟测试",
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

const linkClasses =
  "rounded-sm text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const bodyListClasses =
  "flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary";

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
      <PageHeader
        pathname="/docs/getting-started"
        title="快速开始"
        description={`通过 shadcn CLI 获取组件源码，或安装编译后的 npm 包。当前版本 v${version}。`}
      />

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="requirements">
          环境要求
        </Heading>
        <ul className={bodyListClasses}>
          {[
            "Node.js ≥ 22（根 package.json 的 engines 要求，CI 使用 Node 22）。",
            "React 与 React DOM 19 或更高版本（组件包的 peer 依赖）。",
            "pnpm 12（仓库脚本按 pnpm workspace 编写）。",
            "视觉 e2e 需要系统 Chrome；架构图测试需要 ffmpeg 与 ffprobe。",
          ].map((item) => (
            <li key={item} className="pl-0.5">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli-install">
          通过 shadcn CLI 安装（源码分发）
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          shadcn CLI 把 @bdesign/&lt;slug&gt; 条目源码复制进项目，文件归你所有，可直接阅读和修改。
          @bdesign 是 components.json 里的 registry 命名空间，与 npm 包名无关。
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          前置条件：React 19、Tailwind v4，以及已初始化的 shadcn 项目（components.json 与
          tsconfig/jsconfig 的 @/* 路径别名）。
        </Text>
        <Heading level={3} size="sm" id="cli-registry">
          配置 @bdesign 命名空间
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          在 components.json 的 registries 中加入 @bdesign。手写 JSON 是权威配置，也可以用 CLI
          添加同一项：
        </Text>
        <CodeBlock html={registriesHtml} code={registriesCode} title="components.json" />
        <CodeBlock html={registryAddHtml} code={registryAddCode} title="bash · 添加命名空间" />
        <Heading level={3} size="sm" id="cli-add">
          添加组件
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          把 button 换成任意组件 slug。完整目录见{" "}
          <Link href="/docs/resources/registry" className={linkClasses}>
            CLI 注册表
          </Link>{" "}
          与 catalog：
          <code className="font-mono break-all text-content-primary">
            https://bdesign.bignose.xyz/r/registry.json
          </code>
          。
        </Text>
        <CodeBlock html={addComponentHtml} code={addComponentCode} title="bash · 添加组件" />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          CLI 按 components.json 的 aliases（默认 @/components/ui/&lt;slug&gt;.tsx 与
          @/lib/*）写入源码，安装 @pterosaurscannotfly/bdesign，并把 @import
          &quot;@pterosaurscannotfly/bdesign/tailwind.css&quot;、@import
          &quot;@pterosaurscannotfly/bdesign/styles.css&quot;、md-state 与 Chat 共享样式注入指定的
          CSS 文件。token 始终来自 npm 包，不会复制 token CSS 快照。
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          两条渠道可以混用，token 都来自 @pterosaurscannotfly/bdesign。
        </Text>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="install">
          通过 npm 安装
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem] break-words">
          不用 Tailwind，或偏好版本化的编译 CSS 时，安装 @pterosaurscannotfly/bdesign-react（依赖
          @pterosaurscannotfly/bdesign，两个包共享同一版本 v{version}）。styles.css 已包含 token
          与组件用到的 utility，不需要安装 Tailwind。
        </Text>
        <CodeBlock html={installNpmHtml} code={installNpmCode} title="bash · 安装 npm 包" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="usage">
          样式与组件
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          通过 shadcn CLI 安装时，CLI 已注入 token CSS、md-state 与 Chat 共享样式；从
          @/components/ui/&lt;slug&gt; 导入复制的组件。
        </Text>
        <CodeBlock
          html={usageSourceHtml}
          code={usageSourceCode}
          title="SaveButton.tsx · 源码复制"
        />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          使用 npm 编译包时，导入 styles.css，再从 @pterosaurscannotfly/bdesign-react
          按需导入组件；不需要 Tailwind。
        </Text>
        <CodeBlock html={usageHtml} code={usageCode} title="SaveForm.tsx · 编译包" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="tailwind">
          Tailwind（可选）
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          在自己的代码里使用 token 工具类时，在 @import &quot;tailwindcss&quot; 之后导入
          @pterosaurscannotfly/bdesign/tailwind.css。它把 DESIGN.md
          的语义色、圆角、字阶、阴影与缓动映射到 Tailwind v4；shadcn CLI 安装时会自动注入。
        </Text>
        <CodeBlock html={tailwindHtml} code={tailwindCode} title="app.css" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="local-dev">
          本地开发
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          pnpm dev 是 docs:dev 的别名，启动 http://localhost:3000/docs/；pnpm build 构建两个发布包。
        </Text>
        <CodeBlock html={devHtml} code={devCode} title="bash · 本地开发" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="verify">
          验证命令
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          在仓库根目录运行；改动完成后每一项都应通过。
        </Text>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">验证命令与检查内容</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
                >
                  命令
                </th>
                <th
                  scope="col"
                  className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
                >
                  检查内容
                </th>
              </tr>
            </thead>
            <tbody>
              {COMMANDS.map(([command, description]) => (
                <tr key={command}>
                  <th
                    scope="row"
                    className="border-b border-border-default py-2.5 pr-3 text-left align-top font-mono text-body-sm font-normal whitespace-nowrap text-content-primary"
                  >
                    {command}
                  </th>
                  <td className="border-b border-border-default py-2.5 pr-3 align-top text-body-sm text-content-secondary">
                    {description}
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
