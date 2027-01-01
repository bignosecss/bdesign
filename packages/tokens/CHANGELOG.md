# @pterosaurscannotfly/bdesign

## 0.9.0

### Minor Changes

- Neutralize the neutral roles and document surface ownership:

  - Light and dark surfaces, ink, borders and `decoration.grid` become zero-chroma gray (r = g = b), keeping OKLCH lightness within 0.03 and every `DESIGN.md` contrast floor (primary ≥ 13:1 light / ≥ 9.5:1 dark, navigation ≥ 4.92:1 light / ≥ 4.71:1 dark, border.control ≥ 4:1, tertiary restricted to page/default).
  - `DESIGN.md` adds the Surface ownership rules under Elevation & Depth: one frame owns one surface, nested groups step down one level, and code/preview panels cover the whole panel.

## 0.8.0

### Minor Changes

- e4d3567: Add `motion.blur-in` (150ms ease-out) to the motion contract and token set, then ship the streaming blur-in and flat agent-step grammar:

  - `StreamingText` adds a `blur-in` variant and `Markdown` blurs only newly arrived streamed words or graphemes (4px→0, 40ms stagger, 320ms backlog cap; `pre`, tables, `svg`, `math` skipped; reduced motion appears at full opacity). `Markdown` and `StreamingText` add `caret?: boolean` (default true) so streaming surfaces can keep blur-in without a trailing caret; AI Patterns pass `caret={false}`. Shimmer now sweeps one fixed-width band over a constant base and stays visible for most of the loop.
  - `Trace`, `ToolTimeline`, `ToolCall`, `Reasoning`, `Plan`, `Sources` and `InlineCitation` move to flat step rows with bare status icons, running-title shimmer and a left-hairline detail body. `Sources` becomes collapsed-by-default and exposes additive `summary`, `defaultOpen`, `open` and `onOpenChange` props; `InlineCitation` becomes a quiet inline text trigger. Every `Button`, `IconButton` and copy/replay control returns to the design system's fully round (`full`) control shape; no per-instance square overrides.
  - `Chat` adds `composer` and `composerPlacement` (`"stacked" | "overlay"`) with a measured `--chat-composer-inset`; `MessageScroller` consumes the inset and `PromptInput` becomes a single-layer shell with `toolbar` / `toolbarEnd` plus controlled queued follow-ups (`queued`, `onQueueAdd`, `onQueueEdit`, `onQueueSteer`, `onQueueRemove` and localized labels). Enter queues instead of ignoring when generating and `onQueueAdd` is provided.
  - Spacing: `CodeBlock` and `Terminal` headers center the copy button with equal top/bottom padding and centered feedback labels (copy labels in demos stay width-matched so the fixed-width pill has no dead space); `Trace` and `ToolTimeline` marks align with the content column; `MessageRail` shrinks to a 48px rail and long-conversation transcript and composer share one centered content column.
  - Design-norm gate: `pnpm lint` runs the repo-local ESLint rules (`tools/eslint-plugin-bdesign`), rejecting `rounded-*` overrides on `Button`/`IconButton`, square raw action buttons, and AI Pattern demos that use typewriter/caret streaming or stream without `caret={false}`.
  - Docs: all nine AI Patterns are rewritten on the new grammar (bilingual demos, manifests, routes, a11y notes, copy, template/aria/e2e specs and visual baselines); typewriter stays in the component API and vocabulary but is removed from AI Patterns, and no AI Pattern shows a streaming caret (blur-in stays). Sidebar scroll memory preserves and reveals its active item across docs navigation.

- 073e8df: Widen the landing hero display role and refine the docs home hero and primary navigation:

  - `typography.display-lg` is now 64/68 at 700 with Latin-only −0.03em tracking; the React stylesheet
    resets it under `:lang(zh)` so CJK tracking stays 0.
  - The docs home hero drops the paper grid for a clean canvas: a filled pill eyebrow, an ink-only
    single-line title, a one-sentence description and the filled/tonal action pair, using
    `text-headline-xl` below `sm` and `text-display-lg` from `sm`.
  - Desktop primary navigation follows `content.navigation` at rest and `content.primary` on
    hover/active with no hover fill.
  - Foundations typography rows stack label, metrics and sample so large samples never overflow
    narrow viewports; Heading size copy, tokens and landing visual baselines follow the new role.

## 0.7.0

### Minor Changes

- 7c9098b: Add the first wave of common AI Patterns components: `Trace` (shared Agent step shell
  with status, heading, meta, action slot and optional disclosure body), `Reasoning`
  (collapsible reasoning steps or copy with streaming caret and status), `Plan` (ordered
  plan list with per-step status and done-count summary), `Terminal` (shell command block
  with streamed monospace output, status word and fixed-width command copy matching
  CodeBlock's clipboard contract), `ModelSelector` (controlled model and effort picker
  with one combined trigger and grouped radio menu items in `Menu`, which now exposes
  `RadioGroup`, `RadioItem` and `RadioItemIndicator`) and `Sources` (accessible ordered
  cited-source list with title links and domains). `Reasoning`, `Plan` and `Terminal`
  compose `Trace`; `ToolCall` and `ToolTimeline` keep their existing props, metadata,
  visuals and tests.

  The docs site adds three bilingual scripted AI Pattern pages and demos: `basic-answer`
  (bubble, thinking status, streamed cited Markdown with actions, Sources), `coding-agent`
  (reasoning, plan, approve-plan gate, ToolTimeline, Terminal, CodeBlock summary) and
  `composer` (PromptInput attachments, ModelSelector in the toolbar, attachment-only
  send, generating/stop, error retry, disabled state and follow-up answer). Docs overlays,
  accessibility notes, vocabulary terms and demos, routes, nav, catalog counts, SEO target
  URLs, redirects and e2e coverage move to 42 components (22 Conversation, 9 AI Patterns,
  68 routes per locale).

- 41c3152: Split `Message` into a turn row and an explicit `Bubble` surface: `Message` keeps `from`, alignment,
  `state`, actions and inline Retry but no longer draws a bubble, so user turns compose
  `Message` + `Bubble` while assistant replies render bare `Markdown` at reading width.

  Add `Markdown` (GFM via `react-markdown` + `remark-gfm`: headings, lists, tables, blockquotes,
  links, inline code and fenced code; raw HTML ignored; link schemes allowlisted; `citation:<id>`
  links resolved through a `citations` map to `InlineCitation`; committed blocks fade, tokens flash
  and `streaming` adds the caret), `CodeBlock` (language label, copy button with visible and
  `role=status` feedback, optional line numbers) and `Bubble` (`raised` / `outlined`). The six AI
  Pattern demos and their bilingual manifests move to `Message` + `Bubble` + `Markdown`, remove the
  long-answer typewriter, and standardize waiting motion on `StatusIndicator` shimmer, phase swaps
  and short-wait dots. Docs routes, catalog counts, shadcn registry items and both locales add the
  three Conversation components.

- 1dd11ae: Redesign `PromptInput` as a single rounded composer shell (`rounded-2xl`, `border-border-control`,
  `surface-default`) around a native auto-growing `<textarea>`: text is 16/24 below `sm` and 14/20
  from `sm`, height is 56px on mobile / 48px on desktop up to a 208px cap with internal scroll,
  `field-sizing-content` grows the field with a `scrollHeight` fallback for older browsers, and the
  focus ring sits on the shell. Attachments stay as compact removable Chips inside the shell above
  the textarea, and attachments alone are now sendable; the remove target reaches 24px on coarse
  pointers. The footer pins one 40px filled `IconButton` on the right and swaps Send for Stop while
  generating; the button disables on empty drafts, keeps textarea focus after pointer activation,
  and restores focus with `preventScroll` after submit. Enter submits sendable drafts when idle and
  not composing, Shift+Enter inserts a newline, Cmd/Ctrl+Enter submits only while idle, and IME,
  touch keyboards and Escape are not hijacked.

  Add optional `toolbar`, `error`, `disabled` and `keyboardHint` props (with an English default
  hint wired through `aria-describedby`); errors render below the shell with `role="alert"` and set
  `aria-invalid` and `border-error-base`, while disabled marks the shell `data-disabled` and fades
  it to `opacity-50`. Docs metadata, en/zh overlays, accessibility notes, composer vocabulary,
  demos, e2e coverage and the Chat visual baselines follow the new shell.

- aa60aa9: Rename the Conversation (AI Elements) components from `Chat*` and `AskUserQuestion` to generic role
  names: `ChatApproval` → `Confirmation`, `ChatArtifactPanel` → `ArtifactPanel`, `ChatCitation` →
  `InlineCitation`, `ChatComposer` → `PromptInput`, `ChatMessage` → `Message`, `ChatMessageList` →
  `MessageScroller`, `ChatMessageRail` → `MessageRail`, `ChatStatus` → `StatusIndicator`,
  `ChatStreamingText` → `StreamingText`, `ChatToolCall` → `ToolCall`, `ChatToolTimeline` →
  `ToolTimeline`, and `AskUserQuestion` → `Questionnaire`. `Chat` keeps its name.

  Public types follow the component names (`ChatApprovalProps` → `ConfirmationProps`, and so on),
  with `ChatAttachment` → `PromptInputAttachment`, `ChatArtifactPanelHandle` → `ArtifactPanelHandle`,
  `ChatStreamingSegment` → `StreamingTextSegment`, `ChatMessageRailItem` → `MessageRailItem`,
  `ChatToolTimelineItem` → `ToolTimelineItem`, and `AskUserQuestion*` → `Questionnaire*`. Docs slugs,
  shadcn registry item names, README links and both locales move to the new names; old page URLs
  redirect in one hop within their locale, and old legacy `/components/...` aliases point at the new
  Chinese pages. The docs site also selects text with `accent.base` pink and `accent.foreground` ink.

## 0.6.0

### Minor Changes

- 8ef6d8c: Add the semantic color token `content.navigation` (`--content-navigation`, Tailwind
  `text-content-navigation`) for resting navigation and tab-like interactive labels. It meets WCAG AA on
  every light and dark surface (`surface.page`, `surface.default`, `surface.raised`,
  `surface.raised-high`, `surface.raised-highest`, `surface.muted`), with hover and active states
  moving to `content.primary`. The docs table of contents uses it for resting navigation labels, and
  the docs color foundation contrast matrix and token tests cover the new role in both modes.

## 0.5.1

### Patch Changes

- Keep the documentation table-of-contents dot on the clicked section while smooth scrolling, fade dots with opacity transitions, and share a programmatic-scroll guard with a static gate against mismatched transition properties.

## 0.5.0

### Patch Changes

- 225b8e3: Make the Skeleton sweep loop seamless: the `skeleton` motion token now uses `linear` timing,
  the band is a narrower symmetric `surface.muted` sweep over a 300% gradient tile, and the
  keyframes travel exactly one tile per loop. Previously `ease-in-out` timing and a 200%
  background-position travel made the second pass stall mid-bar and snap off at the loop seam.

## 0.4.0

### Minor Changes

- 4b9da21: Add `display-lg` (48/56) and `headline-xl` (32/40) typography tokens and the `decoration.grid` color role to `DESIGN.md`, generated into `styles.css`, `tailwind.css`, `tokens.json` and `tokens.d.ts`. `Heading` exposes the type steps as `size="display"` and `size="xl"`; existing sizes keep their values and defaults. The React `cn` helper now registers every generated typography utility in the font-size group so a text color class no longer drops a heading or body size. The docs site adds a shared header and footer with a geometric wordmark, version pill, search capsule, GitHub link and mobile navigation dialog.
- 90ba8bb: Replace `spacing.page-max-width` with `spacing.content-max-width` (`48rem`) in `DESIGN.md` and the generated token outputs. The docs site now uses a full-bleed shell with a centered reading column and a scoped breakout for wide content. Consumers of `--spacing-page-max-width` must switch to `--spacing-content-max-width`.

### Patch Changes

- 42c7675: Update the `DESIGN.md` shimmer rule and make the `ChatStatus` shimmer label visibly sweep: narrow the highlight band and dim its base stop with `color-mix` while keeping AA contrast on `surface.muted`, so the sweep reads in both light and dark themes.
- fd71098: Make `Toast.Provider`'s `limit` prop cap visible, interactive toasts for every toast type: adding
  more than `limit` toasts closes the oldest ones instead of leaving them rendered but inert, and
  replaced toasts still run their `onClose` and `onRemove` callbacks. The Basic demo gains a
  `连续显示 5 条` button, and unit and Playwright tests cover oldest-first replacement, close-button
  hover and pre-effect hiding.

## 0.3.0

### Minor Changes

- 47e2831: Add motion tokens for agent chat interfaces: `stream-in`, `swap-out`, `swap-in`,
  `panel` and `spin`. `stream-in` is a 600ms block-level opacity fade with
  `ease-out`, matching how T3 Code reveals a newly inserted markdown block. The
  tokens are documented in DESIGN.md and generated into `styles.css`,
  `tailwind.css`, `tokens.json` and `tokens.d.ts`.
- d215fcf: Add the Chat component family (`Chat`, `ChatMessageList`, `ChatMessage`, `ChatComposer`,
  `ChatCitation`, `ChatToolCall`, `ChatToolTimeline`, `ChatApproval`, `ChatStatus`,
  `ChatStreamingText`, `ChatArtifactPanel`), plus `Skeleton` and `Progress`. Add motion tokens for
  shimmer, skeleton, typing dots, caret blink, typewriter cadence, markdown flash, row arrival and
  error shake, and an `xs` Button size for inline controls such as citations.

  The AI chat pattern page now composes these published components instead of hand-built controls,
  and its demos use the new motion tokens for every loop and transition.

## 0.2.2

### Patch Changes

- 6e9d02e: Honour `prefers-reduced-motion: reduce` in Menu, Select, Dialog and Toast.

  Under reduced motion the overlays now skip their scale/translate/opacity transitions and render
  the final state immediately. Normal motion is unchanged. Playwright now samples computed styles
  every frame so both behaviours stay covered.

## 0.2.1

### Patch Changes

- 9d0d542: Fix janky overlay enter and exit animations.

  Tailwind v4 compiles `scale-*` and `translate-*` to the individual `scale` and
  `translate` CSS properties, but Menu, Select, Dialog and Toast transitioned
  `transform` instead. The geometry therefore snapped into place in a single
  frame while only opacity faded. Transition the properties that actually change
  so overlays scale and slide smoothly on enter and exit.

## 0.2.0

### Minor Changes

- Adopt the official DESIGN.md specification and remove the alias layer.

  - Breaking: every legacy token name and alias is gone. Use `accent.base` (not
    `--primary`), `accent.text`, `border.control`, `surface.page`, `content.primary`, etc.
  - `radius` is now `rounded`; motion tokens are purpose-named objects with `duration`,
    `delay` and `timingFunction`.
  - Component metadata documents the default option and a concrete incorrect example.
    The contract checker compares documented variant/size/tone sets with the component
    source in both directions.
  - The documentation site is deployed at https://bignosecss.github.io/bdesign/.

## 0.1.0

### Minor Changes

- Initial v0.1.0 release.

  - `DESIGN.md` as the single source of truth, compiled to OKLCH CSS, a Tailwind v4 bridge,
    `tokens.json` and token types.
  - A checker that enforces structure, light/dark parity, WCAG contrast, prose coverage and
    generated-file freshness.
  - 12 semantic components (Text, Heading, Button, IconButton, Field, Input, Textarea, Card,
    Badge, Chip, Avatar, Dot) and 5 Base UI-backed components (Dialog, Menu, Tabs, Select, Toast).
  - A dogfooded documentation site with generated foundations pages, props tables and static search.
