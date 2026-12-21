---
"@bignosecss/bdesign-react": minor
---

Add `HoverCard`, a hover- and focus-triggered floating card built on Base UI PreviewCard. `HoverCard.Trigger` renders a button by default (or the child via `asChild`), takes `delay` and `closeDelay`, and exposes `aria-expanded` plus `aria-controls` while open. `HoverCard.Content` portals a generic, interactive popup that accepts `side`, `align` and `sideOffset`, animates only `opacity` and `scale` with the state-change token, and renders instantly under `prefers-reduced-motion`. Clicking or tapping the trigger opens the card; activating an already open trigger moves focus into the card instead of closing it. ArrowDown and ArrowUp open and focus the first or last control, Escape closes and returns focus to the trigger, Tab or Shift+Tab leaving the card closes it and returns focus to the trigger, and leaving the trigger and card by pointer or focus closes the card; pointer travel or a pause between the trigger and card keeps it open.

The docs site header theme toggle now uses `HoverCard` to offer 跟随系统 / 浅色 / 深色 as native radio options (arrows, Space and Enter select) that call `setTheme` immediately instead of cycling on click. The component page, accessibility notes and README tables are updated. No `DESIGN.md` or token changes.
