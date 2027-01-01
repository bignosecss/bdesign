<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/mark-dark.svg" />
    <img src="docs/brand/mark-light.svg" width="72" alt="" />
  </picture>
</p>

<h1 align="center">bdesign</h1>

<p align="center">
  <strong>A small, verifiable, self-documenting design system for product interfaces.</strong><br />
  Semantic tokens, role-based React components, and a documentation site built with the system itself.
</p>

<p align="center">
  <a href="README.zh-CN.md">简体中文</a> · English
</p>

<p align="center">
  <a href="https://bdesign.bignose.xyz/"><img src="https://img.shields.io/badge/docs-live-8c4382?style=flat-square" alt="Docs live" /></a>
  <a href="https://github.com/bignosecss/bdesign/actions/workflows/check.yml"><img src="https://github.com/bignosecss/bdesign/actions/workflows/check.yml/badge.svg" alt="check" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8c4382?style=flat-square" alt="License: MIT" /></a>
  <a href="https://github.com/bignosecss/bdesign/tags"><img src="https://img.shields.io/github/v/tag/bignosecss/bdesign?label=release&style=flat-square&color=8c4382" alt="release" /></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/architecture/exports/bdesign-architecture-loop-dark.gif" />
    <img src="docs/architecture/exports/bdesign-architecture-loop-light.gif" width="880" alt="Animated isometric diagram of bdesign: DESIGN.md compiles through tokens build.mjs into styles.css, tailwind.css, tokens.json and tokens.d.ts; check.mjs verifies lint, contrast, parity and freshness; Base UI components rise on the bdesign-react shelf; the dogfooded docs screen fills and exports the @bdesign shadcn source registry under /r/*.json; Changesets publishes both packages with pnpm." />
  </picture>
</p>

<p align="center">
  <em>How bdesign works — a 10 s loop. <a href="docs/architecture/index.html">Interactive page</a> (Auto / Light / Dark, pause, reduced motion) · <a href="docs/architecture/exports/bdesign-architecture-light.mp4">light MP4</a> · <a href="docs/architecture/exports/bdesign-architecture-dark.mp4">dark MP4</a> · <a href="docs/architecture/README.md">how the drawing is made</a>.</em>
</p>

## Why bdesign

- **One source of truth.** [`DESIGN.md`](DESIGN.md) follows the open
  [DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md):
  markdown prose plus YAML tokens. CSS, a Tailwind bridge, JSON and TypeScript types are generated
  from it, and the gate fails when they drift.
- **Semantic components.** Components expose roles (`variant`, `size`, `tone`, `state`); style
  props such as `color`, `padding` or `fontSize` are rejected on their `*Props` types (inherited
  HTML attributes are not checked). Every color comes from a semantic or component token.
- **Verifiable.** One `pnpm check` validates structure, light/dark parity, WCAG contrast, prose
  coverage, generated-file freshness, component contracts, shadcn registry schema and dependency
  graph, and the official DESIGN.md linter.
- **Dogfooded.** The documentation site is built with bdesign components and tokens. The site
  defaults to the system color scheme and can be switched to light or dark.

## Documentation

**<https://bdesign.bignose.xyz/>** · [Quick start](https://bdesign.bignose.xyz/docs/getting-started/)

The root URL is the English landing page with a live showcase of real components; the documentation
lives under `/docs/` in English and under `/zh/docs/` in Simplified Chinese: introduction, quick
start, foundations generated from `tokens.json`, one page per component with usage rules,
`DemoPreview` demos (preview / code tabs, copy and reset), TypeScript-derived props tables, tokens
used, accessibility notes and a correct/incorrect example, patterns, and resources. Search is
static (Pagefind), indexes documentation content only, and works offline after a search has been
run online and its results have loaded (the UI and index files are cached). Legacy
`/components/...`, `/foundations/...`, `/patterns/...` and `/resources/...` URLs redirect
permanently to their `/zh/docs/...` pages, and removed ai-chat pages redirect to
`/zh/docs/components/chat/`. Unprefixed `/docs/...` URLs serve the English default without a
redirect.

The docs site uses a full-bleed shell with no maximum width: a 20px inline gutter
(`spacing.page-gutter`), 24px docs-shell block padding (`spacing.page-block`), and every section —
prose, live demos, code blocks, tables, card grids and figures — aligned to one centered reading
column capped at 48rem (`spacing.content-max-width`). Running prose inside that column is capped
per block by the language-aware measure: 65ch (`spacing.measure-prose`) for Latin text and 40ic
(`spacing.measure-prose-cjk`) for Chinese text. Content wider than the column scrolls horizontally
inside its own container.

## Packages

| Package                                                | Contents                                                                  |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| [`@pterosaurscannotfly/bdesign`](packages/tokens)      | Design tokens: `styles.css`, `tailwind.css`, `tokens.json`, `tokens.d.ts` |
| [`@pterosaurscannotfly/bdesign-react`](packages/react) | React components, ESM + types + compiled `styles.css`                     |
| [`@pterosaurscannotfly/docs`](apps/docs)               | Landing page and documentation site (private, not published)              |

Both published packages share one version, currently 0.9.0, and are released together with
Changesets. bdesign ships through two complementary channels: a shadcn-compatible source-copy
registry under the `@bdesign` namespace and the compiled npm packages. Tokens stay a single npm
dependency in both channels: the registry installs `@pterosaurscannotfly/bdesign` instead of copying
token CSS.

## Quick start

Apps using bdesign need React and React DOM 19 or later. The shadcn CLI channel also needs Tailwind v4
and an initialized shadcn project (`components.json` with the `@/*` path alias). Source copy
through the shadcn CLI is the primary channel; the compiled npm package is the alternative when the
project does not use Tailwind or when you prefer versioned compiled CSS.

### Install source with the shadcn CLI

Point the `@bdesign` namespace at the registry in `components.json`, or add the same entry with the
CLI:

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

Then add a component by slug:

```bash
pnpm dlx shadcn@latest add @bdesign/button
```

The CLI writes source into your `components.json` aliases (defaults `@/components/ui/<slug>.tsx`
and `@/lib/*.ts(x)`), which you own and can edit. It installs `@pterosaurscannotfly/bdesign` from
npm and injects the token CSS imports, `md-state` and shared Chat styles into the CSS file
configured in `components.json`; token CSS is never copied. The catalog is
<https://bdesign.bignose.xyz/r/registry.json>, and the
[CLI registry](https://bdesign.bignose.xyz/docs/resources/registry/) lists every component's name
and install command.

### Use the compiled npm package (alternative)

```bash
pnpm add @pterosaurscannotfly/bdesign-react
```

`@pterosaurscannotfly/bdesign` (tokens) installs as its dependency. The compiled `styles.css`
includes the tokens and component utilities, so Tailwind is not required. If you want token
utilities in your own code, import `@pterosaurscannotfly/bdesign/tailwind.css` after
`@import "tailwindcss"`.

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

### Work on the system

Working on the repository requires Node >= 22 and pnpm 12.

```bash
pnpm install
pnpm hooks:install  # optional: native pre-commit hook runs verify:edit --staged
pnpm dev            # landing at http://localhost:3000/, docs at /docs/ (Chinese at /zh/docs/)
```

`pnpm hooks:install` sets `git config core.hooksPath .githooks`; there is no auto-install via
`prepare`, and CI remains authoritative. See [`docs/verification.md`](docs/verification.md) for the verification tiers, hooks, e2e smoke guidance and command table, and [`AGENTS.md`](AGENTS.md) for the rules agents follow.

## Components

| Category     | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typography   | [Text](https://bdesign.bignose.xyz/docs/components/text/) · [Heading](https://bdesign.bignose.xyz/docs/components/heading/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Actions      | [Button](https://bdesign.bignose.xyz/docs/components/button/) · [IconButton](https://bdesign.bignose.xyz/docs/components/icon-button/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Forms        | [Field](https://bdesign.bignose.xyz/docs/components/field/) · [Input](https://bdesign.bignose.xyz/docs/components/input/) · [Textarea](https://bdesign.bignose.xyz/docs/components/textarea/) · [Select](https://bdesign.bignose.xyz/docs/components/select/) · [SegmentedControl](https://bdesign.bignose.xyz/docs/components/segmented-control/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Content      | [Card](https://bdesign.bignose.xyz/docs/components/card/) · [Badge](https://bdesign.bignose.xyz/docs/components/badge/) · [Chip](https://bdesign.bignose.xyz/docs/components/chip/) · [Avatar](https://bdesign.bignose.xyz/docs/components/avatar/) · [Dot](https://bdesign.bignose.xyz/docs/components/dot/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Navigation   | [Tabs](https://bdesign.bignose.xyz/docs/components/tabs/) · [Sidebar](https://bdesign.bignose.xyz/docs/components/sidebar/) · [Menu](https://bdesign.bignose.xyz/docs/components/menu/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Overlays     | [Dialog](https://bdesign.bignose.xyz/docs/components/dialog/) · [HoverCard](https://bdesign.bignose.xyz/docs/components/hover-card/) · [Tooltip](https://bdesign.bignose.xyz/docs/components/tooltip/) · [ProgressiveBlur](https://bdesign.bignose.xyz/docs/components/progressive-blur/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Conversation | [ArtifactPanel](https://bdesign.bignose.xyz/docs/components/artifact-panel/) · [Bubble](https://bdesign.bignose.xyz/docs/components/bubble/) · [Chat](https://bdesign.bignose.xyz/docs/components/chat/) · [Checkpoint](https://bdesign.bignose.xyz/docs/components/checkpoint/) · [CodeBlock](https://bdesign.bignose.xyz/docs/components/code-block/) · [ComposerLane](https://bdesign.bignose.xyz/docs/components/composer-lane/) · [Confirmation](https://bdesign.bignose.xyz/docs/components/confirmation/) · [Context](https://bdesign.bignose.xyz/docs/components/context/) · [Diff](https://bdesign.bignose.xyz/docs/components/diff/) · [FileTree](https://bdesign.bignose.xyz/docs/components/file-tree/) · [InlineCitation](https://bdesign.bignose.xyz/docs/components/inline-citation/) · [Markdown](https://bdesign.bignose.xyz/docs/components/markdown/) · [Message](https://bdesign.bignose.xyz/docs/components/message/) · [MessageRail](https://bdesign.bignose.xyz/docs/components/message-rail/) · [MessageScroller](https://bdesign.bignose.xyz/docs/components/message-scroller/) · [ModelSelector](https://bdesign.bignose.xyz/docs/components/model-selector/) · [PermissionMode](https://bdesign.bignose.xyz/docs/components/permission-mode/) · [Plan](https://bdesign.bignose.xyz/docs/components/plan/) · [PromptInput](https://bdesign.bignose.xyz/docs/components/prompt-input/) · [Questionnaire](https://bdesign.bignose.xyz/docs/components/questionnaire/) · [Reasoning](https://bdesign.bignose.xyz/docs/components/reasoning/) · [Sources](https://bdesign.bignose.xyz/docs/components/sources/) · [StackTrace](https://bdesign.bignose.xyz/docs/components/stack-trace/) · [StatusIndicator](https://bdesign.bignose.xyz/docs/components/status-indicator/) · [StreamingText](https://bdesign.bignose.xyz/docs/components/streaming-text/) · [Subagent](https://bdesign.bignose.xyz/docs/components/subagent/) · [Suggestion](https://bdesign.bignose.xyz/docs/components/suggestion/) · [Task](https://bdesign.bignose.xyz/docs/components/task/) · [Terminal](https://bdesign.bignose.xyz/docs/components/terminal/) · [TestResults](https://bdesign.bignose.xyz/docs/components/test-results/) · [ToolCall](https://bdesign.bignose.xyz/docs/components/tool-call/) · [ToolTimeline](https://bdesign.bignose.xyz/docs/components/tool-timeline/) · [Trace](https://bdesign.bignose.xyz/docs/components/trace/) · [WorkLog](https://bdesign.bignose.xyz/docs/components/work-log/) |
| Feedback     | [Progress](https://bdesign.bignose.xyz/docs/components/progress/) · [Skeleton](https://bdesign.bignose.xyz/docs/components/skeleton/) · [Toast](https://bdesign.bignose.xyz/docs/components/toast/)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## How it works

```text
DESIGN.md
  ├─ YAML tokens + prose (the only source)
  ↓  build.mjs
  ├─ styles.css      OKLCH custom properties, light/dark, component tokens
  ├─ tailwind.css    @theme inline bridge for Tailwind v4
  ├─ tokens.json     machine-readable values with hex + OKLCH
  └─ tokens.d.ts     token name union
        ↓
  React components (Base UI native render + cva + tokens)  →  dist ESM + d.ts + compiled styles.css
        ↓
  docs site (Next.js static export, generated from meta + tokens)
    └─ /r/*.json     @bdesign shadcn registry (source-copy items + catalog)
        ↓
  Changesets fixed group  →  pnpm publish  →  @pterosaurscannotfly/bdesign + bdesign-react
```

`check.mjs` regenerates every output in memory and compares it with disk. It also enforces
identical light/dark role sets, a WCAG contrast matrix (4.5:1 text, 3:1 UI) and prose for every
semantic role. `check-components.mjs` validates each component's `meta.json` against
`packages/react/scripts/meta.schema.json`, requires implementation, metadata, a demo, a test and an
index for every component (and `check-translations.mjs` requires the English demo sibling),
cross-checks the documented `variant`, `size` and `tone` sets against the source, and verifies that
every listed token exists; `check-docs.mjs` keeps the docs registry and the `@bdesign`
shadcn registry fresh (schema, dependency graph and styles), links resolving, and raw colors out of
docs CSS and brand SVGs. `pnpm lint` enforces the per-file TS/TSX design rules from
`tools/eslint-plugin-bdesign` (raw colors, primitive utilities, raw typography, style props, control
shapes, AI-pattern streaming and motion contracts). `pnpm test` runs the official shadcn CLI against
the generated registry, and `pnpm build` verifies the packed npm artifacts. Changesets versions both
packages together and publishes them with `pnpm publish`; a bare `npm publish` does not rewrite the
`workspace:*` dependency.

## Repository guide

- [`DESIGN.md`](DESIGN.md) — the normative design spec and the only token source.
- [`DECISIONS.md`](DECISIONS.md) — architecture decisions and the risk log.
- [`AGENTS.md`](AGENTS.md) — the rules coding agents follow.
- [`docs/verification.md`](docs/verification.md) — verification tiers, command table, hooks, e2e smoke guidance and rule-to-gate mapping.
- [`docs/README.md`](docs/README.md) — the map of docs, decision records, skills and release
  history, with when to read each.

## Contributing

A component is a directory under `packages/react/src/components/` containing its implementation,
`meta.json`, demo and English demo sibling, test and index. Add the directory, export it from
`packages/react/src/index.ts`, add its docs route link to both README component tables, run
`pnpm --filter @pterosaurscannotfly/docs registry` and `pnpm verify:fast` before committing, then
`pnpm docs:build`. If you change a token, edit `DESIGN.md` and run `pnpm build`; never edit
generated files.

Visual tests run Playwright's bundled Chromium on Linux; committed baselines use the
`*-chromium.png` naming and target Ubuntu 24.04 with `fonts-noto-cjk`, `fonts-liberation`,
`fonts-dejavu-core`, `fonts-dejavu-mono` and `fonts-urw-base35`, matching the CI visual job.
After `pnpm build && pnpm docs:build`, update them with
`pnpm --filter @pterosaurscannotfly/docs exec playwright test e2e/visual.spec.ts --update-snapshots`.
For fast local feedback after docs changes, `pnpm test:e2e:smoke` runs the tagged smoke subset
against the exported site; full `pnpm test:e2e` remains the CI merge gate.

## License

[MIT](LICENSE)
