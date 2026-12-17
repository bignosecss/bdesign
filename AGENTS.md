# bdesign — agent instructions

This file is the single source of truth for coding agents working in this repository. `CLAUDE.md`
only imports it. Do not copy these rules into per-harness files; edit this file once.

## Repository map

- `DESIGN.md` — the normative design specification: tokens plus the prose that explains them.
- `packages/tokens` — builds `styles.css`, `tailwind.css`, `tokens.json`, `tokens.d.ts` from
  `DESIGN.md`.
- `packages/react` — React components (`@bignosecss/bdesign-react`) built on Base UI.
- `apps/docs` — Next.js static documentation site (base path `/bdesign`). Its
  `apps/docs/AGENTS.md` is maintained by Next.js and applies when working inside that app.

## Commands

| Command                  | What it proves                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `pnpm check`             | tokens, generated files, component contracts, docs links, DESIGN.md linter                                    |
| `pnpm test`              | token round-trip plus component unit and axe tests                                                            |
| `pnpm build`             | both publishable packages build                                                                               |
| `pnpm docs:build`        | the static docs site and Pagefind index build                                                                 |
| `pnpm test:e2e`          | Playwright visual and motion regression tests (needs a built docs site)                                       |
| `pnpm test:architecture` | Architecture drawing, page freshness and exports (tests need `ffprobe`; re-rendering needs Chrome + `ffmpeg`) |
| `pnpm lint`              | ESLint                                                                                                        |
| `pnpm format:check`      | Prettier                                                                                                      |

Run `pnpm docs:build` before `pnpm test:e2e`. A change is not finished until every command above
passes. Do not use `test.skip` to get a green run.

## Non-negotiable invariants

- `DESIGN.md` is the only source for tokens. Never hand-edit `packages/tokens/src/styles.css`,
  `tailwind.css`, `tokens.json`, or `tokens.d.ts`; `pnpm check` fails when they drift.
- Never use raw colors (`#hex`, `rgb()`, `hsl()`, `oklch()`) in app or component source. Use
  semantic or component tokens.
- Components expose roles (`variant`, `size`, `tone`, `state`), never `color`, `padding`, or
  `fontSize` props.
- Every component directory ships `Component.tsx`, `Component.meta.json`, `Component.demo.tsx`,
  `Component.test.tsx`, and `index.ts`. The metadata and source must agree in both directions.
- Generated docs files (`apps/docs/lib/registry.ts`, `demo-map.ts`) are refreshed by
  `pnpm registry`; do not hand-edit them.

## Tailwind v4 motion rules

- Tailwind v4 compiles `scale-*`, `translate-*`, and `rotate-*` into the independent `scale`,
  `translate`, and `rotate` CSS properties, not into `transform`. A transition must name the
  property that actually changes: `transition-[opacity,scale]` or
  `transition-[opacity,translate]`. `transition-[opacity,transform]` silently animates nothing.
- Every overlay (`Menu`, `Select`, `Dialog` popup and backdrop, `Toast`) must honour
  `prefers-reduced-motion: reduce`: add `motion-reduce:transition-none` and neutralise
  `data-[starting-style]` scale/translate/opacity so the element appears and disappears without a
  fade or transform.
- `apps/docs/e2e/motion.spec.ts` is the regression gate. It samples computed styles every
  animation frame and checks both normal motion and reduced motion. Keep it passing, and extend it
  when adding an overlay.

## Modern Web Guidance

Modern Web Guidance is mandatory before writing or changing HTML, CSS, or client-side JavaScript.
Search first, then retrieve the relevant guide before implementing:

```bash
npx -y modern-web-guidance@latest search "<2-5 word capability>"
npx -y modern-web-guidance@latest retrieve "<guide-id>"
```

Adapt the vanilla HTML/CSS/JS guidance to React without dropping the modern feature. If a guide
saves content to a temporary file because of its size, read that file in full.

**Browser support policy:** Baseline Widely available features are safe without fallbacks. For any
feature that is not Baseline Widely available, follow the guide's fallback. Prefer a native
alternative or a small custom fallback over a large polyfill; do not add dependencies for a
fallback without asking.

### Setup

```bash
node scripts/setup-agent-guidance.mjs           # install the official skill (network required)
node scripts/setup-agent-guidance.mjs --check   # verify every harness path, no network
node scripts/setup-agent-guidance.mjs --force   # reinstall or update
```

The canonical copy lives at `.agents/skills/modern-web-guidance`. It is git-ignored because it is
an installed artifact; the setup script is the reproducible entry point. `CLAUDE.md` imports this
file, and the setup script links the skill into `.claude/skills` for Claude Code.

## Harness matrix

| Harness     | Instructions entry               | Skill discovery path                          | Verification                                                                 | Status          |
| ----------- | -------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------- | --------------- |
| Claude Code | `CLAUDE.md` imports `@AGENTS.md` | `.claude/skills/modern-web-guidance/SKILL.md` | `node scripts/setup-agent-guidance.mjs --check`; then `/skills`              | Verified        |
| Codex       | `AGENTS.md` at repo root         | `.agents/skills/modern-web-guidance/SKILL.md` | `codex debug prompt-input \| grep modern-web-guidance`                       | Verified        |
| pi          | `AGENTS.md` at repo root         | `.agents/skills/modern-web-guidance/SKILL.md` | `node scripts/setup-agent-guidance.mjs --check`; ask pi to list skills       | Verified (path) |
| opencode    | `AGENTS.md` at repo root         | `.agents/skills/modern-web-guidance/SKILL.md` | `node scripts/setup-agent-guidance.mjs --check`; ask opencode to list skills | Verified        |

Only the paths above are maintained. Codex, pi, and opencode share `.agents/skills` natively;
Claude Code uses a symlink so there is exactly one copy of the skill content.
