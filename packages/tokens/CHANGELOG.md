# @pterosaurscannotfly/bdesign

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
