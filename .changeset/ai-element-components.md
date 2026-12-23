---
"@bignosecss/bdesign-react": patch
---

Split the `Chat` family into standalone Conversation component modules — `ChatComposer`,
`ChatMessageList`, `ChatMessage`, `ChatCitation`, `ChatToolCall`, `ChatToolTimeline`,
`ChatApproval`, `ChatStatus`, `ChatStreamingText` and `ChatArtifactPanel` — each with its own
metadata, demo, tests and generated docs page. Public named exports stay unchanged. The 21-term
AI chat vocabulary and both recordings move to the component pages that own them, the
`/docs/patterns/ai-chat` page is removed, and its docs and legacy URLs statically redirect to
`/docs/components/chat/`.
