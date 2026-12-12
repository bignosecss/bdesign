# bdesign Architecture

> 目标：做一个**独立、可验证、能自我展示**的设计系统。颜色、字体、间距、圆角、阴影、动效都只有一个事实源；组件按语义命名；文档站本身用这套系统构建。
>
> 本文件是架构决策记录（ADR）兼实施蓝图。anran-workbuddy 在这一阶段**不做任何改动**。

## 1. 目标与非目标

**目标**

- `DESIGN.md` 是唯一事实源，生成 CSS / JSON / TS，生成物与源不一致就失败。
- 提供语义组件（semantic components）：暴露角色，不暴露样式；只消费 semantic/component token。
- 文档站展示所有 token 和组件，且文档站本身由 bdesign 构建（dogfooding）。
- 每个组件有可执行的 usage 契约：何时用、何时不用、替代组件、数量限制、示例。
- 一条本地命令能验证 token、对比度、组件契约、文档漂移和裸色。

**非目标（v0.1）**

- 不搬 anran-workbuddy 的业务组件（`IssueSection` / `MissingSection`）。
- 不追求多品牌/多主题编辑器；先做好 light/dark。
- 不做 Storybook；文档站就是组件工作台。
- 不做 Figma 双向同步；DESIGN.md 是源，未来可导出。

## 2. 总体架构

```text
bdesign/                          pnpm workspace
├── DESIGN.md                     ← 唯一事实源（YAML tokens + prose）
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── packages/
│   ├── tokens/                   @bignosecss/bdesign
│   │   ├── scripts/build.mjs     DESIGN.md → CSS / JSON / d.ts
│   │   ├── scripts/check.mjs     lint + 对比度 + parity + freshness
│   │   ├── src/                  generated（提交）
│   │   └── dist/                 published
│   └── react/                    @bignosecss/bdesign-react
│       ├── src/components/       semantic components + meta + demo + test
│       ├── src/index.ts
│       └── dist/                 ESM + d.ts + compiled CSS
└── apps/
    └── docs/                     @bignosecss/docs（Next.js，不发布）
        ├── app/                  App Router
        ├── content/              MDX（只写 prose，不手写组件页）
        ├── lib/registry.ts       generated：组件注册表
        └── next.config.ts        output: 'export'
```

**为什么拆成两个包**

- `@bignosecss/bdesign` 只有 token / CSS / JSON / TS 类型，不依赖 React。未来任何栈都能用。
- `@bignosecss/bdesign-react` 依赖 token 包，提供 React 语义组件。
- `apps/docs` 是第一个消费者，也是视觉验收现场；它不发布，但和组件一起被校验。
- 两个发布包用 Changesets 的 **fixed group** 同版本发布，避免 token 与组件版本错位。

**为什么不用 Turborepo**

pnpm workspace + Next.js + tsup 在 v0.1 的规模下足够快。等 `pnpm build` 超过可接受时间再加，不为架构而架构。

## 3. 单一事实源与生成管线

```text
DESIGN.md
  ├─ colors / typography / spacing / rounded / motion / components
  ↓  build.mjs（解析 front matter + fenced yaml，解析 {path.to.token}）
  ├─ packages/tokens/src/styles.css        primitives + :root/.dark + component tokens + aliases
  ├─ packages/tokens/src/tailwind.css      @theme inline bridge
  ├─ packages/tokens/src/tokens.json       机器可读
  ├─ packages/tokens/src/tokens.d.ts       token 名联合类型
  └─ packages/react/src/styles.css         由 react 包聚合 tokens + 编译后的组件 CSS
```

Token 模型沿用上一版规划：OKLCH primitives → semantic（light/dark 同名角色）→ component tokens；canonical 新名 + legacy alias；第一期像素级不变。这里不重复清单，DESIGN.md 是唯一事实源。

**硬规则**

- 不手改生成物。`build` 后 `git diff --exit-code` 检查新鲜度。
- 组件只能引用 semantic/component token，不能引用 primitive（`--primary-500`）或裸值。
- 每个 semantic token 在 DESIGN.md 至少有一条 prose：Use / Avoid / Why。
- light 和 dark 的角色集合必须完全同名；缺一个就失败。

**样式作者方式 vs 分发方式**

- **作者方式**：组件用 Tailwind v4 utility + `cva` 写，和 anran-workbuddy 一致，迁移成本最低。
- **分发方式**：react 包构建时用 Tailwind CLI 只扫描 `packages/react/src`，产出 `dist/components.css`。消费者 import 一个 CSS 文件即可，**不需要装 Tailwind**。
- 想用 token 工具类的消费者，再 import `@bignosecss/bdesign/tailwind.css`。
- 这样既保留 Tailwind 的开发速度，又不把“消费者必须用 Tailwind”写进契约。

## 4. 什么是 semantic component

一个组件只有在满足以下六条时才算 bdesign 的语义组件：

1. **暴露角色，不暴露样式**：`variant` / `size` / `tone` / `state`；没有 `color` / `padding` / `fontSize` / `backgroundColor` 这类 props。
2. **只消费 semantic/component token**：不出现 primitive、不出现 hex/rgb/hsl/oklch。
3. **有 usage 契约**：旁边的 `*.meta.json` 写 `whenToUse`、`whenNotToUse`（必须指名替代组件）、`limits`、`aliases`、`replaces`、`example`、`tokens`。
4. **优先组合**：`children`、compound parts、`asChild`；不把结构塞进配置对象。
5. **对 DOM 友好**：透传 `ref` 和剩余 props；`type="button"` 默认；键盘与 aria 可用。
6. **有活例子**：`*.demo.tsx` 在文档站真实渲染，且被校验器检查 variant/token 是否合法。

```tsx
// 语义组件：角色清楚，样式不可逐项覆写
<Button variant="filled" size="md">保存</Button>
<Button variant="text" asChild><Link href="/settings">配置</Link></Button>

// 不是语义组件：把样式当 API
<Button bg="#ffcbf1" paddingX={24} fontSize={14}>保存</Button>
```

## 5. 组件分类与 v0.1 范围

| 类别 | v0.1（Phase A） | Phase B |
| --- | --- | --- |
| Typography | `Text`, `Heading` | — |
| Actions | `Button`, `IconButton` | — |
| Forms | `Field`, `Input`, `Textarea` | `Select`, `Combobox`, `Checkbox`, `Radio`, `Switch` |
| Content | `Card`（compound）, `Badge`, `Chip`, `Avatar`, `Dot` | — |
| Navigation | — | `Tabs`, `Menu`, `Breadcrumb` |
| Overlays | — | `Dialog`, `Toast`, `Tooltip`, `Popover`, `Drawer` |
| Feedback | — | `Banner`, `Skeleton`, `EmptyState` |

**明确不做**：`Box` / `Stack` / `Inline`。等文档站和真实产品重复三次同样的布局再抽象。

### API 草图

```tsx
// Button：角色 + 尺寸 + asChild，没有样式 props
<Button variant="filled" size="md">保存</Button>

// Card：compound，结构用 JSX 表达
<Card>
  <CardHeader>
    <CardTitle>项目</CardTitle>
    <CardDescription>最近更新 3 分钟前</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
  <CardFooter>
    <Button variant="tonal">查看</Button>
  </CardFooter>
</Card>

// Field：label / description / error 的关联由组件负责，消费者不手拼 aria
<Field label="项目名称" description="用于看板展示" error={errors.name}>
  <Input />
</Field>

// Dialog：Base UI 行为 + bdesign 外观；compound
<Dialog>
  <Dialog.Trigger asChild>
    <Button variant="text">删除</Button>
  </Dialog.Trigger>
  <Dialog.Content>
    <Dialog.Title>确认删除？</Dialog.Title>
    <Dialog.Description>此操作不可撤销。</Dialog.Description>
    <Dialog.Footer>
      <Dialog.Close asChild><Button variant="text">取消</Button></Dialog.Close>
      <Button variant="filled">删除</Button>
    </Dialog.Footer>
  </Dialog.Content>
</Dialog>

// Tabs：受控/非受控都支持
<Tabs defaultValue="daily" variant="filled">
  <Tabs.List>
    <Tabs.Trigger value="daily">日常工作</Tabs.Trigger>
    <Tabs.Trigger value="weekly">周报月报</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Content value="daily">…</Tabs.Content>
</Tabs>
```

### 组件文件布局

```text
packages/react/src/components/Button/
├── Button.tsx         实现（cva + token）
├── Button.meta.json   usage 契约（机器可读）
├── Button.demo.tsx    文档站活例子
├── Button.test.tsx    行为 + a11y 断言
└── index.ts           公共出口
```

`meta.json` 的字段：

```json
{
  "name": "Button",
  "category": "Actions",
  "status": "stable",
  "whenToUse": "触发一个动作；导航请用 Link。",
  "whenNotToUse": [
    { "case": "只是跳转页面", "useInstead": "react-router <Link> 或 <Button asChild>" },
    { "case": "空间很窄的图标动作", "useInstead": "IconButton" }
  ],
  "variants": {
    "filled": "页面上唯一最重要的动作，每屏最多 1 个。",
    "tonal": "次要动作，默认选择。",
    "text": "低强调动作，如取消、重置。",
    "outlined": "需要边框区隔的次要动作。",
    "ghost": "工具栏/菜单内的无底色动作。"
  },
  "limits": {
    "labelChars": 16,
    "filledPerView": 1,
    "children": "text-only",
    "minTouchTargetPx": 48
  },
  "aliases": ["CTA", "主按钮"],
  "replaces": ["<button>", "<a role=button>"],
  "example": "<Button variant=\"filled\">保存</Button>",
  "tokens": ["--button-primary-bg", "--button-primary-fg"]
}
```

## 6. 文档站架构（Next.js）

### 技术选择

- Next.js App Router + React 19 + TypeScript。
- MDX 写 prose；组件页面由 registry 生成，不手写。
- `next-themes` 做 light/dark/system 切换。
- Shiki 做构建时代码高亮（不在运行时加载高亮库）。
- Pagefind 做静态搜索（`next build` 后索引 `out/`）。
- `output: 'export'`，产物是纯静态；部署到 **GitHub Pages**（`https://bignosecss.github.io/bdesign/`，项目页需要 `basePath: "/bdesign"`）。

### 信息架构

```text
/                          Landing：bdesign 是什么、四个质量、quick start
/foundations/color         色板、semantic roles、light/dark、对比度矩阵
/foundations/typography    字体栈、type scale、使用规则
/foundations/spacing       4px 基础、layout token
/foundations/radius        圆角 scale
/foundations/elevation     表面层级 + shadow
/foundations/motion        duration / easing / reduced-motion
/components                组件索引（按类别分组，带 status）
/components/button         单组件页
/patterns/forms            组合示例
/patterns/feedback         组合示例
/resources/design-md       DESIGN.md 渲染 + token browser
/resources/changelog       Changesets 产物
/resources/migration       legacy MD3 名 → canonical 名
```

### 单组件页模板

1. 标题 + 类别 + status + since。
2. 一句话描述（来自 meta）。
3. **When to use / When not to use**（来自 meta，替代组件必须点名）。
4. **Examples**：`*.demo.tsx` 的真实渲染；每个例子带代码和复制按钮。
5. **Variants / sizes / states**：矩阵式展示，不允许文档里出现未实现的 variant。
6. **Props table**：从 TypeScript 类型生成（`react-docgen-typescript`），不是手抄。
7. **Tokens used**：列出组件消费的 token，链接到 foundations。
8. **Accessibility**：键盘、focus、aria、对比度。
9. **Do / Don't**：一正一反，来自真实代码。

### 文档站本身用 bdesign 构建

- 顶部栏：`Text` / `Heading` / `IconButton` / `Button` / `Dialog`（搜索）。
- 侧边栏：docs 自己的 `Sidebar` 组件，但颜色/间距/字体全部来自 bdesign token。
- 代码块、Preview、PropTable、Swatch 都是 docs 专属组件，**只用 bdesign token 和语义组件**。
- `apps/docs` 同样过 `check-styles`：不允许裸色、不允许 primitive、不允许绕过语义组件手写按钮。
- 这是 dogfooding 的硬约束：文档站坏掉，说明设计系统不够用。

### 文档内容流水线

```text
packages/react/src/components/*/meta.json
        ↓  scripts/gen-registry.mjs
apps/docs/lib/registry.ts
        ↓
/components/[slug] 页面模板
        ↓
meta（usage）+ demo（活例子）+ TS 类型（props）+ tokens.json（token 链接）
```

校验：

- 每个导出的视觉组件必须在 registry 里。
- 每个 meta 必须有 `whenToUse`、`whenNotToUse`、`limits`、`example`、`tokens`。
- `variants` 的 key 必须和 cva 的 variant key 完全一致。
- demo 里出现的 variant/token 必须存在。
- 文档内链必须可解析。
- foundations 页的色板/比例从 `tokens.json` 生成，不手写值。

## 7. 样式策略：Tailwind 作者，编译后分发

**作者层**

```tsx
const buttonVariants = cva(
  "md-state inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-medium",
  {
    variants: {
      variant: {
        filled: "bg-btn-primary-bg text-btn-primary-fg",
        tonal: "bg-btn-secondary-bg text-btn-secondary-fg",
        text: "text-accent-text",
        outlined: "border border-outline text-accent-text",
        ghost: "text-content-primary",
      },
      size: { sm: "h-10 px-4 text-xs", md: "h-12 px-6", lg: "h-14 px-8 text-base" },
    },
    defaultVariants: { variant: "filled", size: "md" },
  },
);
```

**分发包**

```text
@bignosecss/bdesign-react/styles.css
  ├─ @bignosecss/bdesign/styles.css     tokens + :root/.dark + aliases
  ├─ .md-state                          state-layer
  └─ components.css                     Tailwind 只为 bdesign 源码编译出的 utility
```

消费者：

```tsx
import "@bignosecss/bdesign-react/styles.css";
import { Button } from "@bignosecss/bdesign-react";
```

不需要 Tailwind 配置。想扩展 token 工具类的消费者再加：

```css
@import "tailwindcss";
@import "@bignosecss/bdesign/tailwind.css";
```

**取舍**：CSS Modules 更“框架无关”，但会和现有 app 的 Tailwind/cva 分叉，迁移成本高。Tailwind 作者 + 编译分发是这两者之间最实用的点。

## 8. 复杂组件的可访问性策略

| 组件 | 基础 | 理由 |
| --- | --- | --- |
| `Dialog` | Base UI Dialog | focus trap、Escape、aria-modal、scroll lock 都是坑 |
| `Menu` | Base UI Menu | 键盘导航、typeahead、submenu |
| `Tabs` | Base UI Tabs | roving tabindex、aria-controls |
| `Select` | Base UI Select | 列表导航、typeahead、portal |
| `Toast` | Base UI Toast | live region、pause on hover、swipe |
| `Button` / `IconButton` / `Input` / `Textarea` / `Card` / `Badge` / `Chip` / `Avatar` / `Dot` / `Text` / `Heading` | 自建 | 结构简单，自建更可控 |

**取舍**：Base UI 增加依赖，但复杂浮层的 a11y 自建成本远高于依赖成本。简单组件不引入 Base UI，保持包体小。`@base-ui-components/react` 只提供无样式行为，外观全部由 bdesign 的 cva + token 决定——这也是 shadcn 当前默认采用 Base UI 的策略：原语是底座，组件代码和样式归设计系统所有，不把第三方 API 直接暴露给消费者。

## 9. 校验与质量门

一条根命令：

```bash
pnpm check
```

包含：

| 检查 | 失败条件 |
| --- | --- |
| DESIGN.md lint | 结构错误、token 引用断裂、重复路径 |
| token 构建新鲜度 | `build` 后 `git diff --exit-code` 有差异 |
| light/dark parity | 同名角色缺失 |
| 对比度矩阵 | 正文 < 4.5:1，UI < 3:1 |
| 色相漂移 | 单条 ramp > 10°（Phase A 先 advisory） |
| 组件 meta | 缺字段、variants 与 cva 不一致 |
| 文档 registry | 导出组件未注册、demo 引用不存在的 variant/token |
| 裸色 / primitive | `packages/react` 或 `apps/docs` 出现 hex/rgb/hsl/oklch 或 primitive utility |
| 内链 | 文档链接 404 |
| a11y | axe 在关键组件页有 serious/critical |
| 视觉回归 | Playwright 截图与基线不一致（Phase C 开启） |

运行点：

- bdesign 自己有 GitHub Actions：每个 PR 跑 `pnpm check` + docs build + Playwright。
- 组件页的 demo 是文档和测试共用的，避免“文档说一套、测试测另一套”。
- 可选 Claude Code `PostToolUse` hook：编辑 `packages/react` / `apps/docs` 后跑 `pnpm check --changed`。

## 10. 版本与发布

- Changesets，`@bignosecss/bdesign` 与 `@bignosecss/bdesign-react` 为 **fixed group**，同版本。
- 版本语义：新组件/新 token = minor；修 bug/对比度 = patch；破坏性 API = major（1.0 前也尽量遵守）。
- tag `v0.1.0` 打在 `main`。
- anran-workbuddy 后续通过 git tag 消费；本阶段完全不碰它。
- docs 站随 `main` 部署；changelog 页面由 Changesets 生成。

## 11. 架构决策记录

### D1 — 两个发布包 + 一个 docs app

- **选择**：`packages/tokens`、`packages/react`、`apps/docs`。
- **替代**：单包 `@bignosecss/bdesign` 同时导出 tokens 和 React。
- **理由**：token 层要能被非 React 消费者使用；React 层可以独立演进；docs 是消费者不是库。
- **代价**：多一层 workspace 配置；用 fixed version 消除版本错位。

### D2 — Tailwind 作者，编译后分发

- **选择**：cva + Tailwind v4 写组件；构建时编译出 `components.css`。
- **替代**：CSS Modules / vanilla-extract。
- **理由**：和 anran-workbuddy 的现有写法一致，迁移成本最低；编译后分发让消费者不必装 Tailwind。
- **代价**：多一个 CSS 构建步骤；消费者自定义需要自己的 Tailwind 或 className。

### D3 — 复杂组件用 Base UI

- **选择**：Dialog / Menu / Tabs / Select / Toast 用 `@base-ui-components/react`，按 shadcn 当前默认的 Base UI 策略包一层 bdesign 自己的 API。
- **替代**：全部自建；或继续用 Radix。
- **理由**：a11y 和交互细节的坑太多；Base UI 无样式，正好套 bdesign token；shadcn 已把 Base UI 作为默认底座，生态和模式都成熟。
- **代价**：增加依赖；bdesign 必须把 Base UI 的 API 包成自己的语义 API，避免消费者被第三方 API 绑架。

### D4 — Next.js App Router + 静态导出

- **选择**：`output: 'export'`，Pagefind 搜索，GitHub Pages 部署（项目页 `/bdesign`）。
- **替代**：Vercel SSR / VitePress / Astro。
- **理由**：用户指定 Next.js；静态导出可移植、无服务器依赖；docs 不需要 SSR；GitHub Pages 零成本。
- **代价**：没有服务端搜索/动态 API；Pagefind 足够；项目页需要 `basePath`/`assetPrefix` 和 `.nojekyll`。

### D5 — registry + meta 驱动文档

- **选择**：组件页从 `meta.json` + `demo.tsx` + TS 类型生成；MDX 只写 prose。
- **替代**：手写每个组件页。
- **理由**：文档不能漂移；新增组件只加一个目录。
- **代价**：需要维护 registry 生成脚本和 schema。

### D6 — DESIGN.md 是唯一 token 源

- **选择**：YAML tokens + prose；生成 CSS/JSON/TS。
- **替代**：CSS 作为源，文档从 CSS 生成。
- **理由**：符合 Loth 的单一事实源；值、用法、理由在同一处。
- **代价**：需要自己写生成器；Google CLI 只用作 lint（它的 export 会丢 oklch）。

### D7 — Changesets fixed group

- **选择**：两个包同版本。
- **替代**：独立版本。
- **理由**：token 与组件必须成对升级；fixed group 消除“组件 0.3 + token 0.1”的组合爆炸。
- **代价**：任何一个包的改动都会 bump 两个包；可接受。

## 12. 实施阶段

### Phase A — Foundation（先能看）

- 建 monorepo、tokens 包、DESIGN.md、build/check/test。
- React 包：`Text`、`Heading`、`Button`、`IconButton`、`Field`、`Input`、`Textarea`、`Card`、`Badge`、`Chip`、`Avatar`、`Dot`。
- docs：布局、主题切换、foundations 页面、Button 组件页模板。
- 验收：`pnpm check` 绿；docs 能本地跑；Button 页在 light/dark 下正确。

### Phase B — Interactive

- `Dialog`、`Menu`、`Tabs`、`Toast`、`Select`（Base UI）。
- `Combobox` 视情况延后。
- Props table 自动生成、a11y 断言、demo 代码复制。
- 验收：axe 无 serious/critical；键盘走查通过。

### Phase C — Docs quality + release

- Pagefind 搜索、Shiki 代码、视觉回归、changelog、migration 页。
- Changesets + GitHub Actions + 静态部署。
- 打 `v0.1.0`。
- 验收：docs 部署可访问；`v0.1.0` 可被 git tag 消费。

## 13. 已确认的决策

1. 仓库：`~/dev/own/bdesign`，GitHub `bignosecss/bdesign`，private。
2. docs 部署：GitHub Pages，项目页路径 `/bdesign`。
3. `Text` / `Heading` 进 v0.1。
4. 复杂组件 a11y 用 Base UI（`@base-ui-components/react`），按 shadcn 当前默认策略包 bdesign 自己的 API。
5. v0.1 先用 git tag 消费，不发布 npm；稳定后再考虑。
