# Verification

Canonical verification matrix and command table for bdesign. [`AGENTS.md`](../AGENTS.md) routes
here, and repository gates (`pnpm check`, `pnpm lint`, `pnpm test`, builds and e2e) remain the
source of truth.

## Command table

| Tier | Command               | Contents                                                                                                                                                                                                                             | Target           | When                                                                                           |
| ---- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- | ---------------------------------------------------------------------------------------------- |
| T0   | `pnpm verify:edit`    | Changed-file fast loop: ESLint with `--cache` on changed TS/JS/MJS files (including the repo-local bdesign rules), Prettier check on changed supported files, and per-file CSS/TSX rules. `--staged` limits the set to staged files. | <5–10 s          | After every edit; `pnpm verify:edit --staged` in the future pre-commit hook (lands in Unit B). |
| T1   | `pnpm verify:fast`    | T0 plus affected package checks, unit tests and typecheck from the path→group mapping below; unmapped paths run `pnpm check` instead of skipping.                                                                                    | ~20–60 s typical | Before committing or pushing a change.                                                         |
| T2   | `pnpm verify:pr`      | `pnpm lint`, `pnpm format:check`, `pnpm check`, `pnpm test`, `pnpm build`, `pnpm docs:build` (full static/build; no e2e). CI `check` runs the same commands.                                                                         | Minutes          | Before opening or updating a pull request.                                                     |
| T3   | `pnpm verify:release` | T2 plus `pnpm test:e2e` and `pnpm test:architecture`. The release-only `pnpm seo:gate --validator-ssh <host>` needs a reachable validator host and is documented below.                                                              | Longer           | Before tagging a release.                                                                      |

## Change-path → checks

`pnpm verify:edit` (T0) runs for every change. `pnpm verify:fast` (T1) adds the targeted checks
in the table; every change also needs T2 before a PR and the CI full gate before merge.

| Changed path                                                                                                                                                                      | T1 additions in `pnpm verify:fast`                                                                                                                                                                                                               | Required beyond T1                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `DESIGN.md`, `packages/tokens/**`                                                                                                                                                 | `pnpm lint:design` when `DESIGN.md` changed; `pnpm --filter @pterosaurscannotfly/bdesign run check` and `run test`; `pnpm --filter @pterosaurscannotfly/bdesign-react run check` (token-consumer typecheck).                                     | T2; CI visual/e2e when tokens change rendered output.                                                 |
| `packages/react/**`                                                                                                                                                               | `pnpm --filter @pterosaurscannotfly/bdesign-react run check` (component contract + typecheck) and `run test` (unit/axe).                                                                                                                         | T2 (includes docs registry freshness); CI full e2e for visual, motion and typography changes.         |
| `apps/docs/**`                                                                                                                                                                    | `pnpm --filter @pterosaurscannotfly/docs run check`, `run check:translations`, `run test:seo`.                                                                                                                                                   | T2 (`pnpm docs:build` covers static export, Pagefind and postbuild); CI full e2e for UI/copy changes. |
| `scripts/**`, `tools/**`, `docs/architecture/**`, `.github/**`, `eslint.config.mjs`, `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.prettierignore`, `.gitignore` | Gate unit tests (`node --test scripts/check-context.test.mjs scripts/check-design-norms.test.mjs scripts/verify.test.mjs tools/eslint-plugin-bdesign/rules.test.mjs`); `pnpm lint` when `tools/**` or `eslint.config.mjs` changed; `pnpm check`. | T2; `pnpm test:architecture` when `docs/architecture/**` changes.                                     |
| Anything else (root docs, changesets, unrecognized paths)                                                                                                                         | `pnpm check` (honest fallback; nothing is silently skipped).                                                                                                                                                                                     | T2.                                                                                                   |

## Definition of done

- **Local loop:** run T0 (`pnpm verify:edit`, or `pnpm verify:edit --staged` in the future
  pre-commit hook) after each edit, and T1 (`pnpm verify:fast`) before committing or pushing.
- **PR:** run T2 (`pnpm verify:pr`). A pull request is ready only when T2 passes locally and CI
  runs the full gate.
- **Merge:** requires CI green, including the `check` job (T2 commands) and the `visual` job
  (`pnpm build`, `pnpm docs:build`, `pnpm test:e2e`). Do not use `test.skip` to get a green run;
  fix the source, never the gate.
- **Release:** run T3 (`pnpm verify:release`, which includes e2e and architecture) plus the
  release-only `pnpm seo:gate --validator-ssh <host>` (or `SEO_VALIDATOR_SSH=<host>`) against a
  reachable validator host. The full empirical SEO/GEO gate (G1–G7, including lab CWV) is not run
  on shared runners and no host is hardcoded.

## Rule → gate mapping

The per-file TS/TSX rules moved from `scripts/check-context.mjs` to the repo-local ESLint plugin in
`tools/eslint-plugin-bdesign/`, wired in `eslint.config.mjs` over `packages/react/src`,
`apps/docs/app`, `apps/docs/components` and `apps/docs/lib` (generated docs files skipped). Rule
messages state the rule id, the reason (`DESIGN.md` or this matrix) and the concrete fix; tests in
`tools/eslint-plugin-bdesign/rules.test.mjs` run in `pnpm test`.

| Rule (`bdesign/...`)   | Rejects                                                                                                                                  | Enforced by                    | Repository gates that remain canonical                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `no-primitive-utility` | `*-primitive-*` utilities in TS/TSX source                                                                                               | ESLint (`pnpm lint`, T0/T1/T2) | `.css` scans in `pnpm check` (`scripts/check-context.mjs`); `packages/react/scripts/check-components.mjs`  |
| `no-raw-typography`    | Raw typography utilities in string/template literals and literal inline style typography declarations                                    | ESLint (`pnpm lint`, T0/T1/T2) | `.css` utility and declaration scans in `pnpm check` (`scripts/check-context.mjs`); `DESIGN.md` Typography |
| `transition-property`  | `transition-[...,transform]` and `transition-colors` paired with opacity/translate/scale/rotate state utilities (disabled states exempt) | ESLint (`pnpm lint`, T0/T1/T2) | `.css` scans in `pnpm check` (`scripts/check-context.mjs`)                                                 |
| `reduced-motion`       | Component files under `packages/react/src/components/` using `data-[starting-style]:` without reduced-motion neutralisers                | ESLint (`pnpm lint`, T0/T1/T2) | `apps/docs/e2e/motion.spec.ts` behavioural gate (T3 / CI visual)                                           |

CSS declaration scans and repository/context checks (AGENTS budget and CLAUDE import, docs links
and orphan docs, dead scripts, architecture freshness) stay in `scripts/check-context.mjs`;
`scripts/check-design-norms.mjs` keeps the design-norm rules. The plugin mirrors those gates for
fast feedback and never replaces them.

## Hooks and CI

- The pre-commit hook lands in Unit B; it will call `pnpm verify:edit --staged` on staged files.
  The edit tier already accepts `--staged` and selects only staged additions/modifications.
- `.github/workflows/check.yml` is unchanged in this unit: the `check` job runs `pnpm check`,
  `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm build` and `pnpm docs:build` (T2); the
  `visual` job builds the docs site and runs `pnpm test:e2e`.
- `pnpm seo:gate` is release-only and needs a reachable validator host
  (`--validator-ssh <host>` or `SEO_VALIDATOR_SSH`); it is not hardcoded and is not run by
  `verify:release` or shared CI.

## Modern Web Guidance

Mandatory before writing or changing HTML, CSS or client-side JavaScript: search, then retrieve
the relevant guide before implementing.

```bash
npx -y modern-web-guidance@latest search "<2-5 word capability>"
npx -y modern-web-guidance@latest retrieve "<guide-id>"
```

Adapt vanilla guidance to React without dropping the modern feature; read in full any guide that
writes a temporary file. Baseline Widely available features need no fallback; otherwise follow the
guide's fallback (prefer native alternatives or a small custom fallback; ask before adding polyfill
dependencies). Setup commands and harness paths are in [`docs/README.md`](README.md#skills); the
mandatory rule stays in [`AGENTS.md`](../AGENTS.md).
