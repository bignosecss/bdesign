import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { PageHeader } from "@/components/page-header";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";

export const metadata = {
  title: "快速开始",
  description: "通过 shadcn CLI 获取组件源码，或安装编译后的 npm 包。",
};

const linkClasses =
  "rounded-sm text-accent-text underline underline-offset-4 hover:decoration-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const channelLinkClasses =
  "group flex min-w-0 flex-col gap-1 rounded-lg border border-border-default bg-surface-raised p-4 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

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

  const [
    installNpmHtml,
    registriesHtml,
    registryAddHtml,
    addComponentHtml,
    usageSourceHtml,
    usageHtml,
    tailwindHtml,
  ] = await Promise.all([
    highlight(installNpmCode, "bash"),
    highlight(registriesCode, "json"),
    highlight(registryAddCode, "bash"),
    highlight(addComponentCode, "bash"),
    highlight(usageSourceCode, "tsx"),
    highlight(usageCode, "tsx"),
    highlight(tailwindCode, "css"),
  ]);

  return (
    <article className="flex flex-col gap-12">
      <div className="flex flex-col gap-4">
        <PageHeader
          pathname="/docs/getting-started"
          title="快速开始"
          description={`通过 shadcn CLI 获取组件源码，或安装编译后的 npm 包。当前版本 v${version}。`}
        />
        <div className="flex flex-col gap-3">
          <Text as="p" tone="secondary" className="max-w-[42rem]">
            选择适合项目的安装方式。
          </Text>
          <nav aria-label="安装方式">
            <ul className="grid gap-3 sm:grid-cols-2">
              <li className="min-w-0">
                <a href="#cli-install" className={channelLinkClasses}>
                  <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                    源码分发（shadcn CLI）
                  </span>
                  <span className="text-body-sm text-content-secondary">
                    CLI 把可编辑的组件源码复制进项目。
                  </span>
                </a>
              </li>
              <li className="min-w-0">
                <a href="#install" className={channelLinkClasses}>
                  <span className="text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
                    npm 包
                  </span>
                  <span className="text-body-sm text-content-secondary">
                    编译后的组件与 CSS，不需要 Tailwind。
                  </span>
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="cli-install">
          通过 shadcn CLI 安装（源码分发）
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
          {`shadcn CLI 把 @bdesign/<slug> 对应的组件源码复制进项目，文件归你所有，可以直接阅读和修改。@bdesign 是 components.json 里的 registry 命名空间，与 npm 包名无关。`}
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          需要 React 19、Tailwind v4，以及已初始化的 shadcn 项目（components.json 与
          tsconfig/jsconfig 中的 @/* 路径别名）。
        </Text>
        <Heading level={3} size="sm" id="cli-registry">
          配置 @bdesign 命名空间
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          在 components.json 的 registries 中加入 @bdesign，也可以用 CLI 命令添加同一项。
        </Text>
        <CodeBlock html={registriesHtml} code={registriesCode} title="components.json" />
        <CodeBlock html={registryAddHtml} code={registryAddCode} title="bash · 添加命名空间" />
        <Heading level={3} size="sm" id="cli-add">
          添加组件
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          {`把 button 换成任意组件 slug。完整列表见 `}
          <Link href="/docs/resources/registry" className={linkClasses}>
            CLI 注册表
          </Link>
          {`，catalog 地址为 `}
          <code className="font-mono break-all text-content-primary">
            https://bdesign.bignose.xyz/r/registry.json
          </code>
          {`。`}
        </Text>
        <CodeBlock html={addComponentHtml} code={addComponentCode} title="bash · 添加组件" />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          CLI 按 components.json 的 aliases（默认 @/components/ui/&lt;slug&gt;.tsx 与
          @/lib/*）写入源码，并安装 @pterosaurscannotfly/bdesign。它把 @import
          &quot;@pterosaurscannotfly/bdesign/tailwind.css&quot;、@import
          &quot;@pterosaurscannotfly/bdesign/styles.css&quot;、md-state 与 Chat 共享样式注入
          components.json 指定的 CSS 文件。token 始终来自 npm 包，不会复制进项目。
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
          从复制后的文件导入组件。
        </Text>
        <CodeBlock
          html={usageSourceHtml}
          code={usageSourceCode}
          title="SaveButton.tsx · 源码复制"
        />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="install">
          通过 npm 安装
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem] break-words">
          {`应用需要 React 与 React DOM 19 或更高版本。如果项目不使用 Tailwind，或需要版本化的编译 CSS，安装 @pterosaurscannotfly/bdesign-react。它依赖 @pterosaurscannotfly/bdesign，两个包共享同一版本 v${version}。styles.css 已包含 token 与组件用到的工具类，因此不需要 Tailwind。`}
        </Text>
        <CodeBlock html={installNpmHtml} code={installNpmCode} title="bash · 安装 npm 包" />
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          导入编译后的样式与组件。
        </Text>
        <CodeBlock html={usageHtml} code={usageCode} title="SaveForm.tsx · 编译包" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="tailwind">
          Tailwind（可选）
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          {`在自己的代码里使用 token 工具类时，在 @import "tailwindcss" 之后导入 @pterosaurscannotfly/bdesign/tailwind.css。它把 DESIGN.md 的语义色、圆角、字阶、阴影与缓动映射到 Tailwind v4。shadcn CLI 会自动注入，用 CLI 安装时可以跳过这一节。`}
        </Text>
        <CodeBlock html={tailwindHtml} code={tailwindCode} title="app.css" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="next-steps">
          下一步
        </Heading>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          {`在应用里渲染上面的片段，看到按钮即表示安装成功。接下来查看`}
          <Link href="/docs/components" className={linkClasses}>
            组件目录
          </Link>
          {`、`}
          <Link href="/docs/resources/registry" className={linkClasses}>
            CLI 注册表
          </Link>
          {`与`}
          <Link href="/docs/foundations" className={linkClasses}>
            基础
          </Link>
          {`。`}
        </Text>
        <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem] break-words">
          {`在仓库中开发或运行校验命令时，见 `}
          <a
            href="https://github.com/bignosecss/bdesign/blob/main/README.zh-CN.md"
            target="_blank"
            rel="noreferrer"
            className={linkClasses}
          >
            README
          </a>
          {` 与 `}
          <a
            href="https://github.com/bignosecss/bdesign/blob/main/AGENTS.md"
            target="_blank"
            rel="noreferrer"
            className={linkClasses}
          >
            AGENTS.md 命令表
          </a>
          {`。`}
        </Text>
      </section>
    </article>
  );
}
