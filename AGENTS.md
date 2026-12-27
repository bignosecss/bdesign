# bdesign — agent instructions

Single source of truth for coding agents. `CLAUDE.md` imports this file; edit it once. Deeper docs,
decisions and skills live in [docs/README.md](docs/README.md).

## Repository map

- `DESIGN.md` — normative design spec and the only token source.
- [docs/prose-standard.md](docs/prose-standard.md) — prose standard for docs, JSDoc, comments and
  metadata.
- `packages/tokens` — compiles `DESIGN.md` into `styles.css`, `tailwind.css`, `tokens.json` and
  `tokens.d.ts`.
- `packages/react` — React components (`@pterosaurscannotfly/bdesign-react`) built on Base UI.
- `apps/docs` — Next.js static documentation site (root export at
  https://bdesign.bignose.xyz/). `apps/docs/AGENTS.md`, maintained by Next.js, applies inside it.

## Commands

| Command                   | What it proves                                                                      |
| ------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm check`              | tokens, components, docs, registry, translations, context hygiene, DESIGN lint      |
| `pnpm check:translations` | locale parity, no TODO_EN, English demos, no CJK on English HTML                    |
| `pnpm test`               | token round-trip, component unit/axe tests, registry CLI smoke, SEO gate tests      |
| `pnpm build`              | publishable package builds plus packed artifact verification                        |
| `pnpm docs:build`         | static docs, Pagefind, bilingual parity, postbuild out/r registry check             |
| `pnpm test:e2e`           | Playwright visual, motion and typography regression tests (needs a built docs site) |
| `pnpm test:architecture`  | architecture, page freshness, exports (`ffprobe`; re-render: Chrome + `ffmpeg`)     |
| `pnpm seo:gate`           | local export empirical SEO/GEO gate: G1–G7 incl. lab CWV and schema validation      |
| `pnpm lint`               | ESLint                                                                              |
| `pnpm format:check`       | Prettier                                                                            |

A change is not finished until every command above passes. Do not use `test.skip` to get a green
run.

## Invariants

`pnpm check` enforces most of these; when it fails, fix the source, never the gate.

- `DESIGN.md` is the only token source. Never hand-edit `packages/tokens/src/*`; edit `DESIGN.md`
  and run `pnpm build`.
- Generated docs files `apps/docs/lib/registry.ts`, `demo-map.ts` and `pattern-registry.ts` are
  refreshed with `pnpm --filter @pterosaurscannotfly/docs registry`; never hand-edit them.
- Components expose roles (`variant`, `size`, `tone`, `state`), never style props such as `color`,
  `padding` or `fontSize` declared on `*Props`; `pnpm check` rejects those (inherited HTML attributes
  are not checked). Never use raw colors (`#hex`, `rgb()`, `hsl()`, `oklch()`) or primitive utilities
  in app or component source; use semantic or component tokens.
- Every component directory ships `Component.tsx`, `Component.meta.json`, `Component.demo.tsx`,
  `Component.test.tsx`, `index.ts`; metadata and source agree in both directions (`pnpm check`
  cross-checks `variant`, `size`, `tone`).
- Durable docs belong in the [docs map](docs/README.md), one fact per home. Plans, phase reports
  and status notes stay in git history and issues, not in tracked docs.

## Tailwind v4 motion rules

- Tailwind v4 compiles `scale-*`, `translate-*`, `rotate-*` to independent `scale`, `translate`,
  `rotate` properties, not `transform`. Name the property that changes
  (`transition-[opacity,scale]`, `transition-[opacity,translate]`); `transition-[opacity,transform]`
  animates nothing.
- Every overlay (`Menu`, `Select`, `Dialog`, `Toast`) and anything using `data-[starting-style]`
  must honour `prefers-reduced-motion: reduce`: add `motion-reduce:transition-none` and neutralise
  `data-[starting-style]` scale/translate/opacity so it appears/disappears without fade or
  transform. `apps/docs/e2e/motion.spec.ts` is the behavioural regression gate; `pnpm check`
  statically checks the transition property and reduced-motion classes.

## Modern Web Guidance

Mandatory before writing or changing HTML, CSS or client-side JavaScript: search, then retrieve the
relevant guide before implementing.

```bash
npx -y modern-web-guidance@latest search "<2-5 word capability>"
npx -y modern-web-guidance@latest retrieve "<guide-id>"
```

Adapt vanilla guidance to React without dropping the modern feature; read in full any guide that
writes a temporary file. Baseline Widely available features need no fallback; otherwise follow the
guide's fallback (prefer native alternatives or a small custom fallback; ask before adding polyfill
dependencies).

The skill is an installed, git-ignored artifact; setup commands, harness paths and offline
verification are in [docs/README.md](docs/README.md#skills).
