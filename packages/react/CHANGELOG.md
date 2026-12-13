# @bignosecss/bdesign-react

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
  - @bignosecss/bdesign@0.3.0

## 0.2.2

### Patch Changes

- 6e9d02e: Honour `prefers-reduced-motion: reduce` in Menu, Select, Dialog and Toast.

  Under reduced motion the overlays now skip their scale/translate/opacity transitions and render
  the final state immediately. Normal motion is unchanged. Playwright now samples computed styles
  every frame so both behaviours stay covered.

- Updated dependencies [6e9d02e]
  - @bignosecss/bdesign@0.2.2

## 0.2.1

### Patch Changes

- 9d0d542: Fix janky overlay enter and exit animations.

  Tailwind v4 compiles `scale-*` and `translate-*` to the individual `scale` and
  `translate` CSS properties, but Menu, Select, Dialog and Toast transitioned
  `transform` instead. The geometry therefore snapped into place in a single
  frame while only opacity faded. Transition the properties that actually change
  so overlays scale and slide smoothly on enter and exit.

- Updated dependencies [9d0d542]
  - @bignosecss/bdesign@0.2.1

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
  - @bignosecss/bdesign@0.2.0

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
  - @bignosecss/bdesign@0.1.0
