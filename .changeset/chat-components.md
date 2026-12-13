---
"@bignosecss/bdesign": minor
"@bignosecss/bdesign-react": minor
---

Add the Chat component family (`Chat`, `ChatMessageList`, `ChatMessage`, `ChatComposer`,
`ChatCitation`, `ChatToolCall`, `ChatToolTimeline`, `ChatApproval`, `ChatStatus`,
`ChatStreamingText`, `ChatArtifactPanel`), plus `Skeleton` and `Progress`. Add motion tokens for
shimmer, skeleton, typing dots, caret blink, typewriter cadence, markdown flash, row arrival and
error shake, and an `xs` Button size for inline controls such as citations.

The AI chat pattern page now composes these published components instead of hand-built controls,
and its demos use the new motion tokens for every loop and transition.
