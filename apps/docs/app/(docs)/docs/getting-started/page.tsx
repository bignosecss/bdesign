import { Heading, Text } from "@bignosecss/bdesign-react";
import { CodeBlock } from "@/components/code-block";
import { highlight } from "@/lib/highlight";
import { releaseVersion } from "@/lib/release";

export const metadata = {
  title: "快速开始",
  description: "环境要求、从仓库打包安装、样式与组件导入、Tailwind 可选配置、本地开发与验证命令。",
};

const COMMANDS = [
  ["pnpm check", "tokens、生成文件、组件契约、文档、上下文门禁与 DESIGN.md lint"],
  ["pnpm test", "token round-trip 与组件单元、axe 测试"],
  ["pnpm build", "构建两个可发布包"],
  ["pnpm docs:build", "构建静态文档站与 Pagefind 索引（先重新生成 registry）"],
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

  const packCode = `git clone https://github.com/bignosecss/bdesign.git
cd bdesign
pnpm install
pnpm build

pnpm --filter @bignosecss/bdesign pack --pack-destination /tmp/bdesign
pnpm --filter @bignosecss/bdesign-react pack --pack-destination /tmp/bdesign`;

  const installCode = `pnpm add /tmp/bdesign/bignosecss-bdesign-${version}.tgz /tmp/bdesign/bignosecss-bdesign-react-${version}.tgz`;

  const usageCode = `import "@bignosecss/bdesign-react/styles.css";
import { Button, Field, Input } from "@bignosecss/bdesign-react";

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
@import "@bignosecss/bdesign/tailwind.css";`;

  const devCode = `pnpm install
pnpm dev   # http://localhost:3000/bdesign/docs/`;

  const [packHtml, installHtml, usageHtml, tailwindHtml, devHtml] = await Promise.all([
    highlight(packCode, "bash"),
    highlight(installCode, "bash"),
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
          从仓库打包安装两个包，在应用里导入样式与组件，并跑通验证命令。当前版本 v{version}。
        </Text>
      </header>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="requirements">
          环境要求
        </Heading>
        <ul className="flex flex-col gap-2">
          {[
            "Node.js ≥ 22（根 package.json 的 engines 要求，CI 使用 Node 22）。",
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
        <Heading level={2} size="lg" id="install">
          从仓库打包安装
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          当前版本 v{version} 从本仓库打包消费，暂未发布到 npm。先在仓库根目录构建两个发布包并打包为
          tarball：
        </Text>
        <CodeBlock html={packHtml} code={packCode} title="bash · 打包 tarball" />
        <Text tone="secondary" className="max-w-2xl">
          然后在应用目录里安装这两个 tarball。两个发布包共享同一版本：
        </Text>
        <CodeBlock html={installHtml} code={installCode} title="bash · 安装 tarball" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="usage">
          样式与组件
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          导入编译后的样式表，再从 @bignosecss/bdesign-react 按需导入组件。样式表已经包含 token
          与组件用到的 utility，消费者不需要安装 Tailwind。
        </Text>
        <CodeBlock html={usageHtml} code={usageCode} title="SaveForm.tsx" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="tailwind">
          Tailwind（可选）
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          如果要在自己的代码里使用 token 工具类，在 @import &quot;tailwindcss&quot; 之后导入
          @bignosecss/bdesign/tailwind.css。它把 DESIGN.md
          生成的语义色、圆角、字阶、阴影与缓动映射到 Tailwind v4。
        </Text>
        <CodeBlock html={tailwindHtml} code={tailwindCode} title="app.css" />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="local-dev">
          本地开发
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          安装依赖后启动文档站开发服务器，地址为 http://localhost:3000/bdesign/docs/。pnpm dev 是
          docs:dev 的别名；pnpm build 构建两个发布包。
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
        <div className="bd-breakout overflow-x-auto rounded-lg border border-border-default">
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
