# Documentation map

The single index for bdesign's on-demand docs, decision records and skills. Always-loaded agent
rules live in [`AGENTS.md`](../AGENTS.md); this file says where to go next.

| Task                                                                                                                            | Read                                                                                                                                                                                                                                                                                                                                                | When not to use it                                             |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Change tokens, colors, type, spacing, motion, or component usage rules                                                          | [`DESIGN.md`](../DESIGN.md) — the normative spec and only token source                                                                                                                                                                                                                                                                              | Architecture or release history                                |
| Challenge or revisit the repository's architecture (package split, Tailwind, Base UI, DESIGN.md spec, `render` composition)     | [`DECISIONS.md`](../DECISIONS.md) — ADR and risk log                                                                                                                                                                                                                                                                                                | Step-by-step how-tos or status                                 |
| Change or regenerate the isometric architecture drawing and its exports                                                         | [`docs/architecture/README.md`](architecture/README.md)                                                                                                                                                                                                                                                                                             | Component or token work                                        |
| Work inside the Next.js docs app                                                                                                | [`apps/docs/AGENTS.md`](../apps/docs/AGENTS.md) — Next.js-generated app rules                                                                                                                                                                                                                                                                       | Repository-wide rules                                          |
| Consume the packages (source-copy via the `@bdesign` shadcn CLI registry or compiled npm) or onboard as a human contributor     | [`README.md`](../README.md), [`README.zh-CN.md`](../README.zh-CN.md), [`packages/tokens/README.md`](../packages/tokens/README.md), [`packages/react/README.md`](../packages/react/README.md), [CLI registry](https://bdesign.bignose.xyz/docs/resources/registry/)                                                                                  | Agent instructions                                             |
| Write or review docs, comments, JSDoc, metadata or UI copy                                                                      | [`docs/prose-standard.md`](prose-standard.md) — the prose and comment contract standard                                                                                                                                                                                                                                                             | Token values, component behavior, release notes or routine fix |
| Change or add a copy action or its feedback                                                                                     | [`DECISIONS.md`](../DECISIONS.md) D47, `packages/react/src/lib/copy-button.tsx` (shared core) and `apps/docs/components/copy-button.tsx` (docs adapter) — single clipboard writer and compact contract, enforced by `scripts/check-copy-contract.mjs` and `copy-consistency.spec.ts`                                                                | Token colors or component role contracts (use `DESIGN.md`)     |
| See what shipped in each release                                                                                                | [`CHANGELOG.md`](../CHANGELOG.md), [`packages/tokens/CHANGELOG.md`](../packages/tokens/CHANGELOG.md), [`packages/react/CHANGELOG.md`](../packages/react/CHANGELOG.md) — generated by Changesets; the docs Changelog page reads curated bilingual entries from `apps/docs/content/{en,zh-CN}/changelog.json` and `pnpm check` keeps versions in sync | Plans or roadmap                                               |
| Preview or regenerate the home principles story illustrations                                                                   | [`apps/docs/lab/story-plates/README.md`](../apps/docs/lab/story-plates/README.md) — lab route, directions, knobs and saved-config location                                                                                                                                                                                                          | Production art already wired in `principles-story.tsx`         |
| Run or change verification tiers (`verify:*`), check the change-path → gate matrix, or find which gate enforces a per-file rule | [`docs/verification.md`](verification.md) — canonical verification matrix, command table, hooks, e2e smoke guidance, definition of done and rule → gate mapping                                                                                                                                                                                     | Token values, component architecture or prose style            |

Pending release notes live in `.changeset/*.md`; Changesets consumes them when versioning. Do not
hand-edit the generated docs files `apps/docs/lib/registry.ts`, `apps/docs/lib/demo-map.ts`,
`apps/docs/lib/demo-map.en.ts`, `apps/docs/lib/pattern-registry.ts`,
`apps/docs/lib/pattern-demo-map.ts`, `apps/docs/content/generated/demo-code-en.ts` and
`apps/docs/content/generated/pattern-registry-en.ts` — run
`pnpm --filter @pterosaurscannotfly/docs registry`.

## Skills

- **Modern Web Guidance** — use before writing or changing HTML, CSS, or client-side JavaScript; not
  needed for token, test or release chores. Install once with network access:
  `node scripts/setup-agent-guidance.mjs`. The canonical copy is
  `.agents/skills/modern-web-guidance` (git-ignored); `CLAUDE.md` imports `AGENTS.md`, and the setup
  script symlinks `.claude/skills/modern-web-guidance` for Claude Code. Codex, pi and opencode read
  `.agents/skills` directly. Verify all harness paths offline with
  `node scripts/setup-agent-guidance.mjs --check`.
- **isometric-technical-drawing** — used once to draw the architecture diagram; it is not vendored
  as a repository skill. Its projection kernel is copied into
  [`docs/architecture/isometric.mjs`](architecture/isometric.mjs). Use it only when redrawing;
  otherwise read `docs/architecture/README.md`.

## What does not live in this repository

Plans, phase reports, status notes and one-off evidence scripts are kept in git history and issues,
not tracked docs. This page is the only documentation index; do not add a second one.
