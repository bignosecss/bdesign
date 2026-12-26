// GENERATED FILE - run `pnpm --filter @pterosaurscannotfly/docs registry` after adding a component.
"use client";

import type { ComponentType } from "react";

export type DemoModule = Record<string, ComponentType>;

/** Lazy demo loaders: each component's demo module becomes its own client chunk. */
export const demoMap: Record<string, () => Promise<DemoModule>> = {
  Heading: () => import("../../../packages/react/src/components/Heading/Heading.demo"),
  Text: () => import("../../../packages/react/src/components/Text/Text.demo"),
  Button: () => import("../../../packages/react/src/components/Button/Button.demo"),
  IconButton: () => import("../../../packages/react/src/components/IconButton/IconButton.demo"),
  Field: () => import("../../../packages/react/src/components/Field/Field.demo"),
  Input: () => import("../../../packages/react/src/components/Input/Input.demo"),
  Select: () => import("../../../packages/react/src/components/Select/Select.demo"),
  Textarea: () => import("../../../packages/react/src/components/Textarea/Textarea.demo"),
  Avatar: () => import("../../../packages/react/src/components/Avatar/Avatar.demo"),
  Badge: () => import("../../../packages/react/src/components/Badge/Badge.demo"),
  Card: () => import("../../../packages/react/src/components/Card/Card.demo"),
  Chip: () => import("../../../packages/react/src/components/Chip/Chip.demo"),
  Dot: () => import("../../../packages/react/src/components/Dot/Dot.demo"),
  ArtifactPanel: () => import("../../../packages/react/src/components/ArtifactPanel/ArtifactPanel.demo"),
  Bubble: () => import("../../../packages/react/src/components/Bubble/Bubble.demo"),
  Chat: () => import("../../../packages/react/src/components/Chat/Chat.demo"),
  CodeBlock: () => import("../../../packages/react/src/components/CodeBlock/CodeBlock.demo"),
  Confirmation: () => import("../../../packages/react/src/components/Confirmation/Confirmation.demo"),
  InlineCitation: () => import("../../../packages/react/src/components/InlineCitation/InlineCitation.demo"),
  Markdown: () => import("../../../packages/react/src/components/Markdown/Markdown.demo"),
  Message: () => import("../../../packages/react/src/components/Message/Message.demo"),
  MessageRail: () => import("../../../packages/react/src/components/MessageRail/MessageRail.demo"),
  MessageScroller: () => import("../../../packages/react/src/components/MessageScroller/MessageScroller.demo"),
  ModelSelector: () => import("../../../packages/react/src/components/ModelSelector/ModelSelector.demo"),
  Plan: () => import("../../../packages/react/src/components/Plan/Plan.demo"),
  PromptInput: () => import("../../../packages/react/src/components/PromptInput/PromptInput.demo"),
  Questionnaire: () => import("../../../packages/react/src/components/Questionnaire/Questionnaire.demo"),
  Reasoning: () => import("../../../packages/react/src/components/Reasoning/Reasoning.demo"),
  Sources: () => import("../../../packages/react/src/components/Sources/Sources.demo"),
  StatusIndicator: () => import("../../../packages/react/src/components/StatusIndicator/StatusIndicator.demo"),
  StreamingText: () => import("../../../packages/react/src/components/StreamingText/StreamingText.demo"),
  Terminal: () => import("../../../packages/react/src/components/Terminal/Terminal.demo"),
  ToolCall: () => import("../../../packages/react/src/components/ToolCall/ToolCall.demo"),
  ToolTimeline: () => import("../../../packages/react/src/components/ToolTimeline/ToolTimeline.demo"),
  Trace: () => import("../../../packages/react/src/components/Trace/Trace.demo"),
  Menu: () => import("../../../packages/react/src/components/Menu/Menu.demo"),
  Tabs: () => import("../../../packages/react/src/components/Tabs/Tabs.demo"),
  Dialog: () => import("../../../packages/react/src/components/Dialog/Dialog.demo"),
  HoverCard: () => import("../../../packages/react/src/components/HoverCard/HoverCard.demo"),
  Progress: () => import("../../../packages/react/src/components/Progress/Progress.demo"),
  Skeleton: () => import("../../../packages/react/src/components/Skeleton/Skeleton.demo"),
  Toast: () => import("../../../packages/react/src/components/Toast/Toast.demo"),
};
