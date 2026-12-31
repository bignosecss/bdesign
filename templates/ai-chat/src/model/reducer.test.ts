import { describe, expect, it } from "vitest";
import { createInitialState, appReducer } from "./reducer";
import type { AppState, ChatMessage, Conversation } from "./types";

function conversation(id: string, updatedAt: number): Conversation {
  return { id, title: `Chat ${id}`, createdAt: updatedAt, updatedAt, messages: [] };
}

function message(id: string, createdAt: number): ChatMessage {
  return { id, role: "assistant", text: "", status: "streaming", createdAt };
}

function state(): AppState {
  const older = conversation("older", 100);
  const newer = conversation("newer", 200);
  return { conversations: [older, newer], activeId: "newer", model: "chat", effort: "medium" };
}

describe("appReducer", () => {
  it("sorts seeded conversations by most recent activity", () => {
    const seeded = createInitialState([conversation("a", 10), conversation("b", 20)], {
      model: "chat",
      effort: "medium",
    });
    expect(seeded.conversations.map((item) => item.id)).toEqual(["b", "a"]);
    expect(seeded.activeId).toBe("b");
  });

  it("creates, selects, renames and deletes conversations with active fallback", () => {
    let current = state();
    const created = conversation("created", 300);
    current = appReducer(current, { type: "conversation/create", conversation: created });
    expect(current.activeId).toBe("created");
    expect(current.conversations[0]?.id).toBe("created");

    current = appReducer(current, { type: "conversation/rename", id: "created", title: "Renamed" });
    expect(current.conversations[0]?.title).toBe("Renamed");

    current = appReducer(current, { type: "conversation/delete", id: "created" });
    expect(current.activeId).toBe("newer");
    expect(current.conversations.some((item) => item.id === "created")).toBe(false);

    current = appReducer(current, { type: "conversation/select", id: null });
    expect(current.activeId).toBeNull();
  });

  it("appends streaming chunks, finishes messages and updates conversation order", () => {
    let current = appReducer(state(), {
      type: "message/add",
      conversationId: "older",
      message: message("m1", 500),
    });
    expect(current.conversations[0]?.id).toBe("older");

    current = appReducer(current, {
      type: "message/append",
      conversationId: "older",
      messageId: "m1",
      chunk: "hello",
    });
    current = appReducer(current, {
      type: "message/append",
      conversationId: "older",
      messageId: "m1",
      chunk: " world",
    });
    current = appReducer(current, {
      type: "message/finish",
      conversationId: "older",
      messageId: "m1",
      status: "complete",
    });

    const turn = current.conversations.find((item) => item.id === "older")?.messages[0];
    expect(turn?.text).toBe("hello world");
    expect(turn?.status).toBe("complete");

    current = appReducer(current, {
      type: "message/remove",
      conversationId: "older",
      messageId: "m1",
    });
    expect(current.conversations.find((item) => item.id === "older")?.messages).toEqual([]);
  });
});
