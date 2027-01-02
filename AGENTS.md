# bdesign — agent instructions

Single source of truth for coding agents; `CLAUDE.md` imports this file. Start with the
[docs map](docs/README.md) for on-demand docs, decisions and skills.

## Repository map

- `DESIGN.md` — normative design spec and only token source; compiled by `packages/tokens`.
- `packages/react` — React components (`bdesign-react`) built on Base UI.
- `apps/docs` — Next.js static docs site (`bdesign.bignose.xyz`); its `AGENTS.md` applies inside it.
- `templates/<slug>` — standalone example apps importing the published package entry; embedded into
  docs by `pnpm docs:build`.

## Verification

[docs/verification.md](docs/verification.md) is the canonical matrix, command table, hook/CI
contract and rule-to-gate mapping. Run `pnpm verify:edit` after every edit (`--staged` in the hook),
`pnpm verify:fast` before committing or pushing, `pnpm verify:pr` before a PR, and
`pnpm verify:release` before a release (plus `pnpm seo:gate --validator-ssh <host>`). CI is
authoritative; never use `test.skip` or loosen a gate to get green — fix the source.

## Invariants

- `DESIGN.md` is the only token source: edit it and run `pnpm build`; never hand-edit generated
  token outputs or generated docs files (`docs/README.md` lists them).
- A component directory ships implementation, `meta.json`, demo plus English demo sibling, test and
  index; component contracts, flat named exports (`Name`/`NamePart`, D48) and token usage are
  enforced by `pnpm check` and `pnpm lint`. Follow the existing component layout under
  `packages/react/src/components/<Name>`.
- Consume colors, typography and motion through semantic or component tokens; per-file rules live
  in the repo-local ESLint plugin, mapped in [docs/verification.md](docs/verification.md).
- Durable docs belong in the [docs map](docs/README.md), one fact per home; product positioning and
  promotion strategy live in [docs/product.md](docs/product.md). Phase reports and status notes
  stay in git history and issues.

## Modern Web Guidance

Mandatory before changing HTML, CSS or client-side JavaScript: use the modern-web-guidance skill
(or the `npx` CLI below when the skill is not installed) to search, then retrieve the relevant guide
and adapt it to React without dropping the modern feature.

```bash
npx -y modern-web-guidance@latest search "<2-5 word capability>"
npx -y modern-web-guidance@latest retrieve "<guide-id>"
```

Read in full any guide that writes a temporary file. Baseline Widely available features need no
fallback; otherwise use the guide's fallback (native or small custom; ask before adding polyfill
dependencies). Setup and offline checks are in [docs/README.md](docs/README.md#skills).
