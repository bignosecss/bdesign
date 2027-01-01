# Changelog

## 0.9.0

### Minor Changes

- Add six chat, navigation and work-log primitives: `Tooltip` on Base UI with ARIA description
  wiring, delay grouping and reduced-motion-safe motion; `Sidebar` with panel, header, list, item,
  footer and rail extracted from the AI Chat template; `SegmentedControl` as a neutral native-radio
  group; `ComposerLane` and `ProgressiveBlur` as the shared overlay composer lane and edge blur;
  and `WorkLog` as the turn-level work summary.
- Add rich chat content: `Markdown` renders `$...$` and `$$...$$` math with KaTeX and `mermaid`
  fences through a client-only Mermaid renderer with a source fallback, keeps unclosed display-math
  blocks and fences pending while streaming, and `CodeBlock` highlights on demand with Shiki mapped
  to semantic tokens.
- Add the standalone `templates/ai-chat` Vite template and the docs Templates section with a live
  iframe preview: resizable sidebar with scroll edge fade and icon-rail collapse, searchable history
  with highlights, inline rename, progressive top blur, quiet message actions, neutral segmented
  settings and a `+` attachment menu.
- **Breaking:** Remove the `caret` prop from `Markdown` and `StreamingText` `blur-in`; blur-in is
  the only streaming answer presentation, and `bdesign/ai-streaming` rejects carets, typewriter/caret
  variants and streaming `Reasoning`/`Terminal` in AI Patterns and templates.
- Refine the composer and agent row family: softer single-layer `PromptInput`, measured overlay
  composer inset and resize re-pinning in `MessageScroller`, caller-owned `MessageRail` scroll
  contract, quiet text-first `Trace`/`Reasoning`/`ToolCall`/`ToolTimeline`/`Sources`/`Plan`/`Task`/
  `Subagent`/`Terminal`/`TestResults`/`Checkpoint` rows grouped under `WorkLog`, shared `md-state`
  copy feedback and `Menu` focus handling.
- Neutralize the neutral roles in `DESIGN.md`: light and dark surfaces, ink, borders and
  `decoration.grid` become zero-chroma gray within the existing contrast floors, and Surface
  ownership rules require one frame per surface, nested groups one step down and code/preview panels
  that cover the whole panel.

## 0.8.0

### Minor Changes

- **Breaking:** Replace namespace component exports with flat named exports only, matching the
  shadcn source-copy model and removing all compatibility aliases (DECISIONS D48). `Dialog.Trigger`
  → `DialogTrigger`, `Menu.Item` → `MenuItem`, `Tabs.Tab` → `TabsTrigger`, `Tabs.Panel` →
  `TabsContent`, `Toast.Provider` → `ToastProvider`, `Toast.useToast` → `useToast`; `DialogRoot`,
  `MenuRoot`, `SelectRoot`, `HoverCardRoot`, `TabsRoot`, `TabsTab`, `TabsRootProps` and
  `HoverCardRootProps` are removed (`TabsProps` and `HoverCardProps` replace the root type names).
  Component metadata, demos, docs and the shadcn registry move together, and the component contract
  gate, ESLint rule and API-shape eval reject legacy namespace syntax.
- Add ten Conversation components and their bilingual AI Patterns: `Context`, `Subagent`,
  `FileTree`, `Diff`, `TestResults`, `Suggestion`, `StackTrace`, `Checkpoint`, `Task` and
  `PermissionMode`. The docs site covers 52 components and 19 AI Patterns.
- Add `motion.blur-in` (150ms ease-out) and ship streaming blur-in plus the flat agent-step
  grammar: `StreamingText` gains a `blur-in` variant, `Markdown` blurs newly arrived words with an
  optional `caret`, `Chat` adds `composer`/`composerPlacement` and measured composer inset,
  `PromptInput` becomes a single-layer shell with queued follow-ups, `Sources` collapses by default,
  and `Trace`, `ToolTimeline`, `ToolCall`, `Reasoning`, `Plan`, `Sources` and `InlineCitation` move
  to flat step rows with round controls. `pnpm lint` adds the repo-local design-norm rules.
- Widen `typography.display-lg` to 64/68 at 700 with Latin-only −0.03em tracking; the landing hero,
  desktop navigation and foundations typography rows follow the new display role.

### Patch Changes

- Fix the mobile composer layout: `Chat` keeps an overlay composer in flow until measured,
  `PromptInput` reserves toolbar space before clipping controls, and the docs landing composer
  stacks on coarse pointers with the newest content initially visible.

## 0.7.0

### Minor Changes

- **Breaking:** Rename the Conversation (AI Elements) components from `Chat*` and
  `AskUserQuestion` to role names (`ChatApproval` → `Confirmation`, `ChatComposer` →
  `PromptInput`, `ChatMessage` → `Message`, and so on). Public types follow the component names,
  docs slugs move to the new names, and old URLs redirect in one hop.
- **Breaking:** Split `Message` into a turn row and an explicit `Bubble`; assistant replies render
  as bare Markdown through the new `Markdown` component and fenced code through `CodeBlock`. Add
  `Trace`, `Reasoning`, `Plan`, `Terminal`, `ModelSelector`, `Sources` and `Menu` radio items.
- Redesign `PromptInput` as an auto-growing textarea composer shell with `toolbar`, `error`,
  `disabled` and `keyboardHint` props, attachment-only send, IME-safe keyboard handling and
  accessible error states.
- Redesign the AI Patterns hub around an Element lens, add the `basic-answer`, `coding-agent` and
  `composer` patterns, and update the docs site to 42 components, 22 AI Elements, 9 AI Patterns and
  68 routes per locale.

## 0.6.0

### Minor Changes

- Add the semantic color token `content.navigation` (`--content-navigation`, Tailwind
  `text-content-navigation`) for resting navigation and tab-like interactive labels. It meets WCAG
  AA on every light and dark surface, with hover and active states moving to `content.primary`.
- Redesign the documentation site with a new shell, component pages and landing page, generated
  markdown endpoints and `llms.txt`, a Copy Page menu, and hardened markdown and code rendering.

## 0.5.1

### Patch Changes

- Keep the documentation table-of-contents dot on the clicked section while smooth scrolling, fade
  dots with opacity transitions, and share a programmatic-scroll guard with a static gate against
  mismatched transition properties.

## 0.5.0

### Minor Changes

- **Breaking:** replace the Radix-style `asChild` API and local composition helpers with Base UI's
  native `render` prop, and move to `@base-ui/react` `^1.10.0`. `Button` and `IconButton` accept
  element or function `render` targets; `Dialog.Trigger`, `Dialog.Close`, `Menu.Trigger` and
  `HoverCard.Trigger` expose `render` directly. Components take React 19 `ref` as a normal prop,
  so consumers must use React and React DOM 19 or newer.

### Patch Changes

- Split the Chat family into standalone Conversation components (`ChatComposer`,
  `ChatMessageList`, `ChatMessage`, `ChatCitation`, `ChatToolCall`, `ChatToolTimeline`,
  `ChatApproval`, `ChatStatus`, `ChatStreamingText` and `ChatArtifactPanel`), each with its own
  metadata, demo, tests and docs page; public named exports stay unchanged.
- Make the Skeleton sweep loop seamless: linear timing, a narrower symmetric band over a 300%
  gradient tile, and keyframes that travel exactly one tile per loop.
- Add the shadcn-compatible source-copy registry under the `@bdesign` namespace, served from the
  documentation site, alongside the compiled npm packages.

## 0.4.0

### Minor Changes

- Add `AskUserQuestion`, a multi-step agent question card with single- and multi-select options,
  an inline custom answer, free-text questions, keyboard shortcuts and collapse to a summary.
- Add `ChatMessageRail`, a message minimap for long conversations with hover and keyboard previews
  and click-to-jump navigation.
- Add `HoverCard`, a hover- and focus-triggered floating card built on Base UI PreviewCard that
  honours `prefers-reduced-motion`; the docs site theme toggle now uses it.
- Add `display-lg` and `headline-xl` typography tokens and the `decoration.grid` color role.
- **Breaking:** replace `spacing.page-max-width` with `spacing.content-max-width` (`48rem`);
  consumers of `--spacing-page-max-width` must switch to `--spacing-content-max-width`.
- The docs site moves to a full-bleed shell with a centered reading column and scoped wide
  breakouts.

### Patch Changes

- Make the `ChatStatus` shimmer label visibly sweep in light and dark themes while keeping AA
  contrast.
- Make `Toast.Provider`'s `limit` prop cap visible, interactive toasts for every toast type,
  closing the oldest ones first and running their close callbacks.

## 0.3.0

### Minor Changes

- Add the Chat component family: `Chat`, `ChatMessageList`, `ChatMessage`, `ChatComposer`,
  `ChatCitation`, `ChatToolCall`, `ChatToolTimeline`, `ChatApproval`, `ChatStatus`,
  `ChatStreamingText` and `ChatArtifactPanel`, plus `Skeleton`, `Progress` and an `xs` Button size
  for inline controls such as citations.
- Add motion tokens for agent chat interfaces: `stream-in`, `swap-out`, `swap-in`, `panel` and
  `spin`, plus shimmer, skeleton, typing dots, caret blink, typewriter cadence, markdown flash,
  row arrival and error shake.
- The AI chat pattern page now composes the published Chat components and uses the new motion
  tokens for every loop and transition.

## 0.2.2

### Patch Changes

- Honour `prefers-reduced-motion: reduce` in Menu, Select, Dialog and Toast. Under reduced motion
  the overlays skip their scale/translate/opacity transitions and render the final state
  immediately; normal motion is unchanged.
- Add per-frame Playwright regression coverage for normal and reduced motion.
- Expose Modern Web Guidance to Claude Code, Codex, pi and opencode through a single `AGENTS.md`
  source and an idempotent setup script.

## 0.2.1

### Patch Changes

- Fix janky overlay enter and exit animations. Menu, Select, Dialog and Toast now transition the
  `scale` / `translate` properties that Tailwind v4 emits, instead of `transform`, so their
  geometry moves smoothly alongside opacity.

## 0.2.0

### Minor Changes

- Adopt the official [DESIGN.md specification](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md).
- **Breaking:** remove the alias layer. Every token has one canonical name: `accent.base`,
  `accent.text`, `surface.page`, `content.primary`, `border.control`, and so on. Legacy names
  such as `--primary`, `--background`, `--ring`, `--surface-container` and `--input` no longer
  exist.
- Rename the `radius` token group to `rounded`; motion tokens are purpose-named objects with
  `duration`, `delay` and `timingFunction`.
- Add a Voice & Content Strategy section with real copy rules.
- Component metadata documents the default option and a concrete incorrect example. The contract
  checker compares documented variant/size/tone sets with the component source in both
  directions.
- Add the official `@google/design.md` linter to `pnpm check` (0 errors).
- Publish the documentation site at <https://github.com/bignosecss/bdesign> Pages.

## 0.1.0

### Minor Changes

- Initial release of `@pterosaurscannotfly/bdesign` and `@pterosaurscannotfly/bdesign-react`.
- `DESIGN.md` as the single source of truth, compiled to OKLCH CSS, a Tailwind v4 bridge,
  `tokens.json` and token types.
- A checker that enforces structure, light/dark parity, WCAG contrast, prose coverage and
  generated-file freshness.
- 17 semantic components, including Base UI-backed Dialog, Menu, Tabs, Select and Toast.
- A dogfooded documentation site with generated foundations pages, props tables and static search.
