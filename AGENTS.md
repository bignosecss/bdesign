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

## Verification

[docs/verification.md](docs/verification.md) is the canonical verification matrix, command table,
change-path checks and rule-to-gate mapping. Run `pnpm verify:edit` (T0; `--staged` for staged
files) after every edit, `pnpm verify:fast` (T1) before committing or pushing, `pnpm verify:pr`
(T2) before a PR, and `pnpm verify:release` (T3) before a release. A change is done when T0/T1 pass
locally, T2 passes before the PR, CI full gate including full e2e passes before merge, and release
adds `pnpm seo:gate --validator-ssh <host>` with a reachable validator host. Never use `test.skip`
to get a green run; when a gate fails, fix the source, never the gate.

## Invariants

- `DESIGN.md` is the only token source. Never hand-edit `packages/tokens/src/*`; edit `DESIGN.md`
  and run `pnpm build`.
- Generated docs files `apps/docs/lib/registry.ts`, `demo-map.ts` and `pattern-registry.ts` are
  refreshed with `pnpm --filter @pterosaurscannotfly/docs registry`; never hand-edit them.
- Components expose roles (`variant`, `size`, `tone`, `state`), never style props such as `color`,
  `padding` or `fontSize` declared on `*Props`; inherited HTML attributes are not checked.
- Every component directory ships `Component.tsx`, `Component.meta.json`, `Component.demo.tsx`,
  `Component.test.tsx`, `index.ts`; metadata and source agree in both directions.
- Consume colors, typography and motion through semantic or component tokens and bdesign role
  utilities; never use raw colors (`#hex`, `rgb()`, `hsl()`, `oklch()`) in app or component source.
  The per-file Tailwind rules — primitive utilities, raw typography, Tailwind v4 transition
  properties and `prefers-reduced-motion` neutralisers — live in the repo-local ESLint plugin
  (`pnpm lint`) and the `.css` scans in `pnpm check`; see [docs/verification.md](docs/verification.md).
- Durable docs belong in the [docs map](docs/README.md), one fact per home. Plans, phase reports
  and status notes stay in git history and issues, not in tracked docs.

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
