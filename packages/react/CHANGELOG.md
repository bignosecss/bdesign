# @pterosaurscannotfly/bdesign-react

## 0.9.0

### Minor Changes

- 9ff1d67: Add rich chat content and the AI Chat demo template:

  - `Markdown` renders `$...$` and `$$...$$` math with KaTeX and `mermaid` fences through a client-only Mermaid renderer with a source fallback; `math` and `mermaid` can be disabled per instance.
  - `CodeBlock` highlights code on demand with Shiki through `--shiki-*` variables mapped to semantic tokens, falling back to plain code while loading or on failure.
  - The compiled `styles.css` ships KaTeX styles and fonts plus the rich-content rules.
  - `Markdown` keeps unclosed display-math blocks as pending plain text and unclosed fences as plain code until their closing delimiter arrives, so streaming chunks never flicker between KaTeX/Mermaid errors and partial renders.
  - Streaming answers never render a trailing caret: remove the `caret` prop from `Markdown` and `StreamingText` `blur-in`, so blur-in is the only streaming answer presentation. The `bdesign/ai-streaming` lint rule covers AI Pattern demos and templates and rejects carets, typewriter/caret variants and streaming `Reasoning`/`Terminal` there.
  - Add `Tooltip` (`Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider`) on Base UI with ARIA description wiring, delay grouping and reduced-motion-safe motion; `CodeBlock`, `Terminal`, `IconButton`-based chat actions and AI Pattern demos now use tooltip-backed icon-only copy/action controls.
  - Add `SegmentedControl` (neutral native-radio segmented group), `ComposerLane` (transparent overlay composer lane with bottom strip and rail gutters) and `ProgressiveBlur` (five-band edge blur plus page scrim), with metadata, demos, unit tests and docs; the template settings dialog, composer lane and top blur now consume them, and docs AI Patterns use `ComposerLane` from the package.
  - Add `Sidebar` (`Sidebar`, `SidebarPanel`, `SidebarHeader`, `SidebarList`, `SidebarItem`, `SidebarFooter`, `SidebarRail`) extracting the overlay sidebar layout, resize handle, icon rail crossfade, scroll edge fade, conversation row marquee/actions and inline rename from the template; the template now consumes the package sidebar primitives, and new chat uses a ghost resting state with the shared md-state hover/active layer.
  - Use the shared `md-state` layer for compact copy actions so hover/focus/active feedback persists through copied and failed states, align code-block header insets (`py-2 ps-4 pe-2`) across package and docs code blocks, and keep transcript gutters on the scrolled content so the scrollport and native scrollbar reach the viewport edge.
  - Refine `Menu` focus handling: pointer outside presses no longer return focus to the trigger, while keyboard closes, item selections, dialogs and inline editors keep their expected focus behavior.
  - Refine `PromptInput` into a softer, quieter composer: no shadow, `rounded-3xl` shell on `surface.default` with airy padding, a `leading` slot for a single options menu before the textarea, ghost toolbar controls that reveal their state layer on hover/focus, a `label-md` `ModelSelector` trigger, a grid input row that goes inline above a 32rem container breakpoint, and a neutral disabled send. `MessageScroller` now reserves exactly the measured overlay composer inset without an extra blank band above the composer; `Chat` overlay lanes no longer paint or hit-test a rectangular wrapper around the composer, `PromptInput` switches to a stacked layout when multiline without any height animation, decides wrapping against the stable single-row text width instead of the current layout width (preventing a layout-state feedback loop and white screen for long text), caps the textarea at five visible lines with a thin internal scrollbar, fades its top edge over 1.5rem only while scrolled (never the bottom), wraps long tokens without horizontal overflow, aligns the template composer shell with the transcript text column at every width, and the template composer lane paints only the strip below the rounded shell.
  - Add `WorkLog` as the turn-level work summary: text-only header with no sparkle, spinner or completion glyph, open while running and auto-collapsing to one line on `running → done` unless toggled manually or focus is inside, forced open and static for error/stopped, plus focus-safe disclosure semantics and an optional non-ticking live announcement. Refine `Trace`, `Reasoning`, `ToolCall`, `ToolTimeline` and `Sources` into quiet text-only rows with optional real semantic icons and inline previews, align expanded details with their row titles, mute completed checklist marks, and remove default status checkmarks and the globe from Sources. The AI Chat template and the research, coding-agent, long-task and failure-retry patterns now group work in `WorkLog`, keep Plan/Confirmation/errors outside folding, and show live-row shimmer without status-icon noise.
  - Add the standalone `templates/ai-chat` Vite template and the docs Templates section with a live iframe preview: borderless low-contrast sidebar with scroll-driven edge fade, a keyboard/pointer sidebar resize handle, icon-only sidebar state with clip and FLIP translate collapse/expand and a wordmark-to-glyph logo hover swap, raised sidebar surfaces, calm content.navigation sidebar typography that steps up to content.primary on hover/focus/selection, fading titles and a hover marquee for long names, searchable conversation history with title/message highlights and keyboard navigation, inline in-place rename (menu, double-click or F2) and confirmed delete, a progressive top blur over the scrolling transcript, muted icon-only message actions with tooltips without copy toasts, and a row-based settings dialog with neutral segmented radio controls for appearance (System/Light/Dark, System by default) and language plus demo reset; the template composer keeps attachments in one leading `+` menu while the model/effort picker stays outside before send, and the settings dialog uses a neutral segmented radio control.
  - Refine the agent row family: `Trace`, `Reasoning`, `ToolCall`, `ToolTimeline`, `Sources`, `Plan`, `Task`, `Subagent`, `Terminal`, `TestResults` and `Checkpoint` use quiet text-first rows, muted secondary/tertiary completion marks, title-aligned details and no default status glyphs, green completion checks, full-row hover fills or left hairlines; `Sources` drops its globe icon and `WorkLog` stays the turn-level fold.
  - Set message action spacing to an 8px gap below the message body with 16px clearance above the overlay composer (preserving `ComposerLane`'s default top padding), add fine-pointer optical alignment for 28px icon actions, and make `MessageScroller` re-pin via `ResizeObserver` when content, viewport or composer inset resizes.
  - Document and apply the caller-owned `MessageRail` scroll contract: jump and active-tick offsets equal the transcript top inset (scroll padding + column padding, 72px under the template's 56px overlay header), and reader input cancels rail jumps. Update the landing prompt composer, docs demos, vocabulary, accessibility notes and component docs to the same quiet chat grammar.

### Patch Changes

- Updated dependencies
  - @pterosaurscannotfly/bdesign@0.9.0

## 0.8.0

### Minor Changes

- 34c825b: Add five Conversation components and their AI Patterns:

  - `Context` shows a compact context-window meter trigger and opens a usage card with a determinate progress bar and optional token breakdown.
  - `Subagent` renders a delegated child-agent task as a flat Trace row with a fork icon, status, metadata, action and collapsible child work.
  - `FileTree` lists changed files grouped by path with folder toggles, letter status markers and file selection; `Diff` renders the selected file's unified diff with semantic added/removed tones.
  - `TestResults` lists ordered test outcomes with bare status icons, accessible status words, durations, failure output and an optional rerun action.
  - Docs add the Queue, Subagent, Context, File changes and Test results AI Patterns in English and Chinese, including scripted demos, state/copy manifests, routes, registry output and Playwright coverage.

- 324c5a7: Add the next four Conversation components and AI Patterns:

  - `Suggestion` lists starter prompts as full-radius outlined buttons and reports the picked item.
  - `StackTrace` renders a collapsible error Trace row with ordered monospace stack frames and an external action slot.
  - `Checkpoint` renders a flat saved/restored conversation checkpoint row with an optional Restore action.
  - `Task` renders a collapsible concrete checklist with bare status marks, file chips and a progress summary.
  - Docs add the Suggestion, Stack trace, Checkpoint and Task AI Patterns in English and Chinese with scripted demos, content manifests, routes, registry output and Playwright coverage.

- 8575c15: Add the PermissionMode component and Permission mode AI Pattern:

  - `PermissionMode` switches agent runtime permission modes from a composer toolbar with a pill segmented menu, live mode previews, disabled reasons and horizontal arrow-key navigation.
  - Docs add the Permission mode AI Pattern in English and Chinese with a scripted Supervised gate, auto-approved branch, content manifests, routes, registry output and Playwright coverage.

- e4d3567: Add `motion.blur-in` (150ms ease-out) to the motion contract and token set, then ship the streaming blur-in and flat agent-step grammar:

  - `StreamingText` adds a `blur-in` variant and `Markdown` blurs only newly arrived streamed words or graphemes (4px→0, 40ms stagger, 320ms backlog cap; `pre`, tables, `svg`, `math` skipped; reduced motion appears at full opacity). `Markdown` and `StreamingText` add `caret?: boolean` (default true) so streaming surfaces can keep blur-in without a trailing caret; AI Patterns pass `caret={false}`. Shimmer now sweeps one fixed-width band over a constant base and stays visible for most of the loop.
  - `Trace`, `ToolTimeline`, `ToolCall`, `Reasoning`, `Plan`, `Sources` and `InlineCitation` move to flat step rows with bare status icons, running-title shimmer and a left-hairline detail body. `Sources` becomes collapsed-by-default and exposes additive `summary`, `defaultOpen`, `open` and `onOpenChange` props; `InlineCitation` becomes a quiet inline text trigger. Every `Button`, `IconButton` and copy/replay control returns to the design system's fully round (`full`) control shape; no per-instance square overrides.
  - `Chat` adds `composer` and `composerPlacement` (`"stacked" | "overlay"`) with a measured `--chat-composer-inset`; `MessageScroller` consumes the inset and `PromptInput` becomes a single-layer shell with `toolbar` / `toolbarEnd` plus controlled queued follow-ups (`queued`, `onQueueAdd`, `onQueueEdit`, `onQueueSteer`, `onQueueRemove` and localized labels). Enter queues instead of ignoring when generating and `onQueueAdd` is provided.
  - Spacing: `CodeBlock` and `Terminal` headers center the copy button with equal top/bottom padding and centered feedback labels (copy labels in demos stay width-matched so the fixed-width pill has no dead space); `Trace` and `ToolTimeline` marks align with the content column; `MessageRail` shrinks to a 48px rail and long-conversation transcript and composer share one centered content column.
  - Design-norm gate: `pnpm lint` runs the repo-local ESLint rules (`tools/eslint-plugin-bdesign`), rejecting `rounded-*` overrides on `Button`/`IconButton`, square raw action buttons, and AI Pattern demos that use typewriter/caret streaming or stream without `caret={false}`.
  - Docs: all nine AI Patterns are rewritten on the new grammar (bilingual demos, manifests, routes, a11y notes, copy, template/aria/e2e specs and visual baselines); typewriter stays in the component API and vocabulary but is removed from AI Patterns, and no AI Pattern shows a streaming caret (blur-in stays). Sidebar scroll memory preserves and reveals its active item across docs navigation.

- ee50b62: Replace namespace component exports with flat named exports (DECISIONS D48), with no compatibility aliases:

  - Dialog: `Dialog` (root), `DialogTrigger`, `DialogBackdrop`, `DialogContent`, `DialogTitle`, `DialogDescription`, `DialogClose`, `DialogFooter`; removed `DialogRoot` and `Dialog.*`.
  - Menu: `Menu` (root), `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuGroup`, `MenuGroupLabel`, `MenuRadioGroup`, `MenuRadioItem`, `MenuRadioItemIndicator`, `MenuSeparator`; removed `MenuRoot` and `Menu.*`.
  - Select: `Select` (root), `SelectTrigger`, `SelectContent`, `SelectItem`, `SelectItemText`, `SelectItemIndicator`, `SelectGroup`, `SelectGroupLabel`; removed `SelectRoot` and `Select.*`.
  - HoverCard: `HoverCard` (root), `HoverCardTrigger`, `HoverCardContent`; removed `HoverCardRoot`, `HoverCardRootProps` (`HoverCardProps` replaces it) and `HoverCard.*`.
  - Tabs: `Tabs` (root), `TabsList`, `TabsTrigger`, `TabsContent`, `TabsIndicator`; removed `TabsRoot`, `TabsTab`, `TabsRootProps` (`TabsProps` replaces it) and `Tabs.*`.
  - Toast: `ToastProvider`, `ToastAction`, `useToast`; removed the `Toast` namespace (`Toast.Provider`, `Toast.Action`, `Toast.useToast`) and retyped props as `ToastProviderProps` / `ToastActionProps`.

  Part props types follow the flat names; `meta.parts`, docs content, demos, tests, README examples and generated docs/registry files were migrated. `check-components`, the `bdesign/no-legacy-namespace-api` ESLint rule and docs/registry checks now reject namespace construction and legacy usage in active files.

### Patch Changes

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

- a7a7d6e: Fix the mobile composer layout and overlay first paint:

  - `Chat` keeps an overlay composer in normal flow until its height is measured in a layout
    effect, so server-rendered and first-render HTML never draws an unmeasured overlay over the
    transcript; it then anchors the lane and publishes `--chat-composer-inset`, kept fresh by
    `ResizeObserver`.
  - `PromptInput` footer reserves 40px (`min-w-10`) for the flexible toolbar so narrow widths
    shrink the truncatable `toolbarEnd` first instead of clipping toolbar controls.
  - Docs landing composer stacks the composer on coarse pointers, collapses the hidden rail gutter
    on touch, and opens at the newest content using CSS `scroll-initial-target` with a layout-effect
    scroll fallback; the same rail gutter breakpoint applies to the long-conversation and minimap
    demos.

- Updated dependencies [e4d3567]
- Updated dependencies [073e8df]
  - @pterosaurscannotfly/bdesign@0.8.0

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
