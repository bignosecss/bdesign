import { describe, expect, it } from "vitest";
import type { Conversation } from "./types";
import {
  formatConversationDate,
  highlightSegments,
  searchConversations,
  sortRecentConversations,
} from "./search";

function conversation(
  id: string,
  title: string,
  updatedAt: number,
  messageTexts: string[] = [],
): Conversation {
  return {
    id,
    title,
    createdAt: updatedAt,
    updatedAt,
    messages: messageTexts.map((text, index) => ({
      id: `${id}-message-${index}`,
      role: index % 2 === 0 ? "user" : "assistant",
      text,
      status: "complete",
      createdAt: updatedAt + index,
    })),
  };
}

describe("conversation search", () => {
  const conversations = [
    conversation("research", "Weekly research digest", 300, [
      "Summarise the weekly research and suggest next steps.",
      "Start with **activation**. Teams that finish setup keep 4.2% more.",
    ]),
    conversation("math", "Gaussian integral", 200, [
      "Explain the Gaussian integral with a formula.",
      "Square the integral and switch to polar coordinates. $$\\int e^{-x^2} dx$$",
    ]),
    conversation("flow", "Flowchart reply", 100, [
      "Show a flowchart of how a scripted reply is produced.",
      "The **Gaussian** bell curve appears in the analysis step.",
    ]),
  ];

  it("sorts recent conversations by update time", () => {
    expect(sortRecentConversations(conversations).map((item) => item.id)).toEqual([
      "research",
      "math",
      "flow",
    ]);
  });

  it("matches titles and message text case-insensitively", () => {
    expect(
      searchConversations(conversations, "  GAUSSIAN ").map((item) => item.conversation.id),
    ).toEqual(["math", "flow"]);
    const match = searchConversations(conversations, "activation")[0];
    expect(match).toBeDefined();
    if (!match) return;
    expect(match.conversation.id).toBe("research");
    expect(match.titleMatch).toBe(false);
    expect(match.snippet).toContain("activation");
    expect(match.snippet).not.toContain("**");
  });

  it("returns an empty list for a blank query or no matches", () => {
    expect(searchConversations(conversations, "   ")).toEqual([]);
    expect(searchConversations(conversations, "nothing-like-this")).toEqual([]);
  });

  it("builds a bounded snippet with ellipsis when the match is deep in a message", () => {
    const long = `${"context ".repeat(20)}needle ${"tail ".repeat(20)}`;
    const [result] = searchConversations([conversation("long", "Long", 1, [long])], "needle");
    expect(result).toBeDefined();
    if (!result) return;
    expect(result.snippet?.startsWith("…")).toBe(true);
    expect(result.snippet?.endsWith("…")).toBe(true);
    expect(result.snippet).toContain("needle");
  });

  it("highlights every case-insensitive occurrence", () => {
    expect(highlightSegments("Gaussian and gaussian", "gaussian")).toEqual([
      { text: "Gaussian", match: true },
      { text: " and ", match: false },
      { text: "gaussian", match: true },
    ]);
    expect(highlightSegments("plain", "")).toEqual([{ text: "plain", match: false }]);
  });

  it("formats today, yesterday and older dates by locale", () => {
    const now = new Date(2026, 11, 30, 12).getTime();
    const labels = { today: "Today", yesterday: "Yesterday" };
    expect(formatConversationDate(now - 60_000, now, "en", labels)).toBe("Today");
    expect(formatConversationDate(new Date(2026, 11, 29, 12).getTime(), now, "en", labels)).toBe(
      "Yesterday",
    );
    expect(
      formatConversationDate(new Date(2026, 9, 18, 12).getTime(), now, "zh-CN", labels),
    ).toMatch(/10月18日/);
    expect(
      formatConversationDate(new Date(2025, 9, 18, 12).getTime(), now, "en", labels),
    ).toContain("2025");
  });
});
