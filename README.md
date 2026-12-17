# bdesign

**A small, verifiable, self-documenting design system for product interfaces.**
Semantic tokens, role-based React components, and a documentation site built with the system itself.

English · [简体中文](README.zh-CN.md)

[![Docs](https://img.shields.io/badge/docs-live-8c4382?style=flat-square)](https://bignosecss.github.io/bdesign/)
[![check](https://github.com/bignosecss/bdesign/actions/workflows/check.yml/badge.svg)](https://github.com/bignosecss/bdesign/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![release](https://img.shields.io/github/v/tag/bignosecss/bdesign?label=release)](https://github.com/bignosecss/bdesign/tags)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/architecture/exports/bdesign-architecture-loop-dark.gif" />
  <img src="docs/architecture/exports/bdesign-architecture-loop-light.gif" width="880" alt="Animated isometric diagram of bdesign: DESIGN.md compiles through tokens build.mjs into styles.css, tailwind.css, tokens.json and tokens.d.ts; check.mjs verifies lint, contrast, parity and freshness; components rise on the bdesign-react shelf; the dogfooded docs screen fills; Changesets publishes both packages to npm." />
</picture>

_How bdesign works — a 10 s loop. [Interactive page](docs/architecture/index.html) (Auto / Light / Dark, pause, reduced motion) · [light MP4](docs/architecture/exports/bdesign-architecture-light.mp4) · [dark MP4](docs/architecture/exports/bdesign-architecture-dark.mp4) · [how the drawing is made](docs/architecture/README.md)._

## Why bdesign

- **One source of truth.** [`DESIGN.md`](DESIGN.md) follows the open
  [DESIGN.md format](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md):
  markdown prose plus YAML tokens. CSS, a Tailwind bridge, JSON and TypeScript types are generated
  from it, and the gate fails when they drift.
- **Semantic components.** Components expose roles (`variant`, `size`, `tone`, `state`), never
  `color`, `padding` or `fontSize`. Every color comes from a semantic or component token.
- **Verifiable.** One `pnpm check` validates structure, light/dark parity, WCAG contrast, prose
  coverage, generated-file freshness, component contracts and the official DESIGN.md linter.
- **Dogfooded.** The documentation site is built with bdesign components and tokens. The site
  defaults to the system color scheme and can be switched to light or dark.

## Documentation

**<https://bignosecss.github.io/bdesign/>**

Foundations generated from `tokens.json`, one page per component with usage rules, live demos,
TypeScript-derived props tables, tokens used, accessibility notes and a correct/incorrect example.
Search is static (Pagefind) and works offline after load.

## Packages

| Package                                       | Contents                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| [`@bignosecss/bdesign`](packages/tokens)      | Design tokens: `styles.css`, `tailwind.css`, `tokens.json`, `tokens.d.ts` |
| [`@bignosecss/bdesign-react`](packages/react) | 22 React components, ESM + types + compiled `styles.css`                  |
| [`@bignosecss/docs`](apps/docs)               | The documentation site (private, not published)                           |

Both published packages share one version and are released together with Changesets.

## Quick start

v0.3 is consumed from this repository; it is not on npm yet. Node >= 22 and pnpm 12 are required.

### Use it in an app

```bash
git clone https://github.com/bignosecss/bdesign.git
cd bdesign
pnpm install
pnpm build

pnpm --filter @bignosecss/bdesign pack --pack-destination /tmp/bdesign
pnpm --filter @bignosecss/bdesign-react pack --pack-destination /tmp/bdesign
```

Then install the two tarballs in your app:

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

Tailwind is not required. If you want token utilities in your own code, also import
`@bignosecss/bdesign/tailwind.css` after `@import "tailwindcss"`.

### Work on the system

```bash
pnpm install
pnpm dev            # docs at http://localhost:3000/bdesign/ (alias for docs:dev)
pnpm check          # tokens, component contracts, docs, official DESIGN.md lint
pnpm test           # token round-trip + 99 component tests (vitest + axe)
pnpm docs:build     # static export + Pagefind index in apps/docs/out
pnpm test:e2e       # Playwright visual regression (requires a built docs site)
```

## Components

| Category     | Components                                                                                                                                                                                                                                                                                                                        |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typography   | [Text](https://bignosecss.github.io/bdesign/components/text/) · [Heading](https://bignosecss.github.io/bdesign/components/heading/)                                                                                                                                                                                               |
| Actions      | [Button](https://bignosecss.github.io/bdesign/components/button/) · [IconButton](https://bignosecss.github.io/bdesign/components/icon-button/)                                                                                                                                                                                    |
| Forms        | [Field](https://bignosecss.github.io/bdesign/components/field/) · [Input](https://bignosecss.github.io/bdesign/components/input/) · [Textarea](https://bignosecss.github.io/bdesign/components/textarea/) · [Select](https://bignosecss.github.io/bdesign/components/select/)                                                     |
| Content      | [Card](https://bignosecss.github.io/bdesign/components/card/) · [Badge](https://bignosecss.github.io/bdesign/components/badge/) · [Chip](https://bignosecss.github.io/bdesign/components/chip/) · [Avatar](https://bignosecss.github.io/bdesign/components/avatar/) · [Dot](https://bignosecss.github.io/bdesign/components/dot/) |
| Navigation   | [Tabs](https://bignosecss.github.io/bdesign/components/tabs/) · [Menu](https://bignosecss.github.io/bdesign/components/menu/)                                                                                                                                                                                                     |
| Overlays     | [Dialog](https://bignosecss.github.io/bdesign/components/dialog/)                                                                                                                                                                                                                                                                 |
| Conversation | [Chat](https://bignosecss.github.io/bdesign/components/chat/) · [ChatMessageRail](https://bignosecss.github.io/bdesign/components/chat-message-rail/) · [AskUserQuestion](https://bignosecss.github.io/bdesign/components/ask-user-question/)                                                                                     |
| Feedback     | [Progress](https://bignosecss.github.io/bdesign/components/progress/) · [Skeleton](https://bignosecss.github.io/bdesign/components/skeleton/) · [Toast](https://bignosecss.github.io/bdesign/components/toast/)                                                                                                                   |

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
  React components (cva + tokens)  →  dist ESM + d.ts + compiled styles.css
        ↓
  docs site (Next.js static export, generated from meta + tokens)
```

`check.mjs` regenerates every output in memory and compares it with disk. It also enforces
identical light/dark role sets, a WCAG contrast matrix (4.5:1 text, 3:1 UI), prose for every
semantic role, and no raw colors in docs. `check-components.mjs` requires metadata, a demo, a test
and an index for every component, verifies that documented variants match the source exactly, and
verifies that every listed token exists.

## Repository guide

- [`DESIGN.md`](DESIGN.md) — the design system specification and token source.
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — architecture decisions and phases.
- [`DECISIONS.md`](DECISIONS.md) — implementation decisions and known constraints.
- [`CHANGELOG.md`](CHANGELOG.md) — release history.

## Contributing

A component is a directory under `packages/react/src/components/` with five files: implementation,
`meta.json`, demo, test and index. Add the directory, run `pnpm check && pnpm test`, then
`pnpm docs:build`. If you change a token, edit `DESIGN.md` and run `pnpm build`; never edit
generated files.

Visual tests use the system Chrome on macOS. Update snapshots with
`pnpm --filter @bignosecss/docs exec playwright test --update-snapshots`.

## License

[MIT](LICENSE)
