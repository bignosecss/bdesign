# Verification

Canonical verification matrix, command table, hook/CI contract and rule-to-gate mapping for
bdesign. [`AGENTS.md`](../AGENTS.md) routes here, and repository gates (`pnpm check`, `pnpm lint`,
`pnpm test`, builds and e2e) remain the source of truth.

## Command table

| Tier  | Command               | Contents                                                                                                                                                                                                                                                                                                                                               | Target                      | When                                                                             |
| ----- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | -------------------------------------------------------------------------------- |
| T0    | `pnpm verify:edit`    | Changed-file fast loop: ESLint with `--cache` on changed TS/JS/MJS files (including all repo-local bdesign rules), Prettier check on changed supported files, and per-file CSS source rules. `--staged` limits the set to staged files and refuses a staged path that also has unstaged edits (so the hook checks the content that will be committed). | <5–10 s                     | After every edit; the pre-commit hook runs the `--staged` variant automatically. |
| T1    | `pnpm verify:fast`    | T0 plus affected package checks, unit tests and typecheck where the package has one, from the path→group mapping below; unmapped paths run `pnpm check` instead of skipping.                                                                                                                                                                           | ~20–60 s typical            | Before committing or pushing a change.                                           |
| T2    | `pnpm verify:pr`      | `pnpm lint`, `pnpm format:check`, `pnpm build`, `pnpm check`, `pnpm test`, `pnpm docs:build` (full static/build; no e2e). CI `check` and `build` jobs run the same commands plus `pnpm test:architecture` (with `ffmpeg`/`ffprobe` installed for its export checks).                                                                                   | Minutes                     | Before opening or updating a pull request.                                       |
| T3    | `pnpm verify:release` | T2 plus `pnpm test:e2e` and `pnpm test:architecture`. The release-only `pnpm seo:gate --validator-ssh <host>` needs a reachable validator host and is documented below.                                                                                                                                                                                | Longer                      | Before tagging a release.                                                        |
| Setup | `pnpm hooks:install`  | Sets `git config core.hooksPath .githooks` in the current clone or worktree so `.githooks/pre-commit` runs `node scripts/verify.mjs edit --staged`. No auto-install via `prepare`; CI is authoritative.                                                                                                                                                | Instant, once per clone     | After cloning, if you want the native pre-commit hook.                           |
| Smoke | `pnpm test:e2e:smoke` | Playwright `@smoke` subset against the exported `apps/docs/out` site: shell, docs component page, bilingual switch, redirects and sitemap routes. Full `pnpm test:e2e` selects every spec and stays the CI merge gate.                                                                                                                                 | ~20–40 s after a docs build | After `pnpm build && pnpm docs:build` and docs UI/copy/route changes; before T2. |
| E2E   | `pnpm test:e2e`       | Full Playwright suite against the exported `apps/docs/out` site: every spec under `apps/docs/e2e`, including the surface-ownership gate (`surface-ownership.spec.ts` + `surfaces.ts`), visual baselines, motion, a11y and smoke tests. Requires `pnpm build && pnpm docs:build` first.                                                                 | ~7 min after a docs build   | T3 (`verify:release`) and the CI `visual` merge gate.                            |
| Eval  | `pnpm eval:api-shape` | Explicit agent eval harness for the flat component export contract (D48): prompt scenarios in `evals/api-shape/scenarios/*.txt`, deterministic grader for a candidate worktree (`--candidate <dir> --scenario <id>`), and a negative-control self-test (`--self-test`, also run in `pnpm test`). Never calls a model; not a CI hard gate.              | Seconds                     | Explicitly before and after a live agent run on component API work.              |

## Change-path → checks

`pnpm verify:edit` (T0) runs for every change. `pnpm verify:fast` (T1) adds the targeted checks
in the table; every change also needs T2 before a PR, the local smoke e2e where docs UI is touched,
and the CI full gate before merge.

| Changed path                                                                                                                                                                                                  | T1 additions in `pnpm verify:fast`                                                                                                                                                                                                                                                            | Required beyond T1                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md`, `packages/tokens/**`                                                                                                                                                                             | `pnpm lint:design` when `DESIGN.md` changed; `pnpm --filter @pterosaurscannotfly/bdesign run check` and `run test`; `pnpm --filter @pterosaurscannotfly/bdesign-react run check` (token-consumer typecheck).                                                                                  | T2; CI visual/e2e when tokens change rendered output.                                                                                                       |
| `packages/react/**`                                                                                                                                                                                           | `pnpm --filter @pterosaurscannotfly/bdesign-react run check` (meta schema + component contract + typecheck), `run test` (unit/axe + meta schema tests), `pnpm --filter @pterosaurscannotfly/docs run check:translations` and root `pnpm check:context`.                                       | T2 (includes docs registry freshness); CI full e2e for visual, motion and typography changes.                                                               |
| `apps/docs/**`                                                                                                                                                                                                | `pnpm --filter @pterosaurscannotfly/docs run check`, `run check:translations`, `run test:registry`, `run test:search`, `run test:seo`; root `pnpm check:context`.                                                                                                                             | T2 (`pnpm docs:build` covers static export, Pagefind and postbuild); `pnpm test:e2e:smoke` after docs build locally; CI full e2e for UI/copy/route changes. |
| `templates/**`                                                                                                                                                                                                | `pnpm --filter @pterosaurscannotfly/bdesign-react run build` (the template typechecks against built package exports), `pnpm --filter @pterosaurscannotfly/template-ai-chat run check` (typecheck), `run test` (unit tests) and root `pnpm check:context`.                                     | T2; `pnpm docs:build` embeds the template; `templates.spec.ts` smoke/e2e for preview changes.                                                               |
| `scripts/**`, `tools/**`, `evals/**`, `.githooks/**`, `docs/architecture/**`, `.github/**`, `eslint.config.mjs`, `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.prettierignore`, `.gitignore` | Gate unit tests (`node --test scripts/check-context.test.mjs scripts/check-copy-contract.test.mjs scripts/verify.test.mjs tools/eslint-plugin-bdesign/rules.test.mjs`); `node evals/api-shape/run.mjs --self-test`; `pnpm lint` when `tools/**` or `eslint.config.mjs` changed; `pnpm check`. | T2; `pnpm test:architecture` when `docs/architecture/**` changes.                                                                                           |
| Anything else (root docs, changesets, unrecognized paths)                                                                                                                                                     | `pnpm check` (honest fallback; nothing is silently skipped).                                                                                                                                                                                                                                  | T2.                                                                                                                                                         |

## Definition of done

- **Local loop:** run T0 (`pnpm verify:edit`) after each edit; the native pre-commit hook runs the
  staged variant when installed with `pnpm hooks:install`. Run T1 (`pnpm verify:fast`) before
  committing or pushing.
- **PR:** run T2 (`pnpm verify:pr`). A pull request is ready only when T2 passes locally and CI
  runs the full gate.
- **Merge:** requires CI green across all jobs:
  - `check` — build and static checks (`pnpm build`, `pnpm check`, `pnpm lint`, `pnpm format:check`,
    `pnpm test`).
  - `build` — build and architecture gates (`pnpm build`, `pnpm docs:build`,
    `ffmpeg`/`ffprobe`, `pnpm test:architecture`).
  - `visual` — builds the docs site and runs full `pnpm test:e2e` (every spec, including the
    visual, motion, a11y and smoke tests) on Ubuntu 24.04 with pinned Chromium and fonts.

  Do not use `test.skip` to get a green run; fix the source, never the gate.

- **Release:** run T3 (`pnpm verify:release`, which includes full e2e and architecture) plus the
  release-only `pnpm seo:gate --validator-ssh <host>` (or `SEO_VALIDATOR_SSH=<host>`) against a
  reachable validator host. The full empirical SEO/GEO gate (G1–G7, including lab CWV) is not run
  on shared runners and no host is hardcoded.

## Rule → gate mapping

The per-file TS/TSX rules live in the repo-local ESLint plugin in
`tools/eslint-plugin-bdesign/`, wired in `eslint.config.mjs` over `packages/react/src`,
`apps/docs/app`, `apps/docs/components` and `apps/docs/lib` (generated docs files skipped for all
bdesign rules). Rule messages state the rule id, the reason (`DESIGN.md` or this matrix) and the
concrete fix; RuleTester fixtures in `tools/eslint-plugin-bdesign/rules.test.mjs` run in
`pnpm test`.

| Rule (`bdesign/...`)      | Rejects                                                                                                                                                                                                                                                                                                                                | Enforced by                                                                                             | Repository gates that remain canonical                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-legacy-namespace-api` | Removed dotted component namespace access (root followed by a part), legacy `*Root`/`*RootProps` aliases, and namespace construction via `Object.assign` or exported object literals in component source; messages name D48 and the flat replacement                                                                                   | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `packages/react/scripts/check-components.mjs` AST contract (flat exports, `Name`/`NamePart` naming, `meta.parts`, index/root barrels, active-file legacy scan with explicit historical exemptions) and fixture tests in `check-components.test.mjs`; `apps/docs/scripts/check-docs.mjs` active-content and generated registry/demo scans; registry test in `gen-shadcn-registry.test.mjs`; `pnpm eval:api-shape`. |
| `no-raw-color`            | Raw `#hex`, `rgb()`, `rgba()`, `hsl()`, `hsla()` and `oklch()` colors in TS/TSX source                                                                                                                                                                                                                                                 | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | Docs CSS raw-color scan and brand SVG token-value check in `apps/docs/scripts/check-docs.mjs`; generated docs files (`lib/registry.ts`, `lib/demo-map*.ts`, `lib/pattern-*.ts`) are skipped for bdesign rules; `registry.ts` holds documented counter-examples.                                                                                                                                                   |
| `no-primitive-utility`    | `*-primitive-*` utilities in TS/TSX source                                                                                                                                                                                                                                                                                             | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `.css` scans in `pnpm check` (`scripts/check-context.mjs`).                                                                                                                                                                                                                                                                                                                                                       |
| `no-raw-typography`       | Raw typography utilities in string/template literals and literal inline style typography declarations                                                                                                                                                                                                                                  | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `.css` utility and declaration scans in `pnpm check` (`scripts/check-context.mjs`); `DESIGN.md` Typography.                                                                                                                                                                                                                                                                                                       |
| `no-style-props`          | Style props (`color`, `padding`, `fontSize`, `margin*`, `background`/`backgroundColor`, etc.) declared directly on `*Props` types in `packages/react/src/components/<Name>/<Name>.tsx`; inherited HTML attributes are not checked                                                                                                      | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `DESIGN.md` Components; `check-components.mjs` keeps metadata/source parity and token checks.                                                                                                                                                                                                                                                                                                                     |
| `control-shape`           | `rounded-*` overrides on `Button`/`IconButton` and raw `<button>` radius other than `rounded-full` unless marked `data-shape="surface"`; TSX under `packages/react/src`, `apps/docs/app`, `apps/docs/components`                                                                                                                       | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `DESIGN.md` Shapes.                                                                                                                                                                                                                                                                                                                                                                                               |
| `ai-streaming`            | `StreamingText` `typewriter`/`caret` variants, stale `caret` attributes on `Markdown`/`StreamingText`, `Reasoning` without `streaming={false}`, and truthy `Terminal` streaming in AI Pattern demos and templates (`apps/docs/components/pattern-demos/ai-*.demo*.tsx`, `templates/*/src/**/*.tsx`)                                    | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `DESIGN.md` Motion & Micro-interaction.                                                                                                                                                                                                                                                                                                                                                                           |
| `transition-property`     | `transition-[...,transform]` and `transition-colors` paired with opacity/translate/scale/rotate state utilities (disabled states exempt)                                                                                                                                                                                               | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `.css` scans in `pnpm check` (`scripts/check-context.mjs`).                                                                                                                                                                                                                                                                                                                                                       |
| `reduced-motion`          | Component files under `packages/react/src/components/` using `data-[starting-style]:` without reduced-motion neutralisers                                                                                                                                                                                                              | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `apps/docs/e2e/motion.spec.ts` behavioural gate (T3 / CI visual).                                                                                                                                                                                                                                                                                                                                                 |
| `composer-lane`           | Docs `Chat` overlay composers that do not render the shared `ComposerLane` directly (`apps/docs/components/**/*.tsx`); rejects bespoke opaque lane wrappers that cover transcript text above the composer shell                                                                                                                        | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `packages/react/src/components/ComposerLane/ComposerLane.tsx` and `.bds-composer-lane` in `packages/react/src/chat.css`; docs render the package lane in the showcase and pattern demos; `ai-patterns.spec.ts` and `templates.spec.ts` assert lane transparency and clearance.                                                                                                                                    |
| `demo-preview-slot`       | `DemoPreview` preview `TabsContent` missing its keyed full-width slot wrapper (`flex w-full min-w-0 justify-center [&>*]:min-w-0`), which would collapse `w-full` / `max-w-*` demos back to content width                                                                                                                              | ESLint (`pnpm lint`, T0/T1/T2)                                                                          | `apps/docs/e2e/demo-preview.spec.ts` asserts every preview slot spans the panel and max-width demo roots fill up to their bound; `apps/docs/e2e/ai-patterns.spec.ts` asserts stage width fills the slot and stays stable while streaming.                                                                                                                                                                         |
| `surface-ownership`       | Nested rounded surfaces repeating their parent's surface (for example workspace member rows or the selected DESIGN.md reader section on `surface.raised`), opaque frames/panes that neither inherit nor fill one surface edge to edge, and demo code panels painted with a different surface than their frame — in light and dark mode | Playwright `apps/docs/e2e/surface-ownership.spec.ts` with shared helpers in `apps/docs/e2e/surfaces.ts` | `DESIGN.md` Elevation & Depth (Surface ownership) and Colors surface roles; `apps/docs/e2e/demo-preview.spec.ts`, `landing.spec.ts` and `docs.spec.ts` repeat the frame, member-row and reader assertions in both modes; full `pnpm test:e2e` (T3 `verify:release` and CI `visual` job), with `pnpm test:e2e:smoke` for affected docs routes.                                                                     |

Repository checks that stay outside ESLint:

- `scripts/check-context.mjs` — `AGENTS.md` byte budget (≤3500) and CLAUDE import, docs-map links
  and orphan docs, dead scripts, README component-table coverage in both locales, template docs
  component lists matching actual package imports, `.css` primitive/typography/transition scans,
  and architecture page freshness.
- `packages/react/scripts/check-components.mjs` — component file contract (implementation,
  metadata, demo, test and index; the English demo sibling is enforced separately by
  `apps/docs/scripts/check-translations.mjs`), JSON Schema metadata validation against
  `packages/react/scripts/meta.schema.json` via `meta-schema.mjs` (tested by
  `packages/react/scripts/meta-schema.test.mjs`), meta/source variant parity in both directions,
  default and token resolution, example variants, package exports, flat component export contract
  (D48: TypeScript AST rejects `Object.assign`/object-literal namespace exports and default exports,
  enforces flat `Name`/`NamePart`/`use*`/`*variants` naming, verifies `meta.parts` matches the
  public flat parts through the component index and root barrel, scans active files for legacy
  namespace syntax with explicit historical exemptions, and has negative fixture tests in
  `packages/react/scripts/check-components.test.mjs`), and native Base UI composition.
- `apps/docs/scripts/check-docs.mjs` — generated registry/demo-map freshness, flat component API
  content checks (D48: rejects legacy namespace syntax in active `content/{en,zh-CN}/*.json`,
  generated registry meta/demo content, and generated demo/pattern files), shadcn registry
  schema/graph/styles, docs CSS raw colors, brand SVG hex values and mark geometry, routes/links,
  changelog content, resources nav, verification command table and AGENTS routing, quick-start
  links, Pagefind scope, redirect manifest/nginx snippet and the AI patterns manifest.
- `packages/tokens/test/tokens.test.mjs` — tokens-neutral assertions run by `pnpm --filter @pterosaurscannotfly/bdesign run test` (T1/T2, `pnpm test`): every neutral role (surfaces, content, borders, `decoration.grid`) is zero-chroma gray (r = g = b), `content.primary` keeps ≥ 13:1 in light and ≥ 9.5:1 in dark on every surface, `content.navigation` keeps its exact page and worst-surface floors, `content.tertiary` stays AA on page/default, `border.control` is ≥ 4:1 on `surface.default`, and `decoration.grid` is the 32% mix of `border.default` over `surface.page`; `packages/tokens/scripts/check.mjs` keeps the full light/dark contrast matrix and parity green.
- `pnpm eval:api-shape` — explicit deterministic grader for a candidate worktree against the
  scenario prompts in `evals/api-shape/`; `--self-test` builds flat and legacy fixtures and proves
  the grader passes flat candidates and fails a legacy-API candidate. The self-test runs in
  `pnpm test`; the live agent run is explicit, has no model call in CI, and is documented in
  [`evals/api-shape/README.md`](../evals/api-shape/README.md).

## Hooks and CI

- `.githooks/pre-commit` is a POSIX shell script that resolves the worktree root with
  `git rev-parse --show-toplevel` and runs `node scripts/verify.mjs edit --staged`. `pnpm hooks:install`
  sets `git config core.hooksPath .githooks`; there is no pre-push or heavy hook, no Husky/lefthook
  dependency, no auto-install via `prepare`, and hooks work from linked worktrees. `--staged` checks
  whole-file working-tree content for staged paths and refuses a path that also has unstaged edits,
  so partial staging cannot hide a violation; CI remains authoritative. The ESLint cache key hashes
  the config, plugin sources, `package.json` and `pnpm-lock.yaml`.
- `.github/workflows/check.yml` splits work into parallel jobs: `check` (build first so the template
  typechecks against package exports, then `pnpm check`, `pnpm lint`, `pnpm format:check`,
  `pnpm test`), `build` (`pnpm build`, `pnpm docs:build`,
  `ffmpeg` install, `pnpm test:architecture`) and `visual` (docs build plus full `pnpm test:e2e` on Ubuntu 24.04 with
  pinned Chromium/fonts, uploading `apps/docs/test-results` on failure). Every job installs with the
  frozen lockfile and pnpm cache.
- `pnpm seo:gate` is release-only and needs a reachable validator host (`--validator-ssh <host>` or
  `SEO_VALIDATOR_SSH`); it is not hardcoded and is not run by `verify:release` or shared CI.

## Manual background SEO gate

`pnpm seo:gate:bg` is a manual, on-demand background wrapper around the full `pnpm seo:gate` run
(docs build + URL audit + CWV; never defaults to `--skip-build` or skips CWV). It is not a
verification tier: do not call it from T0–T3 or CI, and do not install a timer or systemd unit for
it.

```bash
# Full run at the current checkout HEAD
SEO_VALIDATOR_SSH=seoul-derp pnpm seo:gate:bg
# Pin a locally resolvable ref (fetch origin/main first) and pass the host explicitly
pnpm seo:gate:bg --ref origin/main --validator-ssh seoul-derp
# Show the resolved plan without creating directories, locks or a worktree
pnpm seo:gate:bg --dry-run --validator-ssh seoul-derp
```

- **Validator host:** required from `--validator-ssh <host>` or `SEO_VALIDATOR_SSH`, with no
  hardcoded host; a missing host fails fast with usage. `seoul-derp` is only a doc example.
- **Dedicated worktree/cache:** defaults to `${XDG_CACHE_HOME:-$HOME/.cache}/bdesign-seo-gate`
  (override with `SEO_GATE_BG_CACHE`). `worktree/` is checked out detached at `--ref` (default
  `HEAD`); its ignored `node_modules` and `apps/docs/.seo-audit/` survive resets, and
  `pnpm install --frozen-lockfile` runs in that worktree only when `node_modules` is missing or
  `pnpm-lock.yaml` changed. The current checkout's working tree is never built or written to (git
  only updates repository metadata when registering the linked worktree). Artifacts land in
  `worktree/apps/docs/.seo-audit/<runId>/`.
- **Single instance:** `<cache>/lock` is held with `flock -n` for the entire run. A second
  invocation exits non-zero immediately and prints the running job's lock metadata (PID, ref,
  worktree, log) instead of starting a competing run on port 4173. Runs are serialized.
- **Background and low priority:** starts via `setsid nohup` with `nice -n 19` (and `ionice -c 3`
  when available) and returns immediately with PID, ref, worktree, log, lock and artifact paths.
  `--foreground` runs synchronously for debugging and tees output to the same log.
- **Logs:** `<cache>/logs/<timestamp>-<ref>.log` captures full stdout/stderr with a stable
  `latest.log` symlink; failed runs leave both the log and the lock metadata. The script never
  deletes existing `.seo-audit` output.
- **Limitations:** the full gate takes roughly 6.5 minutes; the script does not fetch remote refs
  (resolve/fetch the ref first), kill a running job, or change gate/audit verdicts or thresholds.
  `origin/main` must already exist locally.

## E2E smoke and affected specs

`pnpm test:e2e:smoke` runs tests tagged `@smoke` in `apps/docs/e2e` against the exported site
created by `pnpm build && pnpm docs:build`. The small stable subset covers the site shell, a docs
component page (breadcrumb, TOC, pager), the bilingual English↔Chinese switch on a component route,
redirect targets and browser redirect, and sitemap routes. Full `pnpm test:e2e` selects every test
(tagged tests are still included) and remains required in CI's `visual` merge gate; the smoke subset
is a fast local signal, not a replacement.

| Changed area                                                           | Affected spec groups (run with `pnpm --filter @pterosaurscannotfly/docs exec playwright test e2e/<spec>` after `pnpm docs:build`)                                                                                                                                          |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell, header/footer, navigation, language menu, theme, mobile shell   | `shell.spec.ts`, `language-menu.spec.ts`, `theme-toggle.spec.ts`                                                                                                                                                                                                           |
| Landing, home showcase, principles story                               | `landing.spec.ts`, `principles-story.spec.ts`, `theme-toggle.spec.ts`, `visual.spec.ts`                                                                                                                                                                                    |
| Docs routes, content pages, sidebar, TOC, search, copy, markdown       | `docs.spec.ts`, `bilingual.spec.ts`, `changelog.spec.ts`, `toc.spec.ts`, `redesign.spec.ts`, `polish.spec.ts`, `seo.spec.ts`, `visual.spec.ts`                                                                                                                             |
| Catalog, cards, demo preview, batch/wave views                         | `catalog.spec.ts`, `demo-preview.spec.ts`, `batch-2.spec.ts`, `batch-3.spec.ts`, `batch-4.spec.ts`, `wave-1.spec.ts`, `spacing.spec.ts`, `visual.spec.ts`                                                                                                                  |
| Components, AI patterns, conversation demos, motion/accessibility      | `ai-patterns.spec.ts`, `motion.spec.ts`, `chat-motion.spec.ts`, `batch-2.spec.ts`, `batch-3.spec.ts`, `batch-4.spec.ts`, `wave-1.spec.ts`, `prompt-input.spec.ts`, `questionnaire.spec.ts`, `toast.spec.ts`, `vocabulary.spec.ts`, `forms-touch.spec.ts`, `visual.spec.ts` |
| Templates, embedded preview, template rail and spacing                 | `templates.spec.ts`, `prompt-input.spec.ts`, `spacing.spec.ts`, `visual.spec.ts`                                                                                                                                                                                           |
| Redirects, SEO, machine-readable endpoints, generated Markdown         | `redirects.spec.ts`, `seo.spec.ts`                                                                                                                                                                                                                                         |
| Typography, spacing, tokens and layout measure                         | `measure.spec.ts`, `spacing.spec.ts`, `typography-scale.spec.ts`, `typography-overflow.spec.ts`, `forms-touch.spec.ts`, `visual.spec.ts`                                                                                                                                   |
| Surface ownership (frames, nested rows and selection, demo code panel) | `surface-ownership.spec.ts` (shared helpers in `surfaces.ts`), `demo-preview.spec.ts`, `landing.spec.ts`, `docs.spec.ts`, `visual.spec.ts`                                                                                                                                 |
| Visual baselines only (pinned Linux environment)                       | `visual.spec.ts`; update snapshots only inside Ubuntu 24.04 with the CI font packages and Chromium from `pnpm-lock.yaml`                                                                                                                                                   |

Token or `DESIGN.md` changes that alter rendered output should run the full `pnpm test:e2e`; CI
runs it on every pull request anyway.
