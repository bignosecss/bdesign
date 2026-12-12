# bdesign

An independent, verifiable, self-documenting design system.

`DESIGN.md` is the single source of truth. It compiles to CSS custom properties, a Tailwind v4
theme bridge, machine-readable JSON and TypeScript token types. Semantic React components and a
documentation site built with those same components complete the system.

## Layout

```text
bdesign/
├── DESIGN.md                     single source of truth (tokens + usage prose)
├── packages/
│   ├── tokens/                   @bignosecss/bdesign
│   │   ├── scripts/build.mjs     DESIGN.md -> CSS / JSON / d.ts
│   │   ├── scripts/check.mjs     structure, parity, contrast, prose, freshness
│   │   └── src/                  generated (committed)
│   └── react/                    @bignosecss/bdesign-react
│       ├── src/components/       component + meta.json + demo + test + index
│       ├── scripts/check-components.mjs
│       └── dist/                 ESM + d.ts + compiled styles.css
└── apps/docs/                    @bignosecss/docs (Next.js, static export)
```

## Commands

```bash
pnpm install
pnpm build          # tokens, then the React package (JS + compiled CSS)
pnpm check          # tokens, component contracts, docs registry, links, raw colors
pnpm test           # token round-trip + 50 component tests (vitest + axe)
pnpm docs:dev       # documentation site on localhost:3000/bdesign/
pnpm docs:build     # static export + Pagefind index in apps/docs/out
pnpm test:e2e       # Playwright visual regression (requires a built docs site)
```

## Token pipeline

1. `DESIGN.md` holds three layers: primitives, semantic roles (light/dark, identical names) and
   component tokens, plus a legacy alias map.
2. `build.mjs` resolves `{colors.*}` references, converts every color to OKLCH and asserts each
   value round-trips to its authored sRGB hex exactly.
3. `check.mjs` regenerates in memory and fails on stale files, missing dark roles, missing prose,
   or a contrast pair below WCAG AA (4.5:1 text, 3:1 UI).
4. Generated files are committed so consumers on a git tag do not need the build toolchain.

## Components

v0.1 ships 17 components:

- Typography: `Text`, `Heading`
- Actions: `Button`, `IconButton`
- Forms: `Field`, `Input`, `Textarea`, `Select`
- Content: `Card`, `Badge`, `Chip`, `Avatar`, `Dot`
- Navigation: `Tabs`, `Menu`
- Overlays: `Dialog`
- Feedback: `Toast`

Each directory contains the implementation, a `meta.json` usage contract, a demo rendered in the
docs, a test with an axe assertion, and an `index.ts`. `check-components.mjs` enforces the contract.

## Distribution

Consumers import one stylesheet and the package; Tailwind is not required:

```tsx
import "@bignosecss/bdesign-react/styles.css";
import { Button } from "@bignosecss/bdesign-react";
```

v0.1 is consumed by git tag, not npm. See `DECISIONS.md` for deviations from `ARCHITECTURE.md`
and the Base UI adaptations.
