# bdesign prose standard

What docs, comments, JSDoc, metadata and visible copy must say, and where each fact lives. This is
guidance, not a script or checklist: apply judgment, and documented gates still apply
(`pnpm verify:pr`, `pnpm test:e2e`; [`AGENTS.md`](../AGENTS.md) stays the rules and
[`docs/verification.md`](verification.md) owns the command table).

Use for docs, comments, JSDoc, metadata and UI copy. Not for code review, a code diff, or token and
spec values: fix a wrong value at its owner (`DESIGN.md` or code), not the text.

## Scope and exclusions

In scope: Markdown (`AGENTS.md`, `CLAUDE.md`, `README.md`, `README.zh-CN.md`, `DESIGN.md`,
`DECISIONS.md`, `docs/**/*.md`, `packages/*/README.md`, `templates/*/README.md`, `apps/docs/AGENTS.md`);
authored comments, JSDoc and docstrings (`packages/tokens/{scripts,test}/**`, `packages/react/src/**`,
`apps/docs/{app,components,lib,e2e,scripts}/**`, `templates/*/src/**`, `docs/architecture/*.mjs`,
`scripts/*.mjs`); `packages/react/src/components/*/*.meta.json` prose; `apps/docs/lib/a11y.ts` and peers.

Never hand-edit: generated `packages/tokens/src/{styles.css,tailwind.css,tokens.json,tokens.d.ts}`,
`apps/docs/lib/{registry.ts,demo-map.ts,pattern-registry.ts}`, `docs/architecture/index.html`, `docs/architecture/exports/*`;
`CHANGELOG.md` and `packages/*/CHANGELOG.md` (Changesets output; author `.changeset/*.md` input instead);
Playwright snapshots, visual baselines, media binaries; `node_modules/`, `dist/`, `.next/`, `out/`,
`.venv/`, `coverage/`, `playwright-report/`, `test-results/`; git-ignored `.agents/skills/**`,
`.claude/skills/**`; `docs/architecture/isometric.mjs` (vendored: treat like `vendor/`, never edit).

## Truth order

Gates, types, tests and generated outputs outrank authored prose. Never edit a generated output to
match prose; fix its owner and regenerate: `DESIGN.md` (normative spec, only token source) →
`pnpm --filter @pterosaurscannotfly/bdesign build`; `*.meta.json` → `pnpm --filter @pterosaurscannotfly/docs run registry`;
`docs/architecture/drawing.mjs` → `node docs/architecture/build-page.mjs`.

## Preserve the complete proposition

Preserve every relevant proposition: actor and action; condition, timing, ordering; modality (must,
may, never); negative guarantee and exception; ownership, side effect, failure mode, consequence.
Remove adjectives, repetition and narration only when every factual clause survives and the result
is clearer; a smaller word count is not an improvement.

## Required coverage by prose location

Add or restore prose when code, types and structure omit a required contract.

- **Public JSDoc** (exported components, props, hooks, helpers): caller-visible returns, throws,
  side effects, ownership, timing, cancellation.
- **Metadata prose** (`*.meta.json`): `description`, `whenNotToUse`, `parts`, `limits` are the
  source contract; real behavior and limits only: no planning phases, version-bound limits or
  missing components. Both locale overlays in `apps/docs/content/{en,zh-CN}/components.json` mirror
  the meta and render instead of it on component pages, so update meta and both overlays together.
  The machine-readable contract is `packages/react/scripts/meta.schema.json`; meta copy is Chinese:
  keep its language, then regenerate.
- **Internal comments:** invariants, ordering, ownership, reduced-motion constraints, surprising
  failures.
- **Module comments:** role, dependencies, responsibilities, non-obvious choices, linked owner.
- **Tests:** only non-obvious design: why a fixture, assertion, jsdom shim, reduced-motion
  accommodation, real entry path or indirect observation is needed; no inventories.
- **`DESIGN.md`:** rule, measured fact, ownership, consequence; numbers true to authored tokens; no
  removed capabilities in `Use:`/`Avoid:`/`Why:`.
- **`docs/README.md` map:** one row per task, distinct "when not to use it", resolving link; sole index.
- **`DECISIONS.md` log:** choice, reason, consequence as shipped reality; fix a reason when the gate
  differs; no history rewrites or status notes.
- **Root and package READMEs:** the consumer contract: configuration, semantics, failures,
  limitations, extension points. Link other owners instead of duplicating; keep durable gaps and
  maintainer traps, not cleanup inventories; `README.md` and `README.zh-CN.md` keep identical facts.
- **Docs-app and UI copy** (`apps/docs/**` strings, `a11y.ts`, default labels, placeholders):
  wording is behavior; English copy is sentence case, Chinese keeps its conventions. Change visible
  copy only with owning runnable/gate evidence (`pnpm test:e2e` after `pnpm docs:build`: baselines
  capture selected rendered pages, and `pnpm check` enforces registry freshness); else defer and
  report it.
- **Script headers** (`scripts/*.mjs`, `packages/*/scripts/*.mjs`, `apps/docs/scripts/*.mjs`,
  `docs/architecture/build-page.mjs`): what it reads, writes and exactly when it fails; "fails when"
  bullets match its checks.

## Workflow

1. Confirm scope, branch and base; if scope is missing, report and stop. Default mode is
   automatic: apply clear edits when authorized and report borderline cases without asking; an
   interactive pass asks before editing; audits report only.
2. Read the owning code/document and gate first: `AGENTS.md`, `docs/verification.md`, `DESIGN.md`,
   `packages/react/scripts/check-components.mjs`, `scripts/check-context.mjs`, and the matching
   ESLint rule in `tools/eslint-plugin-bdesign/`.
3. Inspect the whole scope; search and count candidates, then judge semantically.
4. Classify candidates keep, add, trim, restore, restructure or defer; never manufacture edits.
5. Fix the owner first, regenerate derivatives with repo scripts; re-check analogous passages;
   confirm no excluded or generated file was hand-edited.
6. Run `pnpm verify:edit` while editing, `pnpm verify:fast` before committing and `pnpm verify:pr`
   before finishing; also `pnpm lint:design` for `DESIGN.md`, and full `pnpm test:e2e` (after
   `pnpm docs:build`; `pnpm test:e2e:smoke` for a quick subset) before changing visible copy. Run
   `git diff --check`.
7. Report as specified under Report format.

## Borderline decisions

Borderline means two or more versions satisfy the complete-proposition rule but trade accepted
principles; one proposition-preserving rewrite is not borderline. In the default automatic mode:
apply clear edits, report genuine borderline cases without asking, never weaken a proposition.

## Distilled bdesign examples

Identify the principle, not a template.

### Correct a false floor, keep the rule (restore)

`DESIGN.md` `content.primary` claimed "it keeps ≥ 12:1 on every surface, so it never needs
re-checking." Recomputed from authored tokens, true minimums are 13.30:1 light and 9.60:1 dark →
"it stays at ≥ 13:1 in light and ≥ 9.5:1 in dark on every surface, so it never needs re-checking."
Keep the rule; replace only the false number.

### Delete ghost references (trim)

- `packages/react/src/styles.css` listed `aliases` among compiled layers (gone in 0.2.0) → list
  what imports produce.
- `docs/architecture/drawing.mjs` `TONE_FADE`: `// motion.md fallback: tones change over 0.3 s`
  cited a missing file → `// seconds for a light or accent tone to fade in or out`.
- `DESIGN.md` `scrim`: "Use: Dialog and Drawer backdrops." No `Drawer` exists → "Use: Dialog
  backdrops."

### Add caller contracts code alone cannot state (add)

- `usePlayback` (`apps/docs/components/ai-chat/playback.tsx`) threw without export JSDoc → added
  ``/** Current playback state for a demo. Throws when used outside `PlaybackProvider`. */``.
- `packages/tokens/README.md`: added `:root` roles for light mode, the root-element `dark` class
  switching them to dark values, component tokens following.
- `packages/react/README.md`: added "React and React DOM 19 or later are required." (peer contract).

### Defer visible copy without owning evidence (defer)

Found, not edited: `Select.meta.json` `"Checkbox 列表（Phase C）"`/`"Combobox（Phase C）"`,
`Toast.meta.json` `"Badge 或 Banner（Phase C）"`, `Menu.meta.json` `"no-submenus-in-v0.1"`;
`Select.tsx` placeholder `"请选择"`.

Metadata renders through the generated registry and baselines capture those pages: leave it
unchanged, report each case with a fix, and edit only with scope expanded to `pnpm docs:build`,
registry regeneration and `pnpm test:e2e`.

### Delete reasoning transcripts and test inventories (trim)

- "First the function checks whether the value is absent... which is why the final assertion is
  safe." No comment when code shows it; state only the invariant the early return protects. Delete
  a transcript; do not shorten it into narration.
- A fixture-by-fixture walkthrough → keep only why a fixture, assertion, jsdom shim or
  reduced-motion accommodation is needed, as `motion.spec.ts`'s "busy CI runner" note explains its
  opacity tolerance; delete inventories and status lists.

### Do not trim a modality away (over-trim trap)

"so it never needs re-checking" → over-trimmed "so it needs re-checking" flips the guarantee, as
does dropping `outside` from "Throws when used outside `PlaybackProvider`". `never`, `only`, `before`
and `outside` are propositions, not decoration.

## Report format

Report scope; counts with `file:line` examples (keep, add, trim, restore, restructure, defer);
deliberate keeps and why; deferrals and unblockers; conflicts and adaptation notes; gates run and
exit codes; diff stat.

## Adaptation note

Adapted from DeepSeek Harness's `dsh-prose-standard`. Dropped or mapped: `docs/AGENTS.md`/
`dsh-doc-writing`/`dsh-trim-cot-leakage` (→ `AGENTS.md`, `DESIGN.md`, this doc), Agent Notes (→
`DECISIONS.md`), `verify-*`/`doc-sync` (→ `pnpm check`/`pnpm test`/`pnpm test:e2e`), bilingual pairs
(none; root docs English, some meta/docs copy Chinese), `vendor/` (→ vendored
`docs/architecture/isometric.mjs`), extracted summaries (`*.meta.json` copied verbatim into generated
`registry.ts`/`demo-map.ts`/`pattern-registry.ts`).
