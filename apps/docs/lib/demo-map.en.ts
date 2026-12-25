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
  AskUserQuestion: () => import("../../../packages/react/src/components/AskUserQuestion/AskUserQuestion.demo.en"),
  Chat: () => import("../../../packages/react/src/components/Chat/Chat.demo.en"),
  ChatApproval: () => import("../../../packages/react/src/components/ChatApproval/ChatApproval.demo.en"),
  ChatArtifactPanel: () => import("../../../packages/react/src/components/ChatArtifactPanel/ChatArtifactPanel.demo.en"),
  ChatCitation: () => import("../../../packages/react/src/components/ChatCitation/ChatCitation.demo.en"),
  ChatComposer: () => import("../../../packages/react/src/components/ChatComposer/ChatComposer.demo.en"),
  ChatMessage: () => import("../../../packages/react/src/components/ChatMessage/ChatMessage.demo.en"),
  ChatMessageList: () => import("../../../packages/react/src/components/ChatMessageList/ChatMessageList.demo.en"),
  ChatMessageRail: () => import("../../../packages/react/src/components/ChatMessageRail/ChatMessageRail.demo.en"),
  ChatStatus: () => import("../../../packages/react/src/components/ChatStatus/ChatStatus.demo.en"),
  ChatStreamingText: () => import("../../../packages/react/src/components/ChatStreamingText/ChatStreamingText.demo.en"),
  ChatToolCall: () => import("../../../packages/react/src/components/ChatToolCall/ChatToolCall.demo.en"),
  ChatToolTimeline: () => import("../../../packages/react/src/components/ChatToolTimeline/ChatToolTimeline.demo.en"),
  Menu: () => import("../../../packages/react/src/components/Menu/Menu.demo.en"),
  Tabs: () => import("../../../packages/react/src/components/Tabs/Tabs.demo.en"),
  Dialog: () => import("../../../packages/react/src/components/Dialog/Dialog.demo.en"),
  HoverCard: () => import("../../../packages/react/src/components/HoverCard/HoverCard.demo.en"),
  Progress: () => import("../../../packages/react/src/components/Progress/Progress.demo.en"),
  Skeleton: () => import("../../../packages/react/src/components/Skeleton/Skeleton.demo.en"),
  Toast: () => import("../../../packages/react/src/components/Toast/Toast.demo.en"),
};
