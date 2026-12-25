---
"@pterosaurscannotfly/bdesign": minor
"@pterosaurscannotfly/bdesign-react": minor
---

Rename the Conversation (AI Elements) components from `Chat*` and `AskUserQuestion` to generic role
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
