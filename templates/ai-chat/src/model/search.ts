import type { Conversation } from "./types";

export type TextSegment = { text: string; match: boolean };

export type ConversationSearchResult = {
  conversation: Conversation;
  /** Matching message excerpt, or a short preview when only the title matches. */
  snippet?: string;
  /** True when the query matches the conversation title. */
  titleMatch: boolean;
};

export type DateLabels = {
  today: string;
  yesterday: string;
};

const SNIPPET_BEFORE = 32;
const SNIPPET_AFTER = 64;

function readableText(text: string): string {
  return text
    .replace(/```[a-zA-Z0-9-]*\n?/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_>#|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function localeTag(locale: string): string {
  return locale === "zh-CN" ? "zh-CN" : "en-US";
}

function lower(value: string, locale: string): string {
  return value.toLocaleLowerCase(locale);
}

/** All non-overlapping occurrences of the query, case-insensitive. */
export function highlightSegments(text: string, rawQuery: string, locale = "en"): TextSegment[] {
  const query = rawQuery.trim();
  if (!query || !text) return [{ text, match: false }];
  const haystack = lower(text, locale);
  const needle = lower(query, locale);
  const segments: TextSegment[] = [];
  let cursor = 0;
  while (cursor <= text.length) {
    const index = haystack.indexOf(needle, cursor);
    if (index === -1) break;
    if (index > cursor) segments.push({ text: text.slice(cursor, index), match: false });
    segments.push({ text: text.slice(index, index + needle.length), match: true });
    cursor = index + needle.length;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), match: false });
  return segments.length > 0 ? segments : [{ text, match: false }];
}

function buildSnippet(text: string, matchIndex: number, matchLength: number): string {
  let start = Math.max(0, matchIndex - SNIPPET_BEFORE);
  let end = Math.min(text.length, matchIndex + matchLength + SNIPPET_AFTER);
  if (start > 0) {
    const nextSpace = text.indexOf(" ", start);
    if (nextSpace !== -1 && nextSpace < matchIndex) start = nextSpace + 1;
  }
  if (end < text.length) {
    const previousSpace = text.lastIndexOf(" ", end);
    if (previousSpace > matchIndex + matchLength) end = previousSpace;
  }
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

/** Most recently updated conversations first. */
export function sortRecentConversations(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
}

/**
 * Searches conversation titles and message text. Title matches rank before
 * message-only matches; ties fall back to most recently updated.
 */
export function searchConversations(
  conversations: Conversation[],
  rawQuery: string,
  locale = "en",
): ConversationSearchResult[] {
  const query = rawQuery.trim();
  if (!query) return [];
  const needle = lower(query, locale);
  const results: ConversationSearchResult[] = [];

  for (const conversation of conversations) {
    const titleMatch = lower(conversation.title, locale).includes(needle);
    let snippet: string | undefined;
    let messageMatch = false;

    if (titleMatch) {
      const firstMessage = conversation.messages.find((message) => message.text.trim());
      if (firstMessage) snippet = buildSnippet(readableText(firstMessage.text), 0, 0);
    }

    for (const message of conversation.messages) {
      const readable = readableText(message.text);
      const index = lower(readable, locale).indexOf(needle);
      if (index === -1) continue;
      snippet = buildSnippet(readable, index, query.length);
      messageMatch = true;
      break;
    }

    if (titleMatch || messageMatch) {
      results.push({
        conversation,
        ...(snippet ? { snippet } : {}),
        titleMatch,
      });
    }
  }

  return results.sort(
    (a, b) =>
      Number(b.titleMatch) - Number(a.titleMatch) ||
      b.conversation.updatedAt - a.conversation.updatedAt,
  );
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Today/yesterday labels, otherwise a locale-aware month and day. */
export function formatConversationDate(
  timestamp: number,
  now: number,
  locale: string,
  labels: DateLabels,
): string {
  const date = new Date(timestamp);
  const reference = new Date(now);
  const dayDifference = Math.round(
    (startOfDay(reference) - startOfDay(date)) / (24 * 60 * 60 * 1000),
  );
  if (dayDifference === 0) return labels.today;
  if (dayDifference === 1) return labels.yesterday;
  const sameYear = date.getFullYear() === reference.getFullYear();
  return new Intl.DateTimeFormat(localeTag(locale), {
    ...(sameYear ? {} : { year: "numeric" as const }),
    month: "short",
    day: "numeric",
  }).format(date);
}
