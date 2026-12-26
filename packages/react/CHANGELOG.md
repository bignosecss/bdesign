# @pterosaurscannotfly/bdesign-react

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

### Patch Changes

- Updated dependencies [7c9098b]
- Updated dependencies [41c3152]
- Updated dependencies [1dd11ae]
- Updated dependencies [aa60aa9]
  - @pterosaurscannotfly/bdesign@0.7.0

## 0.6.0

### Minor Changes

- 8ef6d8c: Add the semantic color token `content.navigation` (`--content-navigation`, Tailwind
  `text-content-navigation`) for resting navigation and tab-like interactive labels. It meets WCAG AA on
  every light and dark surface (`surface.page`, `surface.default`, `surface.raised`,
  `surface.raised-high`, `surface.raised-highest`, `surface.muted`), with hover and active states
  moving to `content.primary`. The docs table of contents uses it for resting navigation labels, and
  the docs color foundation contrast matrix and token tests cover the new role in both modes.

### Patch Changes

- Updated dependencies [8ef6d8c]
  - @pterosaurscannotfly/bdesign@0.6.0

## 0.5.1

### Patch Changes

- Keep the documentation table-of-contents dot on the clicked section while smooth scrolling, fade dots with opacity transitions, and share a programmatic-scroll guard with a static gate against mismatched transition properties.
- Updated dependencies
  - @pterosaurscannotfly/bdesign@0.5.1

## 0.5.0

### Minor Changes

- d5992bd: Replace the Radix-style `asChild` API and local composition helpers with Base UI's native `render`
  prop, and upgrade from `@base-ui-components/react` to `@base-ui/react` `^1.10.0`. Dialog, Menu and
  HoverCard triggers now accept `render` directly; `Button` and `IconButton` support both element and
  function `render` targets and merge props, classes, styles, events and refs into the rendered
  element. References are now ordinary React 19 props, so `forwardRef` wrappers are removed.

  This is a breaking API change. Replace `<Button asChild><Link href="/settings">设置</Link></Button>`
  with `<Button render={<Link href="/settings" />}>设置</Button>`, and apply the same translation to
  `IconButton`, `Dialog.Trigger`, `Dialog.Close`, `Menu.Trigger` and `HoverCard.Trigger`. Consumers
  must use React and React DOM 19 or newer.

### Patch Changes

- 03ddc27: Split the `Chat` family into standalone Conversation component modules — `ChatComposer`,
  `ChatMessageList`, `ChatMessage`, `ChatCitation`, `ChatToolCall`, `ChatToolTimeline`,
  `ChatApproval`, `ChatStatus`, `ChatStreamingText` and `ChatArtifactPanel` — each with its own
  metadata, demo, tests and generated docs page. Public named exports stay unchanged. The 21-term
  AI chat vocabulary and both recordings move to the component pages that own them, the
  `/docs/patterns/ai-chat` page is removed, and its docs and legacy URLs statically redirect to
  `/docs/components/chat/`.
- 225b8e3: Make the Skeleton sweep loop seamless: the `skeleton` motion token now uses `linear` timing,
  the band is a narrower symmetric `surface.muted` sweep over a 300% gradient tile, and the
  keyframes travel exactly one tile per loop. Previously `ease-in-out` timing and a 200%
  background-position travel made the second pass stall mid-bar and snap off at the loop seam.
- Updated dependencies [225b8e3]
  - @pterosaurscannotfly/bdesign@0.5.0

## 0.4.0

### Minor Changes

- 6665238: Add `AskUserQuestion`, a multi-step agent question card inspired by the T3 Code composer banner and the DeepSeek Harness question composer. It supports single- and multi-select options on native radio/checkbox inputs, an inline custom answer, free-text-only questions, skip/back/submit actions, keyboard shortcuts 1–9, collapse to a header summary, and 200ms auto-advance for non-final single-select questions. The final question always requires an explicit submit. The docs site gains a generated component page, an interactive AI chat pattern section with a recorded walkthrough, accessibility notes, and Playwright interaction and reduced-motion coverage.
- 6cb771e: Add `ChatMessageRail`, a message minimap for long conversations. Each user message gets a 24×2px
  tick on a 72px rail; hovering or keyboard arrows previews the matching turn in a glass card, and
  clicking or pressing Enter jumps to it. The rail is a single native button with a message-specific
  accessible name, hides on coarse pointers, and respects `prefers-reduced-motion`.

  The AI chat pattern page gains a recorded walkthrough of the rail, and the Chat component page
  documents the message-minimap vocabulary term.

- 4b9da21: Add `display-lg` (48/56) and `headline-xl` (32/40) typography tokens and the `decoration.grid` color role to `DESIGN.md`, generated into `styles.css`, `tailwind.css`, `tokens.json` and `tokens.d.ts`. `Heading` exposes the type steps as `size="display"` and `size="xl"`; existing sizes keep their values and defaults. The React `cn` helper now registers every generated typography utility in the font-size group so a text color class no longer drops a heading or body size. The docs site adds a shared header and footer with a geometric wordmark, version pill, search capsule, GitHub link and mobile navigation dialog.
- 817ce7e: Add `HoverCard`, a hover- and focus-triggered floating card built on Base UI PreviewCard. `HoverCard.Trigger` renders a button by default (or the child via `asChild`), takes `delay` and `closeDelay`, and exposes `aria-expanded` plus `aria-controls` while open. `HoverCard.Content` portals a generic, interactive popup that accepts `side`, `align` and `sideOffset`, animates only `opacity` and `scale` with the state-change token, and renders instantly under `prefers-reduced-motion`. Clicking or tapping the trigger opens the card; activating an already open trigger moves focus into the card instead of closing it. ArrowDown and ArrowUp open and focus the first or last control, Escape closes and returns focus to the trigger, Tab or Shift+Tab leaving the card closes it and returns focus to the trigger, and leaving the trigger and card by pointer or focus closes the card; pointer travel or a pause between the trigger and card keeps it open.

  The docs site header theme toggle now uses `HoverCard` to offer 跟随系统 / 浅色 / 深色 as native radio options (arrows, Space and Enter select) that call `setTheme` immediately instead of cycling on click. The component page, accessibility notes and README tables are updated. No `DESIGN.md` or token changes.

### Patch Changes

- 42c7675: Update the `DESIGN.md` shimmer rule and make the `ChatStatus` shimmer label visibly sweep: narrow the highlight band and dim its base stop with `color-mix` while keeping AA contrast on `surface.muted`, so the sweep reads in both light and dark themes.
- fd71098: Make `Toast.Provider`'s `limit` prop cap visible, interactive toasts for every toast type: adding
  more than `limit` toasts closes the oldest ones instead of leaving them rendered but inert, and
  replaced toasts still run their `onClose` and `onRemove` callbacks. The Basic demo gains a
  `连续显示 5 条` button, and unit and Playwright tests cover oldest-first replacement, close-button
  hover and pre-effect hiding.
- Updated dependencies [4b9da21]
- Updated dependencies [90ba8bb]
- Updated dependencies [42c7675]
- Updated dependencies [fd71098]
  - @pterosaurscannotfly/bdesign@0.4.0

## 0.3.0

### Minor Changes

- d215fcf: Add the Chat component family (`Chat`, `ChatMessageList`, `ChatMessage`, `ChatComposer`,
  `ChatCitation`, `ChatToolCall`, `ChatToolTimeline`, `ChatApproval`, `ChatStatus`,
  `ChatStreamingText`, `ChatArtifactPanel`), plus `Skeleton` and `Progress`. Add motion tokens for
  shimmer, skeleton, typing dots, caret blink, typewriter cadence, markdown flash, row arrival and
  error shake, and an `xs` Button size for inline controls such as citations.

  The AI chat pattern page now composes these published components instead of hand-built controls,
  and its demos use the new motion tokens for every loop and transition.

### Patch Changes

- Updated dependencies [47e2831, d215fcf]
  - @pterosaurscannotfly/bdesign@0.3.0

## 0.2.2

### Patch Changes

- 6e9d02e: Honour `prefers-reduced-motion: reduce` in Menu, Select, Dialog and Toast.

  Under reduced motion the overlays now skip their scale/translate/opacity transitions and render
  the final state immediately. Normal motion is unchanged. Playwright now samples computed styles
  every frame so both behaviours stay covered.

- Updated dependencies [6e9d02e]
  - @pterosaurscannotfly/bdesign@0.2.2

## 0.2.1

### Patch Changes

- 9d0d542: Fix janky overlay enter and exit animations.

  Tailwind v4 compiles `scale-*` and `translate-*` to the individual `scale` and
  `translate` CSS properties, but Menu, Select, Dialog and Toast transitioned
  `transform` instead. The geometry therefore snapped into place in a single
  frame while only opacity faded. Transition the properties that actually change
  so overlays scale and slide smoothly on enter and exit.

- Updated dependencies [9d0d542]
  - @pterosaurscannotfly/bdesign@0.2.1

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

### Patch Changes

- Updated dependencies
  - @pterosaurscannotfly/bdesign@0.2.0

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

### Patch Changes

- Updated dependencies
  - @pterosaurscannotfly/bdesign@0.1.0
