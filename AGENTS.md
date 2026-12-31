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
- `apps/docs` — Next.js static docs site (bdesign.bignose.xyz); its `AGENTS.md` applies inside it.
- `templates/<slug>` — standalone apps importing the published package entry; `pnpm docs:build` embeds them into docs.

## Verification

[docs/verification.md](docs/verification.md) is the canonical matrix, command table, hook/CI
contract and rule-to-gate mapping. Run `pnpm verify:edit` (T0; `--staged` for staged files) after
every edit, `pnpm verify:fast` (T1) before committing or pushing, `pnpm verify:pr` (T2) before a PR,
and `pnpm verify:release` (T3) before a release. `pnpm hooks:install` enables the native pre-commit
hook; CI is authoritative. A change is done when T0/T1 pass locally, T2 passes before the PR, and
CI's full gate including full e2e passes before merge; release adds
`pnpm seo:gate --validator-ssh <host>`. Never use `test.skip` to get
a green run; when a gate fails, fix the source, never the gate.

## Invariants

- `DESIGN.md` is the only token source. Never hand-edit `packages/tokens/src/*`; edit `DESIGN.md`
  and run `pnpm build`.
- Generated docs files under `apps/docs/lib/` and `apps/docs/content/generated/` are refreshed
  with `pnpm --filter @pterosaurscannotfly/docs registry`; never hand-edit them (list in `docs/README.md`).
- Every component directory ships `Component.tsx`, `Component.meta.json`, `Component.demo.tsx`,
  `Component.demo.en.tsx`, `Component.test.tsx`, `index.ts`; metadata satisfies
  `packages/react/scripts/meta.schema.json` and agrees with source in both directions.
- Component exports are flat named exports only: root bare `Name`, parts `NamePart`, hooks `use*`;
  no namespace objects or legacy `*Root` aliases (DECISIONS D48, `pnpm eval:api-shape`).
- Consume colors, typography and motion through semantic or component tokens; per-file TS/TSX rules
  live in the repo-local ESLint plugin (`pnpm lint`), with the rule-to-gate map in
  [docs/verification.md](docs/verification.md).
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
