import type { AppState, ChatMessage, Conversation } from "./types";

const STORAGE_KEY = "bdesign-template-ai-chat:v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMessage(value: unknown): value is ChatMessage {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    (value.role === "user" || value.role === "assistant") &&
    typeof value.text === "string" &&
    (value.status === "streaming" || value.status === "complete" || value.status === "error") &&
    typeof value.createdAt === "number" &&
    (value.meta === undefined || isRecord(value.meta)) &&
    (value.attachments === undefined ||
      (Array.isArray(value.attachments) &&
        value.attachments.every((item) => typeof item === "string")))
  );
}

function isConversation(value: unknown): value is Conversation {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.createdAt === "number" &&
    typeof value.updatedAt === "number" &&
    Array.isArray(value.messages) &&
    value.messages.every(isMessage)
  );
}

/** Read the saved demo state; corrupt or partial data falls back to a fresh seed. */
export function loadAppState(): AppState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.conversations)) return null;
    if (!parsed.conversations.every(isConversation)) return null;
    if (typeof parsed.model !== "string" || typeof parsed.effort !== "string") return null;
    const conversations = parsed.conversations as Conversation[];
    const activeId =
      typeof parsed.activeId === "string" &&
      conversations.some((conversation) => conversation.id === parsed.activeId)
        ? parsed.activeId
        : (conversations[0]?.id ?? null);
    return { conversations, activeId, model: parsed.model, effort: parsed.effort };
  } catch {
    return null;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable; the demo still runs in memory.
  }
}

export function clearAppState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}
