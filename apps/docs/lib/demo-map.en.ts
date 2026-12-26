// GENERATED FILE - run `pnpm --filter @pterosaurscannotfly/docs registry` after adding an English demo.
"use client";

import type { DemoModule } from "./demo-map";

/** English lazy demo loaders; LazyDemo falls back to demoMap otherwise. */
export const demoMapEn: Record<string, () => Promise<DemoModule>> = {
  Heading: () => import("../../../packages/react/src/components/Heading/Heading.demo.en"),
  Text: () => import("../../../packages/react/src/components/Text/Text.demo.en"),
  Button: () => import("../../../packages/react/src/components/Button/Button.demo.en"),
  IconButton: () => import("../../../packages/react/src/components/IconButton/IconButton.demo.en"),
  Field: () => import("../../../packages/react/src/components/Field/Field.demo.en"),
  Input: () => import("../../../packages/react/src/components/Input/Input.demo.en"),
  Select: () => import("../../../packages/react/src/components/Select/Select.demo.en"),
  Textarea: () => import("../../../packages/react/src/components/Textarea/Textarea.demo.en"),
  Avatar: () => import("../../../packages/react/src/components/Avatar/Avatar.demo.en"),
  Badge: () => import("../../../packages/react/src/components/Badge/Badge.demo.en"),
  Card: () => import("../../../packages/react/src/components/Card/Card.demo.en"),
  Chip: () => import("../../../packages/react/src/components/Chip/Chip.demo.en"),
  Dot: () => import("../../../packages/react/src/components/Dot/Dot.demo.en"),
  ArtifactPanel: () => import("../../../packages/react/src/components/ArtifactPanel/ArtifactPanel.demo.en"),
  Bubble: () => import("../../../packages/react/src/components/Bubble/Bubble.demo.en"),
  Chat: () => import("../../../packages/react/src/components/Chat/Chat.demo.en"),
  CodeBlock: () => import("../../../packages/react/src/components/CodeBlock/CodeBlock.demo.en"),
  Confirmation: () => import("../../../packages/react/src/components/Confirmation/Confirmation.demo.en"),
  InlineCitation: () => import("../../../packages/react/src/components/InlineCitation/InlineCitation.demo.en"),
  Markdown: () => import("../../../packages/react/src/components/Markdown/Markdown.demo.en"),
  Message: () => import("../../../packages/react/src/components/Message/Message.demo.en"),
  MessageRail: () => import("../../../packages/react/src/components/MessageRail/MessageRail.demo.en"),
  MessageScroller: () => import("../../../packages/react/src/components/MessageScroller/MessageScroller.demo.en"),
  PromptInput: () => import("../../../packages/react/src/components/PromptInput/PromptInput.demo.en"),
  Questionnaire: () => import("../../../packages/react/src/components/Questionnaire/Questionnaire.demo.en"),
  StatusIndicator: () => import("../../../packages/react/src/components/StatusIndicator/StatusIndicator.demo.en"),
  StreamingText: () => import("../../../packages/react/src/components/StreamingText/StreamingText.demo.en"),
  ToolCall: () => import("../../../packages/react/src/components/ToolCall/ToolCall.demo.en"),
  ToolTimeline: () => import("../../../packages/react/src/components/ToolTimeline/ToolTimeline.demo.en"),
  Menu: () => import("../../../packages/react/src/components/Menu/Menu.demo.en"),
  Tabs: () => import("../../../packages/react/src/components/Tabs/Tabs.demo.en"),
  Dialog: () => import("../../../packages/react/src/components/Dialog/Dialog.demo.en"),
  HoverCard: () => import("../../../packages/react/src/components/HoverCard/HoverCard.demo.en"),
  Progress: () => import("../../../packages/react/src/components/Progress/Progress.demo.en"),
  Skeleton: () => import("../../../packages/react/src/components/Skeleton/Skeleton.demo.en"),
  Toast: () => import("../../../packages/react/src/components/Toast/Toast.demo.en"),
};
