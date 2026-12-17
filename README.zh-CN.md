# bdesign

**一套小而可验证、能自我展示的产品界面设计系统。**
语义 token、按角色命名的 React 组件，以及用这套系统自己构建的文档站。

[English](README.md) · 简体中文

[![文档](https://img.shields.io/badge/docs-live-8c4382?style=flat-square)](https://bignosecss.github.io/bdesign/)
[![check](https://github.com/bignosecss/bdesign/actions/workflows/check.yml/badge.svg)](https://github.com/bignosecss/bdesign/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![release](https://img.shields.io/github/v/tag/bignosecss/bdesign?label=release)](https://github.com/bignosecss/bdesign/tags)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/architecture/exports/bdesign-architecture-loop-dark.gif" />
  <img src="docs/architecture/exports/bdesign-architecture-loop-light.gif" width="880" alt="bdesign 架构的等距动画：DESIGN.md 经 tokens build.mjs 编译出 styles.css、tailwind.css、tokens.json 与 tokens.d.ts；check.mjs 校验 lint、对比度、parity 与新鲜度；bdesign-react 组件在托盘上依次就位；自举的文档站屏幕填满；Changesets 把两个包发布到 npm。" />
</picture>

_bdesign 如何工作 —— 10 秒循环。[交互页面](docs/architecture/index.html)（自动 / 浅色 / 深色、暂停、减少动态效果）· [浅色 MP4](docs/architecture/exports/bdesign-architecture-light.mp4) · [深色 MP4](docs/architecture/exports/bdesign-architecture-dark.mp4) · [这张图是怎么画的](docs/architecture/README.md)。_

## 为什么是 bdesign

- **单一事实源。** [`DESIGN.md`](DESIGN.md) 遵循开放的
  [DESIGN.md 规范](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md)：Markdown
  prose + YAML token。CSS、Tailwind bridge、JSON 与 TypeScript 类型都由它生成，生成物漂移即失败。
- **语义组件。** 组件只暴露角色（`variant`、`size`、`tone`、`state`），不接受 `color`、
  `padding`、`fontSize`。所有颜色来自语义 token 或组件 token。
- **可验证。** 一条 `pnpm check` 校验结构、明暗 parity、WCAG 对比度、prose 覆盖、生成物新鲜度、
  组件契约，并运行官方 DESIGN.md linter。
- **自我展示。** 文档站本身由 bdesign 组件与 token 构建，默认跟随系统主题，可切换浅色/深色。

## 文档

**<https://bignosecss.github.io/bdesign/>**

基础页面由 `tokens.json` 生成；每个组件一页，包含使用规则、活例子、由 TypeScript 类型生成的
props 表、使用的 token、无障碍说明，以及正确/错误示例。搜索是静态的（Pagefind），加载后可离线使用。

## 包

| 包                                            | 内容                                                                   |
| --------------------------------------------- | ---------------------------------------------------------------------- |
| [`@bignosecss/bdesign`](packages/tokens)      | 设计 token：`styles.css`、`tailwind.css`、`tokens.json`、`tokens.d.ts` |
| [`@bignosecss/bdesign-react`](packages/react) | 22 个 React 组件，ESM + 类型 + 编译后的 `styles.css`                   |
| [`@bignosecss/docs`](apps/docs)               | 文档站（私有，不发布）                                                 |

两个发布包共享同一个版本，由 Changesets 一起发布。

## 快速开始

v0.3 从本仓库消费，暂未发布到 npm。需要 Node >= 22 与 pnpm 12。

### 在应用中使用

```bash
git clone https://github.com/bignosecss/bdesign.git
cd bdesign
pnpm install
pnpm build

pnpm --filter @bignosecss/bdesign pack --pack-destination /tmp/bdesign
pnpm --filter @bignosecss/bdesign-react pack --pack-destination /tmp/bdesign
```

然后在你的应用里安装这两个 tarball：

```bash
pnpm add /tmp/bdesign/bignosecss-bdesign-0.3.0.tgz /tmp/bdesign/bignosecss-bdesign-react-0.3.0.tgz
```

```tsx
import "@bignosecss/bdesign-react/styles.css";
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
}
```

不需要安装 Tailwind。如果你想在自己的代码里使用 token 工具类，在 `@import "tailwindcss"` 之后再加
`@import "@bignosecss/bdesign/tailwind.css"`。

### 开发这套系统

```bash
pnpm install
pnpm dev            # 文档站 http://localhost:3000/bdesign/（docs:dev 的别名）
pnpm check          # token、组件契约、文档、官方 DESIGN.md lint
pnpm test           # token round-trip + 99 个组件测试（vitest + axe）
pnpm docs:build     # 静态导出 + Pagefind 索引，输出到 apps/docs/out
pnpm test:e2e       # Playwright 视觉回归（需要先构建文档站）
```

## 组件

| 类别 | 组件                                                                                                                                                                                                                                                                                                                              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 排版 | [Text](https://bignosecss.github.io/bdesign/components/text/) · [Heading](https://bignosecss.github.io/bdesign/components/heading/)                                                                                                                                                                                               |
| 动作 | [Button](https://bignosecss.github.io/bdesign/components/button/) · [IconButton](https://bignosecss.github.io/bdesign/components/icon-button/)                                                                                                                                                                                    |
| 表单 | [Field](https://bignosecss.github.io/bdesign/components/field/) · [Input](https://bignosecss.github.io/bdesign/components/input/) · [Textarea](https://bignosecss.github.io/bdesign/components/textarea/) · [Select](https://bignosecss.github.io/bdesign/components/select/)                                                     |
| 内容 | [Card](https://bignosecss.github.io/bdesign/components/card/) · [Badge](https://bignosecss.github.io/bdesign/components/badge/) · [Chip](https://bignosecss.github.io/bdesign/components/chip/) · [Avatar](https://bignosecss.github.io/bdesign/components/avatar/) · [Dot](https://bignosecss.github.io/bdesign/components/dot/) |
| 导航 | [Tabs](https://bignosecss.github.io/bdesign/components/tabs/) · [Menu](https://bignosecss.github.io/bdesign/components/menu/)                                                                                                                                                                                                     |
| 浮层 | [Dialog](https://bignosecss.github.io/bdesign/components/dialog/)                                                                                                                                                                                                                                                                 |
| 对话 | [Chat](https://bignosecss.github.io/bdesign/components/chat/) · [ChatMessageRail](https://bignosecss.github.io/bdesign/components/chat-message-rail/) · [AskUserQuestion](https://bignosecss.github.io/bdesign/components/ask-user-question/)                                                                                     |
| 反馈 | [Progress](https://bignosecss.github.io/bdesign/components/progress/) · [Skeleton](https://bignosecss.github.io/bdesign/components/skeleton/) · [Toast](https://bignosecss.github.io/bdesign/components/toast/)                                                                                                                   |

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
  React 组件（cva + token）  →  dist ESM + d.ts + 编译后的 styles.css
        ↓
  文档站（Next.js 静态导出，由 meta + token 生成）
```

`check.mjs` 在内存里重新生成所有产物并与磁盘比对；同时要求明暗角色同名、通过 WCAG 对比度矩阵
（正文 4.5:1、UI 3:1）、每个语义角色都有 prose，且文档里没有裸色。`check-components.mjs` 要求每个
组件都有 metadata、demo、test 和 index，双向校验文档中的 variant 与源码完全一致，并确认列出的
token 都真实存在。

## 仓库导航

- [`DESIGN.md`](DESIGN.md) —— 设计系统规范与 token 源。
- [`ARCHITECTURE.md`](ARCHITECTURE.md) —— 架构决策与阶段。
- [`DECISIONS.md`](DECISIONS.md) —— 实现决策与已知约束。
- [`CHANGELOG.md`](CHANGELOG.md) —— 发布历史。

## 参与贡献

一个组件是 `packages/react/src/components/` 下的一个目录，包含五个文件：实现、`meta.json`、
demo、test 和 index。新增目录后运行 `pnpm check && pnpm test`，再运行 `pnpm docs:build`。改 token
只改 `DESIGN.md` 并运行 `pnpm build`；不要手改生成物。

视觉测试使用 macOS 上的系统 Chrome。更新基线：

```bash
pnpm --filter @bignosecss/docs exec playwright test --update-snapshots
```

## 许可证

[MIT](LICENSE)
