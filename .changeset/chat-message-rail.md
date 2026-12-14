---
"@bignosecss/bdesign-react": minor
---

Add `ChatMessageRail`, a message minimap for long conversations. Each user message gets a 24×2px
tick on a 72px rail; hovering or keyboard arrows previews the matching turn in a glass card, and
clicking or pressing Enter jumps to it. The rail is a single native button with a message-specific
accessible name, hides on coarse pointers, and respects `prefers-reduced-motion`.

The AI chat pattern page gains a recorded walkthrough of the rail, and the Chat component page
documents the message-minimap vocabulary term.
