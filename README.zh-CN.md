<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/mark-dark.svg" />
    <img src="docs/brand/mark-light.svg" width="72" alt="" />
  </picture>
</p>

<h1 align="center">bdesign</h1>

<p align="center">
  <strong>一套小而可验证、能自我展示的产品界面设计系统。</strong><br />
  语义 token、按角色命名的 React 组件，以及用这套系统自己构建的文档站。
</p>

<p align="center">
  <a href="README.md">English</a> · 简体中文
</p>

<p align="center">
  <a href="https://bdesign.bignose.xyz/zh/"><img src="https://img.shields.io/badge/docs-live-8c4382?style=flat-square" alt="文档" /></a>
  <a href="https://github.com/bignosecss/bdesign/actions/workflows/check.yml"><img src="https://github.com/bignosecss/bdesign/actions/workflows/check.yml/badge.svg" alt="check" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8c4382?style=flat-square" alt="License: MIT" /></a>
  <a href="https://github.com/bignosecss/bdesign/tags"><img src="https://img.shields.io/github/v/tag/bignosecss/bdesign?label=release&style=flat-square&color=8c4382" alt="release" /></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/architecture/exports/bdesign-architecture-loop-dark.gif" />
    <img src="docs/architecture/exports/bdesign-architecture-loop-light.gif" width="880" alt="bdesign 架构的等距动画：DESIGN.md 经 tokens build.mjs 编译出 styles.css、tailwind.css、tokens.json 与 tokens.d.ts；check.mjs 校验 lint、对比度、parity 与新鲜度；基于 Base UI 的 bdesign-react 组件在托盘上依次就位；自举的文档站屏幕填满并导出 /r/*.json 下的 @bdesign shadcn 源码 registry；Changesets 用 pnpm 发布两个包。" />
  </picture>
</p>

<p align="center">
  <em>bdesign 如何工作 —— 10 秒循环。<a href="docs/architecture/index.html">交互页面</a>（自动 / 浅色 / 深色、暂停、减少动态效果）· <a href="docs/architecture/exports/bdesign-architecture-light.mp4">浅色 MP4</a> · <a href="docs/architecture/exports/bdesign-architecture-dark.mp4">深色 MP4</a> · <a href="docs/architecture/README.md">这张图是怎么画的</a>。</em>
</p>

## 为什么是 bdesign

- **单一事实源。** [`DESIGN.md`](DESIGN.md) 遵循开放的
  [DESIGN.md 规范](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)：Markdown
  prose + YAML token。CSS、Tailwind bridge、JSON 与 TypeScript 类型都由它生成，生成物漂移即失败。
- **语义组件。** 组件只暴露角色（`variant`、`size`、`tone`、`state`），不接受 `color`、
  `padding`、`fontSize`。所有颜色来自语义 token 或组件 token。
- **可验证。** 一条 `pnpm check` 校验结构、明暗 parity、WCAG 对比度、prose 覆盖、生成物新鲜度、
  组件契约、shadcn registry 的 schema 与依赖图，并运行官方 DESIGN.md linter。
- **自我展示。** 文档站本身由 bdesign 组件与 token 构建，默认跟随系统主题，可切换浅色/深色。

## 文档

**<https://bdesign.bignose.xyz/zh/>** · [快速开始](https://bdesign.bignose.xyz/zh/docs/getting-started/)

`/zh/` 是简体中文落地页，带真实组件的 live showcase；中文文档位于 `/zh/docs/`，英文默认位于
`/docs/`：介绍、快速开始、由 `tokens.json` 生成的基础页面、每个组件一页的用法规则与 `DemoPreview`
活例子（预览 / 代码切换、复制与重置）、由 TypeScript 类型生成的 props 表、使用的 token、无障碍
说明与正确/错误示例、模式与资源。搜索是静态的（Pagefind），只索引文档正文；在线搜索过一次并加载
结果后即可离线使用（UI 与索引文件会被缓存）。旧路径 `/components/...`、`/foundations/...`、
`/patterns/...` 与 `/resources/...` 会永久跳转到 `/zh/docs/...` 对应页面，已移除的 ai-chat 页面
跳转到 `/zh/docs/components/chat/`；不带前缀的 `/docs/...` 始终提供英文默认内容。

文档站采用不设最大宽度的全幅外壳：左右内边距 20px（`spacing.page-gutter`），文档外壳上下内边距
24px（`spacing.page-block`）；正文、live demo、代码块、表格、卡片网格与图表等所有区块都对齐同一个
居中的阅读列，宽度上限 48rem（`spacing.content-max-width`）。列内正文另按语言限制行宽：拉丁文本
65ch（`spacing.measure-prose`），中文文本 40ic（`spacing.measure-prose-cjk`）。超出列宽的内容在各自容器内横向滚动。

## 包

| 包                                                     | 内容                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------- |
| [`@pterosaurscannotfly/bdesign`](packages/tokens)      | 设计 token：`styles.css`、`tailwind.css`、`tokens.json`、`tokens.d.ts` |
| [`@pterosaurscannotfly/bdesign-react`](packages/react) | React 组件，ESM + 类型 + 编译后的 `styles.css`                         |
| [`@pterosaurscannotfly/docs`](apps/docs)               | 落地页与文档站（私有，不发布）                                         |

两个发布包共享同一个版本（当前 0.9.0），由 Changesets 一起发布。bdesign 通过两条互补渠道分发：`@bdesign`
命名空间下兼容 shadcn 的源码复制 registry，以及编译后的 npm 包。两条渠道里 token 都只作为 npm 依赖存在：
registry 安装 `@pterosaurscannotfly/bdesign`，不复制 token CSS。

## 快速开始

使用 bdesign 的应用需要 React 与 React DOM 19 或更高版本。shadcn CLI 渠道还需要 Tailwind v4 与已初始化的
shadcn 项目（`components.json` 带 `@/*` 路径别名）。通过 shadcn CLI 复制源码是主要渠道；项目不使用
Tailwind 或需要版本化的编译 CSS 时，编译后的 npm 包是备选。

### 通过 shadcn CLI 安装源码

在 `components.json` 中把 `@bdesign` 命名空间指向 registry，也可以用 CLI 命令添加同一项：

```json
{
  "registries": {
    "@bdesign": "https://bdesign.bignose.xyz/r/{name}.json"
  }
}
```

```bash
pnpm dlx shadcn@latest registry add @bdesign=https://bdesign.bignose.xyz/r/{name}.json
```

然后按 slug 添加组件：

```bash
pnpm dlx shadcn@latest add @bdesign/button
```

CLI 把源码写入你 `components.json` 的 aliases（默认 `@/components/ui/<slug>.tsx` 与
`@/lib/*.ts(x)`），源码归你所有、可以直接修改。CLI 会从 npm 安装 `@pterosaurscannotfly/bdesign`，并把
token CSS 导入、`md-state` 与 Chat 共享样式注入 `components.json` 指定的 CSS 文件；token CSS 不会被复制。
完整目录见 <https://bdesign.bignose.xyz/r/registry.json>，全部组件的条目名称与安装命令见
[CLI 注册表](https://bdesign.bignose.xyz/zh/docs/resources/registry/)。

### 使用编译后的 npm 包（备选）

```bash
pnpm add @pterosaurscannotfly/bdesign-react
```

`@pterosaurscannotfly/bdesign`（token 包）会作为它的依赖一起安装。编译后的 `styles.css` 已包含 token
与组件用到的工具类，因此不需要 Tailwind。如果想在自己的代码里使用 token 工具类，在
`@import "tailwindcss"` 之后导入 `@pterosaurscannotfly/bdesign/tailwind.css`。

```tsx
import "@pterosaurscannotfly/bdesign-react/styles.css";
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
}
```

### 开发这套系统

开发本仓库需要 Node >= 22 与 pnpm 12。

```bash
pnpm install
pnpm hooks:install  # 可选：原生 pre-commit hook 运行 verify:edit --staged
pnpm dev            # 落地页 http://localhost:3000/，中文文档 /zh/docs/（英文 /docs/；docs:dev 的别名）
```

`pnpm hooks:install` 会设置 `git config core.hooksPath .githooks`；不会通过 `prepare` 自动安装，CI 仍是权威门禁。验证分级、hook、e2e smoke 指南与完整命令表见 [`docs/verification.md`](docs/verification.md)，agent 需要遵守的规则见 [`AGENTS.md`](AGENTS.md)。

## 组件

| 类别 | 组件                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 排版 | [Text](https://bdesign.bignose.xyz/zh/docs/components/text/) · [Heading](https://bdesign.bignose.xyz/zh/docs/components/heading/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 动作 | [Button](https://bdesign.bignose.xyz/zh/docs/components/button/) · [IconButton](https://bdesign.bignose.xyz/zh/docs/components/icon-button/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 表单 | [Field](https://bdesign.bignose.xyz/zh/docs/components/field/) · [Input](https://bdesign.bignose.xyz/zh/docs/components/input/) · [Textarea](https://bdesign.bignose.xyz/zh/docs/components/textarea/) · [Select](https://bdesign.bignose.xyz/zh/docs/components/select/) · [SegmentedControl](https://bdesign.bignose.xyz/zh/docs/components/segmented-control/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 内容 | [Card](https://bdesign.bignose.xyz/zh/docs/components/card/) · [Badge](https://bdesign.bignose.xyz/zh/docs/components/badge/) · [Chip](https://bdesign.bignose.xyz/zh/docs/components/chip/) · [Avatar](https://bdesign.bignose.xyz/zh/docs/components/avatar/) · [Dot](https://bdesign.bignose.xyz/zh/docs/components/dot/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 导航 | [Tabs](https://bdesign.bignose.xyz/zh/docs/components/tabs/) · [Sidebar](https://bdesign.bignose.xyz/zh/docs/components/sidebar/) · [Menu](https://bdesign.bignose.xyz/zh/docs/components/menu/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 浮层 | [Dialog](https://bdesign.bignose.xyz/zh/docs/components/dialog/) · [HoverCard](https://bdesign.bignose.xyz/zh/docs/components/hover-card/) · [Tooltip](https://bdesign.bignose.xyz/zh/docs/components/tooltip/) · [ProgressiveBlur](https://bdesign.bignose.xyz/zh/docs/components/progressive-blur/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 对话 | [ArtifactPanel](https://bdesign.bignose.xyz/zh/docs/components/artifact-panel/) · [Bubble](https://bdesign.bignose.xyz/zh/docs/components/bubble/) · [Chat](https://bdesign.bignose.xyz/zh/docs/components/chat/) · [Checkpoint](https://bdesign.bignose.xyz/zh/docs/components/checkpoint/) · [CodeBlock](https://bdesign.bignose.xyz/zh/docs/components/code-block/) · [ComposerLane](https://bdesign.bignose.xyz/zh/docs/components/composer-lane/) · [Confirmation](https://bdesign.bignose.xyz/zh/docs/components/confirmation/) · [Context](https://bdesign.bignose.xyz/zh/docs/components/context/) · [Diff](https://bdesign.bignose.xyz/zh/docs/components/diff/) · [FileTree](https://bdesign.bignose.xyz/zh/docs/components/file-tree/) · [InlineCitation](https://bdesign.bignose.xyz/zh/docs/components/inline-citation/) · [Markdown](https://bdesign.bignose.xyz/zh/docs/components/markdown/) · [Message](https://bdesign.bignose.xyz/zh/docs/components/message/) · [MessageRail](https://bdesign.bignose.xyz/zh/docs/components/message-rail/) · [MessageScroller](https://bdesign.bignose.xyz/zh/docs/components/message-scroller/) · [ModelSelector](https://bdesign.bignose.xyz/zh/docs/components/model-selector/) · [PermissionMode](https://bdesign.bignose.xyz/zh/docs/components/permission-mode/) · [Plan](https://bdesign.bignose.xyz/zh/docs/components/plan/) · [PromptInput](https://bdesign.bignose.xyz/zh/docs/components/prompt-input/) · [Questionnaire](https://bdesign.bignose.xyz/zh/docs/components/questionnaire/) · [Reasoning](https://bdesign.bignose.xyz/zh/docs/components/reasoning/) · [Sources](https://bdesign.bignose.xyz/zh/docs/components/sources/) · [StackTrace](https://bdesign.bignose.xyz/zh/docs/components/stack-trace/) · [StatusIndicator](https://bdesign.bignose.xyz/zh/docs/components/status-indicator/) · [StreamingText](https://bdesign.bignose.xyz/zh/docs/components/streaming-text/) · [Subagent](https://bdesign.bignose.xyz/zh/docs/components/subagent/) · [Suggestion](https://bdesign.bignose.xyz/zh/docs/components/suggestion/) · [Task](https://bdesign.bignose.xyz/zh/docs/components/task/) · [Terminal](https://bdesign.bignose.xyz/zh/docs/components/terminal/) · [TestResults](https://bdesign.bignose.xyz/zh/docs/components/test-results/) · [ToolCall](https://bdesign.bignose.xyz/zh/docs/components/tool-call/) · [ToolTimeline](https://bdesign.bignose.xyz/zh/docs/components/tool-timeline/) · [Trace](https://bdesign.bignose.xyz/zh/docs/components/trace/) · [WorkLog](https://bdesign.bignose.xyz/zh/docs/components/work-log/) |
| 反馈 | [Progress](https://bdesign.bignose.xyz/zh/docs/components/progress/) · [Skeleton](https://bdesign.bignose.xyz/zh/docs/components/skeleton/) · [Toast](https://bdesign.bignose.xyz/zh/docs/components/toast/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

## 工作方式

```text
DESIGN.md
  ├─ YAML token + prose（唯一源）
  ↓  build.mjs
  ├─ styles.css      OKLCH 自定义属性、明暗、组件 token
  ├─ tailwind.css    Tailwind v4 的 @theme inline bridge
  ├─ tokens.json     机器可读值（hex + OKLCH）
  └─ tokens.d.ts     token 名联合类型
        ↓
  React 组件（Base UI 原生 render + cva + token）  →  dist ESM + d.ts + 编译后的 styles.css
        ↓
  文档站（Next.js 静态导出，由 meta + token 生成）
    └─ /r/*.json     @bdesign shadcn registry（可复制源码条目 + catalog）
        ↓
  Changesets 固定组  →  pnpm publish  →  @pterosaurscannotfly/bdesign + bdesign-react
```

`check.mjs` 在内存里重新生成所有产物并与磁盘比对；同时要求明暗角色同名、通过 WCAG 对比度矩阵
（正文 4.5:1、UI 3:1）、每个语义角色都有 prose。`check-components.mjs` 按
`packages/react/scripts/meta.schema.json` 校验每个组件的 `meta.json`，要求每个组件都有实现、
metadata、demo、test 和 index（`check-translations.mjs` 另外要求英文 demo 副本），双向校验文档中的
variant 与源码完全一致，并确认列出的 token 都真实存在。
`check-docs.mjs` 保证文档 registry 与 `@bdesign` shadcn registry 新鲜（schema、依赖图与样式）、
链接可解析，且文档 CSS 与品牌 SVG 中没有裸色。`pnpm lint` 用 `tools/eslint-plugin-bdesign`
执行 TS/TSX 的逐文件设计规则（裸色、primitive 工具类、原文排版、style props、控件形状、
AI pattern 流式规则与动效契约）。`pnpm test` 用官方 shadcn CLI 对生成的 registry 跑
冒烟测试，`pnpm build` 校验打包后的 npm 产物。Changesets 一起版本化两个包并用 `pnpm publish` 发布；
直接 `npm publish` 不会重写 `workspace:*` 依赖。

## 仓库导航

- [`DESIGN.md`](DESIGN.md) —— 规范性的设计规范，也是唯一的 token 源。
- [`DECISIONS.md`](DECISIONS.md) —— 架构决策与风险记录。
- [`AGENTS.md`](AGENTS.md) —— coding agent 需要遵守的规则。
- [`docs/verification.md`](docs/verification.md) —— 验证分级、命令表、hook、e2e smoke 指南与规则到门禁的映射。
- [`docs/README.md`](docs/README.md) —— 文档、决策记录、技能与发布历史的地图，标明每份文档何时该读。

## 参与贡献

一个组件是 `packages/react/src/components/` 下的一个目录，包含实现、`meta.json`、demo 与英文 demo 副本、
test 和 index。新增目录后从 `packages/react/src/index.ts` 导出，把文档路由链接加入中英文 README 的
组件表，运行 `pnpm --filter @pterosaurscannotfly/docs registry` 与 `pnpm verify:fast` 后再运行
`pnpm docs:build`。改 token 只改 `DESIGN.md` 并运行 `pnpm build`；不要手改生成物。

视觉测试在 Linux 上使用 Playwright 自带的 Chromium；提交的基线使用 `*-chromium.png` 命名，目标环境
为 Ubuntu 24.04，并安装 `fonts-noto-cjk`、`fonts-liberation`、`fonts-dejavu-core`、
`fonts-dejavu-mono` 与 `fonts-urw-base35`，与 CI visual job 一致。在 `pnpm build && pnpm docs:build`
之后更新基线：

```bash
pnpm --filter @pterosaurscannotfly/docs exec playwright test e2e/visual.spec.ts --update-snapshots
```

文档变更后的快速本地反馈可运行 `pnpm test:e2e:smoke`（针对导出站点的 `@smoke` 子集）；完整的
`pnpm test:e2e` 仍是 CI 合并门禁。

## 许可证

[MIT](LICENSE)
