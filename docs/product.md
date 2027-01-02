# Product & growth

The durable home for bdesign's positioning, audience, naming and distribution constraints, style
guardrails and promotion strategy. Read it before changing launch copy, a README tagline, the
landing page, a comparison page or growth tooling. It is not the home for token values
([`DESIGN.md`](../DESIGN.md)), architecture decisions ([`DECISIONS.md`](../DECISIONS.md)) or release
notes ([`CHANGELOG.md`](../CHANGELOG.md)).

## What bdesign is

bdesign is an **agent/workspace UI kit on Base UI with a verifiable DESIGN.md design system**:
semantic tokens generated from `DESIGN.md`, role-based React 19 components for conversation, agent
workspace and general product UI, and a dogfooded docs site at `bdesign.bignose.xyz`. The generated
registry is the source for component names, categories and counts; do not hardcode counts in
positioning copy when a link or derived count will do.

## Goal and operating constraints

- bdesign is a **learning lab for distribution, SEO/GEO and agent automation**. Learning comes
  first; real users are the best scoreboard; there is no commercial target.
- The maintainer's time budget is uncertain and self-paced. Keep a minimum loop that survives busy
  weeks: one automated weekly report plus one outward-facing artifact.
- Durable strategy lives in this file; phase progress, status notes and one-off evidence stay in
  git history and GitHub issues. Do not turn this file into a status board.

## Audience and beachheads

- **Primary:** English-speaking agent and coding-tool teams, plus the AI-native engineering
  methodology audience (DESIGN.md, evals, guardrails for coding agents).
- **Secondary:** Chinese AI application developers, served in Simplified Chinese.
- Compete on the complete agent workspace vocabulary (work logs, plans, diffs, permission modes,
  tool timelines and the rest) and the verifiable design system. Do not position bdesign as another
  general-purpose design system or as an AI Elements clone.

## Naming and distribution

- The brand stays `bdesign`. The npm packages are unscoped `bdesign-tokens` and `bdesign-react`,
  released together through Changesets (D54). The `@bdesign` npm scope was unavailable, so
  `@bdesign` is only the shadcn registry alias, not an npm scope.
- Two install channels: source copy through the shadcn CLI registry under `@bdesign` (primary) and
  the compiled npm packages (alternative). Tokens stay an npm dependency in both. Consumer commands
  live in [`README.md`](../README.md).
- Surfaces: GitHub `bignosecss/bdesign`, docs `bdesign.bignose.xyz`, and self-hosted Umami at
  `stats.bignose.xyz`.
- Trust surface expected from a component library: semver, release notes from Changesets, a
  security policy, issue templates and honest stability statements.

## Style guardrails

Keep bdesign's own visual voice: light neutral canvas, Source Serif 4, hand-drawn accent lines and
the isometric drafting plate. Show proof instead of decoration: real counts, a copyable install
command and a live product preview. Avoid dark neon or aurora heroes, 3D mascots, logo walls,
decorative "live" status strips and competitor-style three-column feature cards.

## Promotion strategy

The strategy runs in three phases. Phases describe intent, not status; each phase ends with three
questions: what was learned, which channel returned real signal, and what to drop next.

0. **Foundation** — remove friction and make signal measurable: package naming and publishing,
   analytics plus a Growth Pulse baseline, a landing page that leads with the category, install
   command and a live AI Chat workspace, an AI Chat template demo video, the trust surface, and a
   Launch Readiness Agent.
1. **Launch through existing channels** — be discoverable where agents and developers already
   search: shadcn registry directories and MCP / `shadcn search --llm` discovery, the Base UI
   showcase, awesome-shadcn-ui, awesome-react-components and awesome-design-systems; English
   Show HN, r/reactjs and an X video; Chinese V2EX, 掘金 and 知乎; a first methodology article
   (DESIGN.md and agent UI guardrails) and a first honest comparison page against AI Elements,
   assistant-ui and Ant Design X. Ship one artifact per week and record its numbers.
2. **Compounding content and automation** — high-intent comparison and tutorial pages, a monthly
   Share-of-Model probe across major assistants, a Content Draft Agent with human review, an
   optional Community Radar for real questions on HN, Reddit, V2EX and 掘金, and a retrospective
   article on running open-source promotion with agents.

SEO and GEO are foundations with compounding returns, not a growth lever on their own. Crawlable
docs, JSON-LD, the sitemap, Markdown endpoints, `llms.txt` and CWV are already built; maintain them
and spend no more engineering there. GEO comes from third-party mentions, comparisons, tutorials
and active GitHub proof; `llms.txt` is not a traffic source.

## Measurement

- Site analytics use self-hosted Umami (`stats.bignose.xyz`); the docs copy-install action emits a
  conversion-intent event.
- `pnpm growth:pulse` ([`scripts/growth/pulse.mjs`](../scripts/growth/pulse.mjs)) writes the weekly
  distribution report to `reports/<ISO week>.md` (gitignored). It collects npm downloads, a GitHub
  snapshot, live endpoints and docs-host nginx access logs: registry fetches by the shadcn CLI
  count as real installs, and `/r/*.json`, `*.md` and `llms*.txt` fetches count as agent
  consumption. `GROWTH_IGNORE_IPS` excludes the maintainer's own IPs. Missing evidence is reported
  as unmeasured, never as zero.
- Track external installs (registry CLI fetches), external issues and pull requests, stars, and
  share of model (whether major assistants recommend bdesign). Reports stay local, in issues or in
  thread artifacts, not in durable docs.
- Planned automation workflows beyond Growth Pulse: Share-of-Model Probe (fixed bilingual prompts
  across models), Launch Readiness Agent (clean-directory install, endpoints and directory checks),
  Content Draft Agent (drafts from DESIGN.md, DECISIONS.md and CHANGELOG with human editing) and
  optional Community Radar. Each follows the same path: do it manually once, script it, schedule or
  hand it to an agent, then human-review the output.

Related decisions: D37 and D48 in [`DECISIONS.md`](../DECISIONS.md), plus D54 to D56 for the
current package names and landing page.
