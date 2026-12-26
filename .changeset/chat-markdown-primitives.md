---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": minor
---

Split `Message` into a turn row and an explicit `Bubble` surface: `Message` keeps `from`, alignment,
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
