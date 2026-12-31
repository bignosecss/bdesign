import type { MessageRailItem } from "@pterosaurscannotfly/bdesign-react";
import type { ChatMessage } from "./types";

/** Keeps rail previews readable without leaking fenced blocks or citation syntax. */
function previewText(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/\[[^\]]*\]\(citation:[^)]*\)/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*`_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** One rail item per user turn, carrying a plain-text preview of its answer. */
export function buildRailItems(
  messages: ChatMessage[],
  fallbackUserText: string,
): MessageRailItem[] {
  const items: MessageRailItem[] = [];
  for (const message of messages) {
    if (message.role === "user") {
      const user = message.text.trim() || message.attachments?.join(", ") || fallbackUserText;
      items.push({ id: message.id, user });
      continue;
    }
    const current = items[items.length - 1];
    if (!current || current.assistant) continue;
    const assistant = previewText(message.text);
    if (assistant) current.assistant = assistant;
  }
  return items;
}

/** Sums scrollport and column top padding into the transcript's resting top inset. */
export function resolveTranscriptTopInset(scrollPaddingTop: number, columnPaddingTop: number) {
  const scroll = Number.isFinite(scrollPaddingTop) ? Math.max(0, scrollPaddingTop) : 0;
  const column = Number.isFinite(columnPaddingTop) ? Math.max(0, columnPaddingTop) : 0;
  return scroll + column;
}

/**
 * Picks the active rail tick from user-turn anchor positions. At the bottom the
 * newest turn is active even when it cannot reach the top edge; otherwise the
 * last turn whose top has crossed the transcript's resting top inset wins.
 */
export function resolveActiveRailIndex(
  anchorTops: readonly number[],
  regionTop: number,
  remainingScroll: number,
  stickThreshold = 40,
  topOffset = 72,
): number {
  if (anchorTops.length === 0) return 0;
  if (remainingScroll <= stickThreshold) return anchorTops.length - 1;
  let active = 0;
  anchorTops.forEach((top, index) => {
    if (top <= regionTop + topOffset) active = index;
  });
  return active;
}
