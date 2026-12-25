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
  AskUserQuestion: () => import("../../../packages/react/src/components/AskUserQuestion/AskUserQuestion.demo"),
  Chat: () => import("../../../packages/react/src/components/Chat/Chat.demo"),
  ChatApproval: () => import("../../../packages/react/src/components/ChatApproval/ChatApproval.demo"),
  ChatArtifactPanel: () => import("../../../packages/react/src/components/ChatArtifactPanel/ChatArtifactPanel.demo"),
  ChatCitation: () => import("../../../packages/react/src/components/ChatCitation/ChatCitation.demo"),
  ChatComposer: () => import("../../../packages/react/src/components/ChatComposer/ChatComposer.demo"),
  ChatMessage: () => import("../../../packages/react/src/components/ChatMessage/ChatMessage.demo"),
  ChatMessageList: () => import("../../../packages/react/src/components/ChatMessageList/ChatMessageList.demo"),
  ChatMessageRail: () => import("../../../packages/react/src/components/ChatMessageRail/ChatMessageRail.demo"),
  ChatStatus: () => import("../../../packages/react/src/components/ChatStatus/ChatStatus.demo"),
  ChatStreamingText: () => import("../../../packages/react/src/components/ChatStreamingText/ChatStreamingText.demo"),
  ChatToolCall: () => import("../../../packages/react/src/components/ChatToolCall/ChatToolCall.demo"),
  ChatToolTimeline: () => import("../../../packages/react/src/components/ChatToolTimeline/ChatToolTimeline.demo"),
  Menu: () => import("../../../packages/react/src/components/Menu/Menu.demo"),
  Tabs: () => import("../../../packages/react/src/components/Tabs/Tabs.demo"),
  Dialog: () => import("../../../packages/react/src/components/Dialog/Dialog.demo"),
  HoverCard: () => import("../../../packages/react/src/components/HoverCard/HoverCard.demo"),
  Progress: () => import("../../../packages/react/src/components/Progress/Progress.demo"),
  Skeleton: () => import("../../../packages/react/src/components/Skeleton/Skeleton.demo"),
  Toast: () => import("../../../packages/react/src/components/Toast/Toast.demo"),
};
