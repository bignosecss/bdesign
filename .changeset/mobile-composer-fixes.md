---
"@pterosaurscannotfly/bdesign-react": patch
---

Fix the mobile composer layout and overlay first paint:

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
