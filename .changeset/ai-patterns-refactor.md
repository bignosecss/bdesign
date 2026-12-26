---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": minor
---

Add `motion.blur-in` (150ms ease-out) to the motion contract and token set, then ship the streaming blur-in and flat agent-step grammar:

- `StreamingText` adds a `blur-in` variant and `Markdown` blurs only newly arrived streamed words or graphemes (4px→0, 40ms stagger, 320ms backlog cap; `pre`, tables, `svg`, `math` skipped; reduced motion appears at full opacity). `Markdown` and `StreamingText` add `caret?: boolean` (default true) so streaming surfaces can keep blur-in without a trailing caret; AI Patterns pass `caret={false}`. Shimmer now sweeps one fixed-width band over a constant base and stays visible for most of the loop.
- `Trace`, `ToolTimeline`, `ToolCall`, `Reasoning`, `Plan`, `Sources` and `InlineCitation` move to flat step rows with bare status icons, running-title shimmer and a left-hairline detail body. `Sources` becomes collapsed-by-default and exposes additive `summary`, `defaultOpen`, `open` and `onOpenChange` props; `InlineCitation` becomes a quiet inline text trigger. Every `Button`, `IconButton` and copy/replay control returns to the design system's fully round (`full`) control shape; no per-instance square overrides.
- `Chat` adds `composer` and `composerPlacement` (`"stacked" | "overlay"`) with a measured `--chat-composer-inset`; `MessageScroller` consumes the inset and `PromptInput` becomes a single-layer shell with `toolbar` / `toolbarEnd` plus controlled queued follow-ups (`queued`, `onQueueAdd`, `onQueueEdit`, `onQueueSteer`, `onQueueRemove` and localized labels). Enter queues instead of ignoring when generating and `onQueueAdd` is provided.
- Docs: all nine AI Patterns are rewritten on the new grammar (bilingual demos, manifests, routes, a11y notes, copy, template/aria/e2e specs and visual baselines); typewriter stays in the component API and vocabulary but is removed from AI Patterns, and no AI Pattern shows a streaming caret (blur-in stays). Sidebar scroll memory preserves and reveals its active item across docs navigation.
