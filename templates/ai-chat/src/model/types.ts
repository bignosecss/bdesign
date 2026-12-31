import type { MarkdownCitation, SourceItem } from "@pterosaurscannotfly/bdesign-react";

export type MessageStatus = "streaming" | "complete" | "error";

export type ToolActivity = {
  id: string;
  title: string;
  detail: string;
};

/** Rich, non-text parts attached to an assistant turn. */
export type AssistantMeta = {
  reasoningSteps?: string[];
  tools?: ToolActivity[];
  sources?: SourceItem[];
  citations?: Record<string, MarkdownCitation>;
  /** Completed work duration in milliseconds, used by the work log summary. */
  durationMs?: number;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  status: MessageStatus;
  createdAt: number;
  /** Attachment labels shown under a user bubble (demo data only). */
  attachments?: string[];
  meta?: AssistantMeta;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
};

export type AppState = {
  conversations: Conversation[];
  activeId: string | null;
  model: string;
  effort: string;
};

let idCounter = 0;

/** Stable-enough client id; no persistence across reloads is required. */
export function createId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}
