---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": minor
---

Add the first wave of common AI Patterns components: `Trace` (shared Agent step shell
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
